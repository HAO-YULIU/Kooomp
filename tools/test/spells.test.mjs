// 咒語辨識：十六種符文，手抖、歪一點、從哪個方向畫都要認得；不同的咒語不能認錯
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPELLS, recognize } from '../../prototype/src/spells.mjs';

let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const line = (cs, n = 14) => cs.slice(1).flatMap((c, i) => Array.from({ length: n }, (_, k) => [cs[i][0] + (c[0] - cs[i][0]) * k / n, cs[i][1] + (c[1] - cs[i][1]) * k / n])).concat([cs.at(-1)]);
const star = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; return [Math.cos(a), Math.sin(a)]; });
const curve = (fn, n = 60) => Array.from({ length: n + 1 }, (_, i) => fn(i / n * Math.PI * 2));
const spiral = (n) => curve((a) => { const u = a / (Math.PI * 2), r = 0.1 + 0.9 * u; return [Math.cos(a * n) * r, Math.sin(a * n) * r]; }, 90);
const SHAPES = {
  lumen: curve((a) => [Math.cos(a), Math.sin(a)]),
  revela: line([[0, -1], [0.95, 0.7], [-0.95, 0.7], [0, -1]]),
  expel: line([[-0.7, -0.9], [0.7, -0.9], [-0.7, 0.9], [0.7, 0.9]]),
  levis: line([[-0.8, 0.7], [0, -0.7], [0.8, 0.7]], 24),
  candela: line([[-0.8, -0.7], [0, 0.7], [0.8, -0.7]], 24),
  anima: line(star),
  echo: curve((a) => [Math.cos(a - Math.PI / 2) * 1.4, Math.sin(2 * (a - Math.PI / 2)) * 0.6]),
  muta: spiral(2.4), grandis: line([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]]), tempus: line([[-0.8, -1], [0.8, -1], [-0.8, 1], [0.8, 1], [-0.8, -1]]),
  vox: line([[-1, -0.7], [-0.5, 0.7], [0, -0.7], [0.5, 0.7], [1, -0.7]]), permuto: curve((a) => [-Math.sin(a) * 0.6, a / Math.PI - 1]), retro: line([[-0.8, 1], [-0.8, -0.2], [0, -1], [0.8, -0.2], [0.8, 1], [-0.8, 1]]),
  amor: curve((a) => [Math.sin(a) ** 3 * 1.05, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]),
  felis: curve((a) => { const u = (a / Math.PI - 1) * 1.55; return [1 - u * u * 1.05, (u ** 3 - u * 1.25) * 0.62]; }),
  regis: line([[-1, 0.6], [-1, -0.6], [-0.45, 0.05], [0, -0.8], [0.45, 0.05], [1, -0.6], [1, 0.6], [-1, 0.6]]),
};
// 手畫：歪 ±12 度、大小不同、抖動、可能倒著畫
const draw = (pts, { rev = false } = {}) => { const a = (rnd() - 0.5) * 0.42, s = 90 + rnd() * 120, out = pts.map(([x, y]) => ({ x: 300 + s * (x * Math.cos(a) - y * Math.sin(a)) + (rnd() - 0.5) * s * 0.07, y: 200 + s * (x * Math.sin(a) + y * Math.cos(a)) + (rnd() - 0.5) * s * 0.07 })); return rev ? out.reverse() : out; };

test('十六種咒語都在清單裡，都有名字、符文、顏色', () => {
  assert.deepEqual(Object.keys(SPELLS).sort(), Object.keys(SHAPES).sort());
  for (const s of Object.values(SPELLS)) for (const k of ['name', 'en', 'hint', 'hintEn', 'color']) assert.ok(s[k], `${s.id} 少了 ${k}`);
});
for (const [id, pts] of Object.entries(SHAPES)) test(`${SPELLS[id]?.name ?? id}：手畫 60 次至少認得 57 次，而且不會認成別的咒語`, () => {
  let ok = 0; const wrong = {};
  for (let i = 0; i < 60; i++) { const r = recognize(draw(pts, { rev: i % 2 === 1 })); if (r?.id === id) ok++; else if (r) wrong[r.id] = (wrong[r.id] ?? 0) + 1; }
  assert.ok(ok >= 57, `只認得 ${ok}／60，認成 ${JSON.stringify(wrong)}`); assert.deepEqual(wrong, {});
});
// 真人畫的不會剛剛好：螺旋圈數不一樣、圓多畫一小段、從不同的角起筆、魚的尾巴有沒有收
const VARIANTS = [['muta', spiral(1.7)], ['muta', spiral(3.2)], ['lumen', curve((a) => [Math.cos(a * 1.12), Math.sin(a * 1.12)])],
  ['tempus', line([[-0.8, 1], [0.8, 1], [-0.8, -1], [0.8, -1], [-0.8, 1]])], ['grandis', line([[1, 1], [-1, 1], [-1, -1], [1, -1], [1, 1]])], ['grandis', line([[-1.3, -0.8], [1.3, -0.8], [1.3, 0.8], [-1.3, 0.8], [-1.3, -0.8]])],
  ['retro', line([[0, -1], [0.8, -0.2], [0.8, 1], [-0.8, 1], [-0.8, -0.2], [0, -1]])], ['felis', line([[1, -0.5], [0.2, 0.25], [-0.5, 0.5], [-1, 0], [-0.5, -0.5], [0.2, -0.25], [1, 0.5], [1, -0.5]], 9)],
  ['vox', line([[-1, 0.7], [-0.5, -0.7], [0, 0.7], [0.5, -0.7], [1, 0.7]])], ['permuto', curve((a) => [Math.sin(a) * 0.6, a / Math.PI - 1])]];
for (const [i, [id, pts]] of VARIANTS.entries()) test(`不一樣的畫法 ${i + 1}：還是認得出 ${id}`, () => {
  let ok = 0; const wrong = {};
  for (let k = 0; k < 60; k++) { const r = recognize(draw(pts, { rev: k % 2 === 1 })); if (r?.id === id) ok++; else wrong[r?.id ?? '認不出'] = (wrong[r?.id ?? '認不出'] ?? 0) + 1; }
  assert.ok(ok >= 55, `只認得 ${ok}／60：${JSON.stringify(wrong)}`);
});
test('沒有教的咒語要有線索，教過的不用', () => {
  const hidden = Object.values(SPELLS).filter((s) => s.secret); assert.equal(hidden.length, 3);
  for (const s of hidden) assert.ok(s.clue && s.clueEn, s.id);
});
test('亂畫一條線、點一下：不會放出咒語', () => {
  assert.equal(recognize([{ x: 1, y: 1 }, { x: 2, y: 2 }]), null);
  assert.equal(recognize(draw(line([[-1, 0], [1, 0]], 40))), null);
});

test('魔杖視窗的示範筆順，照著畫真的認得出來', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../../game/src/ui/wand.mjs', import.meta.url), 'utf8');
  const DEMO = new Function(`${src.slice(src.indexOf('const star'), src.indexOf('// ---- 視窗')).replace('export const', 'const')}\n; return DEMO;`)();
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  assert.deepEqual(Object.keys(DEMO).sort(), Object.keys(SPELLS).sort());
  for (const [id, d] of Object.entries(DEMO)) {
    const n = d.match(/[A-Z]|-?[\d.]+/g); let i = 0, cur, first; const pts = [], num = () => +n[i++], xy = () => [num(), num()];
    while (i < n.length) {
      const c = n[i++];
      if (c === 'M') { cur = first = xy(); pts.push(cur); }
      else if (c === 'L') { const q = xy(); for (let k = 1; k <= 12; k++) pts.push(lerp(cur, q, k / 12)); cur = q; }
      else if (c === 'Z') { for (let k = 1; k <= 12; k++) pts.push(lerp(cur, first, k / 12)); }
      else if (c === 'A') { for (let k = 1; k <= 40; k++) { const a = -Math.PI / 2 + (k / 40) * Math.PI * 2; pts.push([50 + 30 * Math.cos(a), 50 + 30 * Math.sin(a)]); } i = n.length; }
      else if (c === 'C') { const b = [cur, xy(), xy(), xy()]; for (let k = 1; k <= 14; k++) { const t = k / 14, p = lerp(b[0], b[1], t), q = lerp(b[1], b[2], t), r = lerp(b[2], b[3], t); pts.push(lerp(lerp(p, q, t), lerp(q, r, t), t)); } cur = b[3]; }
    }
    assert.equal(recognize(pts.map(([x, y]) => ({ x: x * 3, y: y * 3 })))?.id, id);
    assert.ok(SPELLS[id], id);
  }
});
