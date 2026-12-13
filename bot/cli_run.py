"""CLI entrypoint for GitHub Actions phone workflow & local batch runs."""
from __future__ import annotations

import argparse
import datetime
import json
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pipeline import JobConfig, generate_video  # noqa: E402
from telegram_bot import tg_call, tg_send_video  # noqa: E402

DAILY_TRENDING_TOPICS = [
    "महादेव ने कामदेव को अपनी तीसरी आँख से भस्म क्यों किया?",
    "सुबह उठते ही बोलें ये 3 शक्तिशाली शिव मंत्र, जीवन बदल जाएगा!",
    "हनुमान जी ने सूर्य देव को एक छलांग में क्यों निगल लिया?",
    "महादेव को नीलकंठ क्यों कहा जाता है? समुद्र मंथन का रहस्य!",
    "श्रीकृष्ण ने महाभारत में सुदर्शन चक्र क्यों नहीं चलाया?",
    "रावण की मृत्यु के बाद उसकी सोने की लंका का क्या हुआ?",
    "रात को सोने से पहले बस 1 बार बोलें ये महामंत्र, हर डर दूर होगा!",
    "काल भैरव ने ब्रह्मा जी का 5वां सिर क्यों काटा? काशी का रहस्य!",
    "जब यमराज लेने आए प्राण, तो सामने खड़े हो गए हनुमान जी!",
    "महादेव के गले में लिपटे वासुकि नाग का असली रहस्य क्या है?",
    "हनुमान चालीसा पढ़ने के 3 नियम — 90% लोग करते हैं ये गलती!",
    "पांडवों की अंतिम यात्रा: स्वर्ग से पहले क्यों गिरे सभी पांडव?",
    "महाभारत के बाद भगवान श्रीकृष्ण को गांधारी ने क्या श्राप दिया?",
    "रावण इतना ज्ञानी होकर भी शिव जी से क्यों हार गया?",
    "शबरी के जूठे बेर श्रीराम ने क्यों खाए? सच्ची भक्ति की कहानी!",
    "शनिदेव ने हनुमान जी को कौन सा वचन दिया था? शनिवार विशेष!",
    "कर्ण की मृत्यु के समय श्रीकृष्ण ने उसकी परीक्षा क्यों ली?",
    "केदारनाथ का शिवलिंग बाकी सभी ज्योतिर्लिंगों से अलग क्यों है?",
    "जब श्रीराम और हनुमान जी के बीच खुद युद्ध होने वाला था!",
    "भगवान विष्णु के 10 अवतारों में सबसे शक्तिशाली अवतार कौन सा है?",
    "माता सीता ने लंका में रावण को एक तिनका दिखाकर क्या कहा था?",
]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--topic", default="auto-trending")
    ap.add_argument("--style", default="sanatan-pro", choices=["sanatan-pro", "god-video", "maya-tales", "story-cast", "movie-cast"])
    ap.add_argument("--audio-input", default="")
    ap.add_argument("--script", default="")
    ap.add_argument("--music", default="bed", choices=["bed", "tension", "none"])
    args = ap.parse_args()

    audio_in = args.audio_input.strip()
    script_in = args.script.strip()
    topic_in = args.topic.strip()
    if topic_in.lower() == "auto-trending" or not topic_in:
        idx = datetime.datetime.utcnow().timetuple().tm_yday % len(DAILY_TRENDING_TOPICS)
        topic_in = DAILY_TRENDING_TOPICS[idx]

    voice_mode = "edge-tts"
    audio_path = ""
    ref_url = ""

    if audio_in:
        if audio_in.startswith(("http://", "https://")):
            ref_url = audio_in
            low = audio_in.lower()
            # Google Drive / direct audio files -> use user's audio directly; Insta/YT -> transcribe & re-voice copyright-free
            if "drive.google.com" in low or low.endswith((".mp3", ".wav", ".m4a", ".ogg", ".aac")):
                voice_mode = "audio-file"
            else:
                voice_mode = "clone-link"
        else:
            p = Path(audio_in)
            if not p.exists():
                p = Path(__file__).resolve().parents[1] / audio_in
            if not p.exists():
                raise FileNotFoundError(f"Audio file not found in repo: {audio_in}")
            voice_mode = "audio-file"
            audio_path = str(p)

    # IMPORTANT: Only pass script_or_topic as explicit script if user provided script OR no audio link was given
    effective_script = script_in if script_in else ("" if audio_in else topic_in)

    cfg = JobConfig(
        style=args.style,
        voice_mode=voice_mode,
        music=args.music,
        reference_url=ref_url,
        audio_path=audio_path,
        script_or_topic=effective_script,
    )
    mp4, meta = generate_video(cfg)
    print(f"RENDERED: {mp4}")

    out_dir = Path("renders_out")
    out_dir.mkdir(exist_ok=True)
    final_copy = out_dir / mp4.name
    final_copy.write_bytes(mp4.read_bytes())
    (out_dir / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")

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
