"""One-time helper to authorize @SanatanStories987 and print GitHub Secrets for YouTube auto-upload.

Usage:
  pip install google-auth-oauthlib
  python bot/youtube_auth_helper.py path/to/client_secret.json
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from google_auth_oauthlib.flow import InstalledAppFlow

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: python bot/youtube_auth_helper.py <client_secret.json>")
        sys.exit(1)
    secret_file = Path(sys.argv[1])
    flow = InstalledAppFlow.from_client_secrets_file(str(secret_file), SCOPES)
    creds = flow.run_local_server(port=0, access_type="offline", prompt="consent")
    raw = json.loads(secret_file.read_text(encoding="utf-8"))
    cfg = raw.get("installed") or raw.get("web") or {}
    print("\n=== COPY THESE 3 VALUES INTO GITHUB REPO SECRETS ===")
    print(f"YOUTUBE_CLIENT_ID     = {cfg.get('client_id', creds.client_id)}")
    print(f"YOUTUBE_CLIENT_SECRET = {cfg.get('client_secret', creds.client_secret)}")
    print(f"YOUTUBE_REFRESH_TOKEN = {creds.refresh_token}")


if __name__ == "__main__":
    main()
