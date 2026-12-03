"""CLI entrypoint for GitHub Actions or local batch runs."""
from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pipeline import JobConfig, generate_video  # noqa: E402
from telegram_bot import tg_call, tg_send_video  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--style", default="story-cast", choices=["story-cast", "movie-cast"])
    ap.add_argument("--voice-mode", default="edge-tts", choices=["voicestudio", "edge-tts", "clone-link", "audio-file"])
    ap.add_argument("--music", default="bed", choices=["bed", "tension", "none"])
    ap.add_argument("--ref-url", default="")
    ap.add_argument("--script", default="")
    args = ap.parse_args()

    cfg = JobConfig(
        style=args.style,
        voice_mode=args.voice_mode,
        music=args.music,
        reference_url=args.ref_url.strip(),
        script_or_topic=args.script.strip(),
    )
    mp4, meta = generate_video(cfg)
    print(f"RENDERED: {mp4}")

    out_dir = Path("renders_out")
    out_dir.mkdir(exist_ok=True)
    final_copy = out_dir / mp4.name
    final_copy.write_bytes(mp4.read_bytes())

    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    if token and chat_id:
        tg_send_video(chat_id, final_copy, f"✅ {meta['title']}\n\n{meta['hashtags']}")
        tg_call("sendMessage", {"chat_id": chat_id, "text": f"📝 Description:\n{meta['description']}"})


if __name__ == "__main__":
    main()
