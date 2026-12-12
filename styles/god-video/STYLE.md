# God-Video (Mahagatha Cosmic-Divine Infographic Style), 9:16

Analyzed frame-by-frame across 11 reference YouTube Shorts (`JEtL5MK7OJI`, `QmbkLzp-9dE`, `sxHL7ZesCnQ`, `BFxdc5TwGgY`, `inClz3IW38o`, `GzYe-Wb_ryM`, `i2vv-7bcoao`, `oC5D9ocg9VQ`, `Rd0afv95FJ4`, `JxFMZgxC0b4`, `8rgBR9D9kgo`).

## 1. Visual Grammar (Signature Elements)
- **Cosmic Starfield + Mood Gradients (`god_kit.cosmicBg`):**
  - `cosmic` (default): Deep indigo `#0D1028` → royal violet `#3A1D56` → `#1A1438` with drifting stars/bokeh.
  - `wrath`: Deep crimson `#2D0812` → `#6A1220` → `#18060B` for curses, Asuras, Kaliyug, fire.
  - `earth`: Cosmic starry sky + rolling green hills (`#2E7D32`), rounded trees, huts, optional Yamuna river.
  - `kailash`: Cosmic sky + sharp geometric snow-capped white/grey mountain peaks.
  - `palace`: Cosmic sky + golden fluted pillars, scalloped toran curtain, optional royal throne.
- **Top Header System:**
  - Opening (`0–4s`): `chapterTitle('महागाथा', 'अध्याय 01 • स्रोत: ...')`.
  - Per-beat header (`y = 165`): `beatHeader('धर्म के चार पैर')` — crisp 2–4 word gold/white topic title per story beat.
- **Chibi-Divine Character Renderer (`kit.js` `K.character`):**
  - Cute-divine chibi proportions (large expressive head, compact body, white cloud puff `cloud: true` for celestial scenes, `meditate: true` lotus padmasana).
  - Supports **4-headed Brahma** (`heads: 4`), **10-headed Ravana** (`heads: 10`), **Asuras** (`species: 'asura'` with horns & fangs), **Devis & Women** (`gender: 'female'` with full dark hair, bindi, eyelashes, saree + pallu), **Rishis** (`beard`, `mustache`, `hair: 'jata'`), **Shiva** (`crescent`, `snake`, `tiger`), **Vishnu/Krishna** (`krishna` peacock feather, `vaishnava` tilak, spinning `chakra`).
- **Infographic & VFX Helpers (`god_kit.js`):**
  - `curseBeam(x1, y1, x2, y2, t, col)` — glowing pink/gold lightning beam for curses/boons.
  - `nameTag` & `speechBubble` — clean character labels & dialogue bubbles.
  - `shivling(x, y, lotuses, t)`, `agniStambh(x, t)`, `calendarBadge`, `iconRow`, `commentCta(prompt, nextEp)`.
- **Captions (`captions.js`):**
  - Centered near bottom (`y = 1480`), bold white Devanagari text with soft dark outline/drop-shadow (no heavy box) and `#FFD43B` gold keyword highlights.

## 2. Format & Audio
- **1080×1920, 30 fps, 60–110 s** (supports `hi-IN-MadhurNeural` / `Edge-TTS` or custom voiceover).
- **Music:** `"bed"` (soft devotional/ambient drone) + `sparkle` / `whoosh` SFX cues on reveals & beams.
