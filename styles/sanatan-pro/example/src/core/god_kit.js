// God-Video Backgrounds, 4-Point Cosmic Stars, Shaded Pink Lotus Pedestal, Headers & VFX (Mahagatha Style)
import { ctx, W, H, TAU, clamp, lerp, rnd, rr, circle, ell, line } from './lib.js';

const INK = '#231815';

function fourPointStar(x, y, r, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r); ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function cosmicBg(t, { mood = 'cosmic', rays = true, hill = false, kailash = false, palace = false, river = false } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (mood === 'wrath') {
    g.addColorStop(0, '#1B050A'); g.addColorStop(0.5, '#59101C'); g.addColorStop(1, '#140408');
  } else if (mood === 'earth') {
    g.addColorStop(0, '#0B1026'); g.addColorStop(0.55, '#2A2352'); g.addColorStop(1, '#15381A');
  } else {
    g.addColorStop(0, '#0D1230'); g.addColorStop(0.48, '#442466'); g.addColorStop(1, '#1C183E');
  }
  ctx.fillStyle = g;
  ctx.fillRect(-300, -300, W + 600, H + 600);

  // Drifting starfield + 4-pointed cosmic diamond sparkles
  for (let i = 0; i < 65; i++) {
    const sx = (rnd(i * 3) * 1120 - 20 + t * (4 + rnd(i) * 8)) % 1120;
    const sy = rnd(i * 7) * 1550 + 20;
    const tw = 0.30 + 0.60 * Math.abs(Math.sin(t * 2.1 + i));
    if (i % 7 === 0) {
      fourPointStar(sx, sy, 12, `rgba(255, 250, 230, ${tw.toFixed(2)})`);
    } else {
      circle(sx, sy, i % 3 === 0 ? 2.8 : 1.5, `rgba(255, 248, 225, ${tw.toFixed(2)})`);
    }
  }

  // Floating golden petals
  for (let i = 0; i < 12; i++) {
    const px = ((rnd(i * 5) * 1120 + t * 22) % 1160) - 20;
    const py = 1650 - ((t * 50 + rnd(i * 11) * 1450) % 1450);
    ell(px, py, 7, 4, 'rgba(245, 196, 105, 0.7)', t * 2 + i);
  }

  if (rays) {
    ctx.save();
    ctx.translate(540, 860);
    ctx.rotate(t * 0.06);
    for (let i = 0; i < 16; i++) {
      ctx.rotate(TAU / 16);
      ctx.fillStyle = mood === 'wrath' ? 'rgba(255, 130, 100, 0.06)' : 'rgba(255, 235, 190, 0.075)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-52, -1050); ctx.lineTo(52, -1050); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  if (kailash) {
    [[-60, 1280, 420, 480, '#B0BEC5'], [540, 1280, 520, 620, '#ECEFF1'], [1140, 1280, 420, 460, '#CFD8DC']].forEach(([px, py, w, h, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(px - w / 2, py); ctx.lineTo(px, py - h); ctx.lineTo(px + w / 2, py); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(30,40,60,0.18)';
      ctx.beginPath(); ctx.moveTo(px, py - h); ctx.lineTo(px + w / 2, py); ctx.lineTo(px + 20, py); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = '#1B2436'; ctx.fillRect(-300, 1280, W + 600, 700);
  }

  if (hill) {
    ctx.fillStyle = '#2E7D32';
    ctx.beginPath(); ctx.moveTo(-200, 1220); ctx.quadraticCurveTo(180, 1080, 540, 1170); ctx.quadraticCurveTo(900, 1080, 1280, 1220); ctx.lineTo(1280, 1980); ctx.lineTo(-200, 1980); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1B5E20'; ctx.fillRect(-300, 1270, W + 600, 720);
    [90, 240, 840, 990].forEach((tx) => {
      ctx.fillStyle = '#4E342E'; rr(tx - 10, 1080, 20, 110, 4); ctx.fill();
      circle(tx, 1055, 52, '#388E3C');
      circle(tx + 24, 1075, 38, '#43A047');
    });
    if (river) {
      ctx.fillStyle = '#2980B9';
      ctx.beginPath(); ctx.moveTo(-200, 1340); ctx.quadraticCurveTo(540, 1310, 1280, 1340); ctx.lineTo(1280, 1420); ctx.quadraticCurveTo(540, 1390, -200, 1420); ctx.closePath(); ctx.fill();
    }
  }

  if (palace) {
    [115, 965].forEach((px) => {
      ctx.fillStyle = '#D4AC0D'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      rr(px - 26, 260, 52, 1020, 6); ctx.fill(); ctx.stroke();
      rr(px - 40, 250, 80, 32, 6); ctx.fill(); ctx.stroke();
      rr(px - 40, 1265, 80, 34, 6); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = '#5B1A4A'; ctx.strokeStyle = '#F1C40F'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(115, 280); ctx.quadraticCurveTo(540, 380, 965, 280); ctx.lineTo(965, 250); ctx.lineTo(115, 250); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

export function lotusPedestal(x, y, sc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
  // Back row petals
  [[-68, -18, -0.55], [68, -18, 0.55], [-38, -30, -0.28], [38, -30, 0.28], [0, -36, 0]].forEach(([px, py, rot]) => {
    const g = ctx.createLinearGradient(0, -55, 0, 20);
    g.addColorStop(0, '#FFE4EE'); g.addColorStop(1, '#F48FB1');
    ctx.fillStyle = g;
    ell(px, py, 24, 46, g, rot); ctx.stroke();
  });
  // Front row petals
  [[-46, 4, -0.6], [46, 4, 0.6], [-20, 10, -0.25], [20, 10, 0.25], [0, 12, 0]].forEach(([px, py, rot]) => {
    const g = ctx.createLinearGradient(0, -25, 0, 40);
    g.addColorStop(0, '#F8BBD0'); g.addColorStop(1, '#EC407A');
    ctx.fillStyle = g;
    ell(px, py, 22, 34, g, rot); ctx.stroke();
  });
  ctx.restore();
}

export function chapterTitle(title = 'महागाथा', sub = 'अध्याय 01', source = '', y = 175) {
  ctx.save(); ctx.translate(540, y); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.font = '900 58px "Nirmala UI", sans-serif';
  ctx.strokeText(title, 0, 0); ctx.fillText(title, 0, 0);
  if (sub) { ctx.fillStyle = '#F8F9F9'; ctx.font = '700 28px "Nirmala UI", sans-serif'; ctx.fillText(sub, 0, 48); }
  if (source) { ctx.fillStyle = '#D5D8DC'; ctx.font = '600 24px "Nirmala UI", sans-serif'; ctx.fillText(source, 0, 82); }
  ctx.restore();
}

export function hookBadge(text, bg = '#C92A2A', y = 215) {
  ctx.save(); ctx.translate(540, y); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 44px "Nirmala UI", sans-serif';
  const w = Math.min(920, ctx.measureText(text).width + 76);
  ctx.fillStyle = bg; ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-w / 2, -40, w, 80, 40); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

export function beatHeader(text, col = '#FFD43B', y = 165) {
  ctx.save(); ctx.translate(540, y); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 44px "Nirmala UI", sans-serif';
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(10, 8, 18, 0.85)';
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = col; ctx.fillText(text, 0, 0);
  ctx.restore();
}

export function curseBeam(x1, y1, x2, y2, t, col = '#FF5277') {
  ctx.save();
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.shadowColor = col; ctx.shadowBlur = 22;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  for (let i = 1; i <= 5; i++) {
    const u = i / 6;
    ctx.lineTo(lerp(x1, x2, u), lerp(y1, y2, u) + Math.sin(t * 28 + i * 2.4) * 14);
  }
  ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
}

export function nameTag(text, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.font = '700 28px "Nirmala UI", sans-serif';
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(10, 8, 18, 0.85)';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = '#FFD43B'; ctx.fillText(text, 0, 0);
  ctx.restore();
}

export function shivling(x, y, lotuses = 5, t = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#424949'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ell(0, 0, 72, 22, '#424949'); ctx.stroke();
  rr(-36, -68, 72, 68, 32); ctx.fill(); ctx.stroke();
  line([[-18, -46], [18, -46]], '#FFFFFF', 3.5);
  line([[-18, -36], [18, -36]], '#FFFFFF', 3.5);
  circle(0, -41, 4.0, '#D62839');
  for (let i = 0; i < lotuses; i++) {
    const lx = (i - (lotuses - 1) / 2) * 28;
    const ly = 24 + (i % 2) * 10;
    ell(lx, ly, 12, 8, '#FF80AB'); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  }
  ctx.restore();
}

export function commentCta(prompt, nextEp = '', y = 620) {
  ctx.save(); ctx.translate(540, y);
  ctx.fillStyle = '#FFF8E7'; ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 5;
  rr(-310, -105, 620, 210, 28); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5D4037'; ctx.font = '800 32px "Nirmala UI", sans-serif';
  ctx.fillText('💬 कमेंट में लिखिए', 0, -52);
  ctx.fillStyle = '#D62839'; ctx.font = '900 58px "Nirmala UI", sans-serif';
  ctx.fillText(prompt, 0, 18);
  if (nextEp) { ctx.fillStyle = '#F8F9F9'; ctx.font = '700 30px "Nirmala UI", sans-serif'; ctx.fillText(nextEp, 0, 155); }
  ctx.restore();
}
