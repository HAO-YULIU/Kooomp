// 多人：隊友畫面上的守夜人（game/src/logic/npc-track.mjs）。網路忽快忽慢時，不能倒退、不能忽快忽慢（2026-12-28 製作人：第四幕追逐卡頓）
import test from 'node:test';
import assert from 'node:assert/strict';
import { createNpcTrack } from '../../game/src/logic/npc-track.mjs';

// 守夜人每秒走 3 公尺；sim 每 0.12 秒送一次，網路延遲 40 毫秒＋最多 jitter 毫秒（依序送達）；看的人每秒 60 格
function watch({ jitter, simFps = 30, clock = 987654, path = (t) => [3 * t, 0] }) {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const packets = []; let last = -1e9, arrive = 0;
  for (let t = 0; t < 14000; t += 1000 / simFps) if (t - last >= 120) {
    last = t; const [x, z] = path(t / 1000); arrive = Math.max(arrive + 0.1, t + 40 + rnd() * jitter);
    packets.push({ arrive, msg: { x: +x.toFixed(2), z: +z.toFixed(2), yaw: 0, mode: 'chase', zone: 'a4_pass' }, at: clock + t }); // 兩台電腦的時鐘不一樣
  }
  const track = createNpcTrack(), speeds = [], lag = []; let k = 0, prev = null;
  for (let now = 0; now < 13500; now += 1000 / 60) {
    while (k < packets.length && packets[k].arrive <= now) { track.push(packets[k].msg, packets[k].at, packets[k].arrive); k++; }
    const s = track.at(now); if (!s) continue;
    if (prev && now > 3000) { speeds.push((s.x - prev.x) * 60); lag.push(path(now / 1000)[0] - s.x); }
    prev = { x: s.x };
  }
  const mean = speeds.reduce((a, b) => a + b) / speeds.length;
  return { mean, sd: Math.sqrt(speeds.reduce((a, b) => a + (b - mean) ** 2, 0) / speeds.length), min: Math.min(...speeds), max: Math.max(...speeds), lag: Math.max(...lag) / 3 };
}

for (const jitter of [0, 30, 80, 150]) test(`網路抖動 ${jitter} 毫秒：守夜人走得平順、不倒退`, () => {
  const r = watch({ jitter });
  assert.ok(Math.abs(r.mean - 3) < 0.1, `平均速度 ${r.mean}`);
  assert.ok(r.min > 0, `倒退了：${r.min}`);
  assert.ok(r.max < 6, `突然往前衝：${r.max}`);
  assert.ok(r.sd < 0.6, `忽快忽慢：±${r.sd}`);
  assert.ok(r.lag < 0.6, `比真正的位置慢太多：${r.lag} 秒`);
});

test('一下子移到很遠（抓到人之後退到遠處）：直接過去，不要滑過整張地圖', () => {
  const t = createNpcTrack(); const m = (x) => ({ x, z: 0, yaw: 0, mode: 'chase', zone: 'a' });
  for (let i = 0; i < 6; i++) t.push(m(i * 0.36), i * 120, i * 120 + 40);
  t.push(m(40), 720, 760);
  for (let now = 760; now < 1400; now += 16) { const { x } = t.at(now); assert.ok(x < 4 || x === 40, `滑過去了：${x}`); }
  assert.equal(t.at(1400).x, 40);
});

test('很久沒收到新的位置（sim 斷線）：停在原地附近，不會一直往前飄', () => {
  const t = createNpcTrack();
  for (let i = 0; i < 6; i++) t.push({ x: i * 0.36, z: 0, yaw: 0, mode: 'chase', zone: 'a' }, i * 120, i * 120 + 40);
  assert.ok(t.at(9000).x < 1.8 + 1);
});

test('換一個人負責算（時鐘不同）、舊版沒有附時間：都不會壞', () => {
  const t = createNpcTrack(); const m = (x) => ({ x, z: 0, yaw: 0, mode: 'patrol', zone: 'a' });
  for (let i = 0; i < 5; i++) t.push(m(i * 0.3), 5e6 + i * 120, i * 120);
  for (let i = 5; i < 12; i++) t.push(m(i * 0.3), 100 + i * 120, i * 120); // 新的人時鐘比較早
  assert.ok(Math.abs(t.at(1500).x - 3.3) < 0.5);
  const u = createNpcTrack(); u.push(m(1), undefined, 100); u.push(m(1.3), undefined, 220);
  assert.ok(Number.isFinite(u.at(300).x));
});
