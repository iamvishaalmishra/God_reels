// Maya Tales Visual Kit: Temple/Palace Pillars, Toran & Bells, Diyas, Title Plaque, Armies, & Outro Card
import { ctx, W, H, TAU, clamp, lerp, seg, eo, rnd, rr, circle, ell, line } from './lib.js';
import * as K from './kit.js';

const INK = '#16141A';

export function floatingPetals(t, count = 22) {
  for (let i = 0; i < count; i++) {
    const px = ((rnd(i * 3) * 1120 + t * (18 + rnd(i) * 32)) % 1160) - 40;
    const py = 1760 - ((t * (55 + rnd(i * 7) * 65) + rnd(i * 11) * 1650) % 1650);
    const col = i % 3 === 0 ? 'rgba(255, 110, 90, 0.55)' : 'rgba(255, 220, 120, 0.55)';
    ell(px, py, 5, 3, col, t * 2 + i);
  }
}

export function diyaRow(t, ys = 1720) {
  [190, 540, 890].forEach((dx, i) => {
    const flick = 1 + Math.sin(t * 9 + i * 1.7) * 0.14;
    const rg = ctx.createRadialGradient(dx, ys - 12, 4, dx, ys - 12, 72 * flick);
    rg.addColorStop(0, 'rgba(255, 215, 100, 0.50)');
    rg.addColorStop(1, 'rgba(255, 140, 20, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(dx, ys - 12, 72 * flick, 0, TAU); ctx.fill();

    ctx.fillStyle = '#8E5A2B'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(dx, ys, 22, 0, Math.PI, false); ctx.closePath(); ctx.fill(); ctx.stroke();
    ell(dx, ys - 12, 7 * flick, 13 * flick, '#FFD43B');
  });
}

export function toranAndBells(t, topY = 365) {
  // Marigold garland sag across top
  ctx.strokeStyle = '#E67E22'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(120, topY); ctx.quadraticCurveTo(540, topY + 65, 960, topY); ctx.stroke();
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const gx = lerp(120, 960, u);
    const gy = topY + 4 * u * (1 - u) * 65;
    circle(gx, gy, 9, i % 2 === 0 ? '#F39C12' : '#FFD43B');
  }
  // Hanging temple bells
  [260, 540, 820].forEach((bx, idx) => {
    const by = topY + (idx === 1 ? 65 : 35);
    const sw = Math.sin(t * 2.2 + idx) * 4;
    line([[bx, by], [bx + sw, by + 46]], '#D4AC0D', 4);
    ctx.fillStyle = '#F1C40F'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx + sw - 16, by + 68); ctx.quadraticCurveTo(bx + sw, by + 38, bx + sw + 16, by + 68); ctx.closePath(); ctx.fill(); ctx.stroke();
  });
}

export function templeStage(t, { mood = 'night', pillars = true, carpet = false, rays = false } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (mood === 'forest') {
    g.addColorStop(0, '#0B1914'); g.addColorStop(0.55, '#1D3326'); g.addColorStop(1, '#261C14');
  } else if (mood === 'palace') {
    g.addColorStop(0, '#0B1022'); g.addColorStop(0.5, '#1B2038'); g.addColorStop(1, '#2A1B14');
  } else {
    g.addColorStop(0, '#080D1C'); g.addColorStop(0.55, '#171C30'); g.addColorStop(1, '#221714');
  }
  ctx.fillStyle = g;
  ctx.fillRect(-300, -300, W + 600, H + 600);

  // Starry upper sky + moon
  for (let i = 0; i < 24; i++) {
    const tw = 0.35 + 0.5 * Math.abs(Math.sin(t * 1.8 + i));
    circle(rnd(i * 3) * 1040 + 20, rnd(i * 7) * 520 + 40, 2.2, `rgba(255,255,255,${tw.toFixed(2)})`);
  }

  // Central golden spotlight / sunbeams
  if (rays) {
    ctx.save(); ctx.translate(540, 820); ctx.rotate(t * 0.08);
    for (let i = 0; i < 14; i++) {
      ctx.rotate(TAU / 14);
      ctx.fillStyle = 'rgba(255, 224, 130, 0.09)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-48, -950); ctx.lineTo(48, -950); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  const rg = ctx.createRadialGradient(540, 980, 40, 540, 980, 520);
  rg.addColorStop(0, 'rgba(255, 210, 120, 0.30)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(540, 980, 520, 0, TAU); ctx.fill();

  // Floor & optional red royal carpet
  ctx.fillStyle = '#2B1E18';
  ctx.fillRect(-300, 1460, W + 600, 700);
  if (carpet) {
    ctx.fillStyle = '#8E1E1E'; ctx.strokeStyle = '#D4AC0D'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(190, 1460); ctx.lineTo(890, 1460); ctx.lineTo(980, 1660); ctx.lineTo(100, 1660); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  if (pillars) {
    [115, 965].forEach((px) => {
      ctx.fillStyle = '#A88246'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      rr(px - 30, 350, 60, 1120, 6); ctx.fill(); ctx.stroke();
      // Fluted vertical pillar grooves
      line([[px - 12, 385], [px - 12, 1435]], 'rgba(20,18,24,0.28)', 3);
      line([[px + 12, 385], [px + 12, 1435]], 'rgba(20,18,24,0.28)', 3);
      // Ornate capital & plinth
      ctx.fillStyle = '#D4AC0D';
      rr(px - 44, 340, 88, 34, 6); ctx.fill(); ctx.stroke();
      rr(px - 44, 1445, 88, 36, 6); ctx.fill(); ctx.stroke();
    });
    toranAndBells(t, 365);
  }

  floatingPetals(t, 20);
  diyaRow(t, 1740);
}

export function palaceSpires(t) {
  ctx.save();
  [165, 360, 540, 720, 915].forEach((sx, i) => {
    const h = i === 2 ? 430 : (i % 2 === 1 ? 330 : 250);
    const base = 1180;
    // Lower golden palace block with arched windows
    ctx.fillStyle = '#C99D46'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    rr(sx - 66, base - 160, 132, 160, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2B1B14';
    [-26, 0, 26].forEach((wx) => { rr(sx + wx - 7, base - 125, 14, 34, 6); ctx.fill(); });
    // Curved golden shikhara dome
    ctx.fillStyle = '#E5B95C'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx - 68, base - 160);
    ctx.quadraticCurveTo(sx - 45, base - 160 - h * 0.65, sx, base - 160 - h);
    ctx.quadraticCurveTo(sx + 45, base - 160 - h * 0.65, sx + 68, base - 160);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Kalash finial + fluttering temple flag
    circle(sx, base - 168 - h, 9, '#FFD43B'); ctx.stroke();
    line([[sx, base - 176 - h], [sx, base - 215 - h]], '#FFD43B', 3);
    ctx.fillStyle = '#D62839';
    ctx.beginPath(); ctx.moveTo(sx, base - 215 - h); ctx.lineTo(sx + 34, base - 200 - h + Math.sin(t * 5 + i) * 4); ctx.lineTo(sx, base - 186 - h); ctx.closePath(); ctx.fill();
  });
  ctx.restore();
}

export function titlePlaque(en, hi, y = 460) {
  ctx.save();
  ctx.translate(540, y);
  ctx.fillStyle = '#D9B15F'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  rr(-340, -44, 680, 88, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#18120B'; ctx.font = '800 38px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(en, 0, 2);
  ctx.fillStyle = '#F5C469'; ctx.font = '700 34px "Nirmala UI", Inter';
  ctx.fillText(hi, 0, 86);
  ctx.restore();
}

export function ashramStage(t, { lightFlash = 0 } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#141712'); g.addColorStop(0.55, '#3E3320'); g.addColorStop(1, '#26180E');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);

  const rg = ctx.createRadialGradient(540, 1080, 40, 540, 1080, 520);
  rg.addColorStop(0, 'rgba(255, 195, 105, 0.35)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(540, 1080, 520, 0, TAU); ctx.fill();

  // Distant green hills
  ctx.fillStyle = '#1B3A26';
  ctx.beginPath(); ctx.moveTo(-200, 1460); ctx.quadraticCurveTo(180, 1240, 540, 1340);
  ctx.quadraticCurveTo(880, 1230, 1280, 1460); ctx.closePath(); ctx.fill();

  // Two framing forest trees
  [95, 985].forEach((tx) => {
    ctx.fillStyle = '#3B2314'; rr(tx - 24, 780, 48, 690, 6); ctx.fill();
    circle(tx, 760, 145, '#1D4628');
    circle(tx + (tx < 500 ? 60 : -60), 820, 115, '#255632');
  });

  // Central thatched Ashram hut
  ctx.fillStyle = '#8C6D46'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  rr(370, 1180, 340, 280, 6); ctx.fill(); ctx.stroke();
  // Thatched dome roof with radial straw lines
  ctx.fillStyle = '#A6834E';
  ctx.beginPath(); ctx.ellipse(540, 1185, 220, 125, 0, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = -5; i <= 5; i++) {
    line([[540, 1065], [540 + i * 38, 1185]], 'rgba(40,25,10,0.35)', 2.5);
  }
  // Arched doorway + marigold toran + warm fire
  ctx.fillStyle = '#18120C';
  ctx.beginPath(); ctx.roundRect(495, 1280, 90, 180, [45, 45, 0, 0]); ctx.fill();
  ctx.strokeStyle = '#E67E22'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(430, 1255); ctx.quadraticCurveTo(540, 1285, 650, 1255); ctx.stroke();
  circle(445, 1430, 26, 'rgba(255, 190, 60, 0.35)');
  ell(445, 1435, 14, 24, '#F39C12');

  // Ground
  ctx.fillStyle = '#362314'; ctx.fillRect(-300, 1460, W + 600, 700);
  floatingPetals(t, 22);
  diyaRow(t, 1740);

  if (lightFlash > 0) {
    ctx.fillStyle = `rgba(255, 245, 200, ${lightFlash})`;
    ctx.fillRect(-300, -300, W + 600, H + 600);
  }
}

export function drawBabies(x, y, t, { crying = true, inCradle = false } = {}) {
  const bCols = [
    { skin: '#F5CBA7', robe: '#E67E22', head: 'top' },
    { skin: '#5DA9E9', robe: '#F1C40F', head: 'vaishnava' },
    { skin: '#D6EAF8', robe: '#F39C12', head: 'crescent' },
  ];
  if (inCradle) {
    // Wooden cradle frame
    line([[x - 190, y - 160], [x - 190, y + 20]], '#5C3A21', 12);
    line([[x + 190, y - 160], [x + 190, y + 20]], '#5C3A21', 12);
    line([[x - 200, y - 160], [x + 200, y - 160]], '#5C3A21', 14);
    const sw = Math.sin(t * 2.5) * 0.04;
    ctx.save(); ctx.translate(x, y - 160); ctx.rotate(sw);
    line([[-135, 0], [-135, 105]], '#D4AC0D', 4);
    line([[135, 0], [135, 105]], '#D4AC0D', 4);
    // Cradle boat
    ctx.fillStyle = '#8E5A2B'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-155, 105); ctx.quadraticCurveTo(0, 185, 155, 105); ctx.closePath(); ctx.fill(); ctx.stroke();
    bCols.forEach((b, i) => {
      const bx = (i - 1) * 72;
      circle(bx, 90, 26, b.skin); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
      line([[bx - 12, 86], [bx - 4, 86]], INK, 3);
      line([[bx + 4, 86], [bx + 12, 86]], INK, 3);
      circle(bx, 98, 3, INK);
    });
    ctx.restore();
    return;
  }
  bCols.forEach((b, i) => {
    const bx = x + (i - 1) * 98;
    const bob = crying ? Math.sin(t * 10 + i) * 3 : 0;
    ell(bx, y - 22 + bob, 26, 30, b.robe); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    circle(bx, y - 56 + bob, 26, b.skin); ctx.stroke();
    if (crying) {
      line([[bx - 13, y - 62 + bob], [bx - 6, y - 58 + bob]], INK, 3);
      line([[bx + 13, y - 62 + bob], [bx + 6, y - 58 + bob]], INK, 3);
      circle(bx, y - 46 + bob, 5, '#7B241C');
    }
  });
}

export function armyRow(xs, y, s = 0.48, t = 0) {
  xs.forEach((ax, i) => {
    K.character({
      skin: '#E0AC8B', hair: 'crown', forehead: 'tilak', outfit: 'armor', bodyCol: '#922B21',
    }, { x: ax, y, s, walk: t * 3 + i, armL: [-20, -40], armR: [35, -75], t });
    // Spear + red flag
    line([[ax + 28 * s, y - 50 * s], [ax + 28 * s, y - 470 * s]], '#D4AC0D', 4);
    ctx.fillStyle = '#D62839';
    ctx.beginPath(); ctx.moveTo(ax + 28 * s, y - 470 * s); ctx.lineTo(ax + 95 * s, y - 445 * s); ctx.lineTo(ax + 28 * s, y - 420 * s); ctx.closePath(); ctx.fill();
  });
}

export function sleepingKrishna(x, y, t) {
  // Ornate royal bed
  ctx.fillStyle = '#8E5A2B'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  rr(x - 210, y - 40, 420, 48, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#F8F9F9';
  rr(x - 195, y - 78, 390, 42, 14); ctx.fill(); ctx.stroke();
  // Krishna lying peacefully
  ctx.save(); ctx.translate(x + 20, y - 108); ctx.rotate(-Math.PI / 2);
  K.character({
    skin: '#4DA6EE', hair: 'krishna', forehead: 'vaishnava', neck: 'vaijayanti',
    outfit: 'pitambar', bodyCol: '#F7C948', aura: 'rgba(255, 212, 59, 0.35)',
  }, { x: 0, y: 120, s: 0.72, eyes: 'closed', mouth: 'smile', t });
  ctx.restore();
}

export function outroCard(t, channel = 'SANATAN STORIES') {
  const g = ctx.createRadialGradient(540, 860, 40, 540, 860, 960);
  g.addColorStop(0, '#7B1E1E'); g.addColorStop(1, '#1A0808');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  // Radial sunburst lines
  ctx.save(); ctx.translate(540, 860); ctx.rotate(t * 0.05);
  for (let i = 0; i < 18; i++) {
    ctx.rotate(TAU / 18);
    ctx.fillStyle = 'rgba(255, 200, 90, 0.08)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -1100); ctx.lineTo(40, -1100); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Golden circular emblem
  circle(540, 840, 210, '#121828');
  ctx.strokeStyle = '#D4AC0D'; ctx.lineWidth = 10; ctx.stroke();
  K.character({
    skin: '#4DA6EE', hair: 'krishna', forehead: 'vaishnava', neck: 'vaijayanti', outfit: 'pitambar', bodyCol: '#F7C948',
  }, { x: 540, y: 1080, s: 0.72, eyes: 'calm', mouth: 'smile', t });

  ctx.fillStyle = '#E8C068'; ctx.font = '700 28px Inter'; ctx.textAlign = 'center';
  ctx.fillText('FOR MORE UNTOLD MYTHOLOGY', 540, 1140);
  ctx.fillStyle = '#FFD43B'; ctx.font = '900 54px Inter';
  ctx.fillText(channel, 540, 1210);

  // Follow & Subscribe pills
  [[-160, '#C0392B', 'FOLLOW'], [160, '#FF0000', 'SUBSCRIBE ▶']].forEach(([ox, bg, lbl]) => {
    ctx.fillStyle = bg; ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 4;
    rr(540 + ox - 135, 1300, 270, 68, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 28px Inter';
    ctx.fillText(lbl, 540 + ox, 1338);
  });
  diyaRow(t, 1740);
}
