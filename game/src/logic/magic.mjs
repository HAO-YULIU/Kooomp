// 魔杖的七種咒語在場景裡的效果、可以移動的東西、彩蛋（2026-12-28 製作人）。
//   光照：照出隱形的字　顯影：看出哪些東西可以施法、過去的影子　退散：把東西推飛
//   漂浮：東西跟著視線飄，再按一次放下　召火：手上的光變暖變亮一陣子　活化：東西自己動起來　回聲：聽見這裡以前的聲音
// 跟主線謎題無關；隊友在同一區會看到一樣的效果（伺服器只轉送，不存）。彩蛋找到幾個記在這台裝置。
import * as THREE from 'three';
import { LOOSE, SECRETS, ECHOES, ECHO_SILENT, NO_MAGIC_ROOMS, secretFor, fall } from '../data/magic.mjs';
import { ROOMS, THINGS } from '../data/world-ch1.mjs';
import { placeProp } from '../art/models.mjs';
import { sfx } from '../art/sfx.mjs';
import { SPELLS } from '../../../prototype/src/spells.mjs';

const KEY = 'ml_secrets';
const load = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]').filter((id) => SECRETS.some((s) => s.id === id))); } catch { return new Set(); } };
const RANGE = 7, HOLD = 2.4, ANIMA = 9; // 咒語碰得到多遠、漂浮時離眼睛多遠、活化幾秒
const HIT = { glass: 'glass', wood: 'wood', metal: 'metal', paper: 'paper' };
const V = (a) => new THREE.Vector3(...a);

function textPlane(txt, w) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
  let size = 150; const font = () => { g.font = `italic ${size}px "Noto Serif TC", "Songti TC", serif`; }; font(); while (g.measureText(txt).width > 960 && size > 40) { size -= 6; font(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#7fb0ff'; g.fillStyle = '#d6e6ff';
  let x = 512 - g.measureText(txt).width / 2; g.textAlign = 'left'; // 一個字一個字歪一點，像用手寫的
  [...txt].forEach((ch, i) => { const cw = g.measureText(ch).width; g.save(); g.translate(x, 128 + Math.sin(i * 2.3) * 9); g.rotate(Math.sin(i * 5.1) * 0.07); for (const b of [40, 14, 0]) { g.shadowBlur = b; g.fillText(ch, 0, 0); } g.restore(); x += cw; });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
}
function shadePlane(kind) { // 半透明的影子：學生（仰著頭）、貓
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.filter = 'blur(5px)'; g.fillStyle = '#a8c4ff';
  if (kind === 'cat') { g.beginPath(); g.ellipse(128, 400, 62, 92, 0, 0, 7); g.fill(); g.beginPath(); g.arc(128, 292, 44, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 42, 282); g.lineTo(128 + s * 34, 218); g.lineTo(128 + s * 6, 254); g.fill(); } g.lineWidth = 16; g.strokeStyle = '#a8c4ff'; g.beginPath(); g.moveTo(182, 460); g.quadraticCurveTo(246, 420, 214, 320); g.stroke(); }
  else { g.beginPath(); g.arc(120, 78, 34, 0, 7); g.fill(); g.beginPath(); g.moveTo(100, 104); g.lineTo(146, 104); g.quadraticCurveTo(190, 130, 186, 260); g.lineTo(206, 490); g.lineTo(58, 490); g.lineTo(74, 250); g.quadraticCurveTo(70, 130, 100, 104); g.fill(); }
  g.filter = 'none'; g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(0, 330, 0, 500); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = f; if (kind !== 'cat') g.fillRect(0, 330, 256, 182);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide })); return m;
}

// 圓的光點（沒有貼圖的話，光點是一個一個小方塊）
function dotTex() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); }

/**
 * world＝createWorld()；send(訊息)；line(文字)＝畫面上方浮出一句話；lang；myUid；onSecret(找到幾個, 全部, 是不是新的)
 */
export function createMagic({ world, send, line, lang, onSecret = () => {} }) {
  const scene = world.scene, root = new THREE.Group(); root.name = 'magic'; scene.add(root);
  const tr = (o) => (o ? o[lang] ?? o.zh : '');
  const found = load();
  const tables = THINGS.filter((t) => t.solid && t.size && (t.y ?? 0) + t.size[1] < 1.3);
  const topAt = (x, z) => { let y = 0; for (const t of tables) if (Math.abs(x - t.x) < t.size[0] / 2 && Math.abs(z - t.z) < t.size[2] / 2) y = Math.max(y, (t.y ?? 0) + t.size[1]); return y; };
  const rectOf = (x, z) => ROOMS.find((r) => x >= r.x[0] && x <= r.x[1] && z >= r.z[0] && z <= r.z[1]) ?? null;

  // ---- 可以移動的東西 ----
  const objs = new Map();
  for (const d of LOOSE) {
    const g = new THREE.Group(); g.position.set(d.x, d.y, d.z);
    if (!placeProp(g, d.model, 0, 0, 0, d.ry ?? 0, d.size)) { const b = new THREE.Mesh(new THREE.BoxGeometry(...d.size.map((v) => v * 0.7)), new THREE.MeshStandardMaterial({ color: '#6a5030' })); b.position.y = d.size[1] * 0.35; g.add(b); }
    root.add(g);
    const table = d.y > 0 ? d.y : 0;
    objs.set(d.id, { d, g, p: [d.x, d.y, d.z], v: [0, 0, 0], rest: true, spin: 0, ry: 0, live: 0, mode: null, by: null, floor: (x, z) => Math.max(topAt(x, z), table && Math.hypot(x - d.x, z - d.z) < 0.35 ? table : 0) });
  }

  // ---- 彩蛋的畫面：字、影子、燭火圈 ----
  const shows = new Map();
  const flameGeo = new THREE.ConeGeometry(0.035, 0.13, 6), waxGeo = new THREE.CylinderGeometry(0.028, 0.032, 0.2, 7);
  const flameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb24a').multiplyScalar(1.6), fog: false }), waxMat = new THREE.MeshStandardMaterial({ color: '#e8e0c8', roughness: 0.5 });
  for (const s of SECRETS) {
    const f = s.fx; if (!f) continue;
    if (f.kind === 'write') { const m = textPlane(tr(f), f.w); m.position.set(...f.pos); m.rotation.y = f.ry; root.add(m); shows.set(s.id, { s, m, t: 0, dur: 10, face: false }); }
    if (f.kind === 'ghost' || f.kind === 'cat') { const m = shadePlane(f.kind); m.position.set(f.pos[0], f.kind === 'cat' ? 0.95 : 1.05, f.pos[1]); root.add(m); shows.set(s.id, { s, m, t: 0, dur: 7, face: true }); }
    if (f.kind === 'ring') {
      const m = new THREE.Group(), n = 9;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * f.r, z = Math.sin(a) * f.r, w = new THREE.Mesh(waxGeo, waxMat), fl = new THREE.Mesh(flameGeo, flameMat); w.position.set(x, 0.1, z); fl.position.set(x, 0.27, z); m.add(w, fl); }
      m.position.set(f.pos[0], 0, f.pos[1]); root.add(m); shows.set(s.id, { s, m, t: 0, dur: 30, ring: true });
    }
    const q = shows.get(s.id); if (q) q.m.visible = false;
  }
  // 可以施法的東西旁邊的光點（顯影咒）；只有一個，幾十個點一起畫
  const PN = 60, pp = new Float32Array(PN * 3).fill(-99), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const motes = new THREE.Points(pg, new THREE.PointsMaterial({ map: dotTex(), color: '#c0b0ff', size: 0.09, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); motes.frustumCulled = false; motes.visible = false; root.add(motes);
  const M = { t: 0, dur: 1, list: [] };
  const burst = (points, color, dur = 1.6) => { M.list = points; M.t = dur; M.dur = dur; motes.material.color.set(color); motes.visible = points.length > 0; };

  let held = null, lastSend = 0, warm = 0, flash = 0, echoN = 0;
  const eye = new THREE.Vector3(), dir = new THREE.Vector3(), tmp = new THREE.Vector3();
  const look = () => { world.camera.getWorldPosition(eye); world.camera.getWorldDirection(dir); };
  const inRoom = (zone) => [...objs.values()].filter((o) => rectOf(o.p[0], o.p[2])?.id === zone);
  const center = (o) => [o.p[0], o.p[1] + o.d.size[1] / 2, o.p[2]];
  // 視線最靠近的東西（小東西不好對準，所以放寬一點）
  function aim(zone, range = RANGE, wide = 0.42) {
    look(); let best = null, bs = Infinity;
    for (const o of inRoom(zone)) { if (o.by) continue; tmp.set(...center(o)).sub(eye); const dist = tmp.length(); if (dist > range) continue; const a = tmp.angleTo(dir); if (a > wide + 0.35 / Math.max(dist, 0.5)) continue; const k = a * 3 + dist * 0.15; if (k < bs) { bs = k; best = o; } }
    return best;
  }
  function wake(o, mode = null, sec = ANIMA) { o.live = sec; o.mode = mode; o.t0 = 0; o.base = [...o.p]; o.rest = true; o.v = [0, 0, 0]; }

  // 一次施法的結果（自己和隊友都走這裡）：c＝{ s, z, p:[x,y,z], d:[x,y,z], o:對準的東西 }
  function apply(c, mine) {
    const { s, z: zone } = c, P = V(c.p), D = V(c.d), target = c.o ? objs.get(c.o) : null;
    const near = inRoom(zone).filter((o) => tmp.set(...center(o)).distanceTo(P) < RANGE);
    const secret = secretFor({ room: zone, spell: s, x: c.p[0], z: c.p[2], target: c.o ?? null, near: near.map((o) => o.d.id) });
    if (s === 'lumen') flash = Math.max(flash, mine ? 6 : 0);
    if (s === 'candela' && mine) { warm = world.isDark() ? 0 : 30; sfx('whoosh'); }
    if (s === 'expel') {
      sfx('whoosh');
      for (const o of near) {
        if (o.by) continue; tmp.set(...center(o)).sub(P); const dist = tmp.length(); if (o !== target && tmp.angleTo(D) > 0.7) continue;
        const k = 6.5 * (1 - dist / (RANGE * 1.4)) / Math.max(0.6, o.d.size[1] + 0.4); tmp.y = 0; tmp.normalize();
        o.live = 0; o.mode = null; o.v = [tmp.x * k, 1.6 + k * 0.25, tmp.z * k]; o.spin = (o.d.id.length % 2 ? 1 : -1) * k * 1.4; o.rest = false; o.p[1] += 0.02;
      }
    }
    if (s === 'anima') { for (const o of near) if (!o.by) wake(o); sfx('giggle'); }
    if (s === 'revela') {
      const pts = near.map((o) => center(o)); burst(pts, '#c0b0ff', 6); sfx('chime', 2);
      if (mine && !secret) line(tr(pts.length ? { zh: '發著光的東西會聽魔杖的話。試試漂浮咒、退散咒、活化咒。', en: 'Whatever glows will answer your wand. Try Levis, Expel or Anima.' } : { zh: '這裡沒有什麼在躲著你。……至少現在沒有。', en: 'Nothing here is hiding from you. …Not right now, at least.' }));
    }
    if (s === 'echo') { sfx('whisper'); if (mine && !secret) line(tr(NO_MAGIC_ROOMS.has(zone) ? ECHO_SILENT : ECHOES[echoN++ % ECHOES.length])); }
    if (secret) reveal(secret, near, target);
    return { secret, near: near.length, target };
  }

  function reveal(s, near, target) {
    const f = s.fx, o = s.prop ? objs.get(s.prop) : target, sh = shows.get(s.id);
    if (sh) { sh.t = sh.dur; sh.m.visible = true; }
    if (f?.kind === 'pour') { sfx('sand'); }
    if (f?.kind === 'waltz') for (const id of ['cup1', 'cup2', 'teapot']) wake(objs.get(id), 'waltz', 12);
    if (f?.kind === 'orbit') for (const id of ['eldrin_books', 'eldrin_books2']) wake(objs.get(id), 'orbit', 12);
    if (f?.kind === 'chatter') { wake(o, 'chatter', 6); for (let i = 0; i < 14; i++) setTimeout(() => sfx('wood'), 250 + i * 150); }
    if (f?.kind === 'tune') { wake(o, 'waltz', 9); [4, 3, 2, 4, 1, 2, 0, 1, 0].forEach((n, i) => setTimeout(() => sfx('chime', n), 300 + i * 420)); }
    if (f?.kind === 'roll') o.spin = 14;
    const fresh = !found.has(s.id);
    if (fresh) { found.add(s.id); try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch { /* 無痕 */ } }
    line(tr(s)); onSecret(found.size, SECRETS.length, fresh);
  }

  function drop(throwIt = true) {
    if (!held) return false; const o = held; held = null; o.by = null; look();
    const k = throwIt ? 1.6 : 0; o.v = [dir.x * k, Math.max(0, dir.y) * k, dir.z * k]; o.rest = false; o.spin = 0;
    send({ t: 'lift', o: o.d.id, z: world.zone(), p: o.p.map((v) => +v.toFixed(2)), v: o.v.map((v) => +v.toFixed(2)) });
    return true;
  }

  return {
    found, total: SECRETS.length, objs,
    get list() { return SECRETS.map((s) => { const r = ROOMS.find((q) => q.id === s.room); return { ...s, mid: [(r.x[0] + r.x[1]) / 2, (r.z[0] + r.z[1]) / 2], look: s.fx?.pos ? (s.fx.pos.length === 3 ? [s.fx.pos[0], s.fx.pos[2], s.fx.pos[1]] : [...s.fx.pos, 1]) : null }; }); }, // 自動測試用
    standAt(x, z, room, d) { const r = ROOMS.find((q) => q.id === room), cx = (r.x[0] + r.x[1]) / 2, cz = (r.z[0] + r.z[1]) / 2, a = Math.atan2(cz - z, cx - x), c = (v, e) => Math.max(e[0] + 0.5, Math.min(e[1] - 0.5, v)); return [c(x + Math.cos(a) * d, r.x), c(z + Math.sin(a) * d, r.z)]; }, // 自動測試用：往房間中間退 d 公尺
    get holding() { return !!held; },
    drop,
    /** 施咒。回傳 { ok, secret }；ok＝false：這裡沒有東西可以施（由呼叫的人顯示提示） */
    cast(s) {
      const zone = world.zone(); if (!zone || !SPELLS[s]) return { ok: false };
      const o = NO_MAGIC_ROOMS.has(zone) ? null : aim(zone, s === 'levis' ? 6 : RANGE, s === 'levis' ? 0.5 : 0.42); look();
      if (s === 'levis' && !o) return { ok: false };
      const c = { s, z: zone, p: [eye.x, eye.y, eye.z].map((v) => +v.toFixed(2)), d: [dir.x, dir.y, dir.z].map((v) => +v.toFixed(3)), o: o?.d.id };
      if (s === 'levis') { held = o; o.by = 'me'; o.live = 0; o.mode = null; o.rest = true; o.v = [0, 0, 0]; sfx('hum'); }
      const r = apply(c, true); send({ t: 'magic', ...c });
      return { ok: s !== 'anima' && s !== 'expel' ? true : r.near > 0 || !!r.secret, secret: r.secret, dark: s === 'candela' && world.isDark() };
    },
    /** 隊友施咒、移動東西（伺服器轉來的） */
    onMessage(m) {
      if (m.t === 'magic') {
        if (!SPELLS[m.s] || m.z !== world.zone()) return; const o = m.o ? objs.get(m.o) : null;
        burst([m.p.map((v, i) => v + (m.d[i] ?? 0))], SPELLS[m.s].color, 1.2); sfx('spell_cast'); if (m.s === 'levis' && o) { o.by = m.uid; o.live = 0; }
        apply(m, false);
      } else if (m.t === 'lift') {
        const o = objs.get(m.o); if (!o || o === held) return;
        if (m.v) { o.by = null; o.p = [...m.p]; o.v = [...m.v]; o.rest = false; o.to = null; } else { o.by = m.uid; o.to = m.p; o.seen = performance.now(); }
      }
    },
    /** 換一幕、被傳送：手上的東西放下 */
    reset() { drop(false); warm = 0; },
    frame(dt, zone, now) {
      // 手上的燈：召火咒 → 變暖變亮；光照咒 → 閃一下
      warm = Math.max(0, warm - dt); flash = Math.max(0, flash - dt); const w = Math.min(1, warm / 2);
      world.setLampBoost?.(1 + w * 1.8 + Math.min(1, flash / 2) * 1.5, w);
      if (held) {
        if (!zone || NO_MAGIC_ROOMS.has(zone)) drop(false);
        else {
          look(); const r = ROOMS.find((q) => q.id === zone), want = [eye.x + dir.x * HOLD, eye.y + dir.y * HOLD - held.d.size[1] / 2 - 0.05, eye.z + dir.z * HOLD];
          want[0] = Math.max(r.x[0] + 0.4, Math.min(r.x[1] - 0.4, want[0])); want[2] = Math.max(r.z[0] + 0.4, Math.min(r.z[1] - 0.4, want[2])); want[1] = Math.max(topAt(want[0], want[2]) + 0.08, Math.min(r.h - 1, want[1]));
          const k = Math.min(1, dt * 5); for (let i = 0; i < 3; i++) held.p[i] += (want[i] - held.p[i]) * k;
          if (now - lastSend > 150) { lastSend = now; send({ t: 'lift', o: held.d.id, z: zone, p: held.p.map((v) => +v.toFixed(2)) }); }
        }
      }
      const t = now / 1000;
      for (const o of objs.values()) {
        const home = rectOf(o.p[0], o.p[2]); o.g.visible = !home || world.near(o.p[0], o.p[2]); if (!o.g.visible && o.rest && !o.by) continue;
        let bob = 0, tilt = 0, dx = 0, dz = 0;
        if (o.by) {
          if (o.by !== 'me') { if (o.to) for (let i = 0; i < 3; i++) o.p[i] += (o.to[i] - o.p[i]) * Math.min(1, dt * 8); if (now - (o.seen ?? now) > 4000) { o.by = null; o.rest = false; o.v = [0, 0, 0]; } } // 隊友斷線：4 秒後掉下來
          bob = Math.sin(t * 2.2) * 0.04; tilt = Math.sin(t * 1.7) * 0.1; o.ry += dt * 0.5;
        } else if (o.live > 0) { // 活化：蹦蹦跳跳／跳華爾滋／繞著飛／喀喀響
          o.live -= dt; o.t0 += dt; const e = Math.min(1, o.live, o.t0 * 1.5), a = o.t0 * 1.6 + o.d.id.length;
          if (o.mode === 'waltz') { dx = Math.cos(a) * 0.3 * e; dz = Math.sin(a) * 0.3 * e; bob = (0.14 + Math.abs(Math.sin(o.t0 * 4.5)) * 0.12) * e; o.ry += dt * 3; tilt = Math.sin(o.t0 * 4.5) * 0.15 * e; }
          else if (o.mode === 'orbit') { dx = Math.cos(a) * 1.4 * e; dz = Math.sin(a) * 1.4 * e; bob = (1.3 + Math.sin(o.t0 * 3 + a) * 0.25) * e; o.ry -= dt * 2; tilt = Math.sin(o.t0 * 9) * 0.25 * e; }
          else if (o.mode === 'chatter') { bob = Math.abs(Math.sin(o.t0 * 21)) * 0.05 * e; tilt = Math.sin(o.t0 * 21) * 0.12 * e; }
          else { bob = Math.abs(Math.sin(o.t0 * 6 + a)) * 0.12 * e; tilt = Math.sin(o.t0 * 6 + a) * 0.16 * e; o.ry += Math.sin(o.t0 * 2 + a) * dt * 1.4; }
        } else if (!o.rest) {
          const hit = fall(o, dt, o.floor, home); o.ry += o.spin * dt; o.spin *= 1 - Math.min(1, dt * 1.2); tilt = o.rest ? 0 : Math.min(0.5, Math.hypot(o.v[0], o.v[2]) * 0.12);
          if (hit > 1.5) sfx(HIT[o.d.ring] ?? 'wood');
        }
        o.g.position.set(o.p[0] + dx, o.p[1] + bob, o.p[2] + dz); o.g.rotation.set(tilt * 0.6, o.ry, tilt);
      }
      for (const q of shows.values()) {
        if (!q.m.visible) continue; q.t -= dt; const u = Math.max(0, Math.min(1, q.t / 1.5, (q.dur - q.t) / 0.8));
        if (q.t <= 0 || !world.near(q.m.position.x, q.m.position.z) || world.isDark()) { q.m.visible = false; continue; }
        if (q.ring) q.m.scale.setScalar(Math.max(0.01, u)); else q.m.material.opacity = u * (q.face ? 0.5 + Math.sin(t * 3) * 0.1 : 0.95);
        if (q.face) { look(); q.m.rotation.y = Math.atan2(eye.x - q.m.position.x, eye.z - q.m.position.z); }
      }
      if (motes.visible) {
        M.t -= dt; motes.material.opacity = Math.max(0, Math.min(1, M.t)) * 0.9; if (M.t <= 0) motes.visible = false;
        for (let i = 0; i < PN; i++) { const c = M.list[i % Math.max(1, M.list.length)]; if (!c) break; const a = i * 2.4 + t * (0.6 + (i % 5) * 0.12), r = 0.22 + ((i * 37) % 20) / 90; pp[i * 3] = c[0] + Math.cos(a) * r; pp[i * 3 + 1] = c[1] - 0.25 + ((i * 0.137 + t * 0.25) % 1) * 0.7; pp[i * 3 + 2] = c[2] + Math.sin(a) * r; }
        pg.attributes.position.needsUpdate = true;
      }
    },
  };
}
