"""CLI entrypoint for GitHub Actions phone workflow & local batch runs."""
from __future__ import annotations

import argparse
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pipeline import JobConfig, generate_video  # noqa: E402
from telegram_bot import tg_call, tg_send_video  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--topic", default="महादेव को भोलेनाथ क्यों कहा जाता है?")
    ap.add_argument("--style", default="god-video", choices=["god-video", "maya-tales", "story-cast", "movie-cast"])
    ap.add_argument("--audio-input", default="")
    ap.add_argument("--script", default="")
    ap.add_argument("--music", default="bed", choices=["bed", "tension", "none"])
    args = ap.parse_args()

    audio_in = args.audio_input.strip()
    script_in = args.script.strip()
    topic_in = args.topic.strip()

    voice_mode = "edge-tts"
    audio_path = ""
    ref_url = ""

    if audio_in:
        if audio_in.startswith(("http://", "https://")):
            voice_mode = "clone-link"
            ref_url = audio_in
        else:
            p = Path(audio_in)
            if not p.exists():
                p = Path(__file__).resolve().parents[1] / audio_in
            if not p.exists():
                raise FileNotFoundError(f"Audio file not found in repo: {audio_in}")
            voice_mode = "audio-file"
            audio_path = str(p)

    cfg = JobConfig(
        style=args.style,
        voice_mode=voice_mode,
        music=args.music,
        reference_url=ref_url,
        audio_path=audio_path,
        script_or_topic=script_in or topic_in,
    )
    mp4, meta = generate_video(cfg)
    print(f"RENDERED: {mp4}")

    out_dir = Path("renders_out")
    out_dir.mkdir(exist_ok=True)
    final_copy = out_dir / mp4.name
    final_copy.write_bytes(mp4.read_bytes())

    # Extract a crisp cover thumbnail from t=2.5s
    thumb = out_dir / f"{mp4.stem}_thumb.jpg"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-ss", "2.5", "-i", str(final_copy), "-frames:v", "1", "-q:v", "2", str(thumb)],
        check=False,
    )

    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    if token and chat_id:
        tg_send_video(chat_id, final_copy, f"✅ {meta['title']}\n\n{meta['hashtags']}")
        tg_call("sendMessage", {"chat_id": chat_id, "text": f"📝 Description:\n{meta['description']}"})


if __name__ == "__main__":
    main()
