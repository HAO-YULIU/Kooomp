// 魔杖：在畫面上畫符文施咒（電腦用滑鼠、手機用手指）。辨識沿用技術雛形的 prototype/src/spells.mjs。
// 2026-12-28 製作人：咒語多一點。上面列出七種咒語，點名字會在畫布上示範怎麼畫（還是要自己畫才會施出來）。
import { recognize, attachRuneCanvas, SPELLS } from '../../../prototype/src/spells.mjs';
import { openPanel, closePanel, el, t } from './overlay.mjs';
import { getLang } from '../logic/i18n.mjs';

// 示範的筆順（100 × 100 的格子裡一筆畫完）
const star = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; return `${(50 + 32 * Math.cos(a)).toFixed(1)} ${(52 + 32 * Math.sin(a)).toFixed(1)}`; });
export const DEMO = {
  lumen: 'M50 20 A30 30 0 1 1 49.9 20', revela: 'M50 20 L80 76 L20 76 Z', expel: 'M24 24 L76 24 L24 76 L76 76', levis: 'M22 74 L50 24 L78 74', candela: 'M22 26 L50 76 L78 26',
  anima: `M${star.join(' L')}`, echo: 'M50 50 C60 28 86 28 86 50 C86 72 60 72 50 50 C40 28 14 28 14 50 C14 72 40 72 50 50',
};

// 2026-10-22 製作人：手機橫著拿也能用魔杖（不用再轉成直向），直接在畫面上用手指畫符文
export function openWand(onCast, { found = 0, total = 0 } = {}) {
  openPanel(t('wand_title'), (body, panel) => {
    const en = getLang() === 'en', NS = 'http://www.w3.org/2000/svg';
    const msg = el('p', { class: 'p-status' });
    const canvas = el('canvas', { class: 'rune-canvas' });
    const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('class', 'rune-demo'); path.setAttribute('pathLength', '1'); svg.append(path); svg.style.display = 'none';
    const list = el('div', { class: 'spells' });
    for (const s of Object.values(SPELLS)) {
      const b = el('button', { style: `--c:${s.color}` }, el('i', { text: s.rune }), el('span', { text: en ? s.en : s.name }), el('small', { text: t(`spell_do_${s.id}`) }));
      b.onclick = () => { for (const x of list.children) x.classList.toggle('on', x === b); path.setAttribute('d', DEMO[s.id]); path.setAttribute('stroke', s.color); svg.style.display = ''; path.style.animation = 'none'; path.getBoundingClientRect(); path.style.animation = ''; msg.textContent = `${en ? s.en : s.name}：${en ? s.hintEn : s.hint}`; };
      list.append(b);
    }
    body.append(el('p', { class: 'dim', text: t('wand_help') }), list, el('div', { class: 'rune-wrap' }, canvas, svg), msg, el('p', { class: 'secrets', text: t('wand_secrets', { n: found, all: total }) }));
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
      panel.onClose = () => pad.destroy();
    });
  });
}
