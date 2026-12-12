// God-Video Style Demo (Mahagatha Cosmic-Divine Infographic Showcase)
import { ctx, W, H, TAU, clamp, lerp, eo, rnd, rr, circle, ell, line } from './core/lib.js';
import { L } from './core/timing.js';
import * as K from './core/kit.js';
import * as G from './core/god_kit.js';

export function buildShots() {
  const vishnu = { skin: '#4A90E2', hair: 'crown', forehead: 'vaishnava', neck: 'garland', outfit: 'pitambar', aura: 'rgba(93,169,233,0.45)', cloud: true };
  const shiva = { skin: '#D6EAF8', hair: 'jata', crescent: true, forehead: 'tripundra', snake: true, outfit: 'tiger', aura: 'rgba(214,234,248,0.45)', cloud: true };
  const brahma = { skin: '#F5CBA7', hair: 'crown', heads: 4, beard: true, forehead: 'tilak', bodyCol: '#E67E22', sashCol: '#F1C40F', cloud: true };
  const asura = { skin: '#689F38', species: 'asura', outfit: 'armor', bodyCol: '#8E24AA', sashCol: '#F1C40F' };

  const cut = (i) => Math.max(0, L(i) - 0.06);

  const cues = [
    { t: 0.08, type: 'sparkle', gain: 0.80, dur: 0.45 },
    { t: cut(1), type: 'whoosh', gain: 0.80, dur: 0.45 },
    { t: cut(2), type: 'sparkle', gain: 0.80, dur: 0.45 },
    { t: cut(4), type: 'whoosh', gain: 0.90, dur: 0.50 },
    { t: cut(5), type: 'sparkle', gain: 0.95, dur: 0.55 },
  ];

  const shots = [
    { id: 'S00_Hook', at: 0, cam: [540, 860], zoom: 0.06, note: 'Chapter Title + Sudarshan Chakra Hook',
      draw(lt, d, t) {
        G.cosmicBg(t, { mood: 'cosmic', rays: true });
        G.chapterTitle('महागाथा', 'अध्याय 01 • सुदर्शन चक्र रहस्य', 'स्रोत: शिव पुराण', 180);
        K.character(vishnu, { x: 350, y: 1120, s: 1.05, dir: 1, holdR: 'chakra', t });
        K.character(shiva, { x: 730, y: 1120, s: 1.05, dir: -1, holdR: 'trishul', t });
        G.nameTag('विष्णु', 350, 790);
        G.nameTag('महादेव', 730, 790);
      } },

    { id: 'S01_AsuraAttack', at: cut(1), cam: [540, 860], zoom: 0.07, note: 'Asuras vs Brahma & Devas',
      draw(lt, d, t) {
        G.cosmicBg(t, { mood: 'wrath', rays: false });
        G.beatHeader('असुरों का आक्रमण', '#FFD43B');
        K.character(asura, { x: 250, y: 1140, s: 0.95, dir: 1, holdR: 'mace', mouth: 'o', t });
        G.curseBeam(340, 950, 680, 960, t, '#FF5277');
        K.character(brahma, { x: 770, y: 1120, s: 0.96, dir: -1, holdR: 'kamandalu', t });
      } },

    { id: 'S02_KailashTap', at: cut(2), cam: [540, 880], zoom: 0.06, note: 'Vishnu meditating at Kailash',
      draw(lt, d, t) {
        G.cosmicBg(t, { mood: 'cosmic', kailash: true, rays: true });
        G.beatHeader('कैलाश पर तपस्या', '#FFD43B');
        G.lotusPedestal(360, 1215, 1.35);
        K.character({ ...vishnu, cloud: false }, { x: 360, y: 1200, s: 0.98, dir: 1, meditate: true, namaste: true, t });
        G.shivling(700, 1215, 6, t);
      } },

    { id: 'S03_999Lotuses', at: cut(3), cam: [540, 880], zoom: 0.08, note: '999 Lotuses — 1 Missing!',
      draw(lt, d, t) {
        G.cosmicBg(t, { mood: 'cosmic', kailash: true, rays: true });
        G.beatHeader('९९९ कमल — एक कम!', '#FF5277');
        K.character({ ...vishnu, cloud: false }, { x: 360, y: 1210, s: 0.98, dir: 1, meditate: true, eyes: 'closed', t });
        G.shivling(700, 1215, 5, t);
      } },

    { id: 'S04_NetraArpan', at: cut(4), cam: [540, 880], zoom: 0.09, note: 'Offering Eye & Mahadev Appears',
      draw(lt, d, t) {
        G.cosmicBg(t, { mood: 'cosmic', rays: true });
        G.beatHeader('नेत्र अर्पण!', '#FFD43B');
        K.character(vishnu, { x: 340, y: 1120, s: 1.0, dir: 1, holdR: 'lotus', t });
        G.shivling(540, 1180, 6, t);
        K.character(shiva, { x: 750, y: 1120, s: 1.04, dir: -1, holdR: 'trishul', t });
        G.curseBeam(680, 960, 410, 960, t, '#FFD43B');
      } },

    { id: 'S05_SudarshanCta', at: cut(5), cam: [540, 860], zoom: 0.06, note: 'Sudarshan Chakra & Comment CTA',
      draw(lt, d, t) {
        G.cosmicBg(t, { mood: 'cosmic', rays: true });
        G.beatHeader('सुदर्शन चक्र प्राप्त!', '#FFD43B');
        K.character(vishnu, { x: 340, y: 1140, s: 0.98, dir: 1, holdR: 'chakra', t });
        K.character(shiva, { x: 740, y: 1140, s: 0.98, dir: -1, holdR: 'trishul', t });
        if (lt > 4.5) G.commentCta('ॐ नमः शिवाय', 'महागाथा • God-Video Style', 520);
      } },
  ];

  return { shots, cues };
}
