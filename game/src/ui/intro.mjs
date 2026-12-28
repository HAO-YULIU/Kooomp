// 開場動畫：校長寄來的入學通知。封蠟的信 → 黑湖渡船 → 鐘塔 → 大廳的分院鏡 → 熄燈後的北翼 → 片名。
// 每台裝置第一次登入後自動播一次（可以跳過），選單可以重看。圖在 game/img/scene/，會動的部分在 plate.mjs。
import { el, t } from './overlay.mjs';
import { getLang } from '../logic/i18n.mjs';
import { INTRO } from '../data/intro.mjs';
import { createPlate, loadPlate } from './plate.mjs';
import { sfx, setAmbience, setMusic, buzz } from '../art/sfx.mjs';

const KEY = 'ml_intro';
export const introSeen = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return true; } };
const seen = () => { try { localStorage.setItem(KEY, '1'); } catch { /* 無痕 */ } };
const SEAL = [0.501, 0.551], WIDE_GLASS = [0.4518, 0.401, 0.5479, 0.6757], FACE = [0.505, 0.4]; // 圖上的位置：封蠟、大廳遠景的鏡面、守夜人的臉（近景那張）
const NAMES = ['letter', 'lake', 'tower', 'wide', 'north', 'face'];
export const preloadIntro = () => Promise.all(NAMES.map(loadPlate));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function playIntro() {
  if (document.getElementById('intro')) return;
  const L = getLang() === 'en' ? 1 : 0;
  const canvas = el('canvas'), cap = el('p', { class: 'intro-cap', 'aria-live': 'polite' }), skip = el('button', { class: 'intro-skip', id: 'intro-skip', text: t('intro_skip') }), seal = el('button', { class: 'intro-seal', id: 'intro-seal', hidden: '' }, el('span', { text: t('intro_open') })), title = el('div', { class: 'intro-title' });
  const root = el('div', { id: 'intro', role: 'dialog', 'aria-label': t('intro_replay') }, canvas, el('i', { class: 'bar top' }), el('i', { class: 'bar bottom' }), cap, seal, title, skip);
  seal.hidden = true; document.body.append(root); seen();
  const plate = createPlate(canvas); plate.p.expo = 0; let done = false, stop; const ended = new Promise((r) => { stop = r; });
  const finish = () => { if (done) return; done = true; removeEventListener('keydown', onKey, true); setAmbience(null); setMusic('menu'); root.classList.add('out'); setTimeout(() => { plate.dispose(); root.remove(); }, 900); stop(); };
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); finish(); } else if ((e.key === 'Enter' || e.key === ' ') && !seal.hidden && document.activeElement !== skip) { e.preventDefault(); seal.onclick?.(); } };
  addEventListener('keydown', onKey, true); skip.onclick = finish;
  const nap = (s) => Promise.race([wait(s * 1000), ended]);
  const line = async (s, i, hold, cls = '') => {
    cap.className = 'intro-cap'; await nap(0.35); if (done) return; cap.innerHTML = '';
    const text = INTRO[s][i][L], parts = L ? text.split(/(?<= )/) : [...text]; cap.setAttribute('aria-label', text);
    parts.forEach((c, j) => { const x = el('span', { text: c, 'aria-hidden': 'true' }); x.style.setProperty('--i', j); x.style.setProperty('--r', Math.random().toFixed(2)); cap.append(x); });
    cap.className = `intro-cap on ${cls}`; await nap(hold + parts.length * (L ? 0.12 : 0.06));
  };
  // 換場景：蝕紋吃掉畫面 → 換圖 → 退開
  const cut = async (name, set, { eat = 0.8, rect } = {}) => { plate.to({ burn: 1 }, eat); cap.className = 'intro-cap'; await nap(eat); if (done) return; await plate.use(name, rect).catch(() => {}); if (done) return; Object.assign(plate.p, { fog: 0, dust: 0, beam: 0, water: 0, vein: 0, glass: 0, fig: 0, shade: 0, fire: 1, amb: 1, expo: 1, tintK: 0, par: 0.012, ...set }); plate.to({ burn: 0 }, 1.1); };
  (async () => {
    try { await Promise.race([plate.use('letter'), wait(15000).then(() => { throw new Error('slow'); })]); } catch { return finish(); } // 圖下載不到：直接進選單
    if (done) return; for (const n of NAMES) loadPlate(n).catch(() => {});
    // 一、封蠟的信
    root.classList.add('ready'); Object.assign(plate.p, { x: 0.5, y: 0.5, zoom: 1.0, par: 0.008, dust: 0.8 }); plate.to({ expo: 1, zoom: 1.06 }, 2.4); setAmbience('hearth');
    await nap(1); if (done) return; seal.hidden = false; let raf = 0; const pin = () => { const [x, y] = plate.at(...SEAL); seal.style.left = `${x}px`; seal.style.top = `${y}px`; if (!seal.hidden && !done) raf = requestAnimationFrame(pin); }; pin();
    await Promise.race([new Promise((r) => { seal.onclick = r; }), ended]); if (done) return;
    seal.hidden = true; cancelAnimationFrame(raf); setMusic(null); sfx('wood'); sfx('paper'); buzz(40); plate.to({ x: SEAL[0], y: SEAL[1], zoom: 3.2, fire: 1.5 }, 1.1); setTimeout(() => !done && sfx('paper'), 350); await nap(0.45);
    // 二、黑湖的渡船
    await cut('lake', { x: 0.38, y: 0.78, zoom: 1.95, water: 1, fog: 0.32, fogC: '#6a7c98', par: 0.012, amb: 1.25, fire: 1 }); if (done) return; setAmbience('lake'); setTimeout(() => !done && sfx('bell'), 2500);
    plate.to({ x: 0.5, y: 0.5, zoom: 1.0 }, 11); await line('lake', 0, 1.2); await line('lake', 1, 2.2); await line('lake', 2, 3.0); if (done) return;
    // 三、鐘塔
    await cut('tower', { x: 0.5, y: 0.74, zoom: 1.5, fog: 0.6, fogC: '#55647e', amb: 1.2, par: 0.016 }); if (done) return; setAmbience('roof'); plate.to({ y: 0.32, zoom: 1.28 }, 8.5);
    setTimeout(() => !done && sfx('bell'), 900); setTimeout(() => !done && sfx('bell'), 3300); setTimeout(() => !done && sfx('bell'), 5700);
    await line('tower', 0, 2.0); await line('tower', 1, 2.6); if (done) return;
    // 四、大廳與分院鏡
    await cut('wide', { x: 0.5, y: 0.5, zoom: 1.0, fog: 0.4, dust: 1, beam: 0.6, par: 0.014, glass: 1, mist: 0.9, mistC: '#8fb4d0' }, { rect: WIDE_GLASS }); if (done) return; setAmbience('fire'); plate.to({ zoom: 2.3, y: 0.535 }, 9);
    await line('hall', 0, 1.8); plate.to({ fire: 0.4, shade: 1, mist: 0.55, eyes: 1 }, 2.5); await line('hall', 1, 2.0); if (done) return;
    // 五、熄燈後的北翼：綠燈靠近，然後熄掉
    sfx('slam'); await cut('north', { x: 0.5, y: 0.5, zoom: 1.0, fog: 0.5, fogC: '#1f3a2c', par: 0.018, fire: 0.75, amb: 0.9, vein: 0.25 }, { eat: 0.35 }); if (done) return; setAmbience('hush'); sfx('whisper'); plate.to({ zoom: 1.42, vein: 0.75 }, 9.5);
    await line('north', 0, 2.4); sfx('heartbeat'); await line('north', 1, 2.0, 'eaten'); if (done) return;
    sfx('bell'); plate.to({ fire: 0, amb: 0 }, 0.12); cap.className = 'intro-cap'; const near = plate.quiet ? null : loadPlate('face').catch(() => null); await nap(1.5); if (done) return; // 暗下來的時候先把近景準備好
    if (near && await Promise.race([near, wait(1)]) ) { await plate.use('face'); if (done) return; sfx('stinger'); buzz(180); Object.assign(plate.p, { x: FACE[0], y: FACE[1], zoom: 1.05, fire: 1.7, amb: 0.5, fog: 0, vein: 0.5, par: 0.02 }); plate.to({ zoom: 1.75 }, 0.5); await nap(0.62); } if (done) return; // 沒下載完就直接到片名，不要卡住
    // 六、片名
    plate.to({ fire: 0, amb: 0, expo: 0 }, 0); plate.p.vein = 0.6; plate.to({ vein: 1.0 }, 5); setAmbience(null); setMusic('menu');
    title.append(el('div', { class: 'crest-row' }, ...['eldrin', 'grimoire', 'belmont', 'ouroboros'].map((h) => el('img', { src: `img/crest/${h}-s.webp`, alt: '' }))), el('h1', { class: 'logo', text: t('title') }), el('p', { text: INTRO.title[0][L] })); root.classList.add('named');
    await nap(4.6); finish();
  })();
  return ended;
}
