# Story Cast: script-driven custom characters & mythic/story animation, 9:16

Rich, expressive, character-accurate 2D animation where every character's look—skin tone, hair/crown/jata, forehead marks, necklaces/serpents, outfits, weapons, and glows—is defined per-story in `script.json` `"cast"` and rendered by `K.character(spec, pose)`.
Example: `example/` = **शिव जी का गला नीला क्यों है? समुद्र मंथन का सच!** (35 s, 18 shots).

## 1. The look (rules)
- **Script-driven cast (`"cast"` in `script.json`).** Define each character's visual traits (`skin`, `hair`, `crescent`, `forehead`, `neck`, `snake`, `throatGlow`, `outfit`, `aura`) so historical, mythological, or fictional figures look unmistakably like themselves.
- **Layered backgrounds & atmospheric lighting.** Use gradient skies, distant peaks/horizons, animated water/mist, and glowing energy effects (`kailashBg`, `oceanChurnBg`, `throatCutaway`).
- **Camera always moving:** punch-in on every cut + slow drift (`zoom` 0.08–0.24). Keep key character faces and props above y 1250 so captions (y 1340–1500) never cover them.

## 2. Format
- **1080x1920, 30 fps, 25–45 s.** Supports both English and Hindi (`hm_omega` / `hf_alpha` with Devanagari captions).
- **One line = one shot = one cut** (`cut(i) = L(i) - 0.08`).
- **Music:** `"tension"` for dramatic/mythic stories, `"bed"` for lighter explainers.

## 3. Kit (`example/src/core/kit.js`, `import * as K`)
- `K.character(spec, pose)` — renders custom cast members with articulated 2-joint arms (`armL`, `armR`), held props (`'trishul' | 'bowl' | 'kalash' | 'mace'` or custom fn), expressions (`eyes`, `mouth`, `brow`), `blink`, `walk`, and `lean`.
- `K.kailashBg(t, { dusk })` · `K.oceanChurnBg(t, { churn, poison })` · `K.throatCutaway(t, progress)`
- `K.pill(text, x, y, bg, fg, scale)` · `K.warning(x, y, scale)`

## 4. QA pitfalls
- **Script `"cast"` missing or mismatched:** always provide fallback defaults in `shots.js` when reading `OP.script.cast`.
- **Devanagari captions:** keep `letterSpacing = '0px'` in `captions.js` so vowel signs (matras) render cleanly.
