// Maya Tales Sample — Krishna's Choice (Narayani Sena vs Shri Krishna)
import { ctx, W, H, TAU, clamp, lerp, seg, eo, rnd, rr, circle, ell, line } from './core/lib.js';
import { L } from './core/timing.js';
import * as K from './core/kit.js';
import * as M from './core/maya_kit.js';

function amp(t) {
  const e = window.ENV;
  if (!e || !e.env || !e.env.length) return 0;
  const idx = Math.min(e.env.length - 1, Math.max(0, Math.floor(t / e.dt)));
  return e.env[idx];
}

const mouthOf = (t) => (amp(t) > 0.18 ? 'o' : 'smile');

export function buildShots() {
  const krishna = { skin: '#4DA6EE', hair: 'krishna', forehead: 'vaishnava', neck: 'vaijayanti', outfit: 'pitambar', bodyCol: '#F7C948', aura: 'rgba(255,212,59,0.40)' };
  const duryodhan = { skin: '#E0AC8B', hair: 'crown', forehead: 'tilak', neck: 'garland', outfit: 'armor', bodyCol: '#7B241C' };
  const arjun = { skin: '#E0AC8B', hair: 'crown', forehead: 'tilak', neck: 'garland', outfit: 'armor', bodyCol: '#2471A3' };

  const cut = (i) => Math.max(0, L(i) - 0.06);

  const cues = [
    { t: 0.08, type: 'sparkle', gain: 0.75, dur: 0.45 },
    { t: cut(2), type: 'whoosh', gain: 0.75, dur: 0.35 },
    { t: cut(5), type: 'sparkle', gain: 0.80, dur: 0.45 },
    { t: cut(7), type: 'thud', gain: 0.85, dur: 0.40 },
    { t: cut(9), type: 'sparkle', gain: 0.85, dur: 0.50 },
    { t: cut(10), type: 'pop', gain: 0.90, dur: 0.25 },
  ];

  const shots = [
    { id: 'S00_TitleHook', at: 0, cam: [540, 860], zoom: 0.06, note: 'Title Plaque + 3 Characters',
      draw(lt, d, t) {
        M.templeStage(t, { mood: 'palace', pillars: true, carpet: true });
        M.titlePlaque("KRISHNA'S CHOICE", 'कृष्ण का चयन', 495);
        K.character(duryodhan, { x: 280, y: 1380, s: 0.86, dir: 1, holdR: 'mace', eyes: 'wide', t });
        K.character(krishna, { x: 540, y: 1365, s: 0.92, armL: [-40, -80], armR: [40, -80], eyes: 'calm', mouth: mouthOf(t), t });
        K.character(arjun, { x: 800, y: 1380, s: 0.86, dir: -1, armL: [-30, -70], armR: [30, -70], eyes: 'calm', t });
      } },

    { id: 'S01_DwarkaSpires', at: cut(1), cam: [540, 860], zoom: 0.08, note: 'Dwarka Palace & Arrival',
      draw(lt, d, t) {
        M.templeStage(t, { mood: 'palace', pillars: false });
        M.palaceSpires(t);
        K.character(duryodhan, { x: 350, y: 1390, s: 0.88, dir: 1, walk: t * 3, holdR: 'mace', eyes: 'wide', t });
        K.character(arjun, { x: 730, y: 1390, s: 0.88, dir: -1, walk: t * 3, eyes: 'calm', t });
      } },

    { id: 'S02_SleepingKrishna', at: cut(2), cam: [540, 860], zoom: 0.08, note: 'Krishna Sleeping, Duryodhan at head, Arjun at feet',
      draw(lt, d, t) {
        M.templeStage(t, { mood: 'palace', pillars: true, carpet: true });
        M.sleepingKrishna(540, 1290, t);
        K.character(duryodhan, { x: 245, y: 1385, s: 0.92, dir: 1, holdR: 'mace', eyes: 'wide', t });
        K.character(arjun, { x: 835, y: 1385, s: 0.92, dir: -1, namaste: true, eyes: 'calm', t });
      } },

    { id: 'S03_KrishnaWakes', at: cut(5), cam: [540, 860], zoom: 0.08, note: 'Krishna wakes & looks at Arjun',
      draw(lt, d, t) {
        M.templeStage(t, { mood: 'palace', pillars: true, carpet: true, rays: true });
        K.character(duryodhan, { x: 245, y: 1385, s: 0.92, dir: 1, holdR: 'mace', eyes: 'wide', t });
        K.character(krishna, { x: 540, y: 1370, s: 0.98, dir: 1, armL: [-30, -50], armR: [55, -55], eyes: 'calm', mouth: mouthOf(t), t });
        K.character(arjun, { x: 835, y: 1385, s: 0.92, dir: -1, namaste: true, eyes: 'calm', t });
      } },

    { id: 'S04_NarayaniSena', at: cut(7), cam: [540, 860], zoom: 0.06, note: 'Narayani Sena vs Unarmed Krishna',
      draw(lt, d, t) {
        M.templeStage(t, { mood: 'night', pillars: false });
        M.palaceSpires(t);
        M.armyRow([170, 275, 380, 485, 590], 1390, 0.50, t);
        K.character(krishna, { x: 830, y: 1375, s: 0.92, dir: -1, armL: [-40, -80], armR: [40, -80], eyes: 'calm', mouth: mouthOf(t), t });
      } },

    { id: 'S05_Choice', at: cut(8), cam: [540, 860], zoom: 0.08, note: 'Arjun chooses Krishna',
      draw(lt, d, t) {
        M.templeStage(t, { mood: 'palace', pillars: true, carpet: true, rays: true });
        K.character(krishna, { x: 400, y: 1375, s: 0.94, dir: 1, armL: [-40, -85], armR: [45, -85], eyes: 'calm', mouth: mouthOf(t), t });
        K.character(arjun, { x: 700, y: 1385, s: 0.90, dir: -1, lean: 0.12, armL: [-35, -80], armR: [35, -80], eyes: 'calm', mouth: 'smile', t });
      } },

    { id: 'S06_Outro', at: cut(10), cam: [540, 860], zoom: 0.04, note: 'Maya Tales Outro Card',
      draw(lt, d, t) {
        M.outroCard(t, 'SANATAN STORIES');
      } },
  ];

  return { shots, cues };
}
