// Maya Tales High-Detail Character & Prop Renderer (Sculpted 3/4 Face, Almond Eyes, Ornate Mukut, Jewelry, & Pleated Dhoti)
import { ctx, TAU, rr, circle, ell, line } from './lib.js';

const INK = '#141218';

function drawProp(type, x, y, dir = 1, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (type === 'trishul') {
    line([[0, 145], [0, -210]], INK, 11);
    line([[0, 145], [0, -210]], '#D4AC0D', 5);
    ctx.strokeStyle = INK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-36, -185); ctx.quadraticCurveTo(-38, -135, 0, -135);
    ctx.quadraticCurveTo(38, -135, 36, -185); ctx.moveTo(0, -135); ctx.lineTo(0, -230); ctx.stroke();
    ctx.strokeStyle = '#E5E8E8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-36, -185); ctx.quadraticCurveTo(-38, -135, 0, -135);
    ctx.quadraticCurveTo(38, -135, 36, -185); ctx.moveTo(0, -135); ctx.lineTo(0, -230); ctx.stroke();
    ctx.fillStyle = '#C0392B'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-16, -95); ctx.lineTo(16, -80); ctx.lineTo(16, -95); ctx.lineTo(-16, -80); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (type === 'mace') {
    ctx.rotate(0.2);
    line([[0, 90], [0, -85]], INK, 11);
    line([[0, 90], [0, -85]], '#D4AC0D', 5);
    circle(0, -110, 32, '#F1C40F'); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    // Fluted ribs & lotus crown on Gada
    line([[-14, -136], [-14, -84]], '#B7950B', 3);
    line([[0, -140], [0, -80]], '#B7950B', 3);
    line([[14, -136], [14, -84]], '#B7950B', 3);
    circle(0, -144, 7, '#FFD43B'); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  } else if (type === 'kamandalu') {
    ctx.fillStyle = '#D4AC0D'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ell(0, 16, 22, 26, '#D4AC0D'); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -10, 18, Math.PI, 0); ctx.stroke();
  } else if (type === 'flute') {
    ctx.rotate(-0.22);
    ctx.fillStyle = '#E69F38'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    rr(-10, -80, 12, 160, 5); ctx.fill(); ctx.stroke();
    for (let k = -45; k <= 45; k += 18) circle(-4, k, 2.5, INK);
  }
  ctx.restore();
}

export function character(spec = {}, pose = {}) {
  const {
    skin = '#E8B89A',
    hair = 'crown',
    crescent = false,
    forehead = 'tilak',
    neck = 'garland',
    snake = false,
    outfit = 'dhoti',
    bodyCol = '#F7C948',
    sashCol = '#C0392B',
    aura = null,
    gender = 'male',
  } = spec;

  const {
    x = 540, y = 1380, s = 1, dir = 1,
    eyes = 'calm', mouth = 'smile',
    armL = [-28, -50], armR = [55, -55],
    holdR = null,
    namaste = false, kneel = false, walk = 0, blink = 0, t = 0,
  } = pose;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * dir, s);

  if (aura) {
    const g = ctx.createRadialGradient(0, -250, 15, 0, -250, 175);
    g.addColorStop(0, aura); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -250, 175, 0, TAU); ctx.fill();
  }

  // 1. Legs & Bare Feet (with ankle kadas / payal)
  const isFem = gender === 'female';
  if (kneel) {
    ctx.fillStyle = bodyCol; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rr(-42, -55, 84, 52, 14); ctx.fill(); ctx.stroke();
    line([[-18, -12], [-58, -10]], INK, isFem ? 16 : 22);
    line([[-18, -12], [-58, -10]], skin, isFem ? 10 : 14);
  } else {
    const st = walk ? Math.sin(walk) * 26 : 0;
    [[-16, -st], [16, st]].forEach(([lx, dx]) => {
      if (!isFem) {
        line([[lx, -75], [lx + dx, -6]], INK, 22);
        line([[lx, -75], [lx + dx, -6]], skin, 14);
      } else {
        line([[lx, -28], [lx + dx, -5]], INK, 14);
        line([[lx, -28], [lx + dx, -5]], skin, 8);
      }
      line([[lx + dx - 7, -12], [lx + dx + 7, -12]], '#F1C40F', isFem ? 4 : 5); // Gold anklet / payal
      ell(lx + dx + 8, -2, isFem ? 13 : 15, isFem ? 6 : 7.5, skin);
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    });
  }

  // 2. Dhoti (Knee-length for Male) vs Floor-Length Pleated Saree (Female)
  const skirtY = kneel ? -125 : (isFem ? -160 : -162);
  const skirtH = kneel ? 95 : (isFem ? 148 : 78);
  ctx.fillStyle = bodyCol; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(isFem ? -24 : -36, skirtY); ctx.lineTo(isFem ? 24 : 36, skirtY);
  ctx.lineTo(isFem ? 60 : 48, skirtY + skirtH); ctx.lineTo(isFem ? -54 : -44, skirtY + skirtH);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Center layered front pleat panel
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.moveTo(-12, skirtY + 8); ctx.lineTo(12, skirtY + 8); ctx.lineTo(20, skirtY + skirtH - 10); ctx.lineTo(-16, skirtY + skirtH - 10); ctx.closePath(); ctx.fill();
  [-18, -6, 6, 18].forEach((px) => line([[px, skirtY + 12], [px * 1.25, skirtY + skirtH - 12]], 'rgba(20,18,24,0.32)', 2.5));
  // Double gold zari border
  line([[isFem ? -54 : -44, skirtY + skirtH - 14], [isFem ? 60 : 48, skirtY + skirtH - 14]], '#F1C40F', 4);
  line([[isFem ? -54 : -44, skirtY + skirtH - 6], [isFem ? 60 : 48, skirtY + skirtH - 6]], '#D4AC0D', 5);
  // Ornate Waistband / Kamarband with central gem
  ctx.fillStyle = isFem ? '#F1C40F' : sashCol; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  rr(isFem ? -26 : -38, skirtY - 9, isFem ? 52 : 76, 17, 6); ctx.fill(); ctx.stroke();
  circle(0, skirtY, 5.5, isFem ? '#E74C3C' : '#FFD43B'); ctx.stroke();

  // 3. Tapered Torso (Broad Male vs Curvy Blouse + Saree Pallu Female)
  const torsoTop = skirtY - 122;
  const shW = isFem ? 33 : 50;
  const waW = isFem ? 21 : 34;
  if (isFem) {
    // Fitted Choli (Blouse) with hourglass waist & curved neckline
    ctx.fillStyle = sashCol; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-shW, torsoTop);
    ctx.lineTo(shW, torsoTop);
    ctx.quadraticCurveTo(shW + 2, torsoTop + 56, waW, skirtY - 4);
    ctx.lineTo(-waW, skirtY - 4);
    ctx.quadraticCurveTo(-shW - 2, torsoTop + 56, -shW, torsoTop);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Sweetheart / round neckline showing skin
    ctx.fillStyle = skin; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-16, torsoTop);
    ctx.quadraticCurveTo(0, torsoTop + 22, 16, torsoTop);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Saree Pallu draped diagonally across chest with gold zari border
    ctx.fillStyle = bodyCol; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-shW + 2, torsoTop); ctx.lineTo(-shW + 24, torsoTop);
    ctx.lineTo(waW + 4, skirtY - 4); ctx.lineTo(waW - 20, skirtY - 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    line([[-shW + 23, torsoTop + 2], [waW + 3, skirtY - 6]], '#F1C40F', 3.5);
  } else {
    ctx.fillStyle = (outfit === 'armor') ? bodyCol : skin;
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-shW, torsoTop); ctx.lineTo(shW, torsoTop);
    ctx.lineTo(waW, skirtY - 4); ctx.lineTo(-waW, skirtY - 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (outfit === 'armor') {
      line([[-38, torsoTop + 34], [38, torsoTop + 34]], '#F1C40F', 4);
      circle(0, torsoTop + 56, 11, '#F1C40F'); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.fillStyle = sashCol; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-shW + 6, torsoTop); ctx.lineTo(-shW + 24, torsoTop);
    ctx.lineTo(waW + 2, skirtY - 6); ctx.lineTo(waW - 18, skirtY - 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Multi-strand Necklace + Vaijayanti Mala
  if (neck === 'rudraksha') {
    for (let i = -3; i <= 3; i++) {
      circle(i * 8, torsoTop + 14 + (9 - i * i) * 1.5, 4.5, '#7E5109');
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
  } else {
    ctx.strokeStyle = INK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, torsoTop + 5, 29, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, torsoTop + 5, 29, 0.2, Math.PI - 0.2); ctx.stroke();
    for (let i = -3; i <= 3; i++) circle(i * 7, torsoTop + 36 - i * i * 0.8, 3.5, i % 2 === 0 ? '#E74C3C' : '#F8F9F9');
  }
  if (snake) {
    ctx.strokeStyle = INK; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(0, torsoTop + 2, 25, -0.1, Math.PI + 0.1); ctx.stroke();
    ctx.strokeStyle = '#2E86C1'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, torsoTop + 2, 25, -0.1, Math.PI + 0.1); ctx.stroke();
  }

  // 4. Sculpted Neck & High-Detail 3/4 Profile Face
  const headY = torsoTop - 68;
  ctx.fillStyle = skin; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  rr(-12, torsoTop - 28, 24, 34, 6); ctx.fill(); ctx.stroke();

  // Flowing dark wavy hair behind neck (longer & fuller for females)
  if (hair === 'jata' || isFem || hair === 'krishna') {
    ctx.fillStyle = '#181A24'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    if (isFem && hair !== 'jata') {
      ctx.moveTo(-34, headY - 24);
      ctx.quadraticCurveTo(-62, headY + 42, -46, torsoTop + 72);
      ctx.quadraticCurveTo(-22, torsoTop + 82, 4, torsoTop + 54);
    } else {
      ctx.moveTo(-36, headY - 12);
      ctx.quadraticCurveTo(-58, headY + 38, -42, headY + 82);
      ctx.quadraticCurveTo(-24, headY + 76, -8, headY + 68);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Sculpted 3/4 Face contour with continuous brow-to-nose bridge & chin
  ctx.fillStyle = skin; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-26, headY - 36);
  ctx.quadraticCurveTo(8, headY - 48, 30, headY - 26);
  ctx.lineTo(32, headY - 10);
  ctx.lineTo(44, headY + 5); // Sculpted nose tip
  ctx.lineTo(32, headY + 12);
  ctx.quadraticCurveTo(32, headY + 34, 14, headY + 42); // Chin
  ctx.quadraticCurveTo(-22, headY + 44, -34, headY + 12);
  ctx.quadraticCurveTo(-40, headY - 18, -26, headY - 36);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Subtle warm cheek blush
  ell(6, headY + 12, 9, 5, 'rgba(231, 76, 60, 0.18)');

  // Ear + Detailed Golden Kundal / Jhumka Earring
  circle(-26, headY + 4, 8, skin); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
  if (isFem) {
    circle(-26, headY + 13, 4.5, '#F1C40F'); ctx.stroke();
    ctx.fillStyle = '#F1C40F'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-32, headY + 25); ctx.lineTo(-26, headY + 16); ctx.lineTo(-20, headY + 25);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    circle(-26, headY + 27, 2.5, '#E74C3C');
  } else {
    circle(-26, headY + 17, 7, '#F1C40F'); ctx.stroke();
    circle(-26, headY + 17, 2.5, '#E74C3C');
  }

  // Detailed Almond Eye + Iris + Specular Highlight + Sculpted Brow
  const eyeY = headY - 9;
  if (blink > 0.5 || eyes === 'closed') {
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(4, eyeY); ctx.quadraticCurveTo(14, eyeY + 4, 24, eyeY); ctx.stroke();
  } else {
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, eyeY); ctx.quadraticCurveTo(14, eyeY - 9, 25, eyeY);
    ctx.quadraticCurveTo(14, eyeY + 8, 2, eyeY); ctx.closePath();
    ctx.fill(); ctx.stroke();
    circle(15, eyeY, 4.5, '#1B2631');
    circle(16.5, eyeY - 1.5, 1.8, '#FFFFFF');
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1, eyeY - 12); ctx.quadraticCurveTo(13, eyeY - 19, 26, eyeY - 11); ctx.stroke();

  // Expressive Lips (Rosier & fuller for females)
  if (mouth === 'o') {
    ell(18, headY + 23, 6.5, 7.5, isFem ? '#C0392B' : '#7B241C'); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  } else if (isFem) {
    ctx.fillStyle = '#D63031'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(9, headY + 21); ctx.quadraticCurveTo(19, headY + 18, 27, headY + 20);
    ctx.quadraticCurveTo(19, headY + 28, 9, headY + 21);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.strokeStyle = '#922B21'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(9, headY + 22); ctx.quadraticCurveTo(19, headY + 27, 27, headY + 20); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(10, headY + 21); ctx.quadraticCurveTo(19, headY + 25, 27, headY + 19); ctx.stroke();
  }

  // Forehead Tilak
  if (forehead === 'tripundra') {
    line([[-6, headY - 29], [16, headY - 29]], '#FFFFFF', 3.5);
    line([[-6, headY - 23], [16, headY - 23]], '#FFFFFF', 3.5);
    circle(6, headY - 26, 4, '#D62839');
  } else if (forehead === 'vaishnava') {
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(5, headY - 35); ctx.lineTo(5, headY - 18); ctx.quadraticCurveTo(11, headY - 14, 16, headY - 18); ctx.lineTo(16, headY - 35); ctx.stroke();
    circle(10.5, headY - 23, 3, '#E53935');
  } else {
    ctx.fillStyle = '#D62839'; rr(8, headY - 33, 5, 16, 2); ctx.fill();
  }

  // Ornate 3-Tiered Golden Mukut Crown (with gemstones & pearl trim)
  if (hair === 'crown' || hair === 'krishna') {
    ctx.fillStyle = '#F1C40F'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-34, headY - 28); ctx.lineTo(-24, headY - 76); ctx.lineTo(0, headY - 102);
    ctx.lineTo(24, headY - 76); ctx.lineTo(34, headY - 28); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Tier bands & gems
    line([[-28, headY - 48], [28, headY - 48]], '#C0392B', 5);
    line([[-20, headY - 68], [20, headY - 68]], '#D4AC0D', 4);
    circle(0, headY - 48, 6.5, '#E74C3C');
    circle(0, headY - 104, 6.5, '#FFD43B'); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    if (hair === 'krishna') {
      ctx.save(); ctx.translate(-12, headY - 94); ctx.rotate(-0.35);
      line([[0, 0], [-6, -42]], '#1E8449', 4);
      ell(-8, -48, 12, 18, '#2ECC71', -0.1); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      ell(-8, -48, 7, 11, '#1F618D', -0.1); circle(-8, -48, 3.5, '#F1C40F');
      ctx.restore();
    }
  // Concentric Rishi Jata / Hair
  } else if (hair === 'jata' && !isFem) {
    ctx.fillStyle = '#E5E8E8'; // White/grey or dark bun
    const bunCol = spec.bunCol || '#2C2826';
    ctx.fillStyle = bunCol; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    // 3 stacked concentric bun tiers (exact Maya Tales Rishi Jata)
    ell(-2, headY - 46, 26, 13, bunCol); ctx.stroke();
    ell(-2, headY - 62, 19, 11, bunCol); ctx.stroke();
    ell(-2, headY - 76, 12, 9, bunCol); ctx.stroke();
    if (crescent) {
      ctx.fillStyle = '#F8F9F9'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(14, headY - 56, 11, 0.6, Math.PI * 1.65); ctx.arc(9, headY - 57, 9, Math.PI * 1.65, 0.6, true); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  // Optional Rishi Beard + Bold Curved Mustache (much)
  if (spec.beard || spec.mustache) {
    const mCol = spec.bunCol || '#E5E8E8';
    ctx.fillStyle = mCol; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    if (spec.beard) {
      ctx.beginPath();
      ctx.moveTo(4, headY + 24); ctx.quadraticCurveTo(28, headY + 42, 12, headY + 54);
      ctx.quadraticCurveTo(-12, headY + 52, -18, headY + 24); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    // Bold handlebar mustache right above mouth
    ctx.beginPath();
    ctx.moveTo(2, headY + 18);
    ctx.quadraticCurveTo(18, headY + 9, 34, headY + 18);
    ctx.quadraticCurveTo(24, headY + 24, 14, headY + 19);
    ctx.quadraticCurveTo(4, headY + 25, -4, headY + 20);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Female Hairline Cap (so head is never bald), Eyelashes, Red Bindi, Maang Tikka & Gajra Bun
  if (isFem) {
    // Sleek dark hair framing the crown & temple
    ctx.fillStyle = '#181A24'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-35, headY + 6);
    ctx.quadraticCurveTo(-44, headY - 26, -24, headY - 40);
    ctx.quadraticCurveTo(8, headY - 52, 31, headY - 26);
    ctx.quadraticCurveTo(14, headY - 36, -6, headY - 28);
    ctx.quadraticCurveTo(-22, headY - 16, -24, headY + 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Winged eyeliner & eyelashes
    line([[21, eyeY - 2], [30, eyeY - 7]], INK, 2.8);
    line([[18, eyeY - 4], [25, eyeY - 10]], INK, 2.2);
    // Red Bindi + Gold Maang Tikka
    circle(13, headY - 25, 4.5, '#D62839');
    circle(16, headY - 34, 3.2, '#F1C40F');

    if (hair === 'jata') {
      // Lush low back bun (Juda) with white & red flower gajra
      circle(-42, headY + 8, 19, '#181A24'); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      [-12, -2, 8, 16].forEach((gy, gi) => circle(-28 - Math.abs(gy) * 0.2, headY + 4 + gy, 4.5, gi % 2 === 0 ? '#F8F9F9' : '#E74C3C'));
      // Sindoor / parting highlight
      line([[8, headY - 38], [18, headY - 34]], '#D62839', 3.5);
    }
  }

  // 5. Articulated Arms + Armlets / Gold Bangles (Kangan) + Namaste / Props
  const shY = torsoTop + 14;
  const armOutW = isFem ? 13 : 18;
  const armInW = isFem ? 7.5 : 11;
  const armX = isFem ? 28 : 38;
  if (namaste) {
    line([[-armX, shY], [-4, shY + 34], [32, shY + 12]], INK, armOutW);
    line([[-armX, shY], [-4, shY + 34], [32, shY + 12]], skin, armInW);
    if (isFem) {
      line([[18, shY + 18], [22, shY + 25]], '#F1C40F', 5);
      line([[23, shY + 15], [27, shY + 22]], '#E74C3C', 3.5);
    }
    ell(34, shY + 6, isFem ? 7.5 : 9, isFem ? 12 : 14, skin, 0.3); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
  } else {
    line([[-armX, shY], [-armX + armL[0], shY + 42], [-armX + armL[0] + 18, shY + 42 + armL[1] * 0.4]], INK, armOutW);
    line([[-armX, shY], [-armX + armL[0], shY + 42], [-armX + armL[0] + 18, shY + 42 + armL[1] * 0.4]], skin, armInW);
    const fx = armX + armR[0], fy = shY + 42 + armR[1] * 0.45;
    line([[armX, shY], [armX + 6, shY + 38], [fx, fy]], INK, armOutW);
    line([[armX, shY], [armX + 6, shY + 38], [fx, fy]], skin, armInW);
    if (isFem) {
      // Delicate gold & red bangles at wrist
      circle(fx - 4, fy - 2, 5.5, '#F1C40F'); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      circle(fx - 7, fy - 4, 4.5, '#E74C3C'); ctx.stroke();
    } else {
      // Gold armlet medallion ◎ at shoulder & forearm
      circle(armX, shY + 6, 9, '#F1C40F'); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      circle(armX, shY + 6, 3.5, '#141218');
      circle(armX + 6, shY + 34, 7.5, '#F1C40F'); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    }
    circle(fx, fy, isFem ? 7.5 : 9, skin); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    if (holdR) {
      if (typeof holdR === 'function') holdR(fx, fy);
      else drawProp(holdR, fx, fy, 1, t);
    }
  }

  ctx.restore();
}

export function pill(text, x, y, bg = '#FFD43B', fg = INK, sc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = '900 36px "Nirmala UI", Inter';
  const w = Math.max(240, ctx.measureText(text).width + 64);
  ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  rr(-w / 2, -32, w, 64, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

export function kailashBg() {}
export function oceanChurnBg() {}
export function throatCutaway() {}
export function warning() {}
