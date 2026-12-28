// 咒語清單＋符文辨識（$1 單筆畫辨識法）＋揮動手機的動作判斷。
// 電腦（滑鼠畫）、手機直向魔杖模式（手指畫／揮）、掃 QR code 的魔杖手機，三種都共用這一份。

// 2026-12-28 製作人：咒語新增多一點、可以用魔杖控制物品 → 加漂浮、召火、活化、回聲。gesture 有寫的才能揮手機施放
export const SPELLS = {
  lumen:   { id: 'lumen',   name: '光照咒', en: 'Lumen',   rune: '○', gesture: '揮一下', hint: '畫一個圓',         hintEn: 'a circle',                 color: '#ffd27a' },
  revela:  { id: 'revela',  name: '顯影咒', en: 'Revela',  rune: '△', gesture: '往前刺', hint: '畫一個三角形',     hintEn: 'a triangle',               color: '#ff5a5a' },
  expel:   { id: 'expel',   name: '退散咒', en: 'Expel',   rune: 'ϟ', gesture: '往上舉', hint: '畫一道閃電（Z 字）', hintEn: 'a lightning bolt (a Z)',   color: '#9fd8ff' },
  levis:   { id: 'levis',   name: '漂浮咒', en: 'Levis',   rune: '∧', hint: '畫一座山（往上的尖角）', hintEn: 'a peak (point up)',     color: '#b48cff' },
  candela: { id: 'candela', name: '召火咒', en: 'Candela', rune: '∨', hint: '畫一個 V 字',            hintEn: 'a V (point down)',      color: '#ff9a3c' },
  anima:   { id: 'anima',   name: '活化咒', en: 'Anima',   rune: '☆', hint: '一筆畫出五角星',         hintEn: 'a five-pointed star, in one stroke', color: '#7dffb0' },
  echo:    { id: 'echo',    name: '回聲咒', en: 'Echo',    rune: '∞', hint: '畫一個橫躺的 8',         hintEn: 'a figure eight lying down', color: '#8fb0c8' },
  // 2026-12-28（第二次）製作人：咒語再多一點、玩法要讓人想不到
  muta:    { id: 'muta',    name: '變形咒', en: 'Muta',    hint: '畫一個螺旋',                   hintEn: 'a spiral',                      color: '#e08cff' },
  grandis: { id: 'grandis', name: '伸縮咒', en: 'Grandis', hint: '畫一個正方形',                 hintEn: 'a square',                      color: '#ffcf4a' },
  tempus:  { id: 'tempus',  name: '凝時咒', en: 'Tempus',  hint: '一筆畫出沙漏',                 hintEn: 'an hourglass, in one stroke',   color: '#6fe0ff' },
  vox:     { id: 'vox',     name: '開口咒', en: 'Vox',     hint: '畫一個 W',                     hintEn: 'a W',                           color: '#ff9fb8' },
  permuto: { id: 'permuto', name: '換位咒', en: 'Permuto', hint: '畫一個 S',                     hintEn: 'an S',                          color: '#a8ff6a' },
  retro:   { id: 'retro',   name: '歸位咒', en: 'Retro',   hint: '一筆畫出房子（牆、屋頂、牆、地板）', hintEn: 'a house: wall, roof, wall, floor', color: '#d8c8a0' },
  // 沒有教的三種：魔杖視窗只有線索，自己畫出來才會知道
  amor:  { id: 'amor',  name: '傾心咒', en: 'Amor',  hint: '畫一顆愛心', hintEn: 'a heart',  color: '#ff6f9f', secret: true, clue: '課桌上刻得最多的圖案，旁邊總是有兩個名字。',       clueEn: 'The shape carved most often into school desks, always beside two names.' },
  felis: { id: 'felis', name: '喚貓咒', en: 'Felis', hint: '畫一條魚',   hintEn: 'a fish',   color: '#c8d4ff', secret: true, clue: '圖書館的貓只看得懂一個字。那個字有尾巴。',       clueEn: 'The library cat can read only one word. The word has a tail.' },
  regis: { id: 'regis', name: '加冕咒', en: 'Regis', hint: '畫一頂王冠', hintEn: 'a crown',  color: '#ffe680', secret: true, clue: '每一幅校長畫像的頭上，都有人用指甲偷偷補過一筆。', clueEn: 'On every headmaster’s portrait, someone has scratched the same thing above the head.' },
};

// ---------- $1 Unistroke Recognizer（精簡版） ----------
const N = 64, SIZE = 250, PHI = 0.5 * (-1 + Math.sqrt(5));
const ANGLE = (45 * Math.PI) / 180, STEP = (2 * Math.PI) / 180;

const pathLen = (p) => { let d = 0; for (let i = 1; i < p.length; i++) d += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y); return d; };
function resample(pts) {
  const I = pathLen(pts) / (N - 1); let D = 0; const out = [{ ...pts[0] }]; const p = pts.map((q) => ({ ...q }));
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
    if (D + d >= I && d > 0) {
      const q = { x: p[i - 1].x + ((I - D) / d) * (p[i].x - p[i - 1].x), y: p[i - 1].y + ((I - D) / d) * (p[i].y - p[i - 1].y) };
      out.push(q); p.splice(i, 0, q); D = 0;
    } else D += d;
  }
  while (out.length < N) out.push({ ...p[p.length - 1] });
  return out.slice(0, N);
}
const centroid = (p) => p.reduce((c, q) => ({ x: c.x + q.x / p.length, y: c.y + q.y / p.length }), { x: 0, y: 0 });
function rotateBy(p, a) {
  const c = centroid(p), cos = Math.cos(a), sin = Math.sin(a);
  return p.map((q) => ({ x: (q.x - c.x) * cos - (q.y - c.y) * sin + c.x, y: (q.x - c.x) * sin + (q.y - c.y) * cos + c.y }));
}
function scaleTranslate(p) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const q of p) { minX = Math.min(minX, q.x); maxX = Math.max(maxX, q.x); minY = Math.min(minY, q.y); maxY = Math.max(maxY, q.y); }
  const w = Math.max(maxX - minX, 1e-3), h = Math.max(maxY - minY, 1e-3);
  const s = p.map((q) => ({ x: (q.x * SIZE) / w, y: (q.y * SIZE) / h }));
  const c = centroid(s); return s.map((q) => ({ x: q.x - c.x, y: q.y - c.y }));
}
function normalize(pts) {
  let p = resample(pts);
  const c = centroid(p); p = rotateBy(p, -Math.atan2(c.y - p[0].y, c.x - p[0].x));
  return scaleTranslate(p);
}
const pathDist = (a, b) => a.reduce((d, q, i) => d + Math.hypot(q.x - b[i].x, q.y - b[i].y), 0) / a.length;
function distAtBest(p, t) {
  let a = -ANGLE, b = ANGLE;
  let x1 = PHI * a + (1 - PHI) * b, f1 = pathDist(rotateBy(p, x1), t);
  let x2 = (1 - PHI) * a + PHI * b, f2 = pathDist(rotateBy(p, x2), t);
  while (Math.abs(b - a) > STEP) {
    if (f1 < f2) { b = x2; x2 = x1; f2 = f1; x1 = PHI * a + (1 - PHI) * b; f1 = pathDist(rotateBy(p, x1), t); }
    else { a = x1; x1 = x2; f1 = f2; x2 = (1 - PHI) * a + PHI * b; f2 = pathDist(rotateBy(p, x2), t); }
  }
  return Math.min(f1, f2);
}

// 範本：用程式畫出來，順時針、逆時針、不同起點都放進去
const poly = (corners, steps = 20) => {
  const out = [];
  for (let i = 0; i < corners.length - 1; i++)
    for (let s = 0; s < steps; s++) { const t = s / steps; out.push({ x: corners[i][0] + (corners[i + 1][0] - corners[i][0]) * t, y: corners[i][1] + (corners[i + 1][1] - corners[i][1]) * t }); }
  out.push({ x: corners.at(-1)[0], y: corners.at(-1)[1] });
  return out;
};
const circle = (start, dir) => Array.from({ length: 65 }, (_, i) => { const a = start + dir * (i / 64) * Math.PI * 2; return { x: Math.cos(a), y: Math.sin(a) }; });
const RAW = [];
for (const s of [-Math.PI / 2, 0, Math.PI / 2, Math.PI]) { RAW.push(['lumen', circle(s, 1)]); RAW.push(['lumen', circle(s, -1)]); }
const tri = [[0, -1], [0.9, 0.6], [-0.9, 0.6]];
for (let k = 0; k < 3; k++) {
  const c = [tri[k], tri[(k + 1) % 3], tri[(k + 2) % 3], tri[k]];
  RAW.push(['revela', poly(c)]); RAW.push(['revela', poly([...c].reverse())]);
}
const bolt = [[0.5, -1], [-0.5, -0.1], [0.5, 0.1], [-0.5, 1]];
RAW.push(['expel', poly(bolt)], ['expel', poly(bolt.map(([x, y]) => [-x, y]))]);
RAW.push(['expel', poly([[-0.6, -1], [0.6, -1], [-0.6, 1], [0.6, 1]])]); // Z 字也算
// 尖角（∧、∨）：辨識法不分方向，所以共用一個範本，認出來之後再看尖端朝上還是朝下
for (const s of [1, -1]) for (const d of [1, -1]) RAW.push(['peak', poly([[-0.8 * d, 0.7 * s], [0, -0.7 * s], [0.8 * d, 0.7 * s]], 32)]);
const star = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; return [Math.cos(a), Math.sin(a)]; });
for (let k = 0; k < 5; k++) { const c = Array.from({ length: 6 }, (_, i) => star[(k + i) % 5]); RAW.push(['anima', poly(c)], ['anima', poly([...c].reverse())]); }
const eight = (start, dir) => Array.from({ length: 65 }, (_, i) => { const a = start + dir * (i / 64) * Math.PI * 2; return { x: Math.cos(a) * 1.4, y: Math.sin(2 * a) * 0.6 }; });
for (const s of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) RAW.push(['echo', eight(s, 1)], ['echo', eight(s, -1)]);
const rot = (cs, k) => { const o = cs.slice(0, -1), c = [...o.slice(k), ...o.slice(0, k)]; return [...c, c[0]]; }; // 封閉的圖形：從第 k 個角起筆
const both = (id, pts) => RAW.push([id, pts], [id, [...pts].reverse()]);
const curve = (fn, n = 64) => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = fn(i / n); return { x, y }; });
for (const n of [1.6, 1.95, 2.3, 2.65, 3, 3.35, 3.7]) for (const d of [1, -1]) both('muta', curve((u) => { const a = d * u * n * Math.PI * 2, r = 0.1 + 0.9 * u; return [Math.cos(a) * r, Math.sin(a) * r]; }, 120));
const square = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]], glass = [[-0.8, -1], [0.8, -1], [-0.8, 1], [0.8, 1], [-0.8, -1]], house = [[-0.8, 1], [-0.8, -0.2], [0, -1], [0.8, -0.2], [0.8, 1], [-0.8, 1]];
const crown = [[-1, 0.6], [-1, -0.6], [-0.45, 0.05], [0, -0.8], [0.45, 0.05], [1, -0.6], [1, 0.6], [-1, 0.6]], fish = [[1, -0.5], [0.2, 0.25], [-0.5, 0.5], [-1, 0], [-0.5, -0.5], [0.2, -0.25], [1, 0.5], [1, -0.5]];
for (const [id, c] of [['grandis', square], ['tempus', glass], ['retro', house], ['regis', crown], ['felis', fish]]) for (let k = 0; k < c.length - 1; k++) both(id, poly(rot(c, k), 12));
both('vox', poly([[-1, -0.7], [-0.5, 0.7], [0, -0.7], [0.5, 0.7], [1, -0.7]], 16));
for (const m of [1, -1]) both('permuto', curve((u) => [m * Math.sin(u * Math.PI * 2) * 0.6, u * 2 - 1]));
for (const s of [0, 0.25, 0.5, 0.75]) both('amor', curve((u) => { const a = (u + s) * Math.PI * 2; return [Math.sin(a) ** 3 * 1.05, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; }));
both('felis', curve((u) => { const q = (u * 2 - 1) * 1.55; return [1 - q * q * 1.05, (q ** 3 - q * 1.25) * 0.62]; })); // 尾巴沒有收起來的魚
const TEMPLATES = RAW.map(([id, pts]) => ({ id, pts: normalize(pts) }));
// 8 字從中間的交叉點起筆時，起點就在正中央，「轉正」的方向會隨機亂跳：這種筆畫不轉，直接跟沒轉過的範本比
const UPRIGHT = [Math.PI / 2, -Math.PI / 2].flatMap((s) => [1, -1].map((d) => ({ id: 'echo', pts: scaleTranslate(resample(eight(s, d))) })));
function startsAtCentre(points) {
  const r = resample(points), c = centroid(r), xs = r.map((q) => q.x), ys = r.map((q) => q.y);
  return Math.hypot(c.x - r[0].x, c.y - r[0].y) < 0.2 * Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
}

/** 繞著中心一直往同一個方向轉了幾圈；半途換方向的不算 */
function turns(points) {
  const r = resample(points), xs = r.map((q) => q.x), ys = r.map((q) => q.y), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  let sum = 0, back = 0;
  for (let i = 1; i < r.length; i++) { let d = Math.atan2(r[i].y - cy, r[i].x - cx) - Math.atan2(r[i - 1].y - cy, r[i - 1].x - cx); d = Math.atan2(Math.sin(d), Math.cos(d)); sum += d; back += Math.abs(d); }
  return Math.abs(sum) > back * 0.8 ? Math.abs(sum) / (Math.PI * 2) : 0;
}

/** 回傳 { id, score }；畫得太短或太不像就回傳 null */
export function recognize(points) {
  if (points.length < 8 || pathLen(points) < 60) return null;
  // 幾乎是一條直線：不算（縮放成正方形之後，直線會被拉成奇怪的形狀）
  const ys = points.map((q) => q.y), chord = Math.hypot(points.at(-1).x - points[0].x, points.at(-1).y - points[0].y);
  if (chord > pathLen(resample(points).filter((_, i) => i % 9 === 0)) * 0.93) return null;
  const p = normalize(points);
  let best = null, bestD = Infinity;
  for (const t of TEMPLATES) { const d = distAtBest(p, t.pts); if (d < bestD) { bestD = d; best = t.id; } }
  if (startsAtCentre(points)) { const q = scaleTranslate(resample(points)); for (const t of UPRIGHT) { const d = distAtBest(q, t.pts); if (d < bestD) { bestD = d; best = t.id; } } }
  const score = 1 - bestD / (0.5 * Math.sqrt(2 * SIZE * SIZE));
  if (score < 0.78) return turns(points) >= 1.45 ? { id: 'muta', score: 0.78 } : null; // 圈數多的螺旋：每個人轉的圈數都不一樣，跟範本對不上時看總共轉了幾圈
  if (best === 'peak') { // 尖端（中間最高或最低的地方）比兩頭高 → 漂浮；比兩頭低 → 召火
    const ends = (ys[0] + ys.at(-1)) / 2, up = ends - Math.min(...ys), down = Math.max(...ys) - ends;
    return { id: up > down ? 'levis' : 'candela', score };
  }
  return { id: best, score };
}

// ---------- 畫符文的畫布 ----------
/** 在 canvas 上用手指或滑鼠畫，放開時呼叫 onStroke(points) */
export function attachRuneCanvas(canvas, onStroke) {
  const ctx = canvas.getContext('2d');
  let pts = [], drawing = false, fade = [], raf = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const fit = () => { const r = canvas.getBoundingClientRect(); canvas.width = r.width * dpr; canvas.height = r.height * dpr; };
  fit(); const ro = new ResizeObserver(fit); ro.observe(canvas);
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr }; };
  const down = (e) => { e.preventDefault(); canvas.setPointerCapture?.(e.pointerId); drawing = true; pts = [pos(e)]; };
  const move = (e) => { if (!drawing) return; e.preventDefault(); pts.push(pos(e)); };
  const up = () => { if (!drawing) return; drawing = false; if (pts.length) { fade.push({ pts, life: 1 }); onStroke(pts.map((q) => ({ ...q }))); } pts = []; };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  let color = '#cfe6ff';
  const stroke = (p, a) => {
    if (p.length < 2) return;
    ctx.globalAlpha = a; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 24 * dpr; ctx.lineWidth = 7 * dpr;
    ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y); for (const q of p) ctx.lineTo(q.x, q.y); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * dpr; ctx.stroke();
  };
  const loop = () => {
    raf = requestAnimationFrame(loop);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fade = fade.filter((f) => (f.life -= 0.025) > 0);
    for (const f of fade) stroke(f.pts, f.life);
    stroke(pts, 1); ctx.globalAlpha = 1;
  };
  loop();
  return { setColor: (c) => { color = c; }, destroy: () => { cancelAnimationFrame(raf); ro.disconnect(); } };
}

// ---------- 揮動手機（陀螺儀／加速度計） ----------
export async function requestMotionPermission() {
  const DM = window.DeviceMotionEvent;
  if (!DM) return 'unsupported';
  if (typeof DM.requestPermission === 'function') {
    try { return (await DM.requestPermission()) === 'granted' ? 'granted' : 'denied'; } catch { return 'denied'; }
  }
  return 'granted';
}

/**
 * 直向拿手機時：揮一下（快速轉動）→ 光照；往前刺（沿螢幕法線方向衝）→ 顯影；往上舉 → 退散。
 * 動作要短，因為揮手機時看不到螢幕。onGesture(id) 會在辨識到時被呼叫。
 */
export function watchGestures(onGesture, onAnyMotion) {
  let g = { x: 0, y: 0, z: 0 }, cool = 0, seen = false;
  const h = (e) => {
    const now = performance.now();
    let a = e.acceleration;
    const ag = e.accelerationIncludingGravity;
    if ((!a || a.x == null) && ag && ag.x != null) { // 沒有去重力的數值時，自己用低通濾波扣掉重力
      g = { x: g.x * 0.9 + ag.x * 0.1, y: g.y * 0.9 + ag.y * 0.1, z: g.z * 0.9 + ag.z * 0.1 };
      a = { x: ag.x - g.x, y: ag.y - g.y, z: ag.z - g.z };
    }
    if (!a || a.x == null) return;
    if (!seen) { seen = true; onAnyMotion?.(); }
    if (now < cool) return;
    const r = e.rotationRate || {};
    const rot = Math.max(Math.abs(r.alpha || 0), Math.abs(r.beta || 0), Math.abs(r.gamma || 0));
    let id = null;
    if (Math.abs(a.z) > 13 && rot < 260) id = 'revela';
    else if (a.y > 13 && rot < 260) id = 'expel';
    else if (rot > 320) id = 'lumen';
    if (id) { cool = now + 1300; onGesture(id); }
  };
  window.addEventListener('devicemotion', h);
  return () => window.removeEventListener('devicemotion', h);
}
