// 分院儀式：算分、同分的規則、鏡子的台詞和開場字幕中英文都有
import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync } from 'node:fs';
import { sortResult } from '../../game/src/logic/sorting.mjs';
import { SORTING, SORTING_HOUSES, SORTING_REPLY, SORTING_VERDICT } from '../../game/src/data/story-ch1.mjs';
import { INTRO } from '../../game/src/data/intro.mjs';
const pair = (p, w) => { assert.equal(p.length, 2, w); for (const s of p) assert.ok(s.trim().length > 0, w); assert.match(p[0], /[\u4e00-\u9fff]/, w); assert.doesNotMatch(p[1], /[\u4e00-\u9fff]/, w); };
test('全部選同一個學院 → 那個學院 8 分', () => { SORTING_HOUSES.forEach((h, k) => { const r = sortResult(Array(8).fill(k)); assert.equal(r.house, h); assert.equal(r.score[h], 8); }); });
test('同分：先達到那個分數的學院贏', () => { assert.equal(sortResult([0, 1, 0, 1, 0, 1, 0, 1]).house, 'eldrin'); assert.equal(sortResult([1, 0, 0, 1, 2, 3, 2, 3]).house, 'eldrin'); assert.equal(sortResult([3, 2, 1, 0, 3, 2, 1, 0]).house, 'ouroboros'); });
test('每一題的每個答案，鏡子都有回話；四個學院都有宣布詞', () => { assert.equal(SORTING.length, 8); SORTING.forEach((q, i) => { assert.equal(SORTING_REPLY[i].length, q.a.length); SORTING_REPLY[i].forEach((r, j) => pair(r, `第 ${i + 1} 題第 ${j + 1} 個`)); }); for (const h of SORTING_HOUSES) pair(SORTING_VERDICT[h], h); });
test('開場字幕中英文都有', () => { for (const [k, L] of Object.entries(INTRO)) L.forEach((p, i) => pair(p, `${k} ${i}`)); });
test('場景和徽章的圖都在', () => { for (const n of ['rite', 'letter', 'lake', 'tower', 'wide', 'north', 'face']) for (const k of ['a', 'f', 'd']) assert.ok(existsSync(new URL(`../../game/img/scene/${n}-${k}.webp`, import.meta.url)), `${n}-${k}`); for (const h of SORTING_HOUSES) for (const k of ['', '-s']) assert.ok(existsSync(new URL(`../../game/img/crest/${h}${k}.webp`, import.meta.url)), h + k); });
