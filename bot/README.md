# Phone Automation Guide (Telegram Bot & GitHub Actions)

## Option 1: Telegram Bot on Your PC (Best for VoiceStudio Cloned Voice)

1. Open `@BotFather` on Telegram → send `/newbot` → copy your **BOT_TOKEN**.
2. Open `@userinfobot` on Telegram → copy your numeric **CHAT_ID**.
3. Make sure `VoiceStudio.exe` is running (`http://127.0.0.1:3900`).
4. In PowerShell, start the bot:

```powershell
$env:TELEGRAM_BOT_TOKEN = "YOUR_BOT_TOKEN"
$env:TELEGRAM_CHAT_ID   = "YOUR_CHAT_ID"
# Optional: $env:GEMINI_API_KEY = "YOUR_GEMINI_KEY"
C:\Users\iamvi\.faceless-shorts\venv\Scripts\python.exe "c:\Users\iamvi\OneDrive\Desktop\Animated Short reel\faceless-shorts\bot\telegram_bot.py"
```

5. On your phone in Telegram, send `/new` to your bot and pick:
   - **Design**: `story-cast` (9:16) or `movie-cast` (16:9)
   - **Voice**: `VoiceStudio (Sanatan v4)`, `Edge-TTS (MadhurNeural)`, `Clone from Link/Audio`, or `Use Reference Audio Directly`
   - **Music**: `bed`, `tension`, or `none`
   - **Reference Link / Audio** *(or Skip)*
   - **Topic / Script** → Bot renders the MP4 and sends it back to your phone!

---

## Option 2: GitHub Actions (Run from GitHub Mobile App)

1. Push the `faceless-shorts` folder to a **Private GitHub Repository**.
2. Go to **Repo → Settings → Secrets and variables → Actions** and add:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`
   - *(Optional)* `GEMINI_API_KEY`
3. In the **GitHub App** on your phone: **Actions → Generate Sanatan Video → Run workflow**, fill in `style`, `voice_mode`, `music`, `voice_or_ref_link`, `script_or_topic`, and `runner` (`ubuntu-latest` for cloud `edge-tts`, or `self-hosted` for your PC `VoiceStudio`).
