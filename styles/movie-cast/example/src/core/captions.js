// Captions: 1-2 line sleek dark rounded box with thin gold border & live golden-orange word highlights
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 945, size: 44, maxW: 1380 };
let caps = [];

function autoChunks(text) {
  const ws = text.split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) {
    const n = ws.length - i <= 9 ? ws.length - i : 6;
    out.push(ws.slice(i, i + n));
    i += n;
  }
  return out.map((c) => {
    const k = c.reduce((b, w, j) => (w.replace(/[^\w\u0900-\u097F]/g, '').length > c[b].replace(/[^\w\u0900-\u097F]/g, '').length ? j : b), 0);
    return c.map((w, j) => (j === k ? '*' + w : w)).join(' ');
  });
}

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text)).map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i); if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    const nm = (w) => String(w).toLowerCase().replace(/[^\w\u0900-\u097F]+/g, '');
    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      const first = nm(c.split(/\s+/)[0]);
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (nm(w.w) === first || (first.length > 2 && nm(w.w).startsWith(first))));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      const wordsRaw = c.split(/\s+/);
      const words = wordsRaw.map((w, wi) => {
        const wObj = ws[Math.min(ws.length - 1, idx + wi)];
        return { txt: w.replace('*', ''), hi: w.startsWith('*'), s: wObj.s, e: wObj.e };
      });
      acc += counts[j]; from = idx;
      caps.push({ line: i, s: ws[idx].s - 0.05, words });
    });
  });
  caps.forEach((c, k) => {
    const next = caps[k + 1], lineEnd = T.lines[c.line].end;
    c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : T.dur;
  });
  return caps;
}
export const captionList = () => caps;

export function captionText(text, x = 960, y = CAP.y, sc = 1) {
  const size = CAP.size;
  ctx.save();
  ctx.font = `800 ${size}px "Nirmala UI", Inter, sans-serif`;
  const w = ctx.measureText(text).width;
  const fit = Math.min(1, CAP.maxW / Math.max(1, w));
  const boxW = Math.min(1480, Math.max(460, w * fit + 96));
  const boxH = size * 1.42 + 44;
  ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.beginPath(); ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 24);
  ctx.fillStyle = 'rgba(15, 19, 26, 0.90)'; ctx.fill();
  ctx.strokeStyle = '#D49A2A'; ctx.lineWidth = 4; ctx.stroke();
  ctx.scale(fit, fit); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F4F6F9'; ctx.fillText(text, 0, 2);
  ctx.restore();
}

export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = CAP.size;
  ctx.font = `800 ${size}px "Nirmala UI", Inter, sans-serif`;
  ctx.letterSpacing = '0px';
  const sp = size * 0.3;
  c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  const width = (ws) => ws.reduce((a, w) => a + w.w, 0) + sp * Math.max(0, ws.length - 1);

  let lines = [c.words];
  if ((width(c.words) > CAP.maxW * 0.85 || c.words.length >= 5) && c.words.length > 2) {
    let best = null;
    for (let i = 1; i < c.words.length; i++) {
      const a = c.words.slice(0, i), b = c.words.slice(i);
      const m = Math.max(width(a), width(b));
      if (!best || m < best.m) best = { m, l: [a, b] };
    }
    lines = best.l;
  }

  const maxLineW = Math.max(...lines.map(width));
  const fit = Math.min(1, CAP.maxW / Math.max(1, maxLineW));
  const lh = size * 1.42;
  const boxW = Math.min(1480, Math.max(580, maxLineW * fit + 96));
  const boxH = lines.length * lh + 48;
  const pop = lt < 0.16 ? lerp(0.92, 1, eob(seg(lt, 0, 0.16))) : 1;

  ctx.save();
  ctx.translate(960, CAP.y);
  ctx.scale(pop, pop);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.beginPath();
  ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 24);
  ctx.fillStyle = 'rgba(15, 19, 26, 0.90)';
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#D49A2A';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.scale(fit, fit);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const y0 = -((lines.length - 1) * lh) / 2 + 2;
  lines.forEach((ln, li) => {
    let x = -width(ln) / 2;
    const y = y0 + li * lh;
    for (const w of ln) {
      const active = t >= w.s - 0.04 && t <= w.e + 0.06;
      ctx.fillStyle = (active || w.hi) ? '#F5A623' : '#F4F6F9';
      ctx.fillText(w.txt, x, y);
      x += w.w + sp;
    }
  });

  ctx.restore();
}
