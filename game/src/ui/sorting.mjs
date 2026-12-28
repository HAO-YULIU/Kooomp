// 分院儀式（P01）：站在大廳的分院鏡前回答 8 題。鏡子會回話、會照出不對勁的東西，四個學院的徽章跟著你的回答亮起來。
// 場景的圖在 game/img/scene/rite-*.webp，徽章在 game/img/crest/；算分在 logic/sorting.mjs。
import { el, t } from './overlay.mjs';
import { getLang } from '../logic/i18n.mjs';
import { SORTING, SORTING_HOUSES, SORTING_REPLY, SORTING_VERDICT } from '../data/story-ch1.mjs';
import { sortResult } from '../logic/sorting.mjs';
import { HOUSES } from '../logic/chars.mjs';
import { createPlate, loadPlate } from './plate.mjs';
import { sfx, sfxPan, setAmbience, buzz } from '../art/sfx.mjs';

// 圖上的位置（0～1）：四個徽章、鏡面的左上右下。換了 rite 的圖要一起改（算圖時會印出來）
const CRESTS = [[0.3566, 0.2785], [0.6434, 0.2785], [0.3541, 0.7707], [0.6459, 0.7707]], GLASS = [0.3947, 0.2397, 0.6031, 0.8354];
// 每一題，鏡子裡發生的事
const MOOD = [
  { fig: 0.55, mist: 0.7 },
  { fig: 0.75, mist: 0.6 },
  { fig: 0.85, lag: 1, mist: 0.5 }, // 倒影慢了半拍
  { fig: 0.7, eyes: 1, fire: 0.1, amb: 0.8, lag: 0, mist: 0.45, s: () => { sfx('whoosh'); sfx('heartbeat'); } }, // 燭火全滅，只剩眼睛
  { fig: 0.25, eyes: 0, stars: 1, fire: 0.6, amb: 1, mist: 0.2, s: () => sfx('hum') },
  { fig: 0.6, stars: 0, hand: 1, fire: 0.75, mist: 0.65, s: () => { sfxPan('knock', -0.3, { arg: 1 }); setTimeout(() => sfxPan('knock', -0.3, { arg: 1 }), 420); buzz(60); }, knock: 1 }, // 有人從裡面敲
  { fig: 0, hand: 0.35, fire: 0.8, mist: 0.3, s: () => sfxPan('steps', 0.6, { vol: 0.8 }) }, // 倒影不見了
  { fig: 0.9, hand: 0, shade: 1, eyes: 1, fire: 0.5, mist: 0.4, s: () => { sfx('whisper'); setTimeout(() => sfx('heartbeat'), 900); } }, // 背後多了一個
];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let live = null;
/** 離開房間時把儀式收掉 */
export const closeSorting = () => live?.finish(null);
export const preloadSorting = () => loadPlate('rite').catch(() => {});

export function openSorting(onDone, onCancel) {
  if (live) return;
  const L = getLang(), k = L === 'en' ? 1 : 0, picks = [];
  const canvas = el('canvas'), glass = el('div', { class: 'rite-glass', 'aria-live': 'polite' }), opts = el('div', { class: 'rite-opts' }), steps = el('div', { class: 'rite-steps' }, ...SORTING.map(() => el('i')));
  const close = el('button', { class: 'rite-close', id: 'rite-close', 'aria-label': t('rite_close'), text: '✕' }), end = el('div', { class: 'rite-end', hidden: '' });
  const root = el('div', { id: 'rite', role: 'dialog', 'aria-label': t('sorting') }, el('div', { class: 'rite-view' }, canvas), el('h2', { class: 'rite-title', text: t('sorting') }), steps, glass, opts, end, close);
  end.hidden = true; document.body.append(root);
  const plate = createPlate(canvas, { glassRect: GLASS, crests: CRESTS, crestColors: SORTING_HOUSES.map((h) => HOUSES[h].color) });
  Object.assign(plate.p, { x: 0.5, y: 0.53, zoom: 1.25, expo: 0, glass: 1, mist: 1, fig: 0, fog: 0.45, dust: 1, beam: 0.5, fire: 1, amb: 0.9, par: 0.014 });
  let done = false, skip = null; const timers = [];
  // 鏡面的位置：文字要正好在鏡子裡
  const place = () => { const [x0, y0] = plate.at(GLASS[0], GLASS[1]), [x1, y1] = plate.at(GLASS[2], GLASS[3]); Object.assign(glass.style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` }); };
  let raf = 0; const follow = () => { place(); raf = requestAnimationFrame(follow); }; follow();
  const finish = (house) => { if (done) return; done = true; live = null; cancelAnimationFrame(raf); timers.forEach(clearTimeout); removeEventListener('keydown', onKey, true); setAmbience(null); root.classList.add('out'); setTimeout(() => { plate.dispose(); root.remove(); }, 700); house ? onDone(house) : onCancel?.(); };
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); finish(null); } };
  addEventListener('keydown', onKey, true); close.onclick = () => finish(null);
  live = { finish };
  // 鏡子說的話：一個字一個字從霧裡浮出來；點一下可以跳過
  const say = (text, cls = '') => { glass.innerHTML = ''; const p = el('p', { class: cls, 'aria-label': text }); const parts = k ? text.split(/(?<= )/) : [...text]; parts.forEach((c, i) => { const s = el('span', { text: c, 'aria-hidden': 'true' }); s.style.setProperty('--i', i); p.append(s); }); glass.append(p); return parts.length; };
  const pause = (ms) => Promise.race([wait(ms), new Promise((r) => { skip = r; })]);
  root.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) skip?.(); });
  // 火星：從按下的選項飛進鏡子裡
  const ember = (from, color) => {
    if (plate.quiet || !from.animate) return;
    const a = from.getBoundingClientRect(), b = glass.getBoundingClientRect(), x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height * 0.5;
    for (let i = 0; i < 16; i++) {
      const s = el('i', { class: 'ember' }); s.style.setProperty('--hc', color); root.append(s);
      const j = () => (Math.random() - 0.5) * 90, mx = (x0 + x1) / 2 + j(), my = Math.min(y0, y1) - 40 - Math.random() * 90;
      const pts = [0, 0.25, 0.5, 0.75, 1].map((u) => ({ transform: `translate(${(1 - u) ** 2 * (x0 + j() * (1 - u) * 0.8) + 2 * u * (1 - u) * mx + u * u * x1}px, ${(1 - u) ** 2 * (y0 + j() * (1 - u) * 0.3) + 2 * u * (1 - u) * my + u * u * y1}px) scale(${1.2 - u * 0.8})`, opacity: u === 1 ? 0 : 1 }));
      s.animate(pts, { duration: 620 + i * 26, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' }).onfinish = () => s.remove();
    }
  };
  const glow = () => { const { score } = sortResult(picks), top = Math.max(1, ...Object.values(score)); SORTING_HOUSES.forEach((h, i) => plate.to({ [`k${i}`]: score[h] ? 0.12 + 0.62 * score[h] / Math.max(3, top) : 0 }, 0.9)); };
  const draw = (i) => { // 四個選項：一直都在，換題時先停用（不會有按不到的空檔）
    const old = [...opts.children];
    SORTING[i].a.forEach((o, j) => { const b = old[j] ?? opts.appendChild(el('button', { class: 'choice' })); b.textContent = o[k]; b.disabled = true; b.classList.remove('hit'); b.onclick = () => answer(i, j, b); });
  };
  const ask = async (i) => {
    const m = MOOD[i]; [...steps.children].forEach((s, j) => { s.className = j < i ? 'done' : j === i ? 'on' : ''; });
    const { s, knock, ...v } = m; plate.to(v, 1.4); s?.(); if (knock) { plate.p.knock = 1; plate.to({ knock: 0 }, 1.6); }
    draw(i); say(SORTING[i].q[k], 'mirror-q'); opts.classList.add('on');
    await pause(plate.quiet ? 150 : 650); if (done) return;
    for (const b of opts.children) b.disabled = false;
    if (matchMedia('(hover: hover)').matches) opts.children[0]?.focus({ preventScroll: true });
  };
  const answer = async (i, j, b) => {
    for (const x of opts.children) x.disabled = true; b.classList.add('hit'); opts.classList.remove('on');
    picks.push(j); sfx('chime', j); ember(b, HOUSES[SORTING_HOUSES[j]].color);
    await pause(plate.quiet ? 0 : 520); if (done) return; glow(); sfx('hum');
    const n = say(SORTING_REPLY[i][j][k], 'mirror-say'); await pause(k ? 1300 + n * 130 : 1100 + n * 75); if (done) return;
    if (i + 1 < SORTING.length) ask(i + 1); else verdict();
  };
  const verdict = async () => {
    const { house, score } = sortResult(picks), w = SORTING_HOUSES.indexOf(house), H = HOUSES[house]; opts.hidden = true; steps.hidden = true; close.hidden = true;
    // 熄燈 → 徽章一個一個亮、滅 → 剩下最後一個
    say('……', 'mirror-say'); sfx('whoosh'); plate.to({ fire: 0.03, amb: 0.4, shade: 0, hand: 0, eyes: 0, fig: 0, mist: 0.9, zoom: 1.0, y: 0.5, beam: 0.1, k0: 0, k1: 0, k2: 0, k3: 0 }, 1.1); sfx('heartbeat');
    await pause(1300); if (done) return; glass.innerHTML = '';
    const order = []; for (let r = 0; r < 9; r++) order.push([0, 1, 3, 2][r % 4]); while (order.at(-1) !== w) order.push([0, 1, 3, 2][order.length % 4]);
    for (const [n, c] of order.entries()) { plate.p[`k${c}`] = 0.9; plate.to({ [`k${c}`]: 0 }, 0.45); sfx(n % 2 ? 'tick' : 'click'); await wait(plate.quiet ? 20 : 95 + n * n * 3.2); if (done) return; if (n % 5 === 4) sfx('heartbeat'); }
    await wait(500); if (done) return;
    sfx('bell'); sfx('solved'); buzz(80); root.style.setProperty('--hc', H.color); root.classList.add('told');
    plate.to({ tint: H.color, mistC: H.color }, 0); plate.p.expo = 1.7; plate.to({ [`k${w}`]: 1.5, tintK: 0.8, fire: 1.15, amb: 0.8, mist: 1, expo: 0.62, zoom: 1.12, fog: 0.7 }, 1.6);
    const go = el('button', { class: 'primary', id: 'rite-go', text: t('rite_go', { house: H[L] }) }); go.onclick = () => { sfx('click'); finish(house); };
    end.innerHTML = '';
    end.append(el('div', { class: 'rite-crest' }, el('u'), el('img', { src: `img/crest/${house}.webp`, alt: H[L] })), el('div', { class: 'rite-word' }, el('b', { text: H[L] }), el('p', { class: 'rite-line', text: SORTING_VERDICT[house][k] }), el('small', { text: H.motto[L] }), el('small', { class: 'power', text: H.power[L] }),
      el('div', { class: 'rite-tally' }, ...SORTING_HOUSES.map((h) => el('span', { title: HOUSES[h][L] }, el('img', { src: `img/crest/${h}-s.webp`, alt: HOUSES[h][L] }), el('b', { text: String(score[h]) })))), go));
    end.hidden = false; timers.push(setTimeout(() => go.focus({ preventScroll: true }), 1600));
  };
  draw(0);
  (async () => {
    await Promise.race([plate.use('rite').catch(() => {}), wait(12000)]); if (done) return; // 圖下載不到也能分院
    root.classList.add('ready'); setAmbience('fire'); sfx('door_wood'); plate.to({ expo: 1, zoom: 1.0, y: 0.5, mist: 0.8, fig: 0.35 }, plate.quiet ? 0 : 2.6);
    for (const h of SORTING_HOUSES) new Image().src = `img/crest/${h}.webp`;
    await pause(plate.quiet ? 200 : 1100); if (done) return; const n = say(t('rite_hello'), 'mirror-say'); await pause(1200 + n * 90); if (!done) ask(0);
  })();
}
