// 多人：隊友畫面上的守夜人位置（由負責計算的人每 0.12 秒送一次）。不用 three.js，方便在 node 裡測試。
// 以前用「收到的時間」排，網路一不穩，幾筆擠在一起到，守夜人就會倒退、忽快忽慢（2026-12-28 製作人：追逐卡頓）。
// 現在每一筆都帶「送出的時間」，照送出的節奏播放；播放的時間比現在晚一點點，網路越不穩就多留一點（0.17～0.4 秒）。
const MIN_DELAY = 170, MAX_DELAY = 400; // 毫秒
const JUMP = 4;       // 兩筆之間移動超過幾公尺：是瞬間移動，不要滑過去
const COAST = 200;    // 下一筆晚到：照原來的方向再走多久（毫秒）

export function createNpcTrack() {
  let snaps = [], trips = [], base = null, delay = MIN_DELAY, clock = null, lastNow = null;
  const reset = () => { snaps = []; trips = []; base = null; delay = MIN_DELAY; clock = null; lastNow = null; };
  return {
    reset,
    get size() { return snaps.length; },
    // s：{ x, z, yaw, mode, zone }；sent：送出的時間（送的那台電腦的時鐘）；now：收到的時間
    push(s, sent, now) {
      if (!Number.isFinite(sent)) sent = now; // 舊版沒有附時間
      const last = snaps[snaps.length - 1];
      if (last && (sent <= last.t || sent - last.t > 5000)) reset(); // 換人負責算（時鐘不同），或停了很久
      const prev = snaps[snaps.length - 1];
      snaps.push({ ...s, t: sent, jump: !!prev && Math.hypot(prev.x - s.x, prev.z - s.z) > JUMP });
      if (snaps.length > 12) snaps.shift();
      trips.push(now - sent); if (trips.length > 40) trips.shift(); // 最近約 5 秒，每一筆在路上多久（含時鐘差）
      base = Math.min(...trips);
      delay = Math.min(MAX_DELAY, Math.max(MIN_DELAY, Math.max(...trips) - base + 135));
    },
    // 現在要畫在哪裡
    at(now) {
      if (!snaps.length) return null;
      const want = now - base - delay;
      // 播放的時鐘慢慢靠近目標（最多快或慢 15%），不要一下子跳
      if (clock === null || Math.abs(want - clock) > 1000) clock = want;
      else { const dt = Math.max(0, now - lastNow); clock += dt + Math.max(-0.15 * dt, Math.min(0.15 * dt, want - clock - dt)); }
      lastNow = now;
      while (snaps.length > 2 && snaps[1].t <= clock) snaps.shift();
      const [a, b] = snaps;
      if (!b || clock <= a.t) return { ...a };
      if (b.jump) return clock < b.t ? { ...a } : { ...b };
      const v = 1 / (b.t - a.t), k = Math.min((clock - a.t) * v, 1 + COAST * v);
      return { ...(clock < b.t ? { ...b, mode: a.mode } : b), x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k };
    },
  };
}
