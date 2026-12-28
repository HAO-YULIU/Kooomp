// 魔杖可以控制的東西、彩蛋：資料有沒有寫錯、會不會影響謎題、掉下來會不會停
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LOOSE, SECRETS, SPELL_IDS, NO_MAGIC_ROOMS, ECHOES, secretFor, fall } from '../../game/src/data/magic.mjs';
import { ROOMS, THINGS } from '../../game/src/data/world-ch1.mjs';
import { SPELLS } from '../../prototype/src/spells.mjs';

const room = (id) => ROOMS.find((r) => r.id === id);
const models = JSON.parse(readFileSync(new URL('../../game/models/props/list.json', import.meta.url)));

test('咒語名單跟辨識的一樣', () => assert.deepEqual([...SPELL_IDS].sort(), Object.keys(SPELLS).sort()));
test('可移動的東西：編號不重複、有模型、在房間裡、不擋謎題物件', () => {
  assert.equal(new Set(LOOSE.map((o) => o.id)).size, LOOSE.length);
  for (const o of LOOSE) {
    const r = room(o.room); assert.ok(r, o.id); assert.ok(!NO_MAGIC_ROOMS.has(o.room), o.id); assert.ok(models[o.model], `${o.id}：沒有 ${o.model} 模型`);
    assert.ok(o.x > r.x[0] + 0.4 && o.x < r.x[1] - 0.4 && o.z > r.z[0] + 0.4 && o.z < r.z[1] - 0.4, `${o.id} 不在房間裡`);
    for (const t of THINGS) {
      const top = (t.y ?? 0) + (t.size?.[1] ?? 0.6), hit = Math.abs(o.x - t.x) < (t.size?.[0] ?? 0.6) / 2 + 0.1 && Math.abs(o.z - t.z) < (t.size?.[2] ?? 0.6) / 2 + 0.1;
      assert.ok(!hit || (t.solid && o.y >= top - 0.05), `${o.id} 疊在 ${t.id} 上`);
    }
  }
});
test('彩蛋：編號不重複、咒語和房間存在、中英文都有、對著的東西在同一間、真的觸發得到', () => {
  assert.equal(new Set(SECRETS.map((s) => s.id)).size, SECRETS.length); assert.ok(SECRETS.length >= 15);
  for (const s of SECRETS) {
    const r = room(s.room); assert.ok(r && !NO_MAGIC_ROOMS.has(s.room), s.id); assert.ok(SPELL_IDS.includes(s.spell), s.id); assert.ok(s.zh && s.en, s.id);
    if (s.prop) assert.equal(LOOSE.find((o) => o.id === s.prop)?.room, s.room, s.id);
    if (s.at) assert.ok(s.at[0] >= r.x[0] && s.at[0] <= r.x[1] && s.at[1] >= r.z[0] && s.at[1] <= r.z[1], s.id);
    const q = s.prop ? LOOSE.find((o) => o.id === s.prop) : { x: s.at?.[0] ?? 0, z: s.at?.[1] ?? 0 };
    assert.equal(secretFor({ room: s.room, spell: s.spell, x: q.x, z: q.z, target: s.prop, near: s.prop ? [s.prop] : [] })?.id, s.id);
  }
  for (const id of SPELL_IDS) assert.ok(SECRETS.some((s) => s.spell === id), `${id} 沒有任何彩蛋`);
  assert.equal(secretFor({ room: 'banquet', spell: 'levis', x: -13, z: 131, target: 'cup1', near: ['teapot'] }), null, '漂浮咒要對準才算');
});
test('彩蛋的字裡沒有數字（玩家會以為是密碼）、也沒有第二、三章的秘密', () => {
  for (const s of [...SECRETS, ...ECHOES]) for (const x of [s.zh, s.en, s.fx?.zh ?? '', s.fx?.en ?? '']) assert.doesNotMatch(x, /[0-9]|封印|副校長|銜尾會|一百年|姊姊|seal|sister|hundred/i, x);
});
test('放開的東西會掉到地上、彈一下、停下來，而且不會跑出房間', () => {
  const o = { p: [0, 1.6, 0], v: [9, 1, 0], rest: false }, rect = { x: [-3, 3], z: [-3, 3] }; let hits = 0, t = 0;
  while (!o.rest && t < 6) { if (fall(o, 1 / 60, () => 0, rect)) hits++; t += 1 / 60; assert.ok(Math.abs(o.p[0]) <= 2.601 && o.p[1] >= 0); }
  assert.ok(o.rest, '沒有停下來'); assert.ok(hits >= 1); assert.equal(o.p[1], 0);
});
test('掉在桌上就停在桌上；從桌邊掉下去不會跳上桌', () => {
  const table = (x) => (x > 0 ? 0.8 : 0), sim = (o) => { for (let i = 0; i < 400 && !o.rest; i++) fall(o, 1 / 60, table); return o.p[1]; };
  assert.equal(sim({ p: [0.5, 1.5, 0], v: [0, 0, 0], rest: false }), 0.8);
  assert.equal(sim({ p: [-0.1, 0.4, 0], v: [0.6, 0, 0], rest: false }), 0);
});
