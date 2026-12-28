// 場景的「舊」與「髒」（2026-12-28 製作人：加強場景美術）：
//   normalOf(貼圖)：從顏色貼圖的明暗算出凹凸（磚縫、木板縫凹下去），手上的燈一照就看得到立體感
//   agedPlane(長, 高)：一片切成格子的牆／地，頂點顏色畫上角落的陰影、往下流的水漬、發黑的牆腳（不用多讀一張貼圖，手機也不吃力）
import * as THREE from 'three';

const touch = typeof matchMedia === 'function' && (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);
const cache = new Map();
/** 凹凸貼圖。k：多明顯。手機不用（每個畫面點多讀一張貼圖） */
export function normalOf(tex, k = 1.6, size = 256) {
  if (touch) return null;
  const src = tex.image; if (!src?.getContext && !src?.width) return null;
  const key = src; if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, size, size);
  const im = g.getImageData(0, 0, size, size), d = im.data, h = new Float32Array(size * size);
  for (let i = 0; i < h.length; i++) h[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 765;
  let mx = 0; for (const v of h) mx = Math.max(mx, v); const s = (k * 6) / (mx || 1); // 深色的牆也一樣明顯
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const at = (a, b) => h[((b + size) % size) * size + ((a + size) % size)];
    const nx = (at(x - 1, y) - at(x + 1, y)) * s, ny = (at(x, y + 1) - at(x, y - 1)) * s, l = 1 / Math.hypot(nx, ny, 1), i = (y * size + x) * 4;
    d[i] = (nx * l * 0.5 + 0.5) * 255; d[i + 1] = (ny * l * 0.5 + 0.5) * 255; d[i + 2] = (l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  cache.set(key, t); return t;
}
/** 材質的凹凸：貼圖重複次數跟顏色貼圖一樣 */
export function bump(map, k) { const n = normalOf(map, k); if (!n) return {}; const t = n.clone(); t.repeat.copy(map.repeat); t.needsUpdate = true; return { normalMap: t, normalScale: new THREE.Vector2(0.6, 0.6) }; }

const rnd = (a, b = 0, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
const smooth = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi), n = (a, b) => rnd(a, b, s); return (n(xi, yi) * (1 - u) + n(xi + 1, yi) * u) * (1 - v) + (n(xi, yi + 1) * (1 - u) + n(xi + 1, yi + 1) * u) * v; }
// 格線：靠邊的地方密一點（陰影在那裡變化），中間疏一點
function lines(len, step, edges) {
  const out = new Set([0, len]);
  for (const e of edges) { if (e < len / 2) { out.add(+e.toFixed(3)); out.add(+(len - e).toFixed(3)); } }
  const a = edges.at(-1), n = Math.max(1, Math.ceil((len - 2 * a) / step)); if (len > 2 * a) for (let i = 0; i <= n; i++) out.add(+(a + ((len - 2 * a) * i) / n).toFixed(3));
  return [...out].sort((p, q) => p - q);
}
/**
 * 一片 len × h 的平面（中心在原點、朝 +z，跟 PlaneGeometry 一樣），頂點顏色＝新舊。
 * wall：下緣（發黑、潮濕）、上緣（燻黑、往下流的水漬）、左右角落都比較暗；floor：四邊暗、中間有一塊一塊的水漬
 * dirt 0～1：多髒。edge：四邊哪幾邊要暗 { l, r, t, b }
 */
export function agedPlane(len, h, { kind = 'wall', dirt = 0.6, seed = 1, edge = {} } = {}) {
  const E = { l: true, r: true, t: true, b: true, ...edge };
  const xs = lines(len, kind === 'wall' ? 1.0 : 1.4, [0.35, 1.1]), ys = lines(h, kind === 'wall' ? 1.1 : 1.4, [0.35, 1.1]);
  const pos = [], uv = [], nor = [], col = [], idx = [];
  const far = (d, w) => 0.42 + 0.58 * smooth(d / w + 0.08); // 離角落多遠 → 多亮
  for (const y of ys) for (const x of xs) {
    pos.push(x - len / 2, y - h / 2, 0); uv.push(x / len, y / h); nor.push(0, 0, 1);
    let k = 1;
    if (E.l) k *= far(x, 1.3); if (E.r) k *= far(len - x, 1.3); if (E.b) k *= far(y, 1.1); if (E.t) k *= far(h - y, 1.6);
    k = 1 - (1 - k) * (0.65 + dirt * 0.35);
    const blot = vnoise(x * 0.55 + seed * 7, y * 0.4 + seed * 3, seed), streak = kind === 'wall' ? Math.max(0, vnoise(x * 1.6, 0, seed + 5) - 0.55) * 2.2 * smooth((y / h) * 1.3) : 0;
    k *= 1 - dirt * (0.42 * smooth((blot - 0.45) * 3) + 0.5 * streak);
    const wet = dirt * smooth((blot - 0.5) * 3); // 髒的地方偏一點點綠、偏冷
    col.push(k * (1.24 - wet * 0.16), k * (1.21 - wet * 0.05), k * (1.18 - wet * 0.07));
  }
  const W = xs.length; for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i; idx.push(a, a + 1, a + W + 1, a, a + W + 1, a + W); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}
