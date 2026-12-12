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
    ytdlp = shutil.which("yt-dlp") or "yt-dlp"
    tpl = str(out_mp3.with_suffix(".%(ext)s"))
    _run([ytdlp, "-x", "--audio-format", "mp3", "-o", tpl, url])
    if not out_mp3.exists():
        raise RuntimeError(f"yt-dlp did not produce {out_mp3}")
    return out_mp3


def _transcribe_hindi(audio_path: Path) -> str:
    from faster_whisper import WhisperModel
    model = WhisperModel("base", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(str(audio_path), language="hi")
    return " ".join(s.text.strip() for s in segs if s.text.strip())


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


def _build_generic_shots_js(proj: Path, style: str, lines: list[dict]) -> None:
    """Write a clean animated shots.js for god-video, maya-tales, story-cast, or movie-cast."""
    if style == "god-video":
        shot_blocks = []
        for i, ln in enumerate(lines):
            at_expr = "0" if i == 0 else f"cut({i})"
            label = ln["text"][:30].replace("'", "")
            mood = "wrath" if i % 4 == 1 else "cosmic"
            kailash = "true" if i % 4 == 2 else "false"
            hdr = f"G.chapterTitle('महागाथा', 'अध्याय 01', '', 180);" if i == 0 else f"G.beatHeader('{label}', '#FFD43B');"
            cta = "G.commentCta('हर हर महादेव', '', 500);" if i == len(lines) - 1 else ""
            shot_blocks.append(
                f"    {{ id: 'S{i:02d}', at: {at_expr}, cam: [540, 860], zoom: 0.08, note: 'line {i}',\n"
                f"      draw(lt, d, t) {{\n"
                f"        G.cosmicBg(t, {{ mood: '{mood}', kailash: {kailash}, rays: true }});\n"
                f"        {hdr}\n"
                f"        K.character(hero, {{ x: 540, y: 1120, s: 1.05, holdR: 'trishul', mouth: mouthOf(t), blink: blinkAt(t), t }});\n"
                f"        {cta}\n"
                f"      }} }}"
            )
        joined = ",\n".join(shot_blocks)
        shots_js = f"""// Auto-generated god-video shots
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
  const hero = {{ skin: '#D6EAF8', hair: 'jata', crescent: true, forehead: 'tripundra', snake: true, outfit: 'tiger', aura: 'rgba(214,234,248,0.42)', cloud: true }};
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
            at_expr = "0" if i == 0 else f"cut({i})"
            label = ln["text"][:28].replace("'", "")
            stage = "M.templeStage(t, { mood: 'palace', pillars: true, rays: true });" if i % 2 == 0 else "M.ashramStage(t);"
            plaque = f"M.titlePlaque('SANATAN TALES', '{label}', 460);" if i == 0 else ""
            shot_blocks.append(
                f"    {{ id: 'S{i:02d}', at: {at_expr}, cam: [540, 860], zoom: 0.05, note: 'line {i}',\n"
                f"      draw(lt, d, t) {{\n"
                f"        {stage}\n"
                f"        {plaque}\n"
                f"        K.character(hero, {{ x: 540, y: 1455, s: 0.96, holdR: 'trishul', mouth: mouthOf(t), blink: blinkAt(t), t }});\n"
                f"      }} }}"
            )
        joined = ",\n".join(shot_blocks)
        shots_js = f"""// Auto-generated maya-tales shots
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
  const hero = {{ skin: '#D6EAF8', hair: 'jata', crescent: true, forehead: 'tripundra', neck: 'rudraksha', snake: true, outfit: 'dhoti', bodyCol: '#D35400', sashCol: '#F39C12', aura: 'rgba(214,234,248,0.35)' }};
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

    style = cfg.style if cfg.style in ("god-video", "maya-tales", "story-cast", "movie-cast") else "god-video"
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

    # 2. Resolve script text
    raw_text = cfg.script_or_topic.strip()
    if not raw_text and ref_audio_local:
        log("Transcribing reference audio...")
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
    script_obj = {
        "voice": "hi-IN-MadhurNeural",
        "speed": 0.98,
        "pitch": "-6Hz",
        "music": cfg.music or "bed",
        "watermark": cfg.watermark,
        "lines": lines,
    }
    (proj / "script.json").write_text(json.dumps(script_obj, ensure_ascii=False, indent=2), encoding="utf-8")

    # 3. Synthesize / prepare audio
    voice_note = ""
    if cfg.voice_mode == "audio-file" and ref_audio_local:
        log("Using provided audio directly...")
        _run(["ffmpeg", "-y", "-v", "error", "-i", str(ref_audio_local), "-ar", "48000", "-ac", "1", str(proj / "data/narration.wav")])
        with wave.open(str(proj / "data/narration.wav"), "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
            _write_env_json(proj, pcm, w.getframerate())
        _run([sys.executable, str(SCRIPTS_DIR / "words.py"), "--audio", str(proj / "data/narration.wav"), str(proj)])
    elif cfg.voice_mode == "clone-link" and ref_audio_local:
        if _voicestudio_alive():
            log("Creating VoiceStudio clone profile from reference...")
            pid = _create_vs_profile_from_audio(ref_audio_local, "")
            log(f"Cloning {len(lines)} lines via VoiceStudio ({pid})...")
            _synthesize_voicestudio(proj, lines, pid)
            _run([sys.executable, str(SCRIPTS_DIR / "words.py"), str(proj)])
        else:
            voice_note = "⚠️ VoiceStudio (127.0.0.1:3900) band tha, isliye cloud Hindi TTS use kiya gaya."
            log(voice_note)
            _synthesize_cloud_tts(proj, lines)
            _run([sys.executable, str(SCRIPTS_DIR / "words.py"), str(proj)])
    elif cfg.voice_mode == "voicestudio":
        if _voicestudio_alive():
            log(f"Cloning {len(lines)} lines via VoiceStudio ({DEFAULT_VS_PROFILE})...")
            _synthesize_voicestudio(proj, lines, DEFAULT_VS_PROFILE)
            _run([sys.executable, str(SCRIPTS_DIR / "words.py"), str(proj)])
        else:
            voice_note = "⚠️ VoiceStudio (127.0.0.1:3900) band tha, isliye cloud Hindi TTS use kiya gaya."
            log(voice_note)
            _synthesize_cloud_tts(proj, lines)
            _run([sys.executable, str(SCRIPTS_DIR / "words.py"), str(proj)])
    else:
        log("Generating Hindi voiceover via edge-tts (with gTTS fallback)...")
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
