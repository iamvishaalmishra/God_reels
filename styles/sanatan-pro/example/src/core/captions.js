// God-Video Captions: Clean drop-shadow white Devanagari text at bottom with gold (#FFD43B) keyword highlights (no box)
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1415, size: 62, maxW: 940 };
let caps = [];

function autoChunks(text) {
  const ws = text.split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) {
    const n = ws.length - i <= 7 ? ws.length - i : 5;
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

export function drawCaption(t) {
  const c = caps.find((x) => t >= x.s && t < x.e); if (!c) return;
  const pop = lerp(0.92, 1, eob(clamp((t - c.s) / 0.14, 0, 1)));
  const size = CAP.size;

  ctx.save();
  ctx.font = `800 ${size}px "Nirmala UI", Inter, sans-serif`;
  ctx.letterSpacing = '0px';

  const sp = ctx.measureText(' ').width;
  const ws = c.words.map((w) => ({ ...w, w: ctx.measureText(w.txt).width }));
  const totalW = ws.reduce((a, b) => a + b.w, 0) + sp * Math.max(0, ws.length - 1);

  const lines = [];
  if (totalW <= CAP.maxW) lines.push(ws);
  else {
    let best = 1, bestDiff = 1e9;
    for (let k = 1; k < ws.length; k++) {
      const w1 = ws.slice(0, k).reduce((a, b) => a + b.w, 0);
      const w2 = ws.slice(k).reduce((a, b) => a + b.w, 0);
      if (Math.abs(w1 - w2) < bestDiff) { bestDiff = Math.abs(w1 - w2); best = k; }
    }
    lines.push(ws.slice(0, best), ws.slice(best));
  }

  ctx.translate(540, CAP.y); ctx.scale(pop, pop);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';

  const lh = size * 1.32;
  const y0 = lines.length === 1 ? 0 : -lh / 2;
  lines.forEach((ln, li) => {
    const lw = ln.reduce((a, b) => a + b.w, 0) + sp * Math.max(0, ln.length - 1);
    let x = -lw / 2;
    const y = y0 + li * lh;
    ln.forEach((w) => {
      const active = t >= w.s && t <= w.e;
      ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(6, 4, 12, 0.94)';
      ctx.strokeText(w.txt, x, y);
      ctx.fillStyle = (w.hi || active) ? '#FFD43B' : '#FFFFFF';
      ctx.fillText(w.txt, x, y);
      x += w.w + sp;
    });
  });
  ctx.restore();
}
