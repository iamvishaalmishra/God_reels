"""Shared Sanatan Stories video generation pipeline for Telegram Bot & GitHub Actions."""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid
import wave
from dataclasses import dataclass
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS_DIR = ROOT / "scripts"
STYLES_DIR = ROOT / "styles"
WORK_BASE = Path(os.environ.get("SANATAN_WORK_DIR", str(Path.home() / "faceless-shorts" / "bot-jobs")))
VOICESTUDIO_URL = os.environ.get("VOICESTUDIO_URL", "http://127.0.0.1:3900")
DEFAULT_VS_PROFILE = os.environ.get("VOICESTUDIO_PROFILE_ID", "c6443021")  # Sanatan Storyteller v4


@dataclass
class JobConfig:
    style: str = "story-cast"          # story-cast | movie-cast
    voice_mode: str = "voicestudio"    # voicestudio | edge-tts | clone-link | audio-file
    script_or_topic: str = ""
    reference_url: str = ""            # Instagram/YouTube/Audio URL for voice clone or subject
    audio_path: str = ""               # Local audio path (e.g. uploaded from Telegram)
    music: str = "bed"                 # bed | tension | none
    watermark: str = "@sanatanstories987"


def _run(cmd: list[str], cwd: Path | None = None, check: bool = True) -> subprocess.CompletedProcess:
    res = subprocess.run(cmd, cwd=str(cwd) if cwd else None, check=False, text=True, capture_output=True, encoding="utf-8", errors="replace")
    if check and res.returncode != 0:
        if res.stdout:
            print(f"[STDOUT] {res.stdout}", file=sys.stderr, flush=True)
        if res.stderr:
            print(f"[STDERR] {res.stderr}", file=sys.stderr, flush=True)
        raise subprocess.CalledProcessError(res.returncode, cmd, output=res.stdout, stderr=res.stderr)
    return res


def _split_lines(text: str) -> list[dict]:
    """Split Hindi/English script into clean 5-14 word lines for TTS & captions."""
    cleaned = text.replace("...", ",").replace("…", ",").strip()
    raw_parts = [p.strip() for p in re.split(r"(?<=[।.!?])\s+|\n+", cleaned) if p.strip()]
    lines: list[dict] = []
    for part in raw_parts:
        words = part.split()
        if len(words) <= 13:
            lines.append({"text": part})
        else:
            # Split long sentence on commas or midpoint
            sub = [s.strip() for s in re.split(r"(?<=,)\s+", part) if s.strip()]
            buf = ""
            for s in sub:
                if buf and len((buf + " " + s).split()) > 12:
                    lines.append({"text": buf})
                    buf = s
                else:
                    buf = f"{buf} {s}".strip() if buf else s
            if buf:
                lines.append({"text": buf})
    if not lines:
        lines = [{"text": cleaned}]
    return lines


def _expand_topic_with_gemini(topic: str) -> str | None:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None
    prompt = (
        "Write a viral 35-second Hindi devotional/mythological YouTube Shorts narration script "
        f"on the topic: {topic}\n"
        "Rules: Start with a strong 2-second hook question. Use simple, emotional Hindi in Devanagari. "
        "Use commas instead of '...' ellipsis. End with a Like, Comment 'हर हर महादेव' or 'जय श्री राम', and Subscribe CTA. "
        "Output ONLY the spoken narration lines, one sentence per line, 8-12 lines total."
    )
    body = json.dumps({"contents": [{"parts": [{"text": prompt}]}]}).encode("utf-8")
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data["candidates"][0]["content"]["parts"][0]["text"].strip()
    except Exception:
        return None


def _download_audio_from_url(url: str, out_mp3: Path) -> Path:
    low = url.lower()
    if "drive.google.com" in low:
        raw_dl = out_mp3.with_suffix(".gdrive.bin")
        gdown_bin = shutil.which("gdown")
        if gdown_bin:
            _run([gdown_bin, "--fuzzy", url, "-O", str(raw_dl)])
        else:
            m = re.search(r"(?:/d/|id=)([a-zA-Z0-9_-]{10,})", url)
            if not m:
                raise RuntimeError(f"Invalid Google Drive URL: {url}")
            dl_url = f"https://drive.google.com/uc?export=download&id={m.group(1)}"
            urllib.request.urlretrieve(dl_url, raw_dl)
        _run(["ffmpeg", "-y", "-v", "error", "-i", str(raw_dl), "-vn", "-acodec", "libmp3lame", "-q:a", "2", str(out_mp3)])
        return out_mp3
    if low.endswith((".mp3", ".wav", ".m4a", ".ogg", ".aac")):
        raw_dl = out_mp3.with_suffix(".direct.bin")
        urllib.request.urlretrieve(url, raw_dl)
        _run(["ffmpeg", "-y", "-v", "error", "-i", str(raw_dl), "-vn", "-acodec", "libmp3lame", "-q:a", "2", str(out_mp3)])
        return out_mp3
    ytdlp = shutil.which("yt-dlp") or "yt-dlp"
    tpl = str(out_mp3.with_suffix(".%(ext)s"))
    _run([ytdlp, "-x", "--audio-format", "mp3", "-o", tpl, url])
    if not out_mp3.exists():
        raise RuntimeError(f"yt-dlp did not produce {out_mp3}")
    return out_mp3


def _transcribe_hindi(audio_path: Path) -> str:
    from faster_whisper import WhisperModel
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(str(audio_path))
    return " ".join(s.text.strip() for s in segs if s.text.strip())


def _align_direct_audio(proj: Path, wav_path: Path) -> list[dict]:
    """Transcribe direct audio (e.g. Google Drive) into exact lines.json + words.json."""
    from faster_whisper import WhisperModel
    with wave.open(str(wav_path), "rb") as w:
        dur = w.getnframes() / float(w.getframerate())
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(str(wav_path), word_timestamps=True)
    lines_out, words_out = [], []
    for idx, s in enumerate(segs):
        txt = s.text.strip()
        if not txt:
            continue
        li = len(lines_out)
        lines_out.append({"i": li, "text": txt, "start": round(s.start, 3), "end": round(s.end, 3)})
        for w in (s.words or []):
            wt = w.word.strip()
            if wt:
                words_out.append({"w": wt, "line": li, "s": round(w.start, 3), "e": round(w.end, 3)})
    if not lines_out:
        lines_out = [{"i": 0, "text": "सनातन धर्म की अद्भुत कथा", "start": 0.0, "end": round(dur, 3)}]
        words_out = [{"w": "कथा", "line": 0, "s": 0.0, "e": round(dur, 3)}]
    (proj / "data/lines.json").write_text(
        json.dumps({"duration": round(dur, 3), "voice": "direct-audio", "speed": 1.0, "lines": lines_out}, ensure_ascii=False, indent=1),
        encoding="utf-8",
    )
    (proj / "data/words.json").write_text(json.dumps(words_out, ensure_ascii=False, indent=1), encoding="utf-8")
    return [{"text": l["text"]} for l in lines_out]


def _voicestudio_alive() -> bool:
    try:
        with urllib.request.urlopen(f"{VOICESTUDIO_URL}/profiles", timeout=2) as resp:
            return resp.status < 500
    except Exception:
        return False


def _post_multipart(url: str, fields: dict[str, str], files: dict[str, tuple[str, bytes, str]] | None = None, timeout: int = 360) -> bytes:
    boundary = f"----SanatanBoundary{uuid.uuid4().hex}"
    chunks: list[bytes] = []
    for k, v in fields.items():
        chunks.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode("utf-8"))
    for k, (fname, data, ctype) in (files or {}).items():
        chunks.append(
            f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"; filename=\"{fname}\"\r\n"
            f"Content-Type: {ctype}\r\n\r\n".encode("utf-8") + data + b"\r\n"
        )
    chunks.append(f"--{boundary}--\r\n".encode("utf-8"))
    body = b"".join(chunks)
    req = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def _create_vs_profile_from_audio(audio_path: Path, ref_text: str) -> str:
    ref_wav = audio_path.with_suffix(".ref24k.wav")
    _run(["ffmpeg", "-y", "-v", "error", "-ss", "0", "-t", "12.0", "-i", str(audio_path), "-ar", "24000", "-ac", "1", str(ref_wav)])
    if not ref_text:
        ref_text = _transcribe_hindi(ref_wav)
    raw = _post_multipart(
        f"{VOICESTUDIO_URL}/profiles",
        fields={"name": f"Clone-{uuid.uuid4().hex[:6]}", "ref_text": ref_text, "language": "Hindi", "kind": "clone"},
        files={"ref_audio": (ref_wav.name, ref_wav.read_bytes(), "audio/wav")},
        timeout=60,
    )
    return json.loads(raw.decode("utf-8"))["id"]


def _synthesize_voicestudio(proj: Path, lines: list[dict], profile_id: str) -> None:
    segs_dir = proj / "data/vs_segs"
    segs_dir.mkdir(parents=True, exist_ok=True)
    sr = 24000
    chunks = [np.zeros(int(0.30 * sr), dtype=np.int16)]
    t = 0.30
    lines_out = []

    for i, ln in enumerate(lines):
        wav_path = segs_dir / f"line_{i:02d}.wav"
        data = _post_multipart(
            f"{VOICESTUDIO_URL}/generate",
            fields={"text": ln["text"], "language": "Hindi", "profile_id": profile_id, "effect_preset": "broadcast"},
            timeout=360,
        )
        wav_path.write_bytes(data)
        with wave.open(str(wav_path), "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
        dur = len(pcm) / sr
        lines_out.append({"i": i, "text": ln["text"], "start": round(t, 3), "end": round(t + dur, 3)})
        chunks.append(pcm)
        t += dur
        gap = 0.50 if ln.get("break") else 0.18
        chunks.append(np.zeros(int(gap * sr), dtype=np.int16))
        t += gap

    full = np.concatenate(chunks)
    with wave.open(str(proj / "data/narration.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(full.tobytes())

    (proj / "data/lines.json").write_text(
        json.dumps({"duration": round(t, 3), "voice": f"voicestudio:{profile_id}", "speed": 1.0, "lines": lines_out}, ensure_ascii=False, indent=1),
        encoding="utf-8",
    )
    _write_env_json(proj, full, sr)


def _synthesize_gtts(proj: Path, lines: list[dict]) -> None:
    """Fallback Hindi TTS via gTTS when edge-tts is blocked on cloud IPs."""
    from gtts import gTTS

    segs_dir = proj / "data/gtts_segs"
    segs_dir.mkdir(parents=True, exist_ok=True)
    sr = 24000
    chunks = [np.zeros(int(0.30 * sr), dtype=np.int16)]
    t = 0.30
    lines_out = []

    for i, ln in enumerate(lines):
        mp3_path = segs_dir / f"line_{i:02d}.mp3"
        wav_path = segs_dir / f"line_{i:02d}.wav"
        gTTS(text=ln["text"], lang="hi", slow=False).save(str(mp3_path))
        _run(["ffmpeg", "-y", "-v", "error", "-i", str(mp3_path), "-ar", str(sr), "-ac", "1", str(wav_path)])
        with wave.open(str(wav_path), "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
        dur = len(pcm) / sr
        lines_out.append({"i": i, "text": ln["text"], "start": round(t, 3), "end": round(t + dur, 3)})
        chunks.append(pcm)
        t += dur
        gap = 0.18
        chunks.append(np.zeros(int(gap * sr), dtype=np.int16))
        t += gap

    full = np.concatenate(chunks)
    with wave.open(str(proj / "data/narration.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(full.tobytes())

    (proj / "data/lines.json").write_text(
        json.dumps({"duration": round(t, 3), "voice": "gtts:hi", "speed": 1.0, "lines": lines_out}, ensure_ascii=False, indent=1),
        encoding="utf-8",
    )
    _write_env_json(proj, full, sr)


def _synthesize_cloud_tts(proj: Path, lines: list[dict]) -> None:
    try:
        _run([sys.executable, str(SCRIPTS_DIR / "voice.py"), str(proj)])
    except subprocess.CalledProcessError:
        print("edge-tts failed, falling back to gTTS (hi)...", flush=True)
        _synthesize_gtts(proj, lines)


def _write_env_json(proj: Path, pcm: np.ndarray, sr: int) -> None:
    raw = pcm.astype(np.float32) / 32768.0
    dt = 0.05
    step = int(sr * dt)
    env = [round(float(np.sqrt(np.mean(raw[j:j + step] ** 2)) * 3.2), 3) for j in range(0, len(raw), step)]
    (proj / "data/env.json").write_text(json.dumps({"dt": dt, "env": env}), encoding="utf-8")


_CHAR_SPECS = {
    "krishna": "{ skin: '#4A90E2', hair: 'krishna', forehead: 'vaishnava', neck: 'garland', outfit: 'pitambar', bodyCol: '#F1C40F', sashCol: '#C0392B', aura: 'rgba(93,169,233,0.42)' }",
    "vishnu": "{ skin: '#4A90E2', hair: 'crown', forehead: 'vaishnava', neck: 'garland', outfit: 'pitambar', bodyCol: '#F1C40F', sashCol: '#C0392B', aura: 'rgba(93,169,233,0.42)' }",
    "shiva": "{ skin: '#D6EAF8', hair: 'jata', crescent: true, forehead: 'tripundra', neck: 'rudraksha', snake: true, outfit: 'tiger', bodyCol: '#D35400', sashCol: '#F39C12', aura: 'rgba(214,234,248,0.42)' }",
    "brahma": "{ skin: '#F5CBA7', hair: 'crown', heads: 4, beard: true, forehead: 'tilak', neck: 'garland', outfit: 'royal', bodyCol: '#E67E22', sashCol: '#F1C40F', aura: 'rgba(255,215,100,0.40)' }",
    "hanuman": "{ skin: '#E67E22', hair: 'crown', mustache: true, forehead: 'tilak', neck: 'garland', outfit: 'dhoti', bodyCol: '#D35400', sashCol: '#F1C40F', aura: 'rgba(255,160,60,0.40)' }",
    "ram": "{ skin: '#5DA9E9', hair: 'crown', forehead: 'vaishnava', neck: 'garland', outfit: 'dhoti', bodyCol: '#F1C40F', sashCol: '#E67E22', aura: 'rgba(93,169,233,0.38)' }",
    "arjun": "{ skin: '#E8B89A', hair: 'crown', mustache: true, forehead: 'tilak', neck: 'garland', outfit: 'armor', bodyCol: '#1E8449', sashCol: '#F1C40F' }",
    "duryodhan": "{ skin: '#E0AC8B', hair: 'crown', mustache: true, forehead: 'tilak', neck: 'garland', outfit: 'armor', bodyCol: '#922B21', sashCol: '#F1C40F' }",
    "karna": "{ skin: '#E0AC8B', hair: 'crown', mustache: true, forehead: 'tilak', neck: 'garland', outfit: 'armor', bodyCol: '#D4AC0D', sashCol: '#C0392B' }",
    "asura": "{ skin: '#689F38', species: 'asura', outfit: 'armor', bodyCol: '#8E24AA', sashCol: '#F1C40F' }",
    "rishi": "{ skin: '#D4B499', hair: 'jata', beard: true, mustache: true, forehead: 'tripundra', neck: 'rudraksha', outfit: 'dhoti', bodyCol: '#D35400', sashCol: '#F39C12' }",
    "devi": "{ skin: '#F5CBA7', hair: 'crown', gender: 'female', forehead: 'tilak', neck: 'garland', outfit: 'dhoti', bodyCol: '#C0392B', sashCol: '#F1C40F', aura: 'rgba(255,220,120,0.38)' }",
}

_CHAR_PROPS = {
    "krishna": "flute", "vishnu": "chakra", "shiva": "trishul", "brahma": "kamandalu",
    "hanuman": "mace", "ram": "bow", "arjun": "bow", "duryodhan": "mace",
    "karna": "bow", "asura": "mace", "rishi": "kamandalu", "devi": "lotus",
}

_CHAR_KEYWORDS = [
    ("krishna", ("कृष्ण", "कान्हा", "माधव", "गोपाल", "krishna", "govardhan")),
    ("vishnu", ("विष्णु", "नारायण", "हरि", "vishnu", "narayan")),
    ("shiva", ("शिव", "महादेव", "भोलेनाथ", "शंकर", "रुद्र", "काल भैरव", "shiva", "mahadev")),
    ("brahma", ("ब्रह्मा", "brahma")),
    ("hanuman", ("हनुमान", "बजरंगबली", "hanuman")),
    ("ram", ("राम", "श्रीराम", "ram")),
    ("arjun", ("अर्जुन", "पांडव", "arjun")),
    ("duryodhan", ("दुर्योधन", "कौरव", "duryodhan")),
    ("karna", ("कर्ण", "karna")),
    ("asura", ("असुर", "राक्षस", "रावण", "कुंभकर्ण", "कंस", "दैत्य", "asura", "ravana")),
    ("rishi", ("ऋषि", "मुनि", "नारद", "अत्रि", "वाल्मीकि", "साधु", "ब्राह्मण", "rishi", "narad", "sage")),
    ("devi", ("माता", "देवी", "लक्ष्मी", "सरस्वती", "पार्वती", "सीता", "अनुसूया", "द्रौपदी", "राधा", "devi", "mata", "goddess")),
]


def _detect_scene(text: str, prev_chars: list[str]) -> tuple[list[str], str, bool]:
    low = text.lower()
    found: list[str] = []
    for cname, kws in _CHAR_KEYWORDS:
        if any(kw in low for kw in kws):
            found.append(cname)
        if len(found) == 2:
            break
    if not found:
        found = prev_chars[:] if prev_chars else ["vishnu"]
    wrath = any(w in low for w in ("युद्ध", "क्रोध", "श्राप", "राक्षस", "असुर", "भयंकर", "war", "curse", "battle"))
    if wrath:
        mood = "wrath"
    elif any(w in low for w in ("कैलाश", "पर्वत", "हिमालय", "kailash", "mountain")):
        mood = "kailash"
    elif any(w in low for w in ("वन", "जंगल", "आश्रम", "पृथ्वी", "forest", "ashram", "earth")):
        mood = "earth"
    elif any(w in low for w in ("स्वर्ग", "महल", "द्वारका", "सभा", "palace", "swarga", "kingdom")):
        mood = "palace"
    else:
        mood = "cosmic"
    return found, mood, wrath


def _build_generic_shots_js(proj: Path, style: str, lines: list[dict]) -> None:
    """Write a story-aware animated shots.js for god-video, maya-tales, story-cast, or movie-cast."""
    cast_defs = "\n".join(f"  const {k} = {v};" for k, v in _CHAR_SPECS.items())
    prev_chars = ["vishnu"]

    if style == "sanatan-pro":
        pro_map = {
            "shiva": ("shiva", "trishul"),
            "vishnu": ("ram", "bow"),
            "krishna": ("krishna", "none"),
            "hanuman": ("hanuman", "gada"),
            "ram": ("ram", "bow"),
            "brahma": ("valmiki", "none"),
            "rishi": ("valmiki", "none"),
            "asura": ("tarakasur", "gada"),
            "deva": ("kamdev", "bow_flower"),
            "devi": ("kamdev", "none"),
        }
        shot_blocks = []
        for i, ln in enumerate(lines):
            chars, mood, wrath = _detect_scene(ln["text"], prev_chars)
            prev_chars = chars
            at_expr = "0" if i == 0 else f"cut({i})"
            label = ln["text"][:28].replace("'", "")
            bg_mood = "battlefield" if wrath or mood == "wrath" else ("forest" if mood == "earth" else ("sunrise" if i == len(lines) - 1 else "kailash"))
            hdr = f"G.hookBadge('{label}', '#C92A2A', 215);" if i == 0 else f"G.beatHeader('{label}', '#FFD43B');"
            if len(chars) >= 2:
                c1, p1 = pro_map.get(chars[0], ("shiva", "trishul"))
                c2, p2 = pro_map.get(chars[1], ("hanuman", "gada"))
                char_draw = (
                    f"P.character(P.CAST.{c1}, {{ x: 300, y: 1290, s: 1.14, dir: 1, armL: [-25, 10], armR: [35, -15], holdR: '{p1}', mouth: mouthOf(t), blink: blinkAt(t), t }});\n"
                    f"        P.character(P.CAST.{c2}, {{ x: 780, y: 1290, s: 1.14, dir: -1, armL: [-25, 10], armR: [35, -15], holdR: '{p2}', mouth: mouthOf(t), blink: blinkAt(t), t }});"
                )
                if wrath:
                    char_draw += "\n        P.thirdEyeBeam(300, 885, 780, 980, eo(seg(lt, 0.1, 0.8)), t);"
            else:
                c1, p1 = pro_map.get(chars[0], ("shiva", "trishul"))
                te = "true" if wrath and c1 == "shiva" else "false"
                sc, cy = (1.46, 1380) if (i == 0 or wrath) else (1.26, 1295)
                char_draw = f"P.character(P.CAST.{c1}, {{ x: 540, y: {cy}, s: {sc}, dir: 1, thirdEyeOpen: {te}, armL: [-28, 12], armR: [35, -15], holdR: '{p1}', mouth: mouthOf(t), blink: blinkAt(t), t }});"
            cta = "G.commentCta('हर हर महादेव 🙏', '', 560);" if i == len(lines) - 1 else ""
            shot_blocks.append(
                f"    {{ id: 'S{i:02d}', at: {at_expr}, cam: [540, 865], zoom: 0.10, note: 'pro line {i}',\n"
                f"      draw(lt, d, t) {{\n"
                f"        P.proBg(t, {{ mood: '{bg_mood}', embers: true, rays: true, lightning: {'true' if wrath else 'false'} }});\n"
                f"        {hdr}\n"
                f"        {char_draw}\n"
                f"        {cta}\n"
                f"      }} }}"
            )
        joined = ",\n".join(shot_blocks)
        shots_js = f"""// Story-aware auto-generated sanatan-pro shots
import {{ seg, eo }} from './core/lib.js';
import {{ L }} from './core/timing.js';
import * as P from './core/pro_kit.js';
import * as G from './core/god_kit.js';

function amp(t) {{
  const e = window.ENV;
  if (!e || !e.env || !e.env.length) return 0;
  const idx = Math.min(e.env.length - 1, Math.max(0, Math.floor(t / e.dt)));
  return e.env[idx];
}}
const mouthOf = (t) => (amp(t) > 0.22 ? 'o' : 'smile');
const blinkAt = (t) => ((t % 3.5) > 3.35 ? 1 : 0);

export function buildShots() {{
  const cut = (i) => Math.max(0, L(i) - 0.08);
  const cues = [{{ t: 0.08, type: 'sparkle', gain: 0.75, dur: 0.45 }}];
  const shots = [
{joined}
  ];
  return {{ shots, cues }};
}}
"""
        (proj / "src/shots.js").write_text(shots_js, encoding="utf-8")
        return

    if style == "god-video":
        shot_blocks = []
        for i, ln in enumerate(lines):
            chars, mood, wrath = _detect_scene(ln["text"], prev_chars)
            prev_chars = chars
            at_expr = "0" if i == 0 else f"cut({i})"
            label = ln["text"][:28].replace("'", "")
            bg_mood = "wrath" if mood == "wrath" else ("earth" if mood == "earth" else "cosmic")
            kailash = "true" if mood == "kailash" else "false"
            hill = "true" if mood == "earth" else "false"
            palace = "true" if mood == "palace" else "false"
            hdr = f"G.chapterTitle('महागाथा', 'अध्याय 01', '', 180);" if i == 0 else f"G.beatHeader('{label}', '#FFD43B');"
            if len(chars) >= 2:
                c1, c2 = chars[0], chars[1]
                p1 = _CHAR_PROPS.get(c1, "lotus")
                p2 = _CHAR_PROPS.get(c2, "trishul")
                char_draw = (
                    f"K.character({{ ...{c1}, cloud: {str(mood in ('cosmic', 'wrath')).lower()} }}, {{ x: 320, y: 1120, s: 0.96, dir: 1, holdR: '{p1}', mouth: mouthOf(t), blink: blinkAt(t), t }});\n"
                    f"        K.character({{ ...{c2}, cloud: {str(mood in ('cosmic', 'wrath')).lower()} }}, {{ x: 760, y: 1120, s: 0.96, dir: -1, holdR: '{p2}', mouth: mouthOf(t), blink: blinkAt(t), t }});"
                )
                if wrath:
                    char_draw += "\n        G.curseBeam(410, 950, 670, 950, t, '#FF5277');"
            else:
                c1 = chars[0]
                p1 = _CHAR_PROPS.get(c1, "lotus")
                char_draw = f"K.character({{ ...{c1}, cloud: {str(mood in ('cosmic', 'wrath')).lower()} }}, {{ x: 540, y: 1120, s: 1.04, dir: 1, holdR: '{p1}', mouth: mouthOf(t), blink: blinkAt(t), t }});"
            if "शिवलिंग" in ln["text"]:
                char_draw += "\n        G.shivling(730, 1180, 5, t);"
            cta = "G.commentCta('हर हर महादेव', '', 480);" if i == len(lines) - 1 else ""
            shot_blocks.append(
                f"    {{ id: 'S{i:02d}', at: {at_expr}, cam: [540, 860], zoom: 0.08, note: 'line {i}',\n"
                f"      draw(lt, d, t) {{\n"
                f"        G.cosmicBg(t, {{ mood: '{bg_mood}', kailash: {kailash}, hill: {hill}, palace: {palace}, rays: true }});\n"
                f"        {hdr}\n"
                f"        {char_draw}\n"
                f"        {cta}\n"
                f"      }} }}"
            )
        joined = ",\n".join(shot_blocks)
        shots_js = f"""// Story-aware auto-generated god-video shots
import {{ L }} from './core/timing.js';
import * as K from './core/kit.js';
import * as G from './core/god_kit.js';

function amp(t) {{
  const e = window.ENV;
  if (!e || !e.env || !e.env.length) return 0;
  const idx = Math.min(e.env.length - 1, Math.max(0, Math.floor(t / e.dt)));
  return e.env[idx];
}}
const mouthOf = (t) => (amp(t) > 0.22 ? 'o' : 'smile');
const blinkAt = (t) => ((t % 3.5) > 3.35 ? 1 : 0);

export function buildShots() {{
{cast_defs}
  const cut = (i) => Math.max(0, L(i) - 0.06);
  const cues = [{{ t: 0.08, type: 'sparkle', gain: 0.75, dur: 0.45 }}];
  const shots = [
{joined}
  ];
  return {{ shots, cues }};
}}
"""
        (proj / "src/shots.js").write_text(shots_js, encoding="utf-8")
        return

    if style == "maya-tales":
        shot_blocks = []
        for i, ln in enumerate(lines):
            chars, mood, _ = _detect_scene(ln["text"], prev_chars)
            prev_chars = chars
            at_expr = "0" if i == 0 else f"cut({i})"
            label = ln["text"][:28].replace("'", "")
            stage = "M.ashramStage(t);" if mood == "earth" else f"M.templeStage(t, {{ mood: '{'palace' if mood == 'palace' else 'night'}', pillars: true, rays: true }});"
            plaque = f"M.titlePlaque('SANATAN TALES', '{label}', 460);" if i == 0 else ""
            if len(chars) >= 2:
                c1, c2 = chars[0], chars[1]
                p1 = _CHAR_PROPS.get(c1, "kamandalu")
                p2 = _CHAR_PROPS.get(c2, "trishul")
                char_draw = (
                    f"K.character({c1}, {{ x: 310, y: 1455, s: 0.90, dir: 1, holdR: '{p1}', mouth: mouthOf(t), blink: blinkAt(t), t }});\n"
                    f"        K.character({c2}, {{ x: 770, y: 1455, s: 0.90, dir: -1, holdR: '{p2}', mouth: mouthOf(t), blink: blinkAt(t), t }});"
                )
            else:
                c1 = chars[0]
                p1 = _CHAR_PROPS.get(c1, "trishul")
                char_draw = f"K.character({c1}, {{ x: 540, y: 1455, s: 0.96, dir: 1, holdR: '{p1}', mouth: mouthOf(t), blink: blinkAt(t), t }});"
            shot_blocks.append(
                f"    {{ id: 'S{i:02d}', at: {at_expr}, cam: [540, 860], zoom: 0.05, note: 'line {i}',\n"
                f"      draw(lt, d, t) {{\n"
                f"        {stage}\n"
                f"        {plaque}\n"
                f"        {char_draw}\n"
                f"      }} }}"
            )
        joined = ",\n".join(shot_blocks)
        shots_js = f"""// Story-aware auto-generated maya-tales shots
import {{ L }} from './core/timing.js';
import * as K from './core/kit.js';
import * as M from './core/maya_kit.js';

function amp(t) {{
  const e = window.ENV;
  if (!e || !e.env || !e.env.length) return 0;
  const idx = Math.min(e.env.length - 1, Math.max(0, Math.floor(t / e.dt)));
  return e.env[idx];
}}
const mouthOf = (t) => (amp(t) > 0.22 ? 'o' : 'smile');
const blinkAt = (t) => ((t % 3.5) > 3.35 ? 1 : 0);

export function buildShots() {{
{cast_defs}
  const cut = (i) => Math.max(0, L(i) - 0.06);
  const cues = [{{ t: 0.08, type: 'sparkle', gain: 0.75, dur: 0.45 }}];
  const shots = [
{joined}
  ];
  return {{ shots, cues }};
}}
"""
        (proj / "src/shots.js").write_text(shots_js, encoding="utf-8")
        return

    is_movie = style == "movie-cast"
    cx, cy = (960, 790) if is_movie else (540, 1170)
    cam_x, cam_y = (960, 540) if is_movie else (540, 850)
    pill_y = 140 if is_movie else 215
    s_scale = 1.05 if is_movie else 1.15

    shot_blocks = []
    for i, ln in enumerate(lines):
        at_expr = "0" if i == 0 else f"cut({i})"
        label = ln["text"][:34].replace("'", "")
        bg = "K.kailashBg(t, { dusk: false })" if i % 2 == 0 else "K.kailashBg(t, { dusk: true })"
        pose = (
            f"{{ x: {cx}, y: {cy}, s: {s_scale}, armL: [-50, -115], armR: [55, 95], holdR: 'trishul', "
            "eyes: 'calm', mouth: mouthOf(t), blink: blinkAt(t), t }"
        )
        shot_blocks.append(
            f"    {{ id: 'S{i:02d}', at: {at_expr}, cam: [{cam_x}, {cam_y}], zoom: 0.12, note: 'line {i}',\n"
            f"      draw(lt, d, t) {{\n"
            f"        {bg};\n"
            f"        K.character(hero, {pose});\n"
            f"        K.pill('{label}', {cam_x}, {pill_y}, '#F5A623', '#16141A', 1.05);\n"
            f"      }} }}"
        )

    joined_shots = ",\n".join(shot_blocks)
    shots_js = f"""// Auto-generated {style} shots
import {{ clamp }} from './core/lib.js';
import {{ L }} from './core/timing.js';
import * as K from './core/kit.js';

function amp(t) {{
  const e = window.ENV;
  if (!e || !e.env || !e.env.length) return 0;
  const idx = Math.min(e.env.length - 1, Math.max(0, Math.floor(t / e.dt)));
  return e.env[idx];
}}

const mouthOf = (t) => (amp(t) > 0.22 ? 'o' : 'smile');
const blinkAt = (t) => ((t % 3.5) > 3.35 ? 1 : 0);

export function buildShots() {{
  const hero = {{ skin: '#85B8E6', hair: 'jata', crescent: true, forehead: 'tripundra', neck: 'rudraksha', snake: true, throatGlow: '#3D92E6', outfit: 'tiger', aura: 'rgba(100,181,246,0.36)' }};
  const cut = (i) => Math.max(0, L(i) - 0.08);
  const cues = [];
  const shots = [
{joined_shots}
  ];
  return {{ shots, cues }};
}}
"""
    (proj / "src/shots.js").write_text(shots_js, encoding="utf-8")


def generate_video(cfg: JobConfig, progress_cb=None) -> tuple[Path, dict]:
    def log(msg: str):
        if progress_cb:
            progress_cb(msg)
        print(msg, flush=True)

    style = cfg.style if cfg.style in ("sanatan-pro", "god-video", "maya-tales", "story-cast", "movie-cast") else "sanatan-pro"
    style_ex = STYLES_DIR / style / "example"
    if not style_ex.exists():
        raise RuntimeError(f"Style template not found: {style_ex}")

    job_id = f"job-{int(time.time())}-{uuid.uuid4().hex[:5]}"
    proj = WORK_BASE / job_id
    proj.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(style_ex, proj, ignore=shutil.ignore_patterns("node_modules", "renders", "review", "data"))
    (proj / "data").mkdir(exist_ok=True)
    (proj / "review").mkdir(exist_ok=True)
    (proj / "renders").mkdir(exist_ok=True)

    # Share node_modules if available locally to avoid npm install per job
    shared_nm = Path.home() / "faceless-shorts" / "shiva-mantra-ig" / "node_modules"
    if shared_nm.exists() and not (proj / "node_modules").exists():
        if os.name == "nt":
            subprocess.run(["cmd", "/c", "mklink", "/J", str(proj / "node_modules"), str(shared_nm)], check=False)
        else:
            os.symlink(shared_nm, proj / "node_modules")

    # 1. Handle optional reference link or audio attachment
    ref_audio_local: Path | None = None
    if cfg.audio_path and Path(cfg.audio_path).exists():
        ref_audio_local = proj / "data/ref_input.mp3"
        shutil.copy2(cfg.audio_path, ref_audio_local)
    elif cfg.reference_url:
        log("Downloading reference audio...")
        ref_audio_local = _download_audio_from_url(cfg.reference_url, proj / "data/ref_input.mp3")

    # 2. Resolve script text (if ref_audio_local exists and no explicit script, transcribe it!)
    raw_text = cfg.script_or_topic.strip()
    if cfg.voice_mode == "audio-file" and ref_audio_local:
        log("Using provided audio directly (Google Drive / file)...")
        _run(["ffmpeg", "-y", "-v", "error", "-i", str(ref_audio_local), "-ar", "24000", "-ac", "1", str(proj / "data/narration.wav")])
        with wave.open(str(proj / "data/narration.wav"), "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
            _write_env_json(proj, pcm, w.getframerate())
        lines = _align_direct_audio(proj, proj / "data/narration.wav")
        raw_text = " ".join(l["text"] for l in lines)
        script_obj = {"voice": "direct-audio", "speed": 1.0, "music": cfg.music or "bed", "watermark": cfg.watermark, "lines": lines}
        (proj / "script.json").write_text(json.dumps(script_obj, ensure_ascii=False, indent=2), encoding="utf-8")
    else:
        if not raw_text and ref_audio_local:
            log("Transcribing reference reel audio...")
            raw_text = _transcribe_hindi(ref_audio_local)
        if len(raw_text.split()) < 14:
            expanded = _expand_topic_with_gemini(raw_text)
            if expanded:
                raw_text = expanded
            else:
                raw_text = (
                    f"क्या आप जानते हैं, {raw_text} के पीछे का सबसे बड़ा रहस्य क्या है? "
                    "शास्त्रों में इसके बारे में एक अद्भुत कथा बताई गई है। "
                    "सच्ची श्रद्धा से इसे सुनने और समझने से जीवन में सकारात्मक ऊर्जा आती है। "
                    "कमेंट में हर हर महादेव लिखें और चैनल को सब्सक्राइब करें!"
                )
        lines = _split_lines(raw_text)
        has_devanagari = any("\u0900" <= ch <= "\u097f" for ch in raw_text)
        tts_voice = "hi-IN-MadhurNeural" if has_devanagari else "en-US-AndrewNeural"
        script_obj = {
            "voice": tts_voice,
            "speed": 1.0,
            "pitch": "-4Hz" if has_devanagari else "0Hz",
            "music": cfg.music or "bed",
            "watermark": cfg.watermark,
            "lines": lines,
        }
        (proj / "script.json").write_text(json.dumps(script_obj, ensure_ascii=False, indent=2), encoding="utf-8")
        log(f"Generating fresh copyright-free AI voiceover ({tts_voice})...")
        _synthesize_cloud_tts(proj, lines)
        _run([sys.executable, str(SCRIPTS_DIR / "words.py"), str(proj)])

    # 4. Build shots & render
    _build_generic_shots_js(proj, style, lines)
    log("Checking shots, mixing audio, and rendering MP4...")
    _run(["node", "tools/capture.mjs", "check"], cwd=proj)
    _run(["node", "tools/capture.mjs", "cues"], cwd=proj)
    _run([sys.executable, "tools/mix.py", "."], cwd=proj)
    out_mp4 = proj / "renders/output.mp4"
    _run(["node", "tools/capture.mjs", "video", str(out_mp4)], cwd=proj)

    meta = {
        "title": f"{lines[0]['text'][:70]} #shorts",
        "description": f"{raw_text}\n\nकमेंट में अपनी राय लिखें और {cfg.watermark} को Subscribe करें!",
        "hashtags": "#shorts #sanatandharma #hindishorts #sanatanstories987 #hindistories",
    }
    return out_mp4, meta
