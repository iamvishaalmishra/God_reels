// Story Cast kit: script-driven custom characters + mythic/story backgrounds & effects
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './lib.js';

const INK = '#16141A';

function drawProp(type, x, y, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (type === 'trishul') {
    ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 180); ctx.lineTo(0, -240); ctx.stroke();
    ctx.strokeStyle = '#D4AC0D'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 180); ctx.lineTo(0, -240); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-48, -210); ctx.quadraticCurveTo(-52, -140, 0, -140);
    ctx.quadraticCurveTo(52, -140, 48, -210);
    ctx.moveTo(0, -140); ctx.lineTo(0, -265);
    ctx.stroke();
    ctx.strokeStyle = '#E5E8E8'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-48, -210); ctx.quadraticCurveTo(-52, -140, 0, -140);
    ctx.quadraticCurveTo(52, -140, 48, -210);
    ctx.moveTo(0, -140); ctx.lineTo(0, -265);
    ctx.stroke();
    ctx.fillStyle = '#B03A2E'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-22, -110); ctx.lineTo(22, -90); ctx.lineTo(22, -110); ctx.lineTo(-22, -90); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (type === 'bowl') {
    ctx.fillStyle = '#D4AC0D'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI, false); ctx.closePath(); ctx.fill(); ctx.stroke();
    ell(0, -4, 38, 14, '#39FF14');
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    circle(-12, -26 + Math.sin(t * 6) * 5, 9, 'rgba(142,68,173,0.8)');
    circle(12, -34 + Math.cos(t * 7) * 5, 7, 'rgba(57,255,20,0.8)');
  } else if (type === 'kalash') {
    ctx.fillStyle = '#F1C40F'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 12, 36, 0, TAU); ctx.fill(); ctx.stroke();
    rr(-18, -34, 36, 18, 6); ctx.fill(); ctx.stroke();
  } else if (type === 'flute') {
    ctx.save();
    ctx.rotate(-0.35);
    ctx.fillStyle = '#E69F38'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rr(-16, -95, 16, 190, 7); ctx.fill(); ctx.stroke();
    for (let k = -55; k <= 55; k += 22) circle(-8, k, 3, INK);
    ctx.restore();
  } else if (type === 'mace') {
    // Ornate golden Gada resting on right shoulder, tilted slightly outward
    ctx.save();
    ctx.rotate(0.24);
    ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 75); ctx.lineTo(0, -85); ctx.stroke();
    ctx.strokeStyle = '#B7850B'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 75); ctx.lineTo(0, -85); ctx.stroke();
    circle(0, 78, 10, '#F1C40F'); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    circle(0, -118, 42, '#D4AC0D'); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = '#F7DC6F'; ctx.lineWidth = 4;
    [-18, 0, 18].forEach((dx) => {
      ctx.beginPath(); ctx.ellipse(dx * 0.4, -118, Math.abs(dx) + 8, 38, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    });
    ctx.fillStyle = '#F1C40F'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-14, -156); ctx.lineTo(0, -192); ctx.lineTo(14, -156); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (type === 'sword') {
    // Curved Chandrahas Talwar angled outward to the right
    ctx.save();
    ctx.rotate(0.32);
    ctx.fillStyle = '#E5E8E8'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -25);
    ctx.quadraticCurveTo(-24, -135, 16, -225);
    ctx.quadraticCurveTo(22, -130, 12, -25);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#99A3A4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(-8, -125, 10, -195); ctx.stroke();
    ctx.fillStyle = '#F1C40F'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rr(-32, -28, 64, 16, 6); ctx.fill(); ctx.stroke();
    rr(-8, -12, 16, 54, 5); ctx.fill(); ctx.stroke();
    circle(0, 48, 12, '#D4AC0D'); ctx.stroke();
    ctx.restore();
  } else if (type === 'bow') {
    // Golden Dhanush (bow) slung on the right shoulder
    ctx.save();
    ctx.rotate(0.28);
    ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-20, -40, 110, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = '#D4AC0D'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-20, -40, 110, -1.25, 1.25); ctx.stroke();
    // Bowstring
    const x0 = -20 + Math.cos(-1.25) * 110, y0 = -40 + Math.sin(-1.25) * 110;
    const x1 = -20 + Math.cos(1.25) * 110, y1 = -40 + Math.sin(1.25) * 110;
    ctx.strokeStyle = '#F4F6F9'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawArm(sx, sy, shDeg, elDeg, len1, len2, skin, prop, t) {
  const a1 = (shDeg * Math.PI) / 180;
  const a2 = a1 + (elDeg * Math.PI) / 180;
  const ex = sx + Math.sin(a1) * len1;
  const ey = sy + Math.cos(a1) * len1;
  const hx = ex + Math.sin(a2) * len2;
  const hy = ey + Math.cos(a2) * len2;

  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.strokeStyle = skin; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();

  circle(hx, hy, 16, skin);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();

  if (prop) {
    if (typeof prop === 'function') prop(hx, hy);
    else drawProp(prop, hx, hy, t);
  }
}

export function character(spec = {}, pose = {}) {
  const {
    skin = '#E8B89A',
    hair = 'short',
    crescent = false,
    forehead = 'none',
    neck = 'none',
    snake = false,
    throatGlow = null,
    outfit = 'robe',
    bodyCol = '#3A7CA5',
    aura = null,
  } = spec;

  const {
    x = 540, y = 1280, s = 1, dir = 1,
    eyes = 'calm', mouth = 'serene', brow = 0,
    armL = [18, 12], armR = [-18, -12],
    holdL = null, holdR = null,
    lean = 0, walk = 0, blink = 0, t = 0,
  } = pose;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * dir, s);
  ctx.rotate(lean);

  if (aura) {
    const g = ctx.createRadialGradient(0, -340, 20, 0, -340, 190);
    g.addColorStop(0, aura);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -340, 190, 0, TAU); ctx.fill();
  }

  if (hair === 'jata' || hair === 'krishna') {
    ctx.fillStyle = hair === 'krishna' ? '#162844' : '#241B18';
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-74, -345);
    ctx.quadraticCurveTo(-114, -270, -90, -210);
    ctx.quadraticCurveTo(-76, -185, -52, -195);
    ctx.lineTo(52, -195);
    ctx.quadraticCurveTo(76, -185, 90, -210);
    ctx.quadraticCurveTo(114, -270, 74, -345);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  const stride = walk ? Math.sin(walk) * 35 : 0;
  ctx.lineCap = 'round';
  [[-30, -stride], [30, stride]].forEach(([lx, dx]) => {
    ctx.strokeStyle = INK; ctx.lineWidth = 36;
    ctx.beginPath(); ctx.moveTo(lx, -80); ctx.lineTo(lx + dx, 0); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.moveTo(lx, -80); ctx.lineTo(lx + dx, 0); ctx.stroke();
  });

  drawArm(-68, -220, armL[0], armL[1], 75, 70, skin, holdL, t);

  ctx.fillStyle = (outfit === 'tiger' || outfit === 'pitambar') ? skin : bodyCol;
  ctx.strokeStyle = INK; ctx.lineWidth = 7;
  rr(-66, -245, 132, 165, 36); ctx.fill(); ctx.stroke();

  if (outfit === 'tiger') {
    ctx.fillStyle = '#E67E22'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    rr(-68, -150, 136, 85, 18); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    [[-40, -135, -18, -118], [15, -130, 42, -112], [-25, -95, 10, -82]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });
  } else if (outfit === 'pitambar') {
    // Golden-yellow Pitambar dhoti + coral-red waist sash + Uttariya drape
    ctx.fillStyle = '#F7C948'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    rr(-68, -142, 136, 92, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E05A47'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rr(-70, -152, 140, 26, 12); ctx.fill(); ctx.stroke();
    // Uttariya golden sash across left shoulder
    ctx.fillStyle = '#F7C948'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-60, -242); ctx.lineTo(-28, -242); ctx.lineTo(58, -148); ctx.lineTo(28, -148); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Golden armbands
    ctx.fillStyle = '#F1C40F'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    rr(-78, -214, 18, 12, 5); ctx.fill(); ctx.stroke();
    rr(60, -214, 18, 12, 5); ctx.fill(); ctx.stroke();
  } else if (outfit === 'royal') {
    ctx.fillStyle = '#F1C40F'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rr(-66, -145, 132, 80, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#C0392B';
    ctx.beginPath(); ctx.moveTo(-62, -238); ctx.lineTo(-22, -238); ctx.lineTo(62, -130); ctx.lineTo(25, -130); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (outfit === 'armor') {
    ctx.fillStyle = '#922B21'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rr(-64, -235, 128, 120, 22); ctx.fill(); ctx.stroke();
    circle(0, -185, 18, '#D4AC0D'); ctx.stroke();
  }

  rr(-20, -278, 40, 42, 10);
  ctx.fillStyle = throatGlow || skin;
  ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();

  if (throatGlow) {
    const tg = ctx.createRadialGradient(0, -258, 4, 0, -258, 52);
    tg.addColorStop(0, throatGlow);
    tg.addColorStop(1, 'rgba(0,180,216,0)');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.arc(0, -258, 52, 0, TAU); ctx.fill();
  }

  if (neck === 'rudraksha') {
    for (let i = -3; i <= 3; i++) {
      circle(i * 11, -242 + (9 - i * i) * 2.2, 6, '#7E5109');
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    }
  } else if (neck === 'vaijayanti') {
    // Golden pearl necklace + long Vaijayanti garland
    for (let i = -4; i <= 4; i++) {
      circle(i * 10, -238 + (16 - i * i) * 1.4, 5.5, '#FFD43B');
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, -238, 44, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, -238, 44, 0.25, Math.PI - 0.25); ctx.stroke();
  } else if (neck === 'garland') {
    ctx.strokeStyle = '#F1C40F'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(0, -245, 42, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  if (snake) {
    ctx.strokeStyle = INK; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(0, -246, 36, -0.1, Math.PI + 0.1); ctx.stroke();
    ctx.strokeStyle = '#2E86C1'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, -246, 36, -0.1, Math.PI + 0.1); ctx.stroke();
    circle(44, -245, 11, '#2E86C1'); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  }

  circle(0, -342, 74, skin);
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();

  if (forehead === 'tripundra') {
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    [-382, -372, -362].forEach((yy) => {
      ctx.beginPath(); ctx.moveTo(-26, yy); ctx.lineTo(26, yy); ctx.stroke();
    });
    circle(0, -372, 6, '#D62839');
  } else if (forehead === 'vaishnava') {
    // Classic Vaishnava U-shaped white Tilak + red center dot
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -394); ctx.lineTo(-10, -366);
    ctx.quadraticCurveTo(0, -356, 10, -366);
    ctx.lineTo(10, -394);
    ctx.stroke();
    circle(0, -375, 4.5, '#E53935');
  } else if (forehead === 'tilak') {
    ctx.fillStyle = '#D62839';
    rr(-4, -390, 8, 28, 3); ctx.fill();
  }

  const eyeY = -342;
  [-24, 24].forEach((ex) => {
    if (blink > 0.5 || eyes === 'closed') {
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(ex - 12, eyeY); ctx.lineTo(ex + 12, eyeY); ctx.stroke();
    } else {
      const r = eyes === 'wide' ? 14 : 11;
      circle(ex, eyeY, r, '#FFFFFF'); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      circle(ex, eyeY, 5, INK);
      circle(ex - 2, eyeY - 2, 2, '#FFFFFF');
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ex - 14, eyeY - 18 - brow * 6);
    ctx.lineTo(ex + 14, eyeY - 18 + (ex < 0 ? brow * -4 : brow * 4));
    ctx.stroke();
  });

  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
  if (mouth === 'o') {
    circle(0, -304, 12, '#7B241C'); ctx.stroke();
  } else if (mouth === 'smile') {
    ctx.beginPath(); ctx.arc(0, -310, 18, 0.2, Math.PI - 0.2); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-14, -304); ctx.quadraticCurveTo(0, -298, 14, -304); ctx.stroke();
  }

  if (hair === 'jata') {
    ctx.fillStyle = '#241B18'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, -424, 34, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -352, 75, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.stroke();
    if (crescent) {
      ctx.fillStyle = '#F8F9F9'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(24, -426, 16, 0.6, Math.PI * 1.65); ctx.arc(17, -428, 13, Math.PI * 1.65, 0.6, true); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  } else if (hair === 'krishna') {
    // Golden Kundal earrings
    [-74, 74].forEach((ex) => {
      circle(ex, -330, 12, '#F1C40F');
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      circle(ex, -330, 4, '#E74C3C');
    });
    // Wavy dark-navy curly hair + top bun + golden mukut band + Morpankh
    ctx.fillStyle = '#162844'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-6, -424, 34, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-76, -338);
    ctx.quadraticCurveTo(-86, -412, 0, -418);
    ctx.quadraticCurveTo(86, -412, 76, -338);
    ctx.quadraticCurveTo(54, -378, 0, -384);
    ctx.quadraticCurveTo(-54, -378, -76, -338);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Golden mukut headband
    ctx.fillStyle = '#F1C40F'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rr(-54, -408, 108, 22, 10); ctx.fill(); ctx.stroke();
    circle(0, -397, 8, '#E74C3C');
    // Morpankh (peacock feather) tucked on left
    ctx.save();
    ctx.translate(-32, -416);
    ctx.rotate(-0.48);
    ctx.strokeStyle = '#1E8449'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, -45, -16, -84); ctx.stroke();
    ell(-16, -88, 20, 28, '#2ECC71', -0.1);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    ell(-16, -88, 12, 18, '#1F618D', -0.1);
    circle(-16, -88, 6, '#F1C40F');
    ctx.restore();
  } else if (hair === 'crown') {
    ctx.fillStyle = '#F1C40F'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-54, -402); ctx.lineTo(-42, -455); ctx.lineTo(-18, -425);
    ctx.lineTo(0, -472); ctx.lineTo(18, -425); ctx.lineTo(42, -455); ctx.lineTo(54, -402); ctx.closePath();
    ctx.fill(); ctx.stroke();
    circle(0, -422, 8, '#D62839');
  } else if (hair === 'horns') {
    ctx.fillStyle = '#E5E7E9'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    [[-1, -46], [1, 46]].forEach(([s_, hx]) => {
      ctx.beginPath();
      ctx.moveTo(hx, -392);
      ctx.quadraticCurveTo(hx + s_ * 34, -430, hx + s_ * 12, -465);
      ctx.quadraticCurveTo(hx + s_ * 10, -425, hx - s_ * 12, -402);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  }

  drawArm(68, -220, armR[0], armR[1], 75, 70, skin, holdR, t);

  ctx.restore();
}

export function kailashBg(t, { dusk = false } = {}) {
  const g = ctx.createLinearGradient(0, -200, 0, H + 200);
  if (dusk) {
    g.addColorStop(0, '#1B1438'); g.addColorStop(0.55, '#9B4B6E'); g.addColorStop(1, '#F29F67');
  } else {
    g.addColorStop(0, '#0E2439'); g.addColorStop(0.55, '#2E6F9E'); g.addColorStop(1, '#89C2D9');
  }
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);

  ctx.fillStyle = dusk ? '#3D2B56' : '#4A6FA5';
  ctx.beginPath();
  ctx.moveTo(-300, 1280); ctx.lineTo(180, 640); ctx.lineTo(540, 960);
  ctx.lineTo(900, 560); ctx.lineTo(1380, 1280); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#EEF5FC';
  ctx.beginPath(); ctx.moveTo(180, 640); ctx.lineTo(85, 770); ctx.lineTo(275, 770); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(900, 560); ctx.lineTo(790, 720); ctx.lineTo(1010, 720); ctx.closePath(); ctx.fill();

  for (let i = 0; i < 4; i++) {
    const mx = ((i * 380 + t * 40) % 1500) - 200;
    ell(mx, 1080 + (i % 2) * 60, 260, 42, 'rgba(255,255,255,0.18)');
  }

  ctx.fillStyle = dusk ? '#241E30' : '#2B3A4A';
  ctx.fillRect(-300, 1240, W + 600, 800);
}

export function oceanChurnBg(t, { churn = 0, poison = 0 } = {}) {
  const g = ctx.createLinearGradient(0, -200, 0, H);
  g.addColorStop(0, poison > 0.5 ? '#2B1438' : '#183A5A');
  g.addColorStop(0.55, poison > 0.5 ? '#5E2B6B' : '#4EA8DE');
  g.addColorStop(1, '#A9DEF9');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);

  ctx.fillStyle = '#D6F0FA'; ctx.fillRect(-300, 1080, W + 600, 950);
  ctx.fillStyle = '#90E0EF';
  for (let i = 0; i < 7; i++) {
    const wx = ((i * 240 + t * 110) % 1500) - 180;
    rr(wx, 1130 + (i % 3) * 45, 160, 22, 11); ctx.fill();
  }

  const sway = Math.sin(t * 10) * 12 * churn;
  ctx.save(); ctx.translate(540 + sway, 1180);
  ctx.fillStyle = '#8D6242'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-130, 0); ctx.lineTo(-75, -410); ctx.lineTo(75, -410); ctx.lineTo(130, 0); ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.strokeStyle = INK; ctx.lineWidth = 28;
  ctx.beginPath(); ctx.moveTo(-380, -180); ctx.lineTo(380, -180); ctx.stroke();
  ctx.strokeStyle = '#27AE60'; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(-380, -180); ctx.lineTo(380, -180); ctx.stroke();
  ctx.restore();

  if (poison > 0) {
    const py = 820 - 160 * poison;
    const pr = 120 * poison;
    const pg = ctx.createRadialGradient(540, py, 10, 540, py, pr * 1.6);
    pg.addColorStop(0, 'rgba(57,255,20,0.95)');
    pg.addColorStop(0.55, 'rgba(142,68,173,0.85)');
    pg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(540, py, pr * 1.6, 0, TAU); ctx.fill();
    circle(540, py, pr * 0.65, '#39FF14');
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  }
}

export function throatCutaway(t, progress = 0.5) {
  ctx.fillStyle = '#0D1B2A'; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = '#1B3A4B'; ctx.strokeStyle = '#4FD1E8'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(220, 1450); ctx.quadraticCurveTo(260, 1050, 410, 960);
  ctx.lineTo(410, 560); ctx.lineTo(670, 560); ctx.lineTo(670, 960);
  ctx.quadraticCurveTo(820, 1050, 860, 1450); ctx.closePath();
  ctx.fill(); ctx.stroke();

  rr(495, 560, 90, 520, 40); ctx.fillStyle = '#09111A'; ctx.fill();

  const py = lerp(610, 860, clamp(progress * 1.4));
  const blue = clamp((progress - 0.4) * 2);
  const col = blue > 0.5 ? '#00B4D8' : '#39FF14';
  const g = ctx.createRadialGradient(540, py, 8, 540, py, 140);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(540, py, 140, 0, TAU); ctx.fill();
  circle(540, py, 44, col); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
}

export function pill(text, x, y, bg = '#FFD43B', fg = INK, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = '900 40px Inter, "Nirmala UI", sans-serif';
  const w = Math.max(220, ctx.measureText(text).width + 64);
  rr(-w / 2, -40, w, 80, 40);
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

export function warning(x, y, s = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#D62839'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(70, 55); ctx.lineTo(-70, 55); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 68px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, 12);
  ctx.restore();
}
