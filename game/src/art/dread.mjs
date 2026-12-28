// 恐怖美術（2026-12-28 製作人：加強美術、增加恐怖的美術、場景）：
//   黑根（魔蝕）沿著牆角和牆面長出來，越往禁區裡面越密；被根包起來吊在半空的繭（伸出一隻手）；抓痕、數日子的刻痕、血字、血手印；
//   黑暗裡的眼睛（一看過去就閉上）；貼著地板的霧；空氣裡的灰塵。
// 規則：不碰找異常的長廊（corridor、north_hall）和熄燈的 lib_dark；字裡不寫數字，不像謎題線索；不加燈；同一種東西一個房間合成一個物件。
import * as THREE from 'three';
import { mergeGeometries } from '../../../prototype/vendor/addons/utils/BufferGeometryUtils.js';
import { decorators } from '../world/art-hooks.mjs';
import { DOORS, ROOMS, THINGS } from '../data/world-ch1.mjs';
import { getLang } from '../logic/i18n.mjs';

const touch = typeof matchMedia === 'function' && (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);
const rng = (seed) => { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const M = {}, T = {};

// ---------- 貼圖 ----------
const tex = (key, w, h, draw) => (T[key] ||= (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })());
/** 黑根的紋路：從下緣往上長、一直分岔、越來越細；周圍的牆發黑 */
const veinTex = (n) => tex('vein' + n, 512, 512, (g, w, h) => {
  const R = rng(91 + n * 7), segs = [];
  const grow = (x, y, a, r, d) => { let px = x, py = y; const len = 10 + R() * 14; for (let i = 0; i < 7 + (6 - d) * 2 && r > 0.7; i++) { a += (R() - 0.5) * 0.55; a += (-Math.PI / 2 - a) * 0.05; const nx = px + Math.cos(a) * len, ny = py + Math.sin(a) * len; segs.push([px, py, nx, ny, r]); px = nx; py = ny; r *= 0.93; if (R() < 0.24 && d < 4) grow(px, py, a + (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.7), r * 0.66, d + 1); } };
  for (let i = 0; i < 5; i++) grow(w * (0.2 + 0.6 * R()), h + 6, -Math.PI / 2 + (R() - 0.5) * 0.9, 9 + R() * 7, 0);
  // 同一種粗細一次畫完；模糊只對整張圖做一次（每一筆都模糊的話，載入會卡好幾秒）
  const layer = (k, add, c, blur) => { const q = document.createElement('canvas'); q.width = w; q.height = h; const o = q.getContext('2d'); o.lineCap = 'round'; o.strokeStyle = c; for (let b = 0; b < 8; b++) { o.lineWidth = (b * 2 + 1) * k + add; o.beginPath(); for (const [x0, y0, x, y, r] of segs) if (Math.min(7, r >> 1) === b) { o.moveTo(x0, y0); o.lineTo(x, y); } o.stroke(); } g.filter = blur ? `blur(${blur}px)` : 'none'; g.drawImage(q, 0, 0); g.filter = 'none'; };
  layer(2.6, 14, 'rgba(8,4,6,0.6)', 14); layer(1.15, 1.5, '#050204', 1); layer(0.45, 0, '#2a0a12', 0); // 中間有一點暗紅的光澤
  g.globalCompositeOperation = 'destination-in'; const m = g.createLinearGradient(0, 0, 0, h); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.25, 'rgba(0,0,0,1)'); g.fillStyle = m; g.fillRect(0, 0, w, h);
});
const clawTex = () => tex('claw', 256, 256, (g, w, h) => { const R = rng(5); for (let i = 0; i < 4; i++) { const x0 = 40 + i * 44, n = 26; for (const [c, k] of [['rgba(0,0,0,0.9)', 1], ['rgba(214,200,176,0.35)', 0.28]]) { g.fillStyle = c; g.beginPath(); const L = [], Q = []; for (let j = 0; j <= n; j++) { const u = j / n, x = x0 + u * 44 + Math.sin(u * 5 + i) * 5, y = 14 + i * 7 + u * (h - 50), t = Math.sin(u * Math.PI) ** 0.6 * (7 + R() * 2.5) * k; L.push([x - t, y]); Q.push([x + t + (k < 1 ? 5 : 0), y]); } [...L, ...Q.reverse()].forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); } } });
const tallyTex = () => tex('tally', 512, 256, (g, w) => { const R = rng(17); g.lineCap = 'round'; for (let row = 0; row < 3; row++) for (let k = 0; k < 7; k++) { const x = 22 + k * 70 + R() * 8, y = 18 + row * 80 + R() * 8; if (row === 2 && k > 3) break; for (const [c, lw, o] of [['rgba(0,0,0,0.85)', 4, 0], ['rgba(210,200,180,0.45)', 1.5, 2]]) { g.strokeStyle = c; g.lineWidth = lw; const S = rng(row * 9 + k); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 11 + o + S() * 4, y + S() * 6); g.lineTo(x + i * 11 + o + S() * 4, y + 52 + S() * 8); g.stroke(); } g.beginPath(); g.moveTo(x - 6 + o, y + 44); g.lineTo(x + 42 + o, y + 12); g.stroke(); } } });
const writeTex = (txt) => tex('w' + txt, 1024, 256, (g, w, h) => { // 用手指沾血寫的字：筆畫往下流
  let s = 150; const f = () => { g.font = `900 ${s}px "Noto Serif TC", "Songti TC", serif`; }; f(); while (g.measureText(txt).width > 930 && s > 40) { s -= 6; f(); }
  g.textBaseline = 'middle'; const R = rng(txt.length * 13 + 3); let x = (w - g.measureText(txt).width) / 2;
  for (const ch of txt) { const cw = g.measureText(ch).width; g.save(); g.translate(x, h * 0.42 + (R() - 0.5) * 22); g.rotate((R() - 0.5) * 0.14); g.fillStyle = 'rgba(70,4,4,0.95)'; g.fillText(ch, 0, 0); g.fillStyle = 'rgba(24,0,0,0.6)'; g.fillText(ch, 2, 3); g.restore(); if (ch.trim()) for (let i = 0; i < 3; i++) { const dx = x + cw * (0.15 + R() * 0.7), dl = 20 + R() * 85, lw = 2 + R() * 4; const q = g.createLinearGradient(0, h * 0.5, 0, h * 0.5 + dl); q.addColorStop(0, 'rgba(62,3,3,0.9)'); q.addColorStop(1, 'rgba(40,1,1,0.25)'); g.fillStyle = q; g.fillRect(dx, h * 0.5, lw, dl); g.beginPath(); g.arc(dx + lw / 2, h * 0.5 + dl, lw * 0.8, 0, 7); g.fill(); } x += cw; }
});
const handsTex = () => tex('hands', 512, 256, (g) => { const R = rng(29); for (let k = 0; k < 6; k++) { g.save(); g.translate(50 + k * 80 + R() * 20, 70 + R() * 90); g.rotate((R() - 0.5) * 1); const s = 0.9 + R() * 0.5, c = `rgba(60,3,3,${0.55 + R() * 0.4})`; g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 13 * s, 16 * s, 0, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse((-9 + i * 6) * s, (-25 - (i === 1 || i === 2 ? 4 : 0)) * s, 2.7 * s, 9 * s, (i - 1.5) * 0.09, 0, 7); g.fill(); } g.beginPath(); g.ellipse(14 * s, -5 * s, 3 * s, 8 * s, 0.9, 0, 7); g.fill(); g.fillStyle = g.createLinearGradient(0, 0, 0, 90); g.fillStyle.addColorStop(0, c); g.fillStyle.addColorStop(1, 'rgba(50,2,2,0)'); g.fillRect(-10 * s, 5, 20 * s, 40 + R() * 45); g.restore(); } });
const eyeTex = () => tex('eyes', 128, 64, (g) => { for (const x of [38, 90]) { const r = g.createRadialGradient(x, 32, 1, x, 32, 17); r.addColorStop(0, '#fff6d8'); r.addColorStop(0.3, 'rgba(230,190,110,0.9)'); r.addColorStop(1, 'rgba(120,40,10,0)'); g.fillStyle = r; g.beginPath(); g.ellipse(x, 32, 17, 11, 0, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, 32, 2, 7, 0, 0, 7); g.fill(); } });
const mistTex = () => { const t = tex('mist', 256, 256, (g, w) => { const R = rng(41); for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * w, r = 26 + R() * 50; for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); q.addColorStop(0, 'rgba(255,255,255,0.085)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

// 不反光的材質：房間的燈很強，會反光的話黑色的紋路、血字會泛白，看起來像褪色
const decal = (key, map, o = {}) => (M[key] ||= new THREE.MeshLambertMaterial({ name: 'dread_' + key, map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o }));
const glow = (map) => ({ emissive: '#ff4038', emissiveMap: map, emissiveIntensity: 0.5 }); // 血字、血手印：很暗的房間也看得出來
export const rootMat = () => (M.root ||= new THREE.MeshStandardMaterial({ name: 'dread_root', color: '#120a0e', roughness: 0.32, metalness: 0.1, emissive: '#260509' }));

// ---------- 立體的根：彎彎曲曲、越來越細 ----------
/** pts：經過的點；r0→r1：頭尾的粗細 */
export function rootGeo(pts, r0, r1, { seg = 16, sides = touch ? 5 : 7, seed = 1 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(curve, seg, 1, sides, false), pos = g.attributes.position, c = new THREE.Vector3(), R = rng(seed), knots = Array.from({ length: seg + 1 }, () => 0.82 + R() * 0.4);
  for (let i = 0; i <= seg; i++) { curve.getPointAt(i / seg, c); const r = (r0 + (r1 - r0) * (i / seg) ** 0.8) * knots[i]; for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; pos.setXYZ(k, c.x + (pos.getX(k) - c.x) * r, c.y + (pos.getY(k) - c.y) * r, c.z + (pos.getZ(k) - c.z) * r); } }
  g.computeVertexNormals(); return g;
}
const add = (parent, geos, mat, order = 0) => { if (!geos.length) return null; const m = new THREE.Mesh(mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g))), mat); m.receiveShadow = true; m.renderOrder = order; parent.add(m); return m; };

// ---------- 牆 ----------
const INSET = 0.185; // 牆面貼面在 0.17，貼在它前面一點點
function wallsOf(r) {
  return [{ ax: 'x', at: r.z[0] + INSET, a: r.x[0], b: r.x[1], ry: 0, n: [0, 1] }, { ax: 'x', at: r.z[1] - INSET, a: r.x[0], b: r.x[1], ry: Math.PI, n: [0, -1] }, { ax: 'z', at: r.x[0] + INSET, a: r.z[0], b: r.z[1], ry: Math.PI / 2, n: [1, 0] }, { ax: 'z', at: r.x[1] - INSET, a: r.z[0], b: r.z[1], ry: -Math.PI / 2, n: [-1, 0] }]
    .map((w) => ({ ...w, pt: (t, off = 0) => (w.ax === 'x' ? [t, w.at + w.n[1] * off] : [w.at + w.n[0] * off, t]) }));
}
// 這一段牆（中心 t、寬 w）有沒有碰到門、謎題
function clear(r, wl, t, w) {
  const [x, z] = wl.pt(t);
  for (const d of DOORS) if ((d.a === r.id || d.b === r.id) && Math.hypot(d.x - x, d.z - z) < d.w / 2 + w / 2 + 0.3) return false;
  for (const q of THINGS) { if (q.kind === 'hide' || q.kind === 'pillar') continue; const s = q.size ?? [0.6, 0.6, 0.6], half = (wl.ax === 'x' ? s[0] : s[2]) / 2, dist = Math.abs(wl.ax === 'x' ? q.z - z : q.x - x) - (wl.ax === 'x' ? s[2] : s[0]) / 2; if (dist < 0.6 && Math.abs((wl.ax === 'x' ? q.x : q.z) - t) < half + w / 2 + 0.1) return false; }
  return t - w / 2 > wl.a + 0.2 && t + w / 2 < wl.b - 0.2;
}
const plate = (wl, t, y, w, h, flip = false, rz = 0) => { const g = new THREE.PlaneGeometry(w, h); if (flip) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); } const [x, z] = wl.pt(t); return g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, wl.ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1))); };

// ---------- 被包起來的繭：吊在半空，慢慢晃，伸出一隻蒼白的手 ----------
function cocoon(parent, x, top, z, { h = 1.9, drop = 1.2, seed = 1, arm = true } = {}) {
  const R = rng(seed), g = new THREE.Group(); g.position.set(x, top, z); parent.add(g); const geos = [], cy = -drop - h / 2;
  geos.push(rootGeo([[0, 0.1, 0], [0.05, -drop * 0.5, 0.03], [0, -drop - 0.1, 0]], 0.05, 0.09, { seed }), rootGeo([[0.12, 0.1, 0.06], [-0.04, -drop * 0.5, -0.05], [0.05, -drop - 0.2, 0.05]], 0.03, 0.05, { seed: seed + 1 }));
  const prof = [[0.02, 0.5], [0.13, 0.47], [0.2, 0.38], [0.27, 0.27], [0.3, 0.1], [0.27, -0.1], [0.21, -0.28], [0.13, -0.42], [0.03, -0.5]].map(([r, y]) => new THREE.Vector2(r * (h / 1.9), y * h)).reverse(), body = new THREE.LatheGeometry(prof, 14), bp = body.attributes.position;
  for (let i = 0; i < bp.count; i++) { const k = 1 + Math.sin(bp.getY(i) * 9 + Math.atan2(bp.getZ(i), bp.getX(i)) * 3 + seed) * 0.07; bp.setX(i, bp.getX(i) * k); bp.setZ(i, bp.getZ(i) * k); } body.computeVertexNormals(); body.translate(0, cy, 0); geos.push(body);
  for (let i = 0; i < 9; i++) { const a0 = R() * 6.3, dir = R() < 0.5 ? -1 : 1, pts = Array.from({ length: 7 }, (_, k) => { const u = k / 6, y = cy + h * (0.48 - u * 0.96), a = a0 + dir * u * (3 + R() * 1.5), rr = 0.05 + 0.27 * Math.sin(Math.PI * (0.08 + u * 0.84)) * (h / 1.9); return [Math.cos(a) * rr, y, Math.sin(a) * rr]; }); geos.push(rootGeo(pts, 0.022 + R() * 0.02, 0.012, { seg: 18, seed: seed + i })); }
  add(g, geos, rootMat());
  if (arm) { // 從根的縫裡垂下來的手臂
    const skin = (M.skin ||= new THREE.MeshStandardMaterial({ name: 'dread_skin', color: '#a89a8c', roughness: 0.7 })), a = R() * 6.3, ox = Math.cos(a) * 0.24, oz = Math.sin(a) * 0.24, y0 = cy - h * 0.02, parts = [rootGeo([[ox * 0.7, y0 + 0.05, oz * 0.7], [ox * 1.25, y0 - 0.12, oz * 1.25], [ox * 1.35, y0 - 0.4, oz * 1.35]], 0.042, 0.026, { seg: 8, seed: 3 })];
    const palm = new THREE.SphereGeometry(0.04, 8, 6); palm.scale(1, 1.4, 0.55); palm.rotateY(-a + Math.PI / 2); palm.translate(ox * 1.36, y0 - 0.45, oz * 1.36); parts.push(palm);
    for (let i = 0; i < 4; i++) { const s = (i - 1.5) * 0.019, px = ox * 1.36 - Math.sin(a) * s, pz = oz * 1.36 + Math.cos(a) * s; parts.push(rootGeo([[px, y0 - 0.48, pz], [px + Math.cos(a) * 0.008, y0 - 0.53, pz + Math.sin(a) * 0.008], [px - Math.cos(a) * 0.014, y0 - 0.585, pz - Math.sin(a) * 0.014]], 0.0085, 0.005, { seg: 4, sides: 5, seed: i })); }
    const am = add(g, parts, skin); am.receiveShadow = false;
  }
  const ph = R() * 6, m0 = g.children[0]; m0.onBeforeRender = () => { const t = performance.now() / 1000; g.rotation.x = Math.sin(t * 0.7 + ph) * 0.025; g.rotation.z = Math.cos(t * 0.55 + ph) * 0.03; }; // 有在畫面裡才晃
  return g;
}

// ---------- 黑暗裡的眼睛：看過去就閉上，移開視線又睜開 ----------
const eyes = [], tmp = new THREE.Vector3(), dir = new THREE.Vector3(), eye = new THREE.Vector3();
function eyePair(parent, x, y, z, s = 0.34) {
  const m = new THREE.Mesh(M.eyeG ||= new THREE.PlaneGeometry(1, 0.5), (M.eye ||= new THREE.MeshBasicMaterial({ name: 'dread_eye', map: eyeTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  m.position.set(x, y, z); m.scale.set(s, 0.001, 1); parent.add(m); const q = { m, open: 0, s, blink: 2 + Math.random() * 5, shut: 0 }; eyes.push(q); let last = performance.now();
  m.frustumCulled = false; // 閉著的時候也要更新
  m.onBeforeRender = (r, sc, cam) => {
    if (!cam.isPerspectiveCamera) return; const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; cam.getWorldPosition(eye); cam.getWorldDirection(dir); tmp.copy(m.position).sub(eye); const d = tmp.length(), seen = tmp.angleTo(dir) < 0.2 || d < 4.5;
    if (seen) q.shut = 2.5 + Math.random() * 3; else q.shut -= dt; q.blink -= dt; if (q.blink < 0) q.blink = 2 + Math.random() * 6;
    const want = q.shut > 0 || q.blink < 0.12 ? 0 : 1; q.open += (want - q.open) * Math.min(1, dt * (want ? 2 : 16)); m.scale.y = Math.max(0.001, s * q.open); m.rotation.y = Math.atan2(eye.x - m.position.x, eye.z - m.position.z);
  };
}

// ---------- 貼地的霧 ----------
function mist(parent, r, k = 1, color = '#8a94a8') {
  const w = r.x[1] - r.x[0], d = r.z[1] - r.z[0];
  for (const [y, sc, sp] of touch ? [[0.28, 7, 0.012]] : [[0.16, 6, 0.012], [0.42, 9, -0.008]]) {
    const t = mistTex().clone(); t.needsUpdate = true; t.repeat.set(w / sc, d / sc);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, d - 0.4), new THREE.MeshBasicMaterial({ name: 'dread_mist', map: t, color, transparent: true, opacity: 0.32 * k, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set((r.x[0] + r.x[1]) / 2, y, (r.z[0] + r.z[1]) / 2); m.renderOrder = 3; m.onBeforeRender = () => { const s = performance.now() / 1000; t.offset.set(s * sp, s * sp * 0.6); }; parent.add(m);
  }
}

// ---------- 每個房間 ----------
// v：牆上幾片黑根　roots：牆角幾條立體的根　claws、tally、hands：抓痕、刻痕、血手印　cocoons：[x, z, 離天花板多長, 大小]　eyes：[x, y, z]　write：[第幾面牆, 位置, 高度, 寬, 中文, 英文]　mist：霧多濃
const DREAD = {
  dock: { mist: 1.1, eyes: [[-13, 1.6, 150], [14, 1.2, 158]] },
  hall: { mist: 0.35, claws: 1 }, starhall: { claws: 2, mist: 0.3 }, dorm_eldrin: { claws: 1 }, dorm_grimoire: { claws: 1 }, dorm_belmont: { claws: 1 }, banquet: { claws: 2, eyes: [[-33.2, 9.5, 108], [-11, 10, 146]] },
  dorm_ouroboros: { v: 1, roots: 1 },
  founder: { v: 1, roots: 2, claws: 1 },
  north_stairs: { v: 3, roots: 4, claws: 1, hands: 1, mist: 0.7 },
  lib_entry: { v: 5, roots: 7, claws: 2, hands: 2, tally: 1, mist: 0.6, eyes: [[101.2, 3.1, 14.2], [113.8, 3.2, 11.5]], write: [1, 113.2, 2.35, 2.2, '別出聲', 'MAKE NO SOUND'] },
  lib_maze: { v: 4, roots: 6, claws: 2, mist: 0.8, eyes: [[101, 3.4, -28.8], [129, 3.2, -16], [115.5, 3.6, -1.2]] },
  lib_reading: { v: 4, roots: 6, claws: 2, tally: 1, mist: 0.4 },
  lib_ante: { v: 6, roots: 8, claws: 1, mist: 0.9, cocoons: [[122.4, -51.8, 0.9, 1.5]] },
  lib_well: { v: 6, roots: 9, claws: 3, hands: 1, mist: 1.3, cocoons: [[132.6, -64.6, 0.8, 1.7], [137.9, -59.6, 1.2, 1.5]], write: [3, -61, 3.7, 2.6, '不要下來', 'DO NOT COME DOWN'] },
  a4_pass: { v: 9, claws: 6, hands: 4, tally: 2, eyes: [[143.6, 2.2, 7.75]], write: [0, 122, 1.75, 2.6, '它記得我們的名字', 'IT REMEMBERS OUR NAMES'] },
  a4_gears: { v: 9, roots: 10, claws: 3, tally: 1, mist: 0.8, cocoons: [[148, 14.8, 4.6, 1.9], [162.6, 14.6, 5.6, 1.7], [147.2, 1.6, 5.4, 1.7]], eyes: [[146, 6.4, 17.2], [164, 7, 9]] },
  a4_nest: { v: 12, roots: 14, claws: 2, hands: 3, mist: 1.4, cocoons: [[167, 4.6, 0.7, 1.8], [171.7, 4.2, 0.9, 1.9], [167.6, -0.9, 0.6, 1.7], [172, 0.2, 1.1, 1.6]] },
};
function dread(r, parent) {
  const D = DREAD[r.id]; if (!D) return; const R = rng(Math.round(Math.abs(r.x[0] * 31 + r.z[0] * 7)) + 5), W = wallsOf(r).filter((w) => w.b - w.a > 1.8);
  const h = r.h, spot = (w) => { for (let i = 0; i < 30; i++) { const wl = W[Math.floor(R() * W.length)], t = wl.a + R() * (wl.b - wl.a); if (clear(r, wl, t, w)) return [wl, t]; } return null; };
  const V = [[], [], []]; for (let i = 0; i < (D.v ?? 0); i++) { const s = Math.min(h * 0.92, 2 + R() * 2.2), p = spot(Math.min(s * 0.7, 1.6)); if (p) V[i % 3].push(plate(p[0], p[1], s / 2 + 0.02, s, s, R() < 0.5)); }
  V.forEach((g, i) => add(parent, g, decal('vein' + i, veinTex(i)), 1));
  const many = (n, mat, w, hh, y0, y1, tilt = 0) => { const g = []; for (let i = 0; i < (n ?? 0); i++) { const p = spot(w); if (p) g.push(plate(p[0], p[1], y0 + R() * (y1 - y0), w, hh, R() < 0.5, (R() - 0.5) * tilt)); } add(parent, g, mat, 1); };
  many(D.claws, D.claws && decal('claw', clawTex()), 0.75, 0.75, 1.0, 1.9, 1.2);
  many(D.tally, D.tally && decal('tally', tallyTex()), 1.1, 0.55, 1.0, 1.4, 0.1);
  many(D.hands, D.hands && decal('hands', handsTex(), { ...glow(handsTex()) }), 1.5, 0.75, 1.1, 1.6, 0.3);
  // 牆角的根：從牆腳爬出來，有的爬上牆、有的往地板中間伸（貼地，很矮，不擋路）
  const G = []; for (let i = 0; i < (D.roots ?? 0); i++) {
    const p = spot(0.6); if (!p) continue; const [wl, t] = p, up = R() < 0.6, n = 5, dirn = R() < 0.5 ? -1 : 1, len = up ? 1.2 + R() * Math.min(2.6, h - 1.4) : 0.8 + R() * 0.9;
    const pts = Array.from({ length: n + 1 }, (_, k) => { const u = k / n, side = Math.min(wl.b - 0.25, Math.max(wl.a + 0.25, t + dirn * u * (up ? 0.7 : 0.5) + (R() - 0.5) * 0.25)), [x, z] = wl.pt(side, up ? 0.05 + (1 - u) * 0.12 * R() : 0.02 + u * len); return up ? [x, 0.02 + u * len, z] : [x, 0.05 + (k === 0 ? 0.35 : R() * 0.04), z]; });
    G.push(rootGeo(pts, 0.06 + R() * 0.05, 0.012, { seed: i + 3 })); if (up) { const b = pts[2], [x, z] = wl.pt((wl.ax === 'x' ? b[0] : b[2]) - dirn * 0.5, 0.05); G.push(rootGeo([b, [(b[0] + x) / 2, b[1] + 0.35, (b[2] + z) / 2], [x, b[1] + 0.6, z]], 0.035, 0.008, { seg: 8, seed: i + 9 })); }
  }
  add(parent, G, rootMat());
  (D.cocoons ?? []).forEach(([x, z, dr, s], i) => cocoon(parent, x, r.h, z, { h: s, drop: Math.min(dr, r.h - s - 0.75), seed: Math.round(x + z * 3) + i }));
  for (const [x, y, z] of D.eyes ?? []) eyePair(parent, x, Math.min(y, r.h - 0.3), z);
  if (D.write) { const [wi, t, y, w, zh, en] = D.write, wl = wallsOf(r)[wi], tx = writeTex(getLang() === 'en' ? en : zh); add(parent, [plate(wl, t, y, w * 1.25, w * 1.25 / 4)], decal('write_' + r.id, tx, { ...glow(tx) }), 2); }
  if (D.mist) mist(parent, r, D.mist, r.id === 'a4_nest' ? '#8a5058' : '#8a94a8');
}

// ---------- 空氣裡的灰塵：跟著鏡頭，一次畫完 ----------
function dust(scene) {
  const n = touch ? 50 : 130, B = 7, p = new Float32Array(n * 3), s = new Float32Array(n), R = rng(77); for (let i = 0; i < n; i++) { p[i * 3] = R() * B; p[i * 3 + 1] = R() * B; p[i * 3 + 2] = R() * B; s[i] = 0.4 + R(); }
  const base = p.slice(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'), gr = q.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32);
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: '#d8c8a8', size: 0.022, transparent: true, opacity: 0.4, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 4; m.name = 'dust';
  m.onBeforeRender = (r, sc, cam) => { if (!cam.isPerspectiveCamera) return; const t = performance.now() / 1000, wrap = (v, o) => o - B / 2 + ((((v - o) % B) + B) % B); cam.getWorldPosition(eye); for (let i = 0; i < n; i++) { p[i * 3] = wrap(base[i * 3] + Math.sin(t * 0.2 * s[i] + i) * 0.4 + t * 0.03, eye.x); p[i * 3 + 1] = wrap(base[i * 3 + 1] - t * 0.025 * s[i], eye.y); p[i * 3 + 2] = wrap(base[i * 3 + 2] + Math.cos(t * 0.17 * s[i] + i) * 0.4, eye.z); } g.attributes.position.needsUpdate = true; };
  scene.add(m);
}
const dusty = new WeakSet();
decorators.room.push(({ room, group }) => { try { dread(room, group); const sc = group.parent; if (sc && !dusty.has(sc)) { dusty.add(sc); dust(sc); } } catch (e) { console.warn('恐怖美術出錯（不影響遊戲）', e); } });
