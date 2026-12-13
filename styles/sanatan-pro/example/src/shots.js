// Sanatan-Pro Shots: महादेव ने कामदेव को अपनी तीसरी आँख से भस्म क्यों किया?
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, circle } from './core/lib.js';
import { L } from './core/timing.js';
import * as P from './core/pro_kit.js';
import * as G from './core/god_kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);

  // S00 · HOOK: "आखिर महादेव ने कामदेव को अपनी तीसरी आँख से भस्म क्यों किया?"
  {
    const st = cut(0);
    add({
      id: 'S00', at: st, cam: [540, 860], zoom: 0.12,
      note: 'Hook: Fierce Mahadev with glowing Third Eye & Trishul on Kailash',
      draw(lt, d, t) {
        P.proBg(t, { mood: 'battlefield', embers: true, lightning: true });
        P.character(P.CAST.shiva, {
          x: 540, y: 1290, s: 1.32,
          eyes: 'wide', mouth: 'fierce', brow: -0.9, thirdEyeOpen: true,
          armL: [-28, 12], armR: [35, -15], holdR: 'trishul', t,
        });
        G.chapterTitle('महागाथा', 'त्रिनेत्र रहस्य', 'शिव पुराण', 180);
      },
    });
    cue(st + 0.05, 'whoosh');
    cue(st + 0.25, 'thud', { gain: 0.7 });
  }

  // S01 · "माता सती के बाद महादेव कई युगों तक गहरी समाधि में लीन हो गए थे।"
  {
    const st = cut(1);
    add({
      id: 'S01', at: st, cam: [540, 880], zoom: 0.08,
      note: 'Mahadev in deep Samadhi meditation on snowy Kailash',
      draw(lt, d, t) {
        P.proBg(t, { mood: 'kailash', embers: true, rays: true });
        P.character(P.CAST.shiva, {
          x: 540, y: 1300, s: 1.28,
          eyes: 'closed', mouth: 'serene',
          armL: [-28, -15], armR: [28, 15], holdL: 'trishul', t,
        });
        G.beatHeader('गहरी समाधि', '#74C0FC');
      },
    });
    cue(st, 'sparkle', { gain: 0.65 });
  }

  // S02 · "इधर तारकासुर का अंत सिर्फ शिव पुत्र के हाथों ही संभव था।"
  {
    const st = cut(2);
    add({
      id: 'S02', at: st, cam: [540, 860], zoom: 0.14,
      note: 'Fearsome Tarakasur towering in armor',
      draw(lt, d, t) {
        P.proBg(t, { mood: 'battlefield', embers: true, lightning: true });
        P.character(P.CAST.tarakasur, {
          x: 540, y: 1300, s: 1.32,
          eyes: 'wide', mouth: 'fierce', brow: -1.0,
          armL: [-32, 15], armR: [38, -15], holdR: 'gada', t,
        });
        G.beatHeader('तारकासुर का आतंक', '#FF6B6B');
      },
    });
    cue(st, 'thud', { gain: 0.8 });
  }

  // S03 · "तब देवताओं ने महादेव की तपस्या भंग करने के लिए कामदेव को कैलाश भेजा।"
  {
    const st = cut(3);
    add({
      id: 'S03', at: st, cam: [540, 880], zoom: 0.1,
      note: 'Kamdev arriving at Kailash with sugarcane bow',
      draw(lt, d, t) {
        P.proBg(t, { mood: 'forest', embers: true, rays: true });
        const glide = Math.sin(t * 2.5) * 14;
        P.character(P.CAST.kamdev, {
          x: 540, y: 1290 + glide, s: 1.22,
          eyes: 'calm', mouth: 'serene',
          armL: [-24, 10], armR: [38, -15], holdR: 'bow_flower', blink: blink(t), t,
        });
        G.beatHeader('कामदेव का आगमन', '#FFD43B');
      },
    });
    cue(st, 'whoosh');
  }

  // S04 · "कामदेव ने जैसे ही पुष्प बाण चलाया, महादेव का क्रोध भड़क उठा!"
  {
    const st = cut(4);
    add({
      id: 'S04', at: st, cam: [540, 860], zoom: 0.12,
      note: 'Kamdev shoots flower arrow, Mahadev awakens in fury',
      draw(lt, d, t) {
        P.proBg(t, { mood: 'battlefield', embers: true, lightning: true });
        P.character(P.CAST.kamdev, {
          x: 270, y: 1300, s: 1.05,
          eyes: 'wide', mouth: 'o',
          armL: [-20, 10], armR: [45, -10], holdR: 'bow_flower', t,
        });
        P.character(P.CAST.shiva, {
          x: 790, y: 1295, s: 1.15, dir: -1,
          eyes: 'wide', mouth: 'fierce', brow: -1.0, thirdEyeOpen: true,
          armL: [-25, 10], armR: [35, -15], holdR: 'trishul', t,
        });
        // Flying pink flower arrow
        const p = eio(seg(lt, 0.05, 0.55));
        if (p > 0 && p < 1) {
          const ax = lerp(370, 680, p);
          ctx.strokeStyle = '#FF4D8D'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(ax - 55, 1030); ctx.lineTo(ax, 1030); ctx.stroke();
          circle(ax, 1030, 12, '#FF85B3');
        }
      },
    });
    cue(st, 'whoosh');
    cue(st + 0.45, 'thud', { gain: 0.85 });
  }

  // S05 · "भोलेनाथ ने अपनी तीसरी आँख खोली और पल भर में कामदेव भस्म हो गए!"
  {
    const st = cut(5);
    add({
      id: 'S05', at: st, cam: [540, 850], zoom: 0.14,
      note: 'Mahadev Third Eye beam engulfs Kamdev in cosmic fire',
      draw(lt, d, t) {
        P.proBg(t, { mood: 'battlefield', embers: true, lightning: true });
        const beam = eo(seg(lt, 0.1, 0.75));
        P.character(P.CAST.shiva, {
          x: 290, y: 1295, s: 1.14,
          eyes: 'wide', mouth: 'fierce', brow: -1.0, thirdEyeOpen: true,
          armL: [-24, 10], armR: [36, -15], holdR: 'trishul', t,
        });
        const fade = 1 - eo(seg(lt, 0.45, 0.95)) * 0.7;
        ctx.save(); ctx.globalAlpha = fade;
        P.character(P.CAST.kamdev, {
          x: 800, y: 1300, s: 1.05, dir: -1,
          eyes: 'wide', mouth: 'o', brow: 0.8,
          armL: [-45, -25], armR: [45, 25], t,
        });
        ctx.restore();
        // Fire beam from Shiva's third eye (290, 880) to Kamdev (800, 980)
        P.thirdEyeBeam(290, 880, 800, 980, beam, t);
        G.beatHeader('कामदेव भस्म!', '#FF922B');
      },
    });
    cue(st + 0.1, 'thud', { gain: 0.9 });
  }

  // S06 · CTA: "क्या आप महादेव की इस शक्ति को नमन करते हैं? कमेंट में हर हर महादेव लिखें और वीडियो को लाइक करें!"
  {
    const st = cut(6);
    add({
      id: 'S06', at: st, cam: [540, 870], zoom: 0.08,
      note: 'Serene Mahadev on Kailash Sunrise + Har Har Mahadev CTA',
      draw(lt, d, t) {
        P.proBg(t, { mood: 'sunrise', embers: true, rays: true });
        P.character(P.CAST.shiva, {
          x: 540, y: 1295, s: 1.24,
          eyes: 'calm', mouth: 'smile',
          armL: [-32, 12], armR: [35, -15], holdR: 'trishul', blink: blink(t), t,
        });
        G.commentCta('हर हर महादेव 🙏', '', 560);
      },
    });
    cue(st + 0.1, 'pop', { gain: 0.8 });
  }

  return { shots: S, cues: CUES };
}
