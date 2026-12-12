// God-Video Exact Vector Character Renderer (Thin 2px Ink, 3D Radial Shading, Almond Eyes, Namaste/Abhaya Hands, Halo Ring)
import { ctx, TAU, rr, circle, ell, line } from './lib.js';

const INK = '#231815';

function shadedGrad(x, y, r, baseCol, lightCol, darkCol) {
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r);
  g.addColorStop(0, lightCol || baseCol);
  g.addColorStop(0.65, baseCol);
  g.addColorStop(1, darkCol || baseCol);
  return g;
}

function drawHand(hx, hy, skin, mode = 'open') {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.fillStyle = skin; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
  if (mode === 'namaste') {
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.quadraticCurveTo(10, -4, 7, 10);
    ctx.lineTo(-7, 10); ctx.quadraticCurveTo(-10, -4, 0, -16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    line([[0, -13], [0, 8]], INK, 1.4);
  } else {
    // Detailed palm + 4 fingers
    ctx.beginPath();
    ctx.ellipse(0, 2, 8, 9, 0, 0, TAU);
    ctx.fill(); ctx.stroke();
    [-5, -1.5, 2, 5.5].forEach((fx, fi) => {
      const fh = fi === 1 || fi === 2 ? 12 : 9.5;
      rr(fx - 1.8, -fh - 2, 3.6, fh, 1.8); ctx.fill(); ctx.stroke();
    });
  }
  ctx.restore();
}

function drawProp(type, x, y, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (type === 'trishul') {
    line([[0, 155], [0, -190]], INK, 6.5);
    line([[0, 155], [0, -190]], '#C9A45C', 3.5);
    ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(-30, -172); ctx.quadraticCurveTo(-32, -125, 0, -125); ctx.quadraticCurveTo(32, -125, 30, -172); ctx.moveTo(0, -125); ctx.lineTo(0, -212); ctx.stroke();
    ctx.strokeStyle = '#E5E8E8'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-30, -172); ctx.quadraticCurveTo(-32, -125, 0, -125); ctx.quadraticCurveTo(32, -125, 30, -172); ctx.moveTo(0, -125); ctx.lineTo(0, -212); ctx.stroke();
    // Damaru tied to Trishul
    ctx.fillStyle = '#D35400'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-12, -96); ctx.lineTo(12, -82); ctx.lineTo(12, -96); ctx.lineTo(-12, -82); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (type === 'chakra') {
    ctx.save(); ctx.translate(0, -36); ctx.rotate(t * 5.0);
    const rg = ctx.createRadialGradient(0, 0, 6, 0, 0, 48);
    rg.addColorStop(0, 'rgba(255,220,90,0.75)'); rg.addColorStop(1, 'rgba(255,140,0,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 48, 0, TAU); ctx.fill();
    circle(0, 0, 26, '#FFD43B'); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    circle(0, 0, 10, '#E67E22'); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      line([[Math.cos(a) * 10, Math.sin(a) * 10], [Math.cos(a) * 32, Math.sin(a) * 32]], '#FFD43B', 3.5);
    }
    ctx.restore();
  } else if (type === 'veena') {
    ctx.rotate(-0.32);
    line([[0, 75], [0, -125]], INK, 6); line([[0, 75], [0, -125]], '#D4AC0D', 3.5);
    circle(0, 52, 18, '#E67E22'); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    circle(0, -100, 14, '#E67E22'); ctx.stroke();
  } else if (type === 'kamandalu') {
    ell(0, 12, 16, 20, '#D4AC0D'); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -8, 12, Math.PI, 0); ctx.stroke();
  } else if (type === 'lotus') {
    ell(0, -8, 14, 9, '#FF80AB'); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    ell(-7, -4, 10, 7, '#FF4081', -0.4); ctx.stroke();
    ell(7, -4, 10, 7, '#FF4081', 0.4); ctx.stroke();
  } else if (type === 'pash') {
    ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -34, 22, 0, TAU); ctx.stroke();
  } else if (type === 'mace') {
    ctx.rotate(0.18);
    line([[0, 65], [0, -75]], INK, 6.5); line([[0, 65], [0, -75]], '#D4AC0D', 3.5);
    circle(0, -94, 24, '#F1C40F'); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  } else if (type === 'flute') {
    ctx.rotate(-0.25);
    ctx.fillStyle = '#E69F38'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    rr(-6, -68, 8, 136, 4); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawHead(x, y, r, { skin, hair, crescent, forehead, species, gender, beard, mustache, eyes, mouth, blink, halo }) {
  const isFem = gender === 'female';
  ctx.save();
  ctx.translate(x, y);

  // Sacred Prabhamandala Halo Ring behind head
  if (halo !== false) {
    const hg = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.9);
    hg.addColorStop(0, 'rgba(255, 245, 210, 0.36)');
    hg.addColorStop(1, 'rgba(255, 245, 210, 0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, r * 1.9, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 240, 180, 0.65)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.25, 0, TAU); ctx.stroke();
  }

  // Flowing back hair for females
  if (isFem) {
    ctx.fillStyle = '#1E1B1A'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.9, -r * 0.2);
    ctx.quadraticCurveTo(-r * 1.25, r * 0.8, -r * 0.8, r * 1.6);
    ctx.lineTo(r * 0.8, r * 1.6);
    ctx.quadraticCurveTo(r * 1.25, r * 0.8, r * 0.9, -r * 0.2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Ears + Gold Kundal Earrings
  [-r * 0.96, r * 0.96].forEach((ex) => {
    ell(ex, r * 0.08, r * 0.16, r * 0.24, skin); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    circle(ex, r * 0.28, r * 0.11, '#F1C40F'); ctx.stroke();
  });

  // Shaded Face
  ctx.fillStyle = shadedGrad(0, 0, r * 1.15, skin, '#FFFFFF44', '#00000022');
  ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();

  // Warm cheek blush
  ell(-r * 0.52, r * 0.22, r * 0.16, r * 0.09, 'rgba(231, 76, 60, 0.18)');
  ell(r * 0.52, r * 0.22, r * 0.16, r * 0.09, 'rgba(231, 76, 60, 0.18)');

  // Expressive Almond Eyes + Lashes + Brows
  const ey = -r * 0.04;
  [-r * 0.34, r * 0.34].forEach((ex, ei) => {
    const sgn = ei === 0 ? -1 : 1;
    if (blink > 0.5 || eyes === 'closed') {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(ex - 11, ey); ctx.quadraticCurveTo(ex, ey + 6, ex + 11, ey); ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(ex - 13, ey); ctx.quadraticCurveTo(ex, ey - 11, ex + 13, ey);
      ctx.quadraticCurveTo(ex, ey + 10, ex - 13, ey); ctx.closePath(); ctx.fill(); ctx.stroke();
      circle(ex, ey, 5.5, '#1B1A20');
      circle(ex - 1.8, ey - 1.8, 2.0, '#FFFFFF');
      // Curved upper lash & wing
      line([[ex + sgn * 11, ey - 2], [ex + sgn * 16, ey - 7]], INK, 2.2);
    }
    // Delicate arched eyebrow
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ex - 12, ey - 13); ctx.quadraticCurveTo(ex, ey - 18, ex + 12, ey - 13); ctx.stroke();
  });

  // Delicate nose & soft smile
  ctx.strokeStyle = 'rgba(35, 24, 21, 0.55)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(0, r * 0.14, 3.5, 0.2, Math.PI - 0.2); ctx.stroke();

  if (mouth === 'o') {
    ell(0, r * 0.40, 6.5, 8, '#8E2822'); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
  } else {
    ctx.strokeStyle = isFem ? '#C0392B' : INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, r * 0.30, 11, 0.25, Math.PI - 0.25); ctx.stroke();
  }

  if (species === 'asura') {
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    [[-10, r * 0.38], [10, r * 0.38]].forEach(([fx, fy]) => {
      ctx.beginPath(); ctx.moveTo(fx - 4, fy); ctx.lineTo(fx, fy - 10); ctx.lineTo(fx + 4, fy); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  }

  // Forehead Tilak / Tripundra / Vaishnava
  if (forehead === 'tripundra') {
    [-r * 0.46, -r * 0.36].forEach((yy) => line([[-15, yy], [15, yy]], '#FFFFFF', 2.8));
    circle(0, -r * 0.41, 4.2, '#D62839');
  } else if (forehead === 'vaishnava') {
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-6, -r * 0.62); ctx.lineTo(-6, -r * 0.32); ctx.quadraticCurveTo(0, -r * 0.22, 6, -r * 0.32); ctx.lineTo(6, -r * 0.62); ctx.stroke();
    circle(0, -r * 0.40, 3.0, '#E53935');
  } else {
    circle(0, -r * 0.38, isFem ? 5.2 : 4.2, '#D62839');
  }

  // Hair / Crown / Jata + Ganga Fountain
  if (isFem) {
    ctx.fillStyle = '#1E1B1A'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, -r * 0.14, r * 1.01, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.stroke();
  }
  if (species === 'asura') {
    ctx.fillStyle = '#F1C40F'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    [[-1, -r * 0.78], [1, -r * 0.78]].forEach(([sd, hy]) => {
      ctx.beginPath(); ctx.moveTo(sd * 20, hy); ctx.quadraticCurveTo(sd * 42, hy - 32, sd * 22, hy - 48); ctx.quadraticCurveTo(sd * 16, hy - 22, sd * 8, hy); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  } else if (hair === 'crown' || hair === 'krishna') {
    ctx.fillStyle = '#E5B94C'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-r * 0.60, -r * 0.68); ctx.lineTo(-r * 0.42, -r * 1.32); ctx.lineTo(0, -r * 1.60); ctx.lineTo(r * 0.42, -r * 1.32); ctx.lineTo(r * 0.60, -r * 0.68); ctx.closePath(); ctx.fill(); ctx.stroke();
    circle(0, -r * 0.98, 5.5, '#D62839');
    if (hair === 'krishna') {
      line([[-10, -r * 1.38], [-22, -r * 1.85]], '#27AE60', 3);
      ell(-24, -r * 1.90, 9, 14, '#2ECC71', -0.2);
      circle(-24, -r * 1.90, 3.5, '#1F618D');
    }
  } else if (hair === 'jata') {
    const bCol = beard ? '#E5E8E8' : '#4E342E';
    ctx.fillStyle = bCol; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, -r * 0.14, r * 1.01, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.stroke();
    ell(0, -r * 1.05, r * 0.45, r * 0.28, bCol); ctx.stroke();
    ell(0, -r * 1.30, r * 0.30, r * 0.22, bCol); ctx.stroke();
    if (crescent) {
      ctx.fillStyle = '#F8F9F9'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(14, -r * 1.08, 9, 0.6, Math.PI * 1.65); ctx.arc(9, -r * 1.10, 7, Math.PI * 1.65, 0.6, true); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Ganga fountain spouting from top of Shiva's jata
      ctx.strokeStyle = '#85C1E9'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(0, -r * 1.48); ctx.quadraticCurveTo(-18, -r * 1.95, -34, -r * 1.55); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -r * 1.48); ctx.quadraticCurveTo(18, -r * 1.95, 34, -r * 1.55); ctx.stroke();
    }
  }

  // Beard & Mustache
  if (beard || mustache) {
    ctx.fillStyle = '#E5E8E8'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    if (beard) {
      ctx.beginPath(); ctx.moveTo(-r * 0.52, r * 0.34); ctx.quadraticCurveTo(0, r * 1.15, r * 0.52, r * 0.34); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, r * 0.20); ctx.quadraticCurveTo(-18, r * 0.10, -26, r * 0.26); ctx.quadraticCurveTo(-12, r * 0.30, 0, r * 0.25); ctx.quadraticCurveTo(12, r * 0.30, 26, r * 0.26); ctx.quadraticCurveTo(18, r * 0.10, 0, r * 0.20); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export function character(spec = {}, pose = {}) {
  const {
    skin = '#E8B89A', hair = 'crown', crescent = false, forehead = 'tilak',
    neck = 'garland', snake = false, outfit = 'dhoti', bodyCol = '#F7C948',
    sashCol = '#C0392B', aura = null, gender = 'male', species = 'human',
    heads = 1, beard = false, mustache = false, cloud = false, halo = true,
  } = spec;

  const {
    x = 540, y = 1200, s = 1, dir = 1, eyes = 'calm', mouth = 'smile',
    armL = [-28, -40], armR = [45, -45], holdL = null, holdR = null,
    namaste = false, meditate = false, walk = 0, blink = 0, t = 0,
  } = pose;

  const isFem = gender === 'female';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * dir, s);

  if (aura) {
    const g = ctx.createRadialGradient(0, -180, 15, 0, -180, 195);
    g.addColorStop(0, aura); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -180, 195, 0, TAU); ctx.fill();
  }

  if (cloud) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    circle(-44, 8, 26, 'rgba(255,255,255,0.92)');
    circle(0, 4, 34, 'rgba(255,255,255,0.95)');
    circle(44, 8, 26, 'rgba(255,255,255,0.92)');
  }

  // Legs + Feet + Gold Anklets
  if (meditate) {
    ctx.fillStyle = bodyCol; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ell(0, -26, 62, 24, bodyCol); ctx.stroke();
  } else {
    const st = walk ? Math.sin(walk) * 18 : 0;
    [[-19, -st], [19, st]].forEach(([lx, dx]) => {
      line([[lx, -58], [lx + dx, -6]], INK, 18);
      line([[lx, -58], [lx + dx, -6]], skin, 13.5);
      line([[lx + dx - 7, -12], [lx + dx + 7, -12]], '#F1C40F', 3.5);
      ell(lx + dx, -2, 11, 5.5, skin); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    });
  }

  // Organic Shaded Torso + Outfit
  const topY = meditate ? -152 : -194;
  const chestFill = (outfit === 'tiger' || outfit === 'pitambar') ? skin : bodyCol;
  ctx.fillStyle = shadedGrad(0, topY + 60, 75, chestFill, '#FFFFFF33', '#00000022');
  ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-44, topY + 12);
  ctx.quadraticCurveTo(0, topY - 4, 44, topY + 12);
  ctx.quadraticCurveTo(50, topY + 75, 42, topY + 135);
  ctx.lineTo(-42, topY + 135);
  ctx.quadraticCurveTo(-50, topY + 75, -44, topY + 12);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  if (isFem) {
    ctx.fillStyle = bodyCol; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-42, topY + 75); ctx.lineTo(42, topY + 75); ctx.lineTo(62, topY + 148); ctx.lineTo(-62, topY + 148); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sashCol;
    ctx.beginPath(); ctx.moveTo(-40, topY + 8); ctx.lineTo(-18, topY + 8); ctx.lineTo(42, topY + 82); ctx.lineTo(20, topY + 82); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (outfit === 'tiger') {
    ctx.fillStyle = '#E67E22'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    rr(-46, topY + 68, 92, 68, 14); ctx.fill(); ctx.stroke();
    [[-26, 82, -16, 102], [4, 78, 14, 98], [24, 86, 32, 106], [-12, 110, -4, 128]].forEach(([x1, y1, x2, y2]) => line([[x1, topY + y1], [x2, topY + y2]], INK, 2.5));
  } else {
    ctx.fillStyle = sashCol; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-38, topY + 8); ctx.lineTo(-16, topY + 8); ctx.lineTo(42, topY + 82); ctx.lineTo(20, topY + 82); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Smiling Vasuki Snake or Rudraksha / Gold Mala
  if (snake) {
    ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, topY + 12, 28, -0.1, Math.PI + 0.1); ctx.stroke();
    ctx.strokeStyle = '#58D68D'; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.arc(0, topY + 12, 28, -0.1, Math.PI + 0.1); ctx.stroke();
    circle(32, topY - 4, 8.5, '#58D68D'); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    circle(30, topY - 6, 1.5, INK); circle(35, topY - 6, 1.5, INK);
  }
  if (neck === 'garland' || outfit === 'tiger') {
    for (let i = -3; i <= 3; i++) {
      circle(i * 9, topY + 18 + (9 - i * i) * 1.4, 3.6, outfit === 'tiger' ? '#7E5109' : '#FFD43B');
      ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
    }
  }

  // Arms + Detailed Hands + Gold Wristbands
  const sy = topY + 24;
  if (namaste) {
    line([[-44, sy], [-22, sy + 28], [-6, sy + 18]], INK, 16); line([[-44, sy], [-22, sy + 28], [-6, sy + 18]], skin, 11.5);
    line([[44, sy], [22, sy + 28], [6, sy + 18]], INK, 16); line([[44, sy], [22, sy + 28], [6, sy + 18]], skin, 11.5);
    drawHand(0, sy + 16, skin, 'namaste');
  } else {
    const drawA = (sx, dx, dy, prop) => {
      const hx = sx + dx, hy = sy + dy;
      line([[sx, sy], [hx, hy]], INK, 16); line([[sx, sy], [hx, hy]], skin, 11.5);
      line([[hx - 5, hy + 4], [hx + 5, hy + 4]], '#F1C40F', 3);
      drawHand(hx, hy, skin, 'open');
      if (prop) { if (typeof prop === 'function') prop(hx, hy); else drawProp(prop, hx, hy, t); }
    };
    drawA(-44, armL[0], armL[1], holdL);
    drawA(44, armR[0], armR[1], holdR);
  }

  // Heads (1 or 4-Head Brahma)
  const hy = topY - 54;
  const headCfg = { skin, hair, crescent, forehead, species, gender, beard, mustache, eyes, mouth, blink, halo };
  if (heads === 4) {
    drawHead(-44, hy + 8, 35, { ...headCfg, halo: false });
    drawHead(44, hy + 8, 35, { ...headCfg, halo: false });
    drawHead(0, hy, 45, headCfg);
  } else {
    drawHead(0, hy, 52, headCfg);
  }

  ctx.restore();
}
