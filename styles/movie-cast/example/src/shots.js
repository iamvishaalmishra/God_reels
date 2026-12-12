// Movie Cast (1920x1080 16:9 Widescreen) Example: Samudra Manthan & Neelkanth
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, circle } from './core/lib.js';
import { L } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);

  const cast = (window.OP && window.OP.script && window.OP.script.cast) || {};
  const SHIVA = cast.shiva || {};
  const DEVA = cast.deva || {};
  const ASURA = cast.asura || {};

  // S01 · HOOK
  { const st = cut(0);
    add({ id: 'S01', at: st, cam: [960, 520], zoom: 0.1, note: 'widescreen hook: Mahadev on Kailash', draw(lt, d, t) {
      K.kailashBg(t);
      K.character(SHIVA, { x: 960, y: 800, s: 1.05, eyes: 'calm', mouth: 'serene', armL: [-18, 12], armR: [45, 75], holdR: 'trishul', blink: blink(t), t });
      K.pill('NEELKANTH · नीलकंठ', 960, 140, '#00B4D8', '#FFFFFF', eob(seg(lt, 0.2, 0.5)));
    } });
    cue(st + 0.05, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.7 }); }

  // S02
  { const st = cut(1);
    add({ id: 'S02', at: st, cam: [960, 540], zoom: 0.08, note: 'Mahadev raises arm protectively', draw(lt, d, t) {
      K.kailashBg(t);
      K.character(SHIVA, { x: 960, y: 800, s: 1.05, eyes: 'calm', mouth: 'serene', armL: [-110, -25], armR: [45, 75], holdR: 'trishul', blink: blink(t), t });
    } });
    cue(st, 'whoosh'); }

  // S03
  { const st = cut(2);
    add({ id: 'S03', at: st, cam: [960, 520], zoom: 0.12, note: 'Mahadev holding Halahal bowl', draw(lt, d, t) {
      K.kailashBg(t, { dusk: true });
      K.character({ ...SHIVA, throatGlow: null }, { x: 960, y: 800, s: 1.08, eyes: 'wide', mouth: 'o', brow: 0.5, armL: [-18, 12], armR: [45, 110], holdR: 'bowl', t });
      K.warning(1420, 260, eob(seg(lt, 0.2, 0.5)));
    } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.6 }); }

  // S04
  { const st = cut(3);
    add({ id: 'S04', at: st, cam: [960, 540], zoom: 0.08, note: 'widescreen Ocean of Milk & Mount Mandara', draw(lt, d, t) {
      K.oceanChurnBg(t, { churn: 0.4, poison: 0 });
      K.pill('SAMUDRA MANTHAN', 960, 140, '#FFD43B', '#16141A', eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop', { gain: 0.6 }); }

  // S05
  { const st = cut(4);
    add({ id: 'S05', at: st, cam: [960, 540], zoom: 0.08, note: 'Deva on left, Asura on right gripping Vasuki', draw(lt, d, t) {
      K.oceanChurnBg(t, { churn: 0.6, poison: 0 });
      K.character(DEVA, { x: 460, y: 780, s: 0.78, eyes: 'calm', mouth: 'smile', armR: [70, 20], t });
      K.character(ASURA, { x: 1460, y: 780, s: 0.78, dir: -1, eyes: 'fierce', mouth: 'flat', brow: -0.8, armR: [70, 20], t });
    } });
    cue(st, 'whoosh'); }

  // S06
  { const st = cut(5);
    add({ id: 'S06', at: st, cam: [960, 540], zoom: 0.1, note: 'Devas and Asuras tugging', draw(lt, d, t) {
      K.oceanChurnBg(t * 1.8, { churn: 1.0, poison: 0 });
      const tug = Math.sin(t * 10) * 20;
      K.character(DEVA, { x: 460 + tug, y: 780, s: 0.78, eyes: 'wide', lean: -0.12, armR: [75, 15], t });
      K.character(ASURA, { x: 1460 + tug, y: 780, s: 0.78, dir: -1, eyes: 'fierce', lean: 0.12, armR: [75, 15], t });
    } });
    cue(st, 'whoosh'); }

  // S07
  { const st = cut(6);
    add({ id: 'S07', at: st, cam: [960, 520], zoom: 0.12, note: 'Halahal emerges', draw(lt, d, t) {
      K.oceanChurnBg(t, { churn: 0.2, poison: eo(clamp(lt / d)) * 0.7 });
    } });
    cue(st, 'bubbles', { dur: 1.4, gain: 0.7 }); }

  // S08
  { const st = cut(7);
    add({ id: 'S08', at: st, cam: [960, 500], zoom: 0.14, note: 'Halahal orb rises', draw(lt, d, t) {
      K.oceanChurnBg(t, { churn: 0.1, poison: lerp(0.7, 1.25, eob(clamp(lt / d))) });
      K.pill('HALAHAL POISON', 960, 140, '#D62839', '#FFFFFF', eob(seg(lt, 0.15, 0.4)));
    } });
    cue(st + 0.2, 'alarm', { dur: 1.4, gain: 0.5 }); }

  // S09
  { const st = cut(8);
    add({ id: 'S09', at: st, cam: [960, 520], zoom: 0.16, note: 'pulsing deadly poison drop', draw(lt, d, t) {
      K.oceanChurnBg(t, { churn: 0, poison: 1.35 + Math.sin(t * 14) * 0.08 });
      K.warning(960, 160, 1.0);
    } });
    cue(st, 'whoosh'); }

  // S10
  { const st = cut(9);
    add({ id: 'S10', at: st, cam: [960, 520], zoom: 0.1, note: 'cosmic danger pulse', draw(lt, d, t) {
      ctx.fillStyle = '#240B29'; ctx.fillRect(-400, -300, W + 800, H + 600);
      circle(960, 480, 190, '#2E86AB');
      circle(920, 440, 80, '#27AE60');
      ctx.strokeStyle = '#D62839'; ctx.lineWidth = 24; ctx.lineCap = 'round';
      const k = eob(seg(lt, 0.15, 0.45));
      if (k > 0) {
        ctx.beginPath(); ctx.moveTo(780, 300); ctx.lineTo(lerp(780, 1140, k), lerp(300, 660, k));
        ctx.moveTo(1140, 300); ctx.lineTo(lerp(1140, 780, k), lerp(300, 660, k)); ctx.stroke();
      }
    } });
    cue(st + 0.15, 'thud', { gain: 0.8 }); }

  // S11
  { const st = cut(10);
    add({ id: 'S11', at: st, cam: [960, 540], zoom: 0.1, note: 'Deva & Asura flee', draw(lt, d, t) {
      K.kailashBg(t, { dusk: true });
      const run = eo(clamp(lt / d)) * 280;
      K.character(DEVA, { x: 740 - run, y: 800, s: 0.88, dir: -1, eyes: 'wide', mouth: 'o', brow: 1, walk: t * 14, t });
      K.character(ASURA, { x: 1180 + run, y: 800, s: 0.88, eyes: 'wide', mouth: 'o', brow: 1, walk: t * 14 + 1, t });
    } });
    cue(st, 'whoosh'); }

  // S12
  { const st = cut(11);
    add({ id: 'S12', at: st, cam: [960, 540], zoom: 0.1, note: 'Deva approaches calm Mahadev', draw(lt, d, t) {
      K.kailashBg(t);
      K.character({ ...SHIVA, throatGlow: null }, { x: 1160, y: 800, s: 1.0, eyes: 'calm', mouth: 'serene', armR: [45, 75], holdR: 'trishul', blink: blink(t), t });
      K.character(DEVA, { x: 640, y: 800, s: 0.86, eyes: 'wide', mouth: 'o', armR: [75, 25], t });
    } });
    cue(st, 'whoosh'); }

  // S13
  { const st = cut(12);
    add({ id: 'S13', at: st, cam: [960, 520], zoom: 0.12, note: 'Mahadev holds Halahal bowl', draw(lt, d, t) {
      K.kailashBg(t);
      K.character({ ...SHIVA, throatGlow: null }, { x: 960, y: 800, s: 1.05, eyes: 'calm', mouth: 'serene', armL: [-18, 12], armR: [45, 110], holdR: 'bowl', blink: blink(t), t });
    } });
    cue(st, 'whoosh'); }

  // S14
  { const st = cut(13);
    add({ id: 'S14', at: st, cam: [960, 500], zoom: 0.14, note: 'Mahadev drinks the poison', draw(lt, d, t) {
      K.kailashBg(t);
      K.character({ ...SHIVA, throatGlow: null }, { x: 960, y: 800, s: 1.08, eyes: 'closed', mouth: 'o', armL: [-18, 12], armR: [125, 45], holdR: 'bowl', lean: -0.05, t });
    } });
    cue(st + 0.3, 'gulp', { gain: 0.9 }); }

  // S15
  { const st = cut(14);
    add({ id: 'S15', at: st, cam: [960, 500], zoom: 0.16, note: 'throat cutaway: poison stops', draw(lt, d, t) {
      K.throatCutaway(t, clamp(lt / d) * 0.45);
      K.pill('STOPPED AT THROAT', 960, 140, '#FFD43B', '#16141A', eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'tock', { gain: 0.8 }); }

  // S16
  { const st = cut(15);
    add({ id: 'S16', at: st, cam: [960, 500], zoom: 0.18, note: 'throat cutaway glows Neelkanth blue', draw(lt, d, t) {
      K.throatCutaway(t, lerp(0.45, 1.0, eio(clamp(lt / d))));
    } });
    cue(st + 0.2, 'pop', { gain: 0.8 }); }

  // S17
  { const st = cut(16);
    add({ id: 'S17', at: st, cam: [960, 520], zoom: 0.12, note: 'Mahadev at sunset with glowing blue throat', draw(lt, d, t) {
      K.kailashBg(t, { dusk: true });
      K.character(SHIVA, { x: 960, y: 800, s: 1.05, eyes: 'calm', mouth: 'smile', armL: [-18, 12], armR: [45, 75], holdR: 'trishul', blink: blink(t), t });
    } });
    cue(st, 'sparkle', { dur: 1.0, gain: 0.7 }); }

  // S18
  { const st = cut(17);
    add({ id: 'S18', at: st, cam: [960, 520], zoom: 0.14, note: 'final punch-in + NEELKANTH badge', draw(lt, d, t) {
      K.kailashBg(t, { dusk: true });
      K.character(SHIVA, { x: 960, y: 800, s: 1.08, eyes: 'calm', mouth: 'smile', armL: [-18, 12], armR: [45, 75], holdR: 'trishul', blink: blink(t), t });
      K.pill('NEELKANTH · नीलकंठ', 960, 140, '#00B4D8', '#FFFFFF', eob(seg(lt, 0.1, 0.4)));
    } });
    cue(st + 0.1, 'pop', { gain: 0.9 }); }

  return { shots: S, cues: CUES };
}
