# Movie Cast: 1920x1080 (16:9) widescreen long-form & movie style

Panoramic 16:9 (`1920x1080`, 30 fps) version of **Story Cast** designed for long-form YouTube videos, stories, and animated movies with custom look-alike characters (`"cast"` in `script.json`), right-side/shoulder weapon placement, golden-bordered live Hindi/English captions (`y = 945`), and top-right watermark (`@sanatanstories987`).

## 1. Format
- **1920x1080, 30 fps, any duration** (short clips to multi-minute movies).
- **Camera center:** `[960, 540]`. Keep characters around `y = 780..820` (`s = 0.8..1.1`) so top pills (`y = 140`) and bottom caption box (`y = 945`) never overlap faces.
- **Audio:** Supports both TTS (`voice.py`) and long custom audio tracks (`words.py <proj> --audio <file.mp3>`).
