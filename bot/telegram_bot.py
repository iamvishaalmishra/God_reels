"""Interactive Telegram Bot for Sanatan Stories video generation from phone.

Env vars required:
  TELEGRAM_BOT_TOKEN  - Token from @BotFather
  TELEGRAM_CHAT_ID    - Your numeric Telegram user/chat ID (from @userinfobot)

Optional env vars:
  GEMINI_API_KEY         - For expanding short topics into full Hindi scripts
  VOICESTUDIO_PROFILE_ID - Default VoiceStudio profile (default: c6443021)
"""
from __future__ import annotations

import json
import os
import sys
import threading
import urllib.request
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pipeline import JobConfig, generate_video  # noqa: E402

TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
ALLOWED_CHAT = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
API = f"https://api.telegram.org/bot{TOKEN}"

SESSIONS: dict[str, dict] = {}


def tg_call(method: str, payload: dict) -> dict:
    req = urllib.request.Request(
        f"{API}/{method}",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def tg_send_video(chat_id: str, video_path: Path, caption: str) -> None:
    boundary = f"----TgVideo{uuid.uuid4().hex}"
    data = video_path.read_bytes()
    parts = [
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"chat_id\"\r\n\r\n{chat_id}\r\n".encode("utf-8"),
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"caption\"\r\n\r\n{caption[:1020]}\r\n".encode("utf-8"),
        (
            f"--{boundary}\r\nContent-Disposition: form-data; name=\"video\"; filename=\"{video_path.name}\"\r\n"
            "Content-Type: video/mp4\r\n\r\n"
        ).encode("utf-8") + data + b"\r\n",
        f"--{boundary}--\r\n".encode("utf-8"),
    ]
    req = urllib.request.Request(
        f"{API}/sendVideo",
        data=b"".join(parts),
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=300) as r:
        r.read()


def tg_download_file(file_id: str, dest: Path) -> Path:
    info = tg_call("getFile", {"file_id": file_id})
    fpath = info["result"]["file_path"]
    url = f"https://api.telegram.org/file/bot{TOKEN}/{fpath}"
    dest.parent.mkdir(parents=True, exist_ok=True)
    urllib.request.urlretrieve(url, dest)
    return dest


def send_menu(chat_id: str, text: str, buttons: list[list[tuple[str, str]]]) -> None:
    kb = {"inline_keyboard": [[{"text": label, "callback_data": data} for label, data in row] for row in buttons]}
    tg_call("sendMessage", {"chat_id": chat_id, "text": text, "reply_markup": kb})


def start_wizard(chat_id: str) -> None:
    SESSIONS[chat_id] = {"step": "style", "cfg": JobConfig()}
    send_menu(
        chat_id,
        "Step 1/5 — Video Design / Style chunein:",
        [
            [("📱 Story-Cast (9:16 Shorts)", "style:story-cast")],
            [("🎬 Movie-Cast (16:9 Long)", "style:movie-cast")],
        ],
    )


def handle_callback(chat_id: str, data: str) -> None:
    sess = SESSIONS.get(chat_id)
    if not sess:
        start_wizard(chat_id)
        return
    cfg: JobConfig = sess["cfg"]

    if data.startswith("style:"):
        cfg.style = data.split(":", 1)[1]
        sess["step"] = "voice"
        send_menu(
            chat_id,
            "Step 2/5 — Voice option chunein:",
            [
                [("🎙️ VoiceStudio (Sanatan v4)", "voice:voicestudio")],
                [("⚡ Edge-TTS (MadhurNeural Fast)", "voice:edge-tts")],
                [("🔗 Clone from Link/Audio", "voice:clone-link")],
                [("🎧 Use Reference Audio Directly", "voice:audio-file")],
            ],
        )
    elif data.startswith("voice:"):
        cfg.voice_mode = data.split(":", 1)[1]
        sess["step"] = "music"
        send_menu(
            chat_id,
            "Step 3/5 — Background Music mood:",
            [
                [("✨ Devotional / Calm (bed)", "music:bed")],
                [("🔥 Dramatic / Battle (tension)", "music:tension")],
                [("🔇 No Music (none)", "music:none")],
            ],
        )
    elif data.startswith("music:"):
        cfg.music = data.split(":", 1)[1]
        sess["step"] = "ref"
        send_menu(
            chat_id,
            "Step 4/5 — Koi Instagram/YouTube/Audio link ya voice file bhejni hai? (Nahi toh Skip dabaein)",
            [[("⏭️ Skip Reference", "ref:skip")]],
        )
    elif data == "ref:skip":
        sess["step"] = "script"
        tg_call("sendMessage", {"chat_id": chat_id, "text": "Step 5/5 — Ab apna Topic ya poori Hindi Script bhejein:"})


def run_job_async(chat_id: str, cfg: JobConfig) -> None:
    def worker():
        try:
            tg_call("sendMessage", {"chat_id": chat_id, "text": f"⏳ Video generation start ho gaya ({cfg.style} · {cfg.voice_mode})..."})
            mp4, meta = generate_video(cfg, progress_cb=lambda m: tg_call("sendMessage", {"chat_id": chat_id, "text": f"📌 {m}"}))
            caption = f"✅ Ready!\n\nTitle: {meta['title']}\n\n{meta['hashtags']}"
            tg_send_video(chat_id, mp4, caption)
            tg_call("sendMessage", {"chat_id": chat_id, "text": f"📝 Description:\n{meta['description']}"})
        except Exception as exc:
            tg_call("sendMessage", {"chat_id": chat_id, "text": f"❌ Error: {exc}"})

    threading.Thread(target=worker, daemon=True).start()


def handle_message(msg: dict) -> None:
    chat_id = str(msg["chat"]["id"])
    if ALLOWED_CHAT and chat_id != ALLOWED_CHAT:
        return
    text = (msg.get("text") or "").strip()

    if text in ("/start", "/new"):
        start_wizard(chat_id)
        return
    if text == "/cancel":
        SESSIONS.pop(chat_id, None)
        tg_call("sendMessage", {"chat_id": chat_id, "text": "Cancelled. /new bhej kar dubara start karein."})
        return

    sess = SESSIONS.get(chat_id)
    if not sess:
        start_wizard(chat_id)
        return
    cfg: JobConfig = sess["cfg"]

    # Audio attachment from Telegram
    audio_obj = msg.get("audio") or msg.get("voice") or msg.get("document")
    if audio_obj and sess["step"] in ("ref", "script"):
        dest = Path.home() / "faceless-shorts" / "bot-uploads" / f"{uuid.uuid4().hex}.mp3"
        tg_download_file(audio_obj["file_id"], dest)
        cfg.audio_path = str(dest)
        if sess["step"] == "ref":
            sess["step"] = "script"
            tg_call("sendMessage", {"chat_id": chat_id, "text": "✅ Audio mil gayi! Ab Step 5/5 — Topic ya Script bhejein (ya 'auto' likhein):"})
            return

    if sess["step"] == "ref":
        if text.startswith("http"):
            cfg.reference_url = text
            sess["step"] = "script"
            tg_call("sendMessage", {"chat_id": chat_id, "text": "✅ Reference link save ho gaya! Ab Step 5/5 — Topic ya Script bhejein (ya 'auto' likhein):"})
        else:
            # User directly typed topic/script without skipping
            cfg.script_or_topic = text
            SESSIONS.pop(chat_id, None)
            run_job_async(chat_id, cfg)
        return

    if sess["step"] == "script":
        cfg.script_or_topic = "" if text.lower() == "auto" else text
        SESSIONS.pop(chat_id, None)
        run_job_async(chat_id, cfg)


def main() -> None:
    if not TOKEN:
        raise SystemExit("Set TELEGRAM_BOT_TOKEN environment variable first.")
    print("Sanatan Stories Telegram Bot running... Send /new on Telegram.")
    offset = 0
    while True:
        try:
            res = tg_call("getUpdates", {"offset": offset, "timeout": 25})
            for upd in res.get("result", []):
                offset = upd["update_id"] + 1
                if "callback_query" in upd:
                    cq = upd["callback_query"]
                    cid = str(cq["message"]["chat"]["id"])
                    if not ALLOWED_CHAT or cid == ALLOWED_CHAT:
                        tg_call("answerCallbackQuery", {"callback_query_id": cq["id"]})
                        handle_callback(cid, cq["data"])
                elif "message" in upd:
                    handle_message(upd["message"])
        except Exception as exc:
            print("Poll error:", exc, file=sys.stderr)


if __name__ == "__main__":
    main()
