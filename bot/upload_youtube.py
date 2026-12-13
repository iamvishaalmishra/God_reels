"""Upload rendered Short MP4 to YouTube via YouTube Data API v3 (GitHub Actions / Local)."""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload


def main() -> None:
    client_id = os.environ.get("YOUTUBE_CLIENT_ID", "").strip()
    client_secret = os.environ.get("YOUTUBE_CLIENT_SECRET", "").strip()
    refresh_token = os.environ.get("YOUTUBE_REFRESH_TOKEN", "").strip()
    privacy = os.environ.get("YOUTUBE_PRIVACY", "private").strip().lower()
    if privacy not in ("public", "private", "unlisted"):
        privacy = "private"

    if not (client_id and client_secret and refresh_token):
        print("YouTube secrets not configured (YOUTUBE_CLIENT_ID/SECRET/REFRESH_TOKEN); skipping YouTube upload.")
        return

    out_dir = Path("renders_out")
    mp4s = sorted(out_dir.glob("*.mp4"))
    if not mp4s:
        print("No MP4 found in renders_out/", file=sys.stderr)
        sys.exit(1)
    mp4 = mp4s[0]

    meta_path = out_dir / "meta.json"
    meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() else {}
    title = (meta.get("title") or mp4.stem)[:98]
    if "#shorts" not in title.lower():
        title = f"{title[:88]} #shorts"
    desc = meta.get("description") or f"{title}\n\n#shorts #sanatandharma #sanatanstories987"
    tags = meta.get("tags") or ["shorts", "sanatandharma", "hindumythology", "mahadev", "hanuman"]

    creds = Credentials(
        token=None,
        refresh_token=refresh_token,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=client_id,
        client_secret=client_secret,
        scopes=["https://www.googleapis.com/auth/youtube.upload"],
    )
    creds.refresh(Request())
    youtube = build("youtube", "v3", credentials=creds)

    body = {
        "snippet": {
            "title": title,
            "description": desc,
            "tags": tags[:15],
            "categoryId": "24",
            "defaultLanguage": "hi",
        },
        "status": {
            "privacyStatus": privacy,
            "selfDeclaredMadeForKids": False,
        },
    }

    media = MediaFileUpload(str(mp4), chunksize=-1, resumable=True, mimetype="video/mp4")
    req = youtube.videos().insert(part="snippet,status", body=body, media_body=media)
    resp = None
    while resp is None:
        status, resp = req.next_chunk()
        if status:
            print(f"Upload progress: {int(status.progress() * 100)}%")

    vid_id = resp.get("id")
    print(f"UPLOADED_YOUTUBE_URL: https://youtube.com/shorts/{vid_id} (privacy={privacy})")


if __name__ == "__main__":
    main()
