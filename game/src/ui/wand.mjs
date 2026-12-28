// 魔杖：在畫面上畫符文施咒（電腦用滑鼠、手機用手指）。辨識沿用技術雛形的 prototype/src/spells.mjs。
// 2026-12-28 製作人：咒語多一點。上面列出教過的咒語，點名字會在畫布上示範怎麼畫（還是要自己畫才會施出來）；
// 沒有教的三種只給線索，自己畫出來以後才會列名字。「找到的秘密」點開是一頁暗示。
import { recognize, attachRuneCanvas, SPELLS } from '../../../prototype/src/spells.mjs';
import { GROUPS } from '../data/magic.mjs';
import { openPanel, closePanel, el, t } from './overlay.mjs';
import { getLang } from '../logic/i18n.mjs';

// 示範的筆順（100 × 100 的格子裡一筆畫完）
const star = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; return `${(50 + 32 * Math.cos(a)).toFixed(1)} ${(52 + 32 * Math.sin(a)).toFixed(1)}`; });
const spiral = Array.from({ length: 41 }, (_, i) => { const u = i / 40, a = u * 2.5 * Math.PI * 2, r = 3 + 30 * u; return `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`; });
export const DEMO = {
  lumen: 'M50 20 A30 30 0 1 1 49.9 20', revela: 'M50 20 L80 76 L20 76 Z', expel: 'M24 24 L76 24 L24 76 L76 76', levis: 'M22 74 L50 24 L78 74', candela: 'M22 26 L50 76 L78 26',
  anima: `M${star.join(' L')}`, echo: 'M50 50 C60 28 86 28 86 50 C86 72 60 72 50 50 C40 28 14 28 14 50 C14 72 40 72 50 50',
  muta: `M${spiral.join(' L')}`, grandis: 'M22 22 L78 22 L78 78 L22 78 Z', tempus: 'M26 20 L74 20 L26 80 L74 80 Z', vox: 'M16 28 L33 74 L50 28 L67 74 L84 28',
  permuto: 'M70 26 C60 14 32 16 32 34 C32 52 68 48 68 66 C68 84 40 86 30 74', retro: 'M24 82 L24 44 L50 18 L76 44 L76 82 Z',
  amor: 'M50 34 C44 14 16 18 18 42 C20 60 40 70 50 84 C60 70 80 60 82 42 C84 18 56 14 50 34', felis: 'M84 28 C64 52 44 72 28 66 C10 58 10 42 28 34 C44 28 64 48 84 72', regis: 'M18 76 L18 30 L36 52 L50 22 L64 52 L82 30 L82 76 Z',
};
// ---- 視窗 ----
const NS = 'http://www.w3.org/2000/svg';
function runeIcon(id) { const s = document.createElementNS(NS, 'svg'), q = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '6 6 88 88'); q.setAttribute('d', DEMO[id]); s.append(q); return s; }

/** 秘密那一頁：每一類只有一句暗示，找到的才寫出來 */
function openSecrets(found, back) {
  const en = getLang() === 'en', tr = (o) => (en ? o.en : o.zh);
  openPanel(t('secrets_title'), (body) => {
    body.append(el('p', { class: 'dim', text: t('secrets_help') }));
    for (const g of GROUPS) {
      const got = g.list.filter((s) => found.has(s.id));
      body.append(el('details', { class: 'secret-group' }, el('summary', {}, el('span', { text: tr(g) }), el('b', { text: `${got.length}／${g.list.length}` })),
        got.length ? el('ul', {}, ...got.map((s) => el('li', { text: tr(s).replace(/\{name\}/g, en ? 'someone' : '某個人').replace(/\{form\}|\{say\}/g, '……') }))) : el('p', { class: 'dim', text: t('secrets_none') })));
    }
    body.append(el('button', { text: t('secrets_back'), onclick: () => { closePanel(); back(); } }));
  });
}

// 2026-10-22 製作人：手機橫著拿也能用魔杖（不用再轉成直向），直接在畫面上用手指畫符文
export function openWand(onCast, { found = new Set(), total = 0, runes = new Set() } = {}) {
  openPanel(t('wand_title'), (body, panel) => {
    const en = getLang() === 'en';
    const msg = el('p', { class: 'p-status' });
    const canvas = el('canvas', { class: 'rune-canvas' });
    const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('class', 'rune-demo'); path.setAttribute('pathLength', '1'); svg.append(path); svg.style.display = 'none';
    const list = el('div', { class: 'spells' });
    for (const s of Object.values(SPELLS)) {
      const unknown = s.secret && !runes.has(s.id), name = unknown ? t('rune_unknown') : en ? s.en : s.name;
      const b = el('button', { style: `--c:${unknown ? '#8a8272' : s.color}`, 'data-spell': unknown ? '' : s.id }, el('i', unknown ? { text: '？' } : {}, ...(unknown ? [] : [runeIcon(s.id)])), el('span', { text: name }), el('small', { text: t(unknown ? 'rune_unknown_do' : `spell_do_${s.id}`) }));
      b.onclick = () => {
        for (const x of list.children) x.classList.toggle('on', x === b);
        if (unknown) { svg.style.display = 'none'; msg.textContent = en ? s.clueEn : s.clue; return; }
        path.setAttribute('d', DEMO[s.id]); path.setAttribute('stroke', s.color); svg.style.display = ''; path.style.animation = 'none'; path.getBoundingClientRect(); path.style.animation = ''; msg.textContent = en ? `${name}: ${s.hintEn} — ${t(`spell_do_${s.id}`)}` : `${name}：${s.hint}（${t(`spell_do_${s.id}`)}）`;
      };
      list.append(b);
    }
    const secrets = el('button', { class: 'secrets', text: t('wand_secrets', { n: found.size, all: total }) }); secrets.onclick = () => { closePanel(); openSecrets(found, () => openWand(onCast, { found, total, runes })); };
    msg.textContent = t('wand_help'); const box = document.getElementById('panel'); box.classList.add('wide'); panel.onClose = () => box.classList.remove('wide');
    body.append(el('div', { class: 'wand-grid' }, list, el('div', { class: 'wand-draw' }, msg, el('div', { class: 'rune-wrap' }, canvas, svg), secrets))); // 左邊咒語、右邊畫：手機橫著拿也不用捲
    canvas.addEventListener('pointerdown', () => { svg.style.display = 'none'; });
    let done = false;
    requestAnimationFrame(() => {
      const pad = attachRuneCanvas(canvas, (pts) => {
        if (done) return;
        const r = recognize(pts);
        if (!r) { msg.textContent = t('wand_none'); return; }
        const s = SPELLS[r.id]; done = true;
        pad.setColor(s.color); msg.textContent = t('wand_cast', { name: en ? s.en : s.name });
        setTimeout(() => { closePanel(); onCast(r.id); }, 500);
      });
      panel.onClose = () => { pad.destroy(); box.classList.remove('wide'); };
    });
  });
}
