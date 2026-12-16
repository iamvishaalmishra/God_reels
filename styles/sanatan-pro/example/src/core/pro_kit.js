// Sanatan-Pro Kit — Semi-realistic anime-inspired vector characters & cinematic backgrounds
import { ctx, W, H, TAU, clamp, lerp, rnd, rr, circle, ell } from './lib.js';

const INK = '#161118';

// Reusable character presets — instantly recognizable silhouettes
export const CAST = {
  shiva: {
    id: 'shiva', skin: '#9FC4DC', skinShade: '#6B93B0',
    hair: 'jata', hairCol: '#1D1821', crescent: true,
    tilak: 'tripundra', thirdEye: true,
    neck: 'snake_rudraksha', outfit: 'tiger',
    aura: 'rgba(110, 210, 255, 0.35)',
  },
  hanuman: {
    id: 'hanuman', skin: '#EE954E', skinShade: '#BD6727',
    hair: 'crown', hairCol: '#241914', vanara: true, tail: true,
    tilak: 'ram', neck: 'rudraksha_garland', outfit: 'saffron_dhoti',
    aura: 'rgba(255, 190, 70, 0.38)',
  },
  kamdev: {
    id: 'kamdev', skin: '#F4C5A3', skinShade: '#CA8E68',
    hair: 'crown_lotus', hairCol: '#1F1722',
    tilak: 'chandan', neck: 'royal_necklace', outfit: 'silk_dhoti',
    bodyCol: '#E85D75', aura: 'rgba(255, 150, 190, 0.35)',
  },
  tarakasur: {
    id: 'tarakasur', skin: '#754485', skinShade: '#4B2459',
    hair: 'horns', hairCol: '#170E1C', fangs: true, eyeCol: '#FF3B3B',
    tilak: 'asura', neck: 'gold_collar', outfit: 'armor',
    bodyCol: '#5B1A24', aura: 'rgba(255, 50, 70, 0.38)',
  },
  valmiki: {
    id: 'valmiki', skin: '#E6B79A', skinShade: '#BD886A',
    hair: 'rishi', hairCol: '#E8EBF0', beard: true,
    tilak: 'tripundra', neck: 'rudraksha', outfit: 'sage_robe',
    bodyCol: '#D97228', aura: 'rgba(255, 230, 170, 0.28)',
  },
  ram: {
    id: 'ram', skin: '#6CB4E8', skinShade: '#4283B8',
    hair: 'crown', hairCol: '#141B29', shoulderBow: true,
    tilak: 'vaishnava', neck: 'vaijayanti', outfit: 'pitambar',
    aura: 'rgba(120, 210, 255, 0.40)',
  },
  lakshman: {
    id: 'lakshman', skin: '#F4C5A3', skinShade: '#CA8E68',
    hair: 'crown', hairCol: '#1D1821', shoulderBow: true,
    tilak: 'vaishnava', neck: 'royal_necklace', outfit: 'pitambar',
    aura: 'rgba(255, 220, 120, 0.36)',
  },
  ravan: {
    id: 'ravan', skin: '#C48A69', skinShade: '#8F5B3E',
    hair: 'crown', hairCol: '#140E14', fangs: true,
    beard: true, beardCol: '#1B141A', mustache: true,
    tilak: 'tripundra', neck: 'gold_collar', outfit: 'armor',
    bodyCol: '#7B1E26', aura: 'rgba(255, 80, 80, 0.34)',
  },
  krishna: {
    id: 'krishna', skin: '#5FA8E6', skinShade: '#367AB8',
    hair: 'krishna', hairCol: '#111A2B', peacock: true,
    tilak: 'vaishnava', neck: 'vaijayanti', outfit: 'pitambar',
    aura: 'rgba(255, 220, 100, 0.40)',
  },
  shani: {
    id: 'shani', skin: '#3D4866', skinShade: '#232A3E',
    hair: 'crown', hairCol: '#0E111A',
    tilak: 'tripundra', eyeCol: '#64DFDF',
    neck: 'gold_collar', outfit: 'armor',
    bodyCol: '#1C2233', aura: 'rgba(100, 160, 255, 0.42)',
  },
};

// Cinematic layered backgrounds with embers/snow/rays
export function proBg(t, { mood = 'kailash', embers = true, rays = false, lightning = false } = {}) {
  const palettes = {
    kailash: ['#081020', '#16294A', '#26486E'],
    ocean: ['#091322', '#142A44', '#1D4D6B'],
    battlefield: ['#1A0710', '#4A121C', '#7A231E'],
    sunrise: ['#1D1230', '#6E353B', '#D97B38'],
    forest: ['#0B1A16', '#17382C', '#24523D'],
  };
  const [c0, c1, c2] = palettes[mood] || palettes.kailash;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, c0);
  g.addColorStop(0.55, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(-300, -300, W + 600, H + 600);

  // Stars / aurora glow
  if (mood === 'kailash' || mood === 'ocean') {
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 197 + 43) % (W + 200)) - 100;
      const sy = ((i * 113 + 29) % 860) + 40;
      const tw = 0.35 + 0.5 * Math.sin(t * 2.2 + i);
      circle(sx, sy, (i % 3) * 0.9 + 1.2, `rgba(255,255,255,${tw.toFixed(2)})`);
    }
    const ag = ctx.createRadialGradient(540, 520, 40, 540, 520, 620);
    ag.addColorStop(0, mood === 'kailash' ? 'rgba(90, 210, 255, 0.18)' : 'rgba(255, 190, 110, 0.14)');
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ag;
    ctx.fillRect(-200, 0, W + 400, 1200);
  }

  // Sunburst / God-rays
  if (rays) {
    ctx.save();
    ctx.translate(540, 620);
    ctx.rotate(t * 0.04);
    for (let i = 0; i < 14; i++) {
      ctx.rotate(TAU / 14);
      ctx.fillStyle = 'rgba(255, 220, 130, 0.06)';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-90, -1400); ctx.lineTo(90, -1400); ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Layered Mountains / Forest / Ocean
  if (mood === 'kailash' || mood === 'sunrise') {
    const drawPeak = (pts, fill, rim) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath(); ctx.fill();
      if (rim) {
        ctx.strokeStyle = rim; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.stroke();
      }
    };
    drawPeak([[-200, 1450], [220, 740], [660, 1450]], mood === 'sunrise' ? '#3B2336' : '#14263D', 'rgba(255,255,255,0.22)');
    drawPeak([[420, 1450], [860, 700], [1300, 1450]], mood === 'sunrise' ? '#492B3D' : '#1A304C', 'rgba(255,255,255,0.22)');
    drawPeak([[140, 1480], [540, 620], [940, 1480]], mood === 'sunrise' ? '#2A182B' : '#1E3858', 'rgba(255,255,255,0.35)');
    // Snow cap on central Kailash peak
    ctx.fillStyle = mood === 'sunrise' ? 'rgba(255, 225, 200, 0.85)' : 'rgba(225, 242, 255, 0.9)';
    ctx.beginPath();
    ctx.moveTo(540, 620); ctx.lineTo(445, 825); ctx.lineTo(500, 800); ctx.lineTo(545, 845); ctx.lineTo(600, 805); ctx.lineTo(635, 825);
    ctx.closePath(); ctx.fill();
    // Foreground snowy ground
    ctx.fillStyle = mood === 'sunrise' ? '#221524' : '#0E1C2E';
    ctx.fillRect(-300, 1280, W + 600, 700);
  } else if (mood === 'ocean') {
    ctx.fillStyle = '#0A253A';
    ctx.beginPath(); ctx.moveTo(-300, 1220);
    for (let x = -300; x <= W + 300; x += 36) {
      ctx.lineTo(x, 1220 + Math.sin(x * 0.014 + t * 3.2) * 18);
    }
    ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
    // Foam crest
    ctx.strokeStyle = 'rgba(180, 230, 255, 0.45)'; ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = -300; x <= W + 300; x += 36) {
      const wy = 1220 + Math.sin(x * 0.014 + t * 3.2) * 18;
      if (x === -300) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  } else if (mood === 'battlefield') {
    if (lightning && Math.sin(t * 17) > 0.82) {
      ctx.strokeStyle = 'rgba(255, 230, 190, 0.85)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(280, 0); ctx.lineTo(350, 280); ctx.lineTo(290, 320); ctx.lineTo(390, 660); ctx.stroke();
    }
    ctx.fillStyle = '#18080D';
    ctx.fillRect(-300, 1260, W + 600, 700);
  } else if (mood === 'forest') {
    ctx.fillStyle = '#0D261C';
    [80, 240, 840, 990].forEach((tx, idx) => {
      const h = 520 + (idx % 2) * 90;
      ctx.beginPath();
      ctx.moveTo(tx, 1280 - h); ctx.lineTo(tx - 110, 1280); ctx.lineTo(tx + 110, 1280);
      ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = '#0A1C15';
    ctx.fillRect(-300, 1270, W + 600, 700);
  }

  // Subtle ground mist for cinematic depth
  const mist = ctx.createLinearGradient(0, 1080, 0, 1460);
  mist.addColorStop(0, 'rgba(255,255,255,0)');
  mist.addColorStop(0.5, 'rgba(200,220,255,0.08)');
  mist.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = mist;
  ctx.fillRect(-300, 1080, W + 600, 420);

  // Floating glowing embers / snow motes
  if (embers) {
    const col = mood === 'battlefield' ? 'rgba(255, 130, 50,' : 'rgba(255, 225, 140,';
    for (let i = 0; i < 24; i++) {
      const ex = ((i * 173 + t * (28 + (i % 5) * 8)) % (W + 120)) - 60;
      const ey = H - ((i * 211 + t * (55 + (i % 4) * 18)) % (H + 100));
      const a = 0.25 + 0.45 * Math.sin(t * 3 + i);
      circle(ex, ey, (i % 3) + 1.8, `${col} ${clamp(a, 0.1, 0.8).toFixed(2)})`);
    }
  }
}

function drawProp(hold, t) {
  if (!hold) return;
  ctx.save();
  if (hold === 'trishul') {
    ctx.strokeStyle = INK; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(0, 190); ctx.lineTo(0, -290); ctx.stroke();
    ctx.strokeStyle = '#E6B83A'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 190); ctx.lineTo(0, -290); ctx.stroke();
    // Prongs
    ctx.strokeStyle = INK; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(-48, -280); ctx.quadraticCurveTo(-50, -205, 0, -205); ctx.quadraticCurveTo(50, -205, 48, -280); ctx.stroke();
    ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-48, -280); ctx.quadraticCurveTo(-50, -205, 0, -205); ctx.quadraticCurveTo(50, -205, 48, -280); ctx.stroke();
    // Damaru
    ctx.fillStyle = '#9B2226'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-26, -155); ctx.lineTo(26, -125); ctx.lineTo(26, -155); ctx.lineTo(-26, -125); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (hold === 'gada') {
    ctx.strokeStyle = INK; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(0, -195); ctx.stroke();
    ctx.strokeStyle = '#E6B83A'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(0, -195); ctx.stroke();
    const g = ctx.createRadialGradient(-10, -225, 6, 0, -215, 48);
    g.addColorStop(0, '#FFF1A8'); g.addColorStop(1, '#D49017');
    ctx.fillStyle = g; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    circle(0, -215, 42, g); ctx.stroke();
  } else if (hold === 'bow_flower') {
    // Kamdev's sugarcane bow
    ctx.strokeStyle = '#52B788'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-40, -10, 125, -1.1, 1.1); ctx.stroke();
    ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(15, -122); ctx.lineTo(15, 102); ctx.stroke();
    // Glowing lotus arrow
    ctx.strokeStyle = '#FF70A6'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-20, -10); ctx.lineTo(115, -10); ctx.stroke();
    circle(122, -10, 14, '#FF4D8D');
  } else if (hold === 'bow') {
    ctx.strokeStyle = '#D49017'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-30, -10, 130, -1.15, 1.15); ctx.stroke();
    ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(22, -128); ctx.lineTo(22, 108); ctx.stroke();
  }
  ctx.restore();
}

function drawArm(sx, sy, a1, a2, skin, skinShade, hold, t) {
  const rad = Math.PI / 180;
  const ex = sx + Math.sin(a1 * rad) * 76;
  const ey = sy + Math.cos(a1 * rad) * 76;
  const hx = ex + Math.sin((a1 + a2) * rad) * 72;
  const hy = ey + Math.cos((a1 + a2) * rad) * 72;

  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.strokeStyle = skin; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
  // Golden armband
  ctx.strokeStyle = '#E6B83A'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(lerp(sx, ex, 0.45) - 10, lerp(sy, ey, 0.45)); ctx.lineTo(lerp(sx, ex, 0.45) + 10, lerp(sy, ey, 0.45)); ctx.stroke();

  circle(hx, hy, 14, skin);
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();

  if (hold) {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-(a1 + a2) * rad * 0.25);
    drawProp(hold, t);
    ctx.restore();
  }
}

export function character(spec = {}, pose = {}) {
  const {
    skin = '#E8B89A', skinShade = '#C08A6B',
    hair = 'crown', hairCol = '#1D1821', crescent = false,
    vanara = false, tail = false, beard = false, beardCol = '#ECEFF4', mustache = false, fangs = false,
    tilak = 'none', thirdEye = false, eyeCol = '#2C221E',
    neck = 'none', outfit = 'pitambar', bodyCol = '#3A7CA5',
    aura = null, peacock = false, shoulderBow = false,
  } = spec;

  const {
    x = 540, y = 1320, s = 1, dir = 1,
    eyes = 'calm', mouth = 'serene', brow = 0,
    thirdEyeOpen = false,
    armL = [18, 12], armR = [-18, -12],
    holdL = null, holdR = null,
    lean = 0, walk = 0, blink = 0, t = 0,
  } = pose;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * dir, s);
  ctx.rotate(lean);

  // Ground shadow + subtle divine aura
  ell(0, 4, 62, 16, 'rgba(0,0,0,0.38)');
  if (aura) {
    const g = ctx.createRadialGradient(0, -290, 25, 0, -290, 240);
    g.addColorStop(0, aura);
    g.addColorStop(0.55, aura.replace(/[\d.]+\)$/, '0.14)'));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -290, 240, 0, TAU); ctx.fill();
  }

  // Hanuman curved tail
  if (tail) {
    ctx.save();
    ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-45, -110);
    ctx.bezierCurveTo(-175, -130, -185, -340, -110, -400 + Math.sin(t * 2.5) * 14);
    ctx.stroke();
    ctx.strokeStyle = skinShade; ctx.lineWidth = 12;
    ctx.stroke();
    ctx.restore();
  }

  // Shoulder Bow & Quiver (behind torso/head, resting cleanly over shoulder)
  if (shoulderBow) {
    ctx.save();
    // Quiver with arrows behind right shoulder
    ctx.translate(48, -265); ctx.rotate(0.42);
    ctx.fillStyle = '#8B5A2B'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    rr(-14, -55, 28, 120, 8); ctx.fill(); ctx.stroke();
    [-7, 0, 7].forEach((ax) => {
      ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ax, -55); ctx.lineTo(ax, -82); ctx.stroke();
    });
    ctx.restore();
    // Golden Bow slung over left shoulder
    ctx.save();
    ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-46, -225, 115, -2.35, -0.55); ctx.stroke();
    ctx.strokeStyle = '#E6B83A'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(-46, -225, 115, -2.35, -0.55); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-127, -306); ctx.lineTo(52, -285); ctx.stroke();
    ctx.restore();
  }

  // Back hair (jata / krishna / rishi)
  if (hair === 'jata' || hair === 'krishna' || hair === 'rishi') {
    ctx.fillStyle = hairCol; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-72, -355);
    ctx.quadraticCurveTo(-112, -270, -88, -195);
    ctx.lineTo(88, -195);
    ctx.quadraticCurveTo(112, -270, 72, -355);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // Legs
  const stride = walk ? Math.sin(walk) * 32 : 0;
  [[-30, -stride], [30, stride]].forEach(([lx, dx]) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 36;
    ctx.beginPath(); ctx.moveTo(lx, -85); ctx.lineTo(lx + dx, 0); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.moveTo(lx, -85); ctx.lineTo(lx + dx, 0); ctx.stroke();
  });

  // Left arm (behind torso)
  drawArm(-76, -230, armL[0], armL[1], skin, skinShade, holdL, t);

  // Sculpted muscular torso (broad shoulders -> tapered waist)
  const tg = ctx.createLinearGradient(-80, -255, 80, -90);
  const torsoBase = (outfit === 'armor' || outfit === 'sage_robe') ? bodyCol : skin;
  tg.addColorStop(0, torsoBase);
  tg.addColorStop(1, (outfit === 'armor' || outfit === 'sage_robe') ? bodyCol : skinShade);
  ctx.fillStyle = tg;
  ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-78, -242);
  ctx.quadraticCurveTo(0, -258, 78, -242);
  ctx.lineTo(58, -95);
  ctx.quadraticCurveTo(0, -78, -58, -95);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Subtle chest contour lines for muscular definition
  if (outfit !== 'armor' && outfit !== 'sage_robe') {
    ctx.strokeStyle = 'rgba(22,17,24,0.28)'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-48, -205); ctx.quadraticCurveTo(-22, -190, -6, -202);
    ctx.moveTo(48, -205); ctx.quadraticCurveTo(22, -190, 6, -202);
    ctx.stroke();
  }

  // Outfits
  if (outfit === 'tiger') {
    ctx.fillStyle = '#E67E22'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    rr(-66, -148, 132, 86, 16); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    [[-38, -134, -14, -116], [12, -130, 42, -110], [-22, -96, 14, -84]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });
  } else if (outfit === 'pitambar' || outfit === 'saffron_dhoti' || outfit === 'silk_dhoti') {
    const dhotiCol = outfit === 'saffron_dhoti' ? '#EA6A20' : outfit === 'silk_dhoti' ? '#E6396A' : '#F4C430';
    ctx.fillStyle = dhotiCol; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    rr(-66, -144, 132, 92, 16); ctx.fill(); ctx.stroke();
    // Waistband
    ctx.fillStyle = '#D62839'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rr(-68, -154, 136, 24, 10); ctx.fill(); ctx.stroke();
    // Uttariya drape
    ctx.fillStyle = outfit === 'saffron_dhoti' ? '#FF9F43' : '#FFD43B';
    ctx.beginPath();
    ctx.moveTo(-66, -244); ctx.lineTo(-34, -244); ctx.lineTo(58, -146); ctx.lineTo(28, -146); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (outfit === 'armor') {
    ctx.fillStyle = '#D4AC0D'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    circle(0, -185, 22, '#D4AC0D'); ctx.stroke();
    rr(-64, -145, 128, 70, 14); ctx.fill(); ctx.stroke();
  } else if (outfit === 'sage_robe') {
    ctx.fillStyle = '#E07A28'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rr(-64, -144, 128, 88, 16); ctx.fill(); ctx.stroke();
  }

  // Neck
  rr(-22, -282, 44, 46, 12);
  ctx.fillStyle = skinShade; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();

  // Necklaces / Cobra
  if (neck.includes('rudraksha')) {
    for (let i = -3; i <= 3; i++) {
      circle(i * 11, -246 + Math.cos(i * 0.4) * 14, 7, '#6D3B1A');
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }
  if (neck.includes('snake')) {
    ctx.strokeStyle = '#38765A'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -258, 36, 0.15, Math.PI - 0.15); ctx.stroke();
    circle(38, -255, 10, '#2A5C45');
  }
  if (neck === 'vaijayanti' || neck === 'royal_necklace') {
    ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, -246, 36, 0.1, Math.PI - 0.1); ctx.stroke();
  }

  // Ears + golden kundal earrings
  [-62, 62].forEach((ex) => {
    ell(ex, -335, 13, 20, skin);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    circle(ex, -310, 9, '#FFD43B'); ctx.stroke();
  });

  // Sculpted Face (jaw + cheekbones, NOT a plain circle!)
  const fg = ctx.createRadialGradient(-10, -355, 15, 0, -340, 85);
  fg.addColorStop(0, skin); fg.addColorStop(1, skinShade);
  ctx.fillStyle = fg; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-60, -365);
  ctx.bezierCurveTo(-62, -418, 62, -418, 60, -365);
  ctx.bezierCurveTo(60, -305, 34, -276, 0, -274);
  ctx.bezierCurveTo(-34, -276, -60, -305, -60, -365);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Vanara lower jaw contour for Hanuman Ji
  if (vanara) {
    ctx.fillStyle = '#F7BE8B'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ell(0, -308, 38, 26, '#F7BE8B'); ctx.stroke();
  }

  // Hair / Crown / Horns
  if (hair === 'jata' || hair === 'rishi') {
    ctx.fillStyle = hairCol; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ell(0, -422, 34, 28, hairCol); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-60, -372); ctx.quadraticCurveTo(0, -412, 60, -372);
    ctx.quadraticCurveTo(0, -386, -60, -372);
    ctx.fill(); ctx.stroke();
    if (crescent) {
      ctx.fillStyle = '#FFF9DB';
      ctx.beginPath(); ctx.arc(24, -424, 15, 0.3, Math.PI * 1.6); ctx.arc(17, -426, 12, Math.PI * 1.5, 0.2, true); ctx.closePath(); ctx.fill();
    }
  } else if (hair === 'crown' || hair === 'crown_lotus') {
    ctx.fillStyle = hairCol; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-60, -372); ctx.quadraticCurveTo(0, -408, 60, -372); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Ornate multi-tier golden Mukut
    const cg = ctx.createLinearGradient(-46, -460, 46, -380);
    cg.addColorStop(0, '#FFF1A8'); cg.addColorStop(0.5, '#F4C430'); cg.addColorStop(1, '#B87A14');
    ctx.fillStyle = cg; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-50, -382); ctx.lineTo(-40, -428); ctx.lineTo(-22, -412);
    ctx.lineTo(0, -462); ctx.lineTo(22, -412); ctx.lineTo(40, -428); ctx.lineTo(50, -382);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    circle(0, -410, 8, '#D62839');
  } else if (hair === 'krishna') {
    ctx.fillStyle = hairCol; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ell(0, -420, 30, 24, hairCol); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-60, -372); ctx.quadraticCurveTo(0, -410, 60, -372); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (peacock) {
      ctx.strokeStyle = '#27AE60'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, -438); ctx.quadraticCurveTo(18, -475, 32, -488); ctx.stroke();
      ell(32, -488, 13, 18, '#1B9AAA');
      circle(32, -488, 6, '#14213D');
    }
  } else if (hair === 'horns') {
    ctx.fillStyle = '#2A1624'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-45, -390); ctx.quadraticCurveTo(-85, -455, -55, -475); ctx.quadraticCurveTo(-45, -435, -24, -400); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(45, -390); ctx.quadraticCurveTo(85, -455, 55, -475); ctx.quadraticCurveTo(45, -435, 24, -400); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Tilak
  if (tilak === 'tripundra') {
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    [-372, -364, -356].forEach((ty) => {
      ctx.beginPath(); ctx.moveTo(-22, ty); ctx.lineTo(22, ty); ctx.stroke();
    });
    if (thirdEye) {
      if (thirdEyeOpen) {
        const tg2 = ctx.createRadialGradient(0, -364, 2, 0, -364, 26);
        tg2.addColorStop(0, '#FFFFFF'); tg2.addColorStop(0.5, '#FF9E00'); tg2.addColorStop(1, 'rgba(255,60,0,0)');
        circle(0, -364, 26, tg2);
        ell(0, -364, 6, 12, '#FFF5B8');
      } else {
        circle(0, -364, 5, '#D62839');
      }
    }
  } else if (tilak === 'vaishnava') {
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-9, -382); ctx.lineTo(-9, -354); ctx.quadraticCurveTo(0, -347, 9, -354); ctx.lineTo(9, -382); ctx.stroke();
    circle(0, -356, 3.5, '#D62839');
  } else if (tilak === 'ram' || tilak === 'chandan') {
    ctx.strokeStyle = '#D62839'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -380); ctx.lineTo(0, -354); ctx.stroke();
  }

  // Expressive Almond Eyes with iris + highlight
  const eyeY = -338;
  [-22, 22].forEach((ex, idx) => {
    if (blink || eyes === 'closed') {
      ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(ex - 13, eyeY); ctx.quadraticCurveTo(ex, eyeY + 6, ex + 13, eyeY); ctx.stroke();
    } else {
      const eh = eyes === 'wide' ? 12 : 9;
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex - 14, eyeY);
      ctx.quadraticCurveTo(ex, eyeY - eh * 1.3, ex + 14, eyeY);
      ctx.quadraticCurveTo(ex, eyeY + eh * 1.1, ex - 14, eyeY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      circle(ex, eyeY, 6, eyeCol);
      circle(ex, eyeY, 3, '#0B090C');
      circle(ex - 2, eyeY - 2, 1.8, '#FFFFFF');
    }
    // Eyebrow
    const sgn = idx === 0 ? 1 : -1;
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - 14, eyeY - 16 - brow * 4 * sgn);
    ctx.quadraticCurveTo(ex, eyeY - 21, ex + 14, eyeY - 16 + brow * 4 * sgn);
    ctx.stroke();
  });

  // Nose bridge
  ctx.strokeStyle = 'rgba(22,17,24,0.45)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -335); ctx.lineTo(-3, -315); ctx.lineTo(4, -313); ctx.stroke();

  // Beard & Mustache (Rishis = white, Ravan = dark royal)
  if (beard) {
    ctx.fillStyle = beardCol; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-40, -312);
    ctx.bezierCurveTo(-45, -245, -16, -210, 0, -206);
    ctx.bezierCurveTo(16, -210, 45, -245, 40, -312);
    ctx.quadraticCurveTo(0, -296, -40, -312);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (mustache) {
    ctx.fillStyle = beardCol; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -306); ctx.quadraticCurveTo(-18, -315, -32, -300); ctx.quadraticCurveTo(-16, -298, 0, -303);
    ctx.quadraticCurveTo(16, -298, 32, -300); ctx.quadraticCurveTo(18, -315, 0, -306);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Mouth
  ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  if (mouth === 'o') {
    ell(0, -295, 9, 11, '#7A1C24'); ctx.stroke();
  } else if (mouth === 'smile') {
    ctx.beginPath(); ctx.moveTo(-14, -298); ctx.quadraticCurveTo(0, -286, 14, -298); ctx.stroke();
  } else if (mouth === 'fierce') {
    ctx.beginPath(); ctx.moveTo(-16, -292); ctx.quadraticCurveTo(0, -304, 16, -292); ctx.stroke();
    if (fangs) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(-12, -295); ctx.lineTo(-8, -284); ctx.lineTo(-4, -295); ctx.fill();
      ctx.beginPath(); ctx.moveTo(4, -295); ctx.lineTo(8, -284); ctx.lineTo(12, -295); ctx.fill();
    }
  } else {
    ctx.beginPath(); ctx.moveTo(-11, -296); ctx.quadraticCurveTo(0, -292, 11, -296); ctx.stroke();
  }

  // Right arm (in front of torso)
  drawArm(76, -230, armR[0], armR[1], skin, skinShade, holdR, t);

  ctx.restore();
}

export function thirdEyeBeam(x1, y1, x2, y2, progress, t) {
  const k = clamp(progress, 0, 1);
  if (k <= 0) return;
  const ex = lerp(x1, x2, k);
  const ey = lerp(y1, y2, k);
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 90, 0, 0.45)'; ctx.lineWidth = 54 + Math.sin(t * 24) * 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.strokeStyle = '#FFAE00'; ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.strokeStyle = '#FFF9DB'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex, ey); ctx.stroke();
  if (k > 0.7) {
    const r = (k - 0.7) * 3.3 * 160;
    const fg = ctx.createRadialGradient(x2, y2, 10, x2, y2, r + 20);
    fg.addColorStop(0, 'rgba(255, 250, 200, 0.95)');
    fg.addColorStop(0.5, 'rgba(255, 110, 0, 0.75)');
    fg.addColorStop(1, 'rgba(255, 40, 0, 0)');
    circle(x2, y2, r + 20, fg);
  }
  ctx.restore();
}
