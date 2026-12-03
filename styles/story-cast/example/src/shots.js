// Story Cast shots: script-driven custom cast (Mahadev, Devas, Asuras) + dynamic animation
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, circle } from './core/lib.js';
import { L } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);

  const cast = (window.OP && window.OP.script && window.OP.script.cast) || {};
  const SHIVA = cast.shiva || {
    skin: '#B8DCF2', hair: 'jata', crescent: true, forehead: 'tripundra',
    neck: 'rudraksha', snake: true, throatGlow: '#00B4D8', outfit: 'tiger', aura: 'rgba(100,223,223,0.45)',
  };
  const DEVA = cast.deva || {
    skin: '#F5CBA7', hair: 'crown', forehead: 'tilak', neck: 'garland', outfit: 'royal', bodyCol: '#F4D03F',
  };
  const ASURA = cast.asura || {
    skin: '#9B72AA', hair: 'horns', forehead: 'none', outfit: 'armor', bodyCol: '#6C3483',
  };

  // S01 · HOOK: "शिव जी का गला नीला क्यों है?"
  { const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 820], zoom: 0.14, note: 'hook: Mahadev on Kailash with Trishul and glowing blue throat', draw(lt, d, t) {
      K.kailashBg(t);
      K.character(SHIVA, { x: 540, y: 1280, s: 1.45, eyes: 'calm', mouth: 'serene', armL: [18, 12], armR: [-25, -10], holdR: 'trishul', blink: blink(t), t });
      K.pill('NEELKANTH · नीलकंठ', 540, 290, '#00B4D8', '#FFFFFF', eob(seg(lt, 0.2, 0.5)));
    } });
    cue(st + 0.05, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.7 }); }

  // S02 · "क्योंकि दुनिया को बचाने के लिए"
  { const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 860], zoom: 0.1, note: 'Mahadev raises arm protectively', draw(lt, d, t) {
      K.kailashBg(t);
      K.character(SHIVA, { x: 540, y: 1280, s: 1.45, eyes: 'calm', mouth: 'serene', armL: [110, 25], armR: [-25, -10], holdR: 'trishul', blink: blink(t), t });
    } });
    cue(st, 'whoosh'); }

  // S03 · "उन्होंने सबसे खतरनाक ज़हर पी लिया था।"
  { const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 780], zoom: 0.16, note: 'Mahadev holding Halahal poison bowl', draw(lt, d, t) {
      K.kailashBg(t, { dusk: true });
      K.character({ ...SHIVA, throatGlow: null }, { x: 540, y: 1280, s: 1.5, eyes: 'wide', mouth: 'o', brow: 0.5, armL: [18, 12], armR: [-95, -25], holdR: 'bowl', t });
      K.warning(820, 440, eob(seg(lt, 0.2, 0.5)));
    } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.6 }); }

  // S04 · "बात समुद्र मंथन की है,"
  { const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.08, note: 'Ocean of Milk & Mount Mandara with Vasuki', draw(lt, d, t) {
      K.oceanChurnBg(t, { churn: 0.4, poison: 0 });
      K.pill('SAMUDRA MANTHAN', 540, 300, '#FFD43B', '#16141A', eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop', { gain: 0.6 }); }

  // S05 · "जब देवताओं और असुरों ने मिलकर"
  { const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 940], zoom: 0.08, note: 'Deva with crown on left, Asura with horns on right', draw(lt, d, t) {
      K.oceanChurnBg(t, { churn: 0.6, poison: 0 });
      K.character(DEVA, { x: 240, y: 1240, s: 0.92, eyes: 'calm', mouth: 'smile', armR: [-70, -20], t });
      K.character(ASURA, { x: 840, y: 1240, s: 0.92, dir: -1, eyes: 'fierce', mouth: 'flat', brow: -0.8, armR: [-70, -20], t });
    } });
    cue(st, 'whoosh'); }

  // S06 · "अमृत के लिए समुद्र को मथा।"
  { const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 920], zoom: 0.12, note: 'Devas and Asuras tugging Vasuki rope', draw(lt, d, t) {
      K.oceanChurnBg(t * 1.8, { churn: 1.0, poison: 0 });
      const tug = Math.sin(t * 10) * 18;
      K.character(DEVA, { x: 240 + tug, y: 1240, s: 0.92, eyes: 'wide', lean: -0.14, armR: [-75, -15], t });
      K.character(ASURA, { x: 840 + tug, y: 1240, s: 0.92, dir: -1, eyes: 'fierce', lean: 0.14, armR: [-75, -15], t });
    } });
    cue(st, 'whoosh'); }

  // S07 · "मगर अमृत से पहले ही"
  { const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 840], zoom: 0.14, note: 'toxic green Halahal emerges from the sea', draw(lt, d, t) {
      K.oceanChurnBg(t, { churn: 0.2, poison: eo(clamp(lt / d)) * 0.7 });
    } });
    cue(st, 'bubbles', { dur: 1.4, gain: 0.7 }); }

  // S08 · "समुद्र से निकला हलाहल ज़हर।"
  { const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 780], zoom: 0.16, note: 'Halahal orb rises with warning', draw(lt, d, t) {
      K.oceanChurnBg(t, { churn: 0.1, poison: lerp(0.7, 1.25, eob(clamp(lt / d))) });
      K.pill('HALAHAL POISON', 540, 290, '#D62839', '#FFFFFF', eob(seg(lt, 0.15, 0.4)));
    } });
    cue(st + 0.2, 'alarm', { dur: 1.4, gain: 0.5 }); }

  // S09 · "इसकी एक बूंद से"
  { const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 820], zoom: 0.18, note: 'pulsing deadly poison drop', draw(lt, d, t) {
      K.oceanChurnBg(t, { churn: 0, poison: 1.35 + Math.sin(t * 14) * 0.08 });
      K.warning(540, 310, 1.1);
    } });
    cue(st, 'whoosh'); cue(st, 'sizzle', { dur: 1.1, gain: 0.5 }); }

  // S10 · "पूरी सृष्टि खत्म हो सकती थी।"
  { const st = cut(9);
    add({ id: 'S10', at: st, cam: [540, 820], zoom: 0.12, note: 'cosmic danger pulse', draw(lt, d, t) {
      ctx.fillStyle = '#240B29'; ctx.fillRect(-300, -300, W + 600, H + 600);
      circle(540, 820, 220, '#2E86AB');
      circle(500, 770, 95, '#27AE60');
      ctx.strokeStyle = '#D62839'; ctx.lineWidth = 28; ctx.lineCap = 'round';
      const k = eob(seg(lt, 0.15, 0.45));
      if (k > 0) {
        ctx.beginPath(); ctx.moveTo(360, 640); ctx.lineTo(lerp(360, 720, k), lerp(640, 1000, k));
        ctx.moveTo(720, 640); ctx.lineTo(lerp(720, 360, k), lerp(640, 1000, k)); ctx.stroke();
      }
    } });
    cue(st + 0.15, 'thud', { gain: 0.8 }); }

  // S11 · "सब डरकर भागने लगे,"
  { const st = cut(10);
    add({ id: 'S11', at: st, cam: [540, 920], zoom: 0.1, note: 'Deva & Asura flee in panic', draw(lt, d, t) {
      K.kailashBg(t, { dusk: true });
      const run = eo(clamp(lt / d)) * 220;
      K.character(DEVA, { x: 420 - run, y: 1260, s: 1.0, dir: -1, eyes: 'wide', mouth: 'o', brow: 1, walk: t * 14, t });
      K.character(ASURA, { x: 660 + run, y: 1260, s: 1.0, eyes: 'wide', mouth: 'o', brow: 1, walk: t * 14 + 1, t });
    } });
    cue(st, 'whoosh'); }

  // S12 · "और शिव जी के पास पहुंचे।"
  { const st = cut(11);
    add({ id: 'S12', at: st, cam: [540, 880], zoom: 0.12, note: 'Deva & Asura approach calm Mahadev', draw(lt, d, t) {
      K.kailashBg(t);
      K.character({ ...SHIVA, throatGlow: null }, { x: 620, y: 1280, s: 1.35, eyes: 'calm', mouth: 'serene', holdR: 'trishul', armR: [-25, -10], blink: blink(t), t });
      K.character(DEVA, { x: 250, y: 1260, s: 1.05, eyes: 'wide', mouth: 'o', armR: [-80, -20], t });
    } });
    cue(st, 'whoosh'); }

  // S13 · "तब शिव जी ने सारा ज़हर"
  { const st = cut(12);
    add({ id: 'S13', at: st, cam: [540, 840], zoom: 0.14, note: 'Mahadev holds the Halahal bowl calmly', draw(lt, d, t) {
      K.kailashBg(t);
      K.character({ ...SHIVA, throatGlow: null }, { x: 540, y: 1280, s: 1.48, eyes: 'calm', mouth: 'serene', armL: [18, 12], armR: [-75, -20], holdR: 'bowl', blink: blink(t), t });
    } });
    cue(st, 'whoosh'); }

  // S14 · "अपने हाथों में लेकर पी लिया।"
  { const st = cut(13);
    add({ id: 'S14', at: st, cam: [540, 780], zoom: 0.18, note: 'Mahadev drinks the poison', draw(lt, d, t) {
      K.kailashBg(t);
      K.character({ ...SHIVA, throatGlow: null }, { x: 540, y: 1280, s: 1.52, eyes: 'closed', mouth: 'o', armL: [18, 12], armR: [-125, -45], holdR: 'bowl', lean: -0.06, t });
    } });
    cue(st + 0.3, 'gulp', { gain: 0.9 }); }

  // S15 · "मगर उसे नीचे नहीं जाने दिया,"
  { const st = cut(14);
    add({ id: 'S15', at: st, cam: [540, 860], zoom: 0.2, note: 'throat cutaway: poison stops at the neck', draw(lt, d, t) {
      K.throatCutaway(t, clamp(lt / d) * 0.45);
      K.pill('STOPPED AT THROAT', 540, 310, '#FFD43B', '#16141A', eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'tock', { gain: 0.8 }); }

  // S16 · "और गले में ही रोक लिया।"
  { const st = cut(15);
    add({ id: 'S16', at: st, cam: [540, 860], zoom: 0.24, note: 'throat cutaway glows Neelkanth blue', draw(lt, d, t) {
      K.throatCutaway(t, lerp(0.45, 1.0, eio(clamp(lt / d))));
    } });
    cue(st + 0.2, 'pop', { gain: 0.8 }); }

  // S17 · "ज़हर से उनका गला नीला पड़ गया,"
  { const st = cut(16);
    add({ id: 'S17', at: st, cam: [540, 820], zoom: 0.14, note: 'Mahadev at sunset with glowing blue Neelkanth throat', draw(lt, d, t) {
      K.kailashBg(t, { dusk: true });
      K.character(SHIVA, { x: 540, y: 1280, s: 1.48, eyes: 'calm', mouth: 'smile', armL: [18, 12], armR: [-25, -10], holdR: 'trishul', blink: blink(t), t });
    } });
    cue(st, 'sparkle', { dur: 1.0, gain: 0.7 }); }

  // S18 · "और वो नीलकंठ कहलाए।"
  { const st = cut(17);
    add({ id: 'S18', at: st, cam: [540, 800], zoom: 0.18, note: 'final punch-in on Mahadev + NEELKANTH badge', draw(lt, d, t) {
      K.kailashBg(t, { dusk: true });
      K.character(SHIVA, { x: 540, y: 1280, s: 1.54, eyes: 'calm', mouth: 'smile', armL: [18, 12], armR: [-25, -10], holdR: 'trishul', blink: blink(t), t });
      K.pill('NEELKANTH · नीलकंठ', 540, 290, '#00B4D8', '#FFFFFF', eob(seg(lt, 0.1, 0.4)));
    } });
    cue(st + 0.1, 'pop', { gain: 0.9 }); }

  return { shots: S, cues: CUES };
}
