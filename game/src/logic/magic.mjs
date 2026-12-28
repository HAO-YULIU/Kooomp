// 魔杖的咒語在場景裡的效果、可以移動的東西、彩蛋（2026-12-28 製作人）。
//   光照：照出隱形的字　顯影：看出哪些東西可以施法、過去的影子　退散：把東西推飛
//   漂浮：東西跟著視線飄，再按一次放下　召火：手上的光變暖變亮一陣子　活化：東西自己動起來　回聲：聽見這裡以前的聲音
//   變形：變成別的東西　伸縮：變大、變小、變回來　凝時：東西停在半空中（推它會把力氣存起來）　開口：東西會說話
//   換位：跟東西交換位置　歸位：全部回到原本的樣子　傾心（沒教）：跟著你走　喚貓（沒教）　加冕（沒教）：對你鞠躬
// 想不到的玩法：低頭＝對自己施咒｜對著鏡子＝彈回自己身上｜對準隊友｜兩個咒語接著施｜把飄著的東西拿去碰另一個、甩出去撞倒別的｜在傳聲咒打出咒語的名字
// 跟主線謎題無關；隊友在同一區會看到一樣的效果（伺服器只轉送，不存）。彩蛋找到幾個記在這台裝置。
import * as THREE from 'three';
import { LOOSE, SECRETS, ECHOES, ECHO_SILENT, NO_MAGIC_ROOMS, ALL_SECRETS, VOX, FORMS, SELF, FRIENDS, FRIEND_VOX, SPECIAL, secretFor, comboFor, pairFor, chantFor, fall } from '../data/magic.mjs';
import { ROOMS, THINGS, MIRRORS } from '../data/world-ch1.mjs';
import { placeProp } from '../art/models.mjs';
import { sfx } from '../art/sfx.mjs';
import { SPELLS } from '../../../prototype/src/spells.mjs';

const KEY = 'ml_secrets', RUNES = 'ml_runes';
const load = (key, ok) => { try { return new Set(JSON.parse(localStorage.getItem(key) || '[]').filter(ok)); } catch { return new Set(); } };
const store = (key, set) => { try { localStorage.setItem(key, JSON.stringify([...set])); } catch { /* 無痕 */ } };
const SIZES = [1, 2.3, 0.42], STOP = 12, LOVE = 45; // 伸縮咒的三種大小、時間停幾秒、跟著你幾秒
const NEED = new Set(['levis', 'muta', 'grandis', 'vox', 'permuto', 'amor']); // 一定要有對象的咒語
const REFLECT = [...MIRRORS.map((m) => ({ x: m.x, z: m.z })), { x: 0, z: 118 }]; // 四間交誼廳的古鏡、大廳的分院鏡
const special = (id) => SPECIAL.find((s) => s.id === id);
// 沒有彩蛋時，施咒的人看到的一句話
const DID = {
  muta: { zh: '它變成了{form}。它自己好像也嚇了一跳。', en: 'It turns into {form}. It seems as surprised as you are.' },
  grandis: [{ zh: '它變回原本的大小，有點失落。', en: 'It returns to its usual size, a little deflated.' }, { zh: '它變得好大。', en: 'It grows enormous.' }, { zh: '它縮得小小的。', en: 'It shrinks to almost nothing.' }],
  tempus: { zh: '時間停了一下子。現在推它，力氣會先存起來。', en: 'Time stops, briefly. Push something now, and the push will wait its turn.' },
  permuto: { zh: '你跟它換了位置。', en: 'You and it trade places.' }, retro: { zh: '每一樣東西都想起自己原本的樣子了。', en: 'Everything remembers what it used to be.' },
  amor: { zh: '它決定跟你走。', en: 'It decides to come with you.' }, felis: { zh: '貓走過來看了你一眼，覺得可以。', en: 'The cat comes over, looks you up and down, and finds you acceptable.' }, regis: { zh: '房間裡的東西都對你低下頭。', en: 'Everything in the room bows to you.' },
};
const REFUSE = {
  swap: { zh: '這裡的地板不肯跟你交換。', en: 'The floor here refuses to trade.' }, peek: { zh: '最上層的書把你按了回去：「不准偷看。」', en: 'The books on the top shelf push you back down. “No peeking.”' },
};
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
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.filter = `blur(${kind === 'cat' ? 3 : 5}px)`; g.fillStyle = kind === 'cat' ? '#7488b8' : '#a8c4ff';
  if (kind === 'cat') { g.beginPath(); g.ellipse(128, 400, 62, 92, 0, 0, 7); g.fill(); g.beginPath(); g.arc(128, 292, 44, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 42, 282); g.lineTo(128 + s * 34, 218); g.lineTo(128 + s * 6, 254); g.fill(); } g.lineWidth = 16; g.strokeStyle = '#a8c4ff'; g.beginPath(); g.moveTo(182, 460); g.quadraticCurveTo(246, 420, 214, 320); g.stroke(); }
  else { g.beginPath(); g.arc(120, 78, 34, 0, 7); g.fill(); g.beginPath(); g.moveTo(100, 104); g.lineTo(146, 104); g.quadraticCurveTo(190, 130, 186, 260); g.lineTo(206, 490); g.lineTo(58, 490); g.lineTo(74, 250); g.quadraticCurveTo(70, 130, 100, 104); g.fill(); }
  if (kind === 'cat') { g.filter = 'blur(1.5px)'; g.fillStyle = '#e9ff8a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 17, 288, 9, 7, s * 0.25, 0, 7); g.fill(); } g.fillStyle = '#1a2408'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 17, 288, 2, 6, 0, 0, 7); g.fill(); } } // 發亮的眼睛
  g.filter = 'none'; g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(0, 330, 0, 500); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = f; if (kind !== 'cat') g.fillRect(0, 330, 256, 182);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide })); return m;
}

// 圓的光點（沒有貼圖的話，光點是一個一個小方塊）
function dotTex() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); }

function heartTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 8; g.beginPath(); g.moveTo(32, 20); g.bezierCurveTo(26, 6, 8, 10, 10, 26); g.bezierCurveTo(12, 38, 24, 44, 32, 54); g.bezierCurveTo(40, 44, 52, 38, 54, 26); g.bezierCurveTo(56, 10, 38, 6, 32, 20); g.fill(); return new THREE.CanvasTexture(c); }

/**
 * world＝createWorld()；send(訊息)；line(文字)＝畫面上方浮出一句話；lang；myUid；onSecret(找到幾個, 全部, 是不是新的)
 */
export function createMagic({ world, send, line, lang, myUid = 'me', nameOf = () => '', onSecret = () => {}, onRune = () => {} }) {
  const scene = world.scene, root = new THREE.Group(); root.name = 'magic'; scene.add(root);
  const tr = (o) => (o ? o[lang] ?? o.zh : '');
  const found = load(KEY, (id) => ALL_SECRETS.some((s) => s.id === id)), runes = load(RUNES, (id) => SPELLS[id]?.secret);
  const tables = THINGS.filter((t) => t.solid && t.size && (t.y ?? 0) + t.size[1] < 1.3);
  const topAt = (x, z) => { let y = 0; for (const t of tables) if (Math.abs(x - t.x) < t.size[0] / 2 && Math.abs(z - t.z) < t.size[2] / 2) y = Math.max(y, (t.y ?? 0) + t.size[1]); return y; };
  const rectOf = (x, z) => ROOMS.find((r) => x >= r.x[0] && x <= r.x[1] && z >= r.z[0] && z <= r.z[1]) ?? null;

  function fill(g, model, size, ry = 0) { if (placeProp(g, model, 0, 0, 0, ry, size)) return; const b = new THREE.Mesh(new THREE.BoxGeometry(...size.map((v) => v * 0.7)), new THREE.MeshStandardMaterial({ color: '#6a5030' })); b.position.y = size[1] * 0.35; g.add(b); }
  // ---- 可以移動的東西 ----
  const objs = new Map();
  for (const d of LOOSE) {
    const g = new THREE.Group(); g.position.set(d.x, d.y, d.z);
    fill(g, d.model, d.size, d.ry);
    root.add(g);
    const table = d.y > 0 ? d.y : 0;
    objs.set(d.id, { d, g, p: [d.x, d.y, d.z], v: [0, 0, 0], rest: true, spin: 0, ry: 0, live: 0, mode: null, by: null, size: d.size, form: null, k: 1, kTo: 1, step: 0, hv: [0, 0, 0], floor: (x, z) => Math.max(topAt(x, z), table && Math.hypot(x - d.x, z - d.z) < 0.35 ? table : 0) });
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
  // 會自己走過來的影子：喚貓咒的貓、火光裡多出來的那個人
  const visitors = { cat: shadePlane('cat'), ghost: shadePlane('ghost') }, visit = { m: null, t: 0, dur: 1, a: [0, 0], b: [0, 0] };
  for (const m of Object.values(visitors)) { m.visible = false; root.add(m); }
  function visitor(kind, a, b, dur) { if (visit.m) visit.m.visible = false; Object.assign(visit, { m: visitors[kind], a, b, dur, t: dur, y: kind === 'cat' ? 0.55 : 1.05 }); visit.m.scale.setScalar(kind === 'cat' ? 0.6 : 1); visit.m.visible = true; }
  // 可以施法的東西旁邊的光點（顯影咒）；只有一個，幾十個點一起畫
  const PN = 60, pp = new Float32Array(PN * 3).fill(-99), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const DOT = dotTex(), HEART = heartTex(), motes = new THREE.Points(pg, new THREE.PointsMaterial({ map: DOT, color: '#c0b0ff', size: 0.09, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); motes.frustumCulled = false; motes.visible = false; root.add(motes);
  const M = { t: 0, dur: 1, list: [] };
  const burst = (points, color, dur = 1.6) => { M.list = points; M.t = dur; M.dur = dur; motes.material.color.set(color); const love = color === SPELLS.amor.color; motes.material.map = love ? HEART : DOT; motes.material.size = love ? 0.16 : 0.09; motes.visible = points.length > 0; };

  let held = null, lastSend = 0, warm = 0, flash = 0, echoN = 0, stop = 0, stopZone = null, pairT = 0;
  const trails = new Map(), people = new Map(); // 每個人剛剛施過的咒語（看有沒有接起來）；被施了咒的人（自己、隊友、電腦同伴）
  const eye = new THREE.Vector3(), dir = new THREE.Vector3(), tmp = new THREE.Vector3();
  const look = () => { world.camera.getWorldPosition(eye); world.camera.getWorldDirection(dir); };
  const inRoom = (zone) => [...objs.values()].filter((o) => rectOf(o.p[0], o.p[2])?.id === zone);
  const center = (o) => [o.p[0], o.p[1] + o.size[1] * o.k / 2, o.p[2]];
  // 視線最靠近的東西（小東西不好對準，所以放寬一點）
  function aim(zone, range = RANGE, wide = 0.42) {
    look(); let best = null, bs = Infinity;
    for (const o of inRoom(zone)) { if (o.by) continue; tmp.set(...center(o)).sub(eye); const dist = tmp.length(); if (dist > range) continue; const a = tmp.angleTo(dir); if (a > wide + 0.35 / Math.max(dist, 0.5)) continue; const k = a * 3 + dist * 0.15; if (k < bs) { bs = k; best = o; o.ang = a; } }
    return best;
  }
  // 視線對準的隊友或電腦同伴（要對得比較準，免得想對東西施咒卻打到人）
  function aimPerson(zone) {
    let best = null; look();
    for (const [key, g] of world.avatars?.() ?? []) { if (!g.visible || rectOf(g.position.x, g.position.z)?.id !== zone) continue; tmp.set(g.position.x, g.position.y + 1.2 * g.scale.y, g.position.z).sub(eye); const dist = tmp.length(), ang = tmp.angleTo(dir); if (dist < 8 && ang < 0.14 + 0.3 / Math.max(dist, 0.6) && (!best || ang < best.ang)) best = { key, ang }; }
    return best;
  }
  const mirrorAhead = () => REFLECT.some((m) => { tmp.set(m.x, 1.5, m.z).sub(eye); return tmp.length() < 3.4 && tmp.angleTo(dir) < 0.45; });
  function setForm(o, i) { o.form = i; const f = i == null ? null : FORMS[i]; o.size = f?.size ?? o.d.size; o.g.clear(); fill(o.g, f?.model ?? o.d.model, o.size, o.d.ry); }
  function wake(o, mode = null, sec = ANIMA) { o.live = sec; o.mode = mode; o.t0 = 0; o.rest = true; o.v = [0, 0, 0]; }

  // 對人施咒的效果：自己＝鏡頭跟著動，別人＝看到他的人物在動
  function onPerson(key, s, k) {
    const q = people.get(key) ?? { y: 0, k: 1, lift: 0, size: 0, hop: 0, spin: 0, formT: 0, form: null, a: 0 }; people.set(key, q);
    if (s === 'levis') q.lift = 7; if (s === 'grandis') { q.size = 14; q.big = k === 1; } if (s === 'expel') q.hop = 1; if (s === 'anima') q.spin = 5; if (s === 'muta' && key !== myUid) { q.form = k ?? 0; q.formT = 16; }
    const g = world.avatars?.().get(key), at = key === myUid ? null : g && [g.position.x, 1.3, g.position.z];
    if (at) burst([at], SPELLS[s].color, 2.5); sfx({ levis: 'hum', expel: 'whoosh', anima: 'giggle', regis: 'chime', amor: 'chime' }[s] ?? 'spell_cast', 3);
  }
  function framePeople(dt, t) {
    for (const [key, q] of people) {
      for (const n of ['lift', 'size', 'spin', 'formT']) q[n] = Math.max(0, q[n] - dt); q.hop = Math.max(0, q.hop - dt / 0.9);
      const e = Math.min(1, dt * 3); q.y += ((q.lift > 0 ? 0.95 + Math.sin(t * 2) * 0.07 : 0) - q.y) * e; q.k += ((q.size > 0 ? (q.big ? 1.45 : 0.4) : 1) - q.k) * e;
      const y = q.y + Math.sin(Math.PI * q.hop) * 0.8, over = !q.lift && !q.size && !q.hop && !q.spin && !q.formT && q.y < 0.01 && Math.abs(q.k - 1) < 0.01;
      if (key === myUid) world.setEye?.(over ? 0 : y + (q.k - 1) * (q.k < 1 ? 1.75 : 1.2));
      const g = world.avatars?.().get(key);
      if (g) {
        q.a = q.spin > 0 ? q.a + dt * 7 : 0; g.userData.lift = over ? 0 : y + (q.spin > 0 ? Math.abs(Math.sin(t * 8)) * 0.12 : 0); g.userData.spin = q.a; g.scale.setScalar(over ? 1 : q.k);
        if (q.formT > 0 && !q.prop) { const f = FORMS[q.form] ?? FORMS[0]; q.prop = new THREE.Group(); fill(q.prop, f.model, f.size.map((v) => v * 2)); q.hid = g.children.filter((c) => c.visible && !c.isSprite); for (const c of q.hid) c.visible = false; g.add(q.prop); }
        if (q.prop) { q.prop.position.y = Math.abs(Math.sin(t * 7)) * 0.08; if (!q.formT) { g.remove(q.prop); q.prop = null; for (const c of q.hid) c.visible = true; } }
      }
      if (over || (!g && key !== myUid)) people.delete(key);
    }
  }

  // 一次施法的結果（自己和隊友都走這裡）：c＝{ s, z, p:[x,y,z], d:[x,y,z], o:對準的東西, to:對準的人, k:變成第幾種 }
  function apply(c, mine, uid = myUid) {
    const { s, z: zone } = c, P = V(c.p), D = V(c.d), target = c.o ? objs.get(c.o) : null, now = performance.now();
    const near = inRoom(zone).filter((o) => tmp.set(...center(o)).distanceTo(P) < RANGE), frozen = stop > 0 && stopZone === zone;
    const trail = [...(trails.get(uid) ?? []), { s, o: c.o ?? c.to ?? null, at: now }].slice(-4); trails.set(uid, trail);
    const quiet = NO_MAGIC_ROOMS.has(zone), did = (x) => mine && line(tr(x).replace('{form}', tr(FORMS[c.k])));
    const picks = quiet ? [] : [comboFor(trail), c.to ? null : secretFor({ room: zone, spell: s, x: c.p[0], z: c.p[2], target: c.o ?? null, near: near.map((o) => o.d.id) }), SPELLS[s].secret && !c.to ? special(`rune_${s}`) : null].filter(Boolean);
    if (c.to) {
      onPerson(c.to, s, c.k);
      if (c.to !== uid) { const f = FRIENDS.find((q) => q.spell === s), me = c.to === myUid; if (f) picks.push({ ...f, ...Object.fromEntries(['zh', 'en'].map((l) => { const x = f[l].replace('{name}', () => (me ? (l === 'en' ? 'you' : '你') : nameOf(c.to))).replace('{form}', FORMS[c.k]?.[l] ?? '').replace('{say}', () => FRIEND_VOX[(c.k ?? 0) % FRIEND_VOX.length][l]); return [l, x[0].toUpperCase() + x.slice(1)]; })) }); }
      else if (mine) { if (c.bounced) picks.push(special('mirror')); picks.push(SELF.find((q) => q.spell === s)); } // 「你…」的句子只給自己看
    }
    const secret = picks.find((q) => !found.has(q.id)) ?? picks[0] ?? null, plain = mine && !secret && !c.to;
    if (s === 'lumen') flash = Math.max(flash, mine ? 6 : 0);
    if (s === 'candela' && mine) { warm = world.isDark() ? 0 : 30; sfx('whoosh'); }
    if (!c.to) {
      if (s === 'expel') {
        sfx('whoosh');
        for (const o of near) {
          if (o.by) continue; tmp.set(...center(o)).sub(P); const dist = tmp.length(); if (o !== target && tmp.angleTo(D) > 0.7) continue;
          const k = 6.5 * (1 - dist / (RANGE * 1.4)) / Math.max(0.6, o.size[1] * o.k + 0.4); tmp.y = 0; tmp.normalize();
          o.live = 0; o.mode = null; o.love = null; o.home = null; const v = [tmp.x * k, 1.6 + k * 0.25, tmp.z * k]; o.v = frozen ? o.v.map((q, i) => Math.max(-14, Math.min(14, q + v[i]))) : v; // 時間停著：力氣先存起來，推越多次飛越遠
          o.spin = (o.d.id.length % 2 ? 1 : -1) * k * 1.4; o.rest = false; o.hurled = uid; o.p[1] += 0.02;
        }
      }
      if (s === 'anima') { for (const o of near) if (!o.by && !o.love) wake(o); sfx('giggle'); }
      if (s === 'revela') {
        const pts = near.map((o) => center(o)); burst(pts, '#c0b0ff', 6); sfx('chime', 2);
        if (plain) line(tr(pts.length ? { zh: '發著光的東西會聽魔杖的話。推它、變它、叫它開口，都可以。', en: 'Whatever glows will answer your wand. Push it, change it, make it talk.' } : { zh: '這裡沒有什麼在躲著你。……至少現在沒有。', en: 'Nothing here is hiding from you. …Not right now, at least.' }));
      }
      if (s === 'echo') { sfx('whisper'); if (plain) line(tr(quiet ? ECHO_SILENT : ECHOES[echoN++ % ECHOES.length])); }
      if (s === 'muta' && target && FORMS[c.k]) { setForm(target, c.k); burst([center(target)], SPELLS.muta.color, 1.8); sfx('chime', 3); if (plain) did(DID.muta); }
      if (s === 'grandis' && target) { target.step = (c.k ?? target.step + 1) % SIZES.length; target.kTo = SIZES[target.step]; burst([center(target)], SPELLS.grandis.color, 1.8); sfx('hum'); if (plain) did(DID.grandis[target.step]); }
      if (s === 'tempus') { stop = STOP; stopZone = zone; burst(near.map((o) => center(o)), SPELLS.tempus.color, STOP); for (let i = 0; i < 4; i++) setTimeout(() => sfx('tick'), i * (180 + i * 90)); if (plain) did(DID.tempus); }
      if (s === 'vox' && target) { wake(target, 'chatter', 2.4); sfx('wood'); if (!secret) line(tr(VOX[target.d.id])); }
      if (s === 'permuto' && target) {
        const q = [...target.p], y = world.me().y; Object.assign(target, { p: [c.p[0], topAt(c.p[0], c.p[2]), c.p[2]], v: [0, 0, 0], rest: false, live: 0, home: null }); burst([[c.p[0], 1, c.p[2]], [q[0], 1, q[2]]], SPELLS.permuto.color, 1.8); sfx('whoosh');
        if (mine) world.teleport({ x: q[0], z: q[2], yaw: y }); if (plain) did(DID.permuto);
      }
      if (s === 'retro') { for (const o of objs.values()) if (!o.by && (o.d.room === zone || near.includes(o))) { if (o.form != null) setForm(o, null); Object.assign(o, { step: 0, kTo: 1, live: 0, love: null, rest: true, v: [0, 0, 0], home: { a: [...o.p], ry: o.ry, t: 0 } }); } [4, 3, 2, 1].forEach((n, i) => setTimeout(() => sfx('chime', n), i * 130)); if (plain) did(DID.retro); }
      if (s === 'amor' && target) { target.love = { uid, t: LOVE }; target.live = 0; target.home = null; target.v = [0, 0, 0]; target.rest = true; burst([center(target)], SPELLS.amor.color, 3); sfx('chime', 4); if (plain) did(DID.amor); }
      if (s === 'felis') { const r = rectOf(P.x, P.z) ?? { x: [-1e3, 1e3], z: [-1e3, 1e3] }, put = (d, side) => [Math.max(r.x[0] + 0.5, Math.min(r.x[1] - 0.5, P.x + D.x * d - D.z * side)), Math.max(r.z[0] + 0.5, Math.min(r.z[1] - 0.5, P.z + D.z * d + D.x * side))]; visitor('cat', put(4.5, 3), put(1.9, 0.2), 9); sfx('meow'); setTimeout(() => sfx('meow'), 2600); if (plain) did(DID.felis); }
      if (s === 'regis') { for (const o of near) if (!o.by) { wake(o, 'bow', 7); o.face = Math.atan2(P.x - o.p[0], P.z - o.p[2]); } burst([[P.x + D.x, P.y + 0.35, P.z + D.z]], SPELLS.regis.color, 4); [0, 2, 4].forEach((n, i) => setTimeout(() => sfx('chime', n), i * 220)); if (plain) did(DID.regis); }
    }
    if (secret) reveal(secret, target);
    return { secret, near: near.length, target };
  }

  function reveal(s, target = null) {
    const f = typeof s.fx === 'string' ? { kind: s.fx } : s.fx, o = s.prop ? objs.get(s.prop) : target, sh = shows.get(s.id);
    if (sh) { sh.t = sh.dur; sh.m.visible = true; }
    if (f?.kind === 'pour') { sfx('sand'); }
    if (['sob', 'whisper', 'steps', 'heartbeat', 'glass', 'knock', 'meow'].includes(f?.kind)) sfx(f.kind);
    if (f?.kind === 'stomp' && o) { wake(o, 'stomp', 6); for (let i = 0; i < 7; i++) setTimeout(() => sfx('thud'), 200 + i * 780); }
    if (f?.kind === 'shadow') { look(); const a = Math.atan2(dir.z, dir.x), at = (d, w) => [eye.x + Math.cos(a + w) * d, eye.z + Math.sin(a + w) * d]; visitor('ghost', at(3.6, 0.5), at(2.6, 0.32), 7); sfx('whisper'); }
    if (f?.kind === 'waltz' && s.id !== 'waltz' && o) wake(o, 'waltz', 10); else if (f?.kind === 'waltz') for (const id of ['cup1', 'cup2', 'teapot']) wake(objs.get(id), 'waltz', 12);
    if (f?.kind === 'orbit') for (const id of ['eldrin_books', 'eldrin_books2']) wake(objs.get(id), 'orbit', 12);
    if (f?.kind === 'chatter') { wake(o, 'chatter', 6); for (let i = 0; i < 14; i++) setTimeout(() => sfx('wood'), 250 + i * 150); }
    if (f?.kind === 'tune') { wake(o ?? objs.get('musicbox'), 'waltz', 9); [4, 3, 2, 4, 1, 2, 0, 1, 0].forEach((n, i) => setTimeout(() => sfx('chime', n), 300 + i * 420)); }
    if (f?.kind === 'roll') o.spin = 14;
    const fresh = !found.has(s.id);
    if (fresh) { found.add(s.id); store(KEY, found); }
    line(tr(s)); onSecret(found.size, ALL_SECRETS.length, fresh);
  }

  function drop(throwIt = true) {
    if (!held) return false; const o = held; held = null; o.by = null; look();
    const k = throwIt ? 1.6 : 0, c = (v) => Math.max(-9, Math.min(9, v)); // 甩著視線放開：會照甩的方向飛出去
    o.v = [dir.x * k + (k && c(o.hv[0] * 0.8)), Math.max(0, dir.y) * k + (k && Math.max(0, c(o.hv[1] * 0.6))), dir.z * k + (k && c(o.hv[2] * 0.8))]; o.rest = false; o.spin = Math.hypot(o.v[0], o.v[2]) > 3 ? 5 : 0; o.hurled = myUid;
    send({ t: 'lift', o: o.d.id, z: world.zone(), p: o.p.map((v) => +v.toFixed(2)), v: o.v.map((v) => +v.toFixed(2)) });
    return true;
  }

  return {
    found, total: ALL_SECRETS.length, runes, objs, people,
    get stopped() { return stop > 0; },
    /** 第一次畫出沒有教的咒語：記住它 */
    learn(s) { if (!SPELLS[s]?.secret || runes.has(s)) return false; runes.add(s); store(RUNES, runes); onRune(s); return true; },
    /** 在傳聲咒打的字：回傳咒語的 id（要由呼叫的人施放），或 null */
    hear(text, name) {
      const zone = world.zone(); if (!zone || NO_MAGIC_ROOMS.has(zone) || zone.startsWith('a4_')) return null;
      const r = chantFor(text, name); if (r?.secret) reveal(r.secret); return r?.spell ?? null;
    },
    get list() { return SECRETS.map((s) => { const r = ROOMS.find((q) => q.id === s.room); return { ...s, mid: [(r.x[0] + r.x[1]) / 2, (r.z[0] + r.z[1]) / 2], look: s.fx?.pos ? (s.fx.pos.length === 3 ? [s.fx.pos[0], s.fx.pos[2], s.fx.pos[1]] : [...s.fx.pos, 1]) : null }; }); }, // 自動測試用
    standAt(x, z, room, d) { const r = ROOMS.find((q) => q.id === room), cx = (r.x[0] + r.x[1]) / 2, cz = (r.z[0] + r.z[1]) / 2, a = Math.atan2(cz - z, cx - x), c = (v, e) => Math.max(e[0] + 0.5, Math.min(e[1] - 0.5, v)); return [c(x + Math.cos(a) * d, r.x), c(z + Math.sin(a) * d, r.z)]; }, // 自動測試用：往房間中間退 d 公尺
    get holding() { return !!held; },
    drop,
    /** 施咒。回傳 { ok, secret }；ok＝false：這裡沒有東西可以施（由呼叫的人顯示提示） */
    cast(s) {
      const zone = world.zone(); if (!zone || !SPELLS[s]) return { ok: false };
      const quiet = NO_MAGIC_ROOMS.has(zone), hunt = zone.startsWith('a4_'); // 第四幕被追的時候：不對人施咒、不換位置
      let o = quiet ? null : aim(zone, s === 'levis' ? 6 : RANGE, s === 'levis' ? 0.5 : 0.42), to = null, bounced = false, k; look();
      const self = SELF.some((q) => q.spell === s);
      if (!quiet && !hunt) {
        const f = FRIENDS.some((q) => q.spell === s) ? aimPerson(zone) : null; look();
        if (self && dir.y < -0.9) to = myUid; // 低頭看著腳邊：對自己施咒
        else if (f && (!o || f.ang < o.ang)) to = f.key;
        else if (self && !o && mirrorAhead() && !secretFor({ room: zone, spell: s, x: eye.x, z: eye.z })) { to = myUid; bounced = true; }
      }
      if (!o && !to && !quiet && s === 'amor') o = inRoom(zone).filter((q) => !q.by && tmp.set(...center(q)).distanceTo(eye) < RANGE).sort((a, b) => tmp.set(...center(a)).distanceTo(eye) - tmp.set(...center(b)).distanceTo(eye))[0] ?? null;
      if (to) o = null; else if (NEED.has(s) && !o) return { ok: false };
      if (s === 'permuto' && o && (hunt || zone === 'lib_maze')) { line(tr(REFUSE.swap)); return { ok: true, done: true }; } // 迷宮：把東西丟過書架再換位置，就不用走迷宮了
      if (to && zone === 'lib_maze' && (s === 'levis' || (s === 'grandis' && to !== myUid))) { line(tr(REFUSE.peek)); return { ok: true, done: true }; } // 飄起來會看到整座迷宮
      const pick = (n, skip) => { let i; do i = Math.floor(Math.random() * n); while (skip?.(i)); return i; };
      if (s === 'muta') k = pick(FORMS.length, (i) => o && (i === o.form || FORMS[i].model === o.d.model)); else if (s === 'grandis') k = to ? (to === myUid ? 0 : pick(2)) : (o.step + 1) % SIZES.length; else if (s === 'vox' && to) k = pick(FRIEND_VOX.length);
      const c = { s, z: zone, p: [eye.x, eye.y, eye.z].map((v) => +v.toFixed(2)), d: [dir.x, dir.y, dir.z].map((v) => +v.toFixed(3)), o: o?.d.id, ...(to ? { to } : {}), ...(k != null ? { k } : {}) };
      if (s === 'levis' && o) { held = o; o.by = 'me'; o.live = 0; o.mode = null; o.love = null; o.home = null; o.rest = true; o.v = [0, 0, 0]; o.hv = [0, 0, 0]; o.met = null; sfx('hum'); }
      const r = apply({ ...c, bounced }, true); send({ t: 'magic', ...c });
      return { ok: s !== 'anima' && s !== 'expel' ? true : r.near > 0 || !!r.secret || !!to, secret: r.secret, to, done: !!to || !!SPELLS[s].secret || ['muta', 'grandis', 'tempus', 'vox', 'permuto', 'retro'].includes(s), dark: s === 'candela' && world.isDark() };
    },
    /** 隊友施咒、移動東西（伺服器轉來的） */
    onMessage(m) {
      if (m.t === 'magic') {
        if (!SPELLS[m.s] || m.z !== world.zone()) return; const o = m.o ? objs.get(m.o) : null;
        burst([m.p.map((v, i) => v + (m.d[i] ?? 0))], SPELLS[m.s].color, 1.2); sfx('spell_cast'); if (m.s === 'levis' && o) { o.by = m.uid; o.live = 0; o.love = null; o.home = null; o.met = null; }
        apply(m, false, m.uid);
      } else if (m.t === 'lift') {
        const o = objs.get(m.o); if (!o || o === held) return;
        if (m.v) { o.by = null; o.p = [...m.p]; o.v = [...m.v]; o.rest = false; o.to = null; o.hurled = m.uid; } else { o.by = m.uid; o.to = m.p; o.seen = performance.now(); }
      }
    },
    /** 換一幕、被傳送：手上的東西放下 */
    reset() { drop(false); warm = 0; stop = 0; trails.clear(); for (const q of people.values()) Object.assign(q, { lift: 0, size: 0, spin: 0, formT: 0 }); for (const o of objs.values()) o.love = null; },
    frame(dt, zone, now) {
      // 手上的燈：召火咒 → 變暖變亮；光照咒 → 閃一下
      warm = Math.max(0, warm - dt); flash = Math.max(0, flash - dt); const w = Math.min(1, warm / 2);
      world.setLampBoost?.(1 + w * 1.8 + Math.min(1, flash / 2) * 1.5, w);
      if (held) {
        if (!zone || NO_MAGIC_ROOMS.has(zone)) drop(false);
        else {
          look(); const r = ROOMS.find((q) => q.id === zone), want = [eye.x + dir.x * HOLD, eye.y + dir.y * HOLD - held.size[1] * held.k / 2 - 0.05, eye.z + dir.z * HOLD];
          want[0] = Math.max(r.x[0] + 0.4, Math.min(r.x[1] - 0.4, want[0])); want[2] = Math.max(r.z[0] + 0.4, Math.min(r.z[1] - 0.4, want[2])); want[1] = Math.max(topAt(want[0], want[2]) + 0.08, Math.min(r.h - 1, want[1]));
          const k = Math.min(1, dt * 5); for (let i = 0; i < 3; i++) { const m = (want[i] - held.p[i]) * k; held.p[i] += m; held.hv[i] += (m / Math.max(dt, 1e-3) - held.hv[i]) * Math.min(1, dt * 10); }
          if (now - lastSend > 150) { lastSend = now; send({ t: 'lift', o: held.d.id, z: zone, p: held.p.map((v) => +v.toFixed(2)) }); }
        }
      }
      const t = now / 1000; framePeople(dt, t);
      if (stop > 0) { stop -= dt; if (stop <= 0) { sfx('tick'); sfx('whoosh'); } }
      if ((pairT -= dt) <= 0) { // 飄著的東西靠近另一樣東西
        pairT = 0.2; for (const o of objs.values()) if (o.by) for (const q of objs.values()) { if (q === o || o.met === q.d.id || !pairFor(o.d.id, q.d.id)) continue; const a = center(o), b = center(q); if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.95 + (o.size[0] * o.k + q.size[0] * q.k) / 2) { o.met = q.d.id; reveal(pairFor(o.d.id, q.d.id), q); } }
      }
      let line3 = 0;
      for (const o of objs.values()) {
        const home = rectOf(o.p[0], o.p[2]); o.g.visible = !home || world.near(o.p[0], o.p[2]); if (!o.g.visible && o.rest && !o.by && !o.love && !o.home) continue;
        if (o.k !== o.kTo) { o.k += (o.kTo - o.k) * Math.min(1, dt * 4); if (Math.abs(o.k - o.kTo) < 0.005) o.k = o.kTo; o.g.scale.setScalar(o.k); }
        const halt = stop > 0 && home?.id === stopZone;
        let bob = 0, tilt = 0, dx = 0, dz = 0, lean = 0;
        if (o.by) {
          if (o.by !== 'me') { if (o.to) for (let i = 0; i < 3; i++) o.p[i] += (o.to[i] - o.p[i]) * Math.min(1, dt * 8); if (now - (o.seen ?? now) > 4000) { o.by = null; o.rest = false; o.v = [0, 0, 0]; } } // 隊友斷線：4 秒後掉下來
          bob = Math.sin(t * 2.2) * 0.04; tilt = Math.sin(t * 1.7) * 0.1; o.ry += dt * 0.5;
        } else if (halt) { if (!o.rest) tilt = 0.35; // 時間停著：停在半空中
        } else if (o.home) { // 歸位咒：倒著飛回去
          o.home.t = Math.min(1, o.home.t + dt / 1.3); const u = o.home.t * o.home.t * (3 - 2 * o.home.t), q = [o.d.x, o.d.y, o.d.z]; for (let i = 0; i < 3; i++) o.p[i] = o.home.a[i] + (q[i] - o.home.a[i]) * u; o.ry = o.home.ry * (1 - u); bob = Math.sin(Math.PI * u) * 0.7; if (o.home.t >= 1) o.home = null;
        } else if (o.love) { // 傾心咒：排隊跟著你
          o.love.t -= dt; const g = o.love.uid === myUid ? null : world.avatars?.().get(o.love.uid), me = world.me(), q = o.love.uid === myUid ? [me.p[0], me.p[1], me.y, zone] : g?.visible ? [g.position.x, g.position.z, g.rotation.y, home?.id] : null;
          if (o.love.uid === myUid) line3++; const back = 1.3 + 0.55 * [...objs.values()].filter((x) => x.love?.uid === o.love.uid && x.d.id < o.d.id).length;
          if (q && q[3] && !NO_MAGIC_ROOMS.has(q[3]) && !q[3].startsWith('a4_')) { // 不能帶進去的房間：在門口等
            const r = ROOMS.find((x) => x.id === q[3]), w = [Math.max(r.x[0] + 0.4, Math.min(r.x[1] - 0.4, q[0] + Math.sin(q[2]) * back)), Math.max(r.z[0] + 0.4, Math.min(r.z[1] - 0.4, q[1] + Math.cos(q[2]) * back))];
            const X = w[0] - o.p[0], Z = w[1] - o.p[2], far = Math.hypot(X, Z);
            if (far > 7 || (home?.id !== q[3] && far > 2.5)) { o.p = [w[0], 0, w[1]]; burst([[w[0], 0.4, w[1]]], SPELLS.amor.color, 1); } else if (far > 0.25) { const v = Math.min(far, dt * (1.2 + far * 1.6)); o.p[0] += X / far * v; o.p[2] += Z / far * v; bob = Math.abs(Math.sin(t * 9 + o.d.x)) * 0.13; tilt = Math.sin(t * 9 + o.d.x) * 0.14; }
            o.p[1] += (o.floor(o.p[0], o.p[2]) - o.p[1]) * Math.min(1, dt * 8); o.ry += Math.atan2(Math.sin(Math.atan2(q[0] - o.p[0], q[1] - o.p[2]) - o.ry), Math.cos(Math.atan2(q[0] - o.p[0], q[1] - o.p[2]) - o.ry)) * Math.min(1, dt * 5);
          }
          if (o.love.t <= 0) { o.love = null; o.rest = false; }
        } else if (o.live > 0) { // 活化：蹦蹦跳跳／跳華爾滋／繞著飛／喀喀響
          o.live -= dt; o.t0 += dt; const e = Math.min(1, o.live, o.t0 * 1.5), a = o.t0 * 1.6 + o.d.id.length;
          if (o.mode === 'waltz') { dx = Math.cos(a) * 0.3 * e; dz = Math.sin(a) * 0.3 * e; bob = (0.14 + Math.abs(Math.sin(o.t0 * 4.5)) * 0.12) * e; o.ry += dt * 3; tilt = Math.sin(o.t0 * 4.5) * 0.15 * e; }
          else if (o.mode === 'orbit') { dx = Math.cos(a) * 1.4 * e; dz = Math.sin(a) * 1.4 * e; bob = (1.3 + Math.sin(o.t0 * 3 + a) * 0.25) * e; o.ry -= dt * 2; tilt = Math.sin(o.t0 * 9) * 0.25 * e; }
          else if (o.mode === 'chatter') { bob = Math.abs(Math.sin(o.t0 * 21)) * 0.05 * e; tilt = Math.sin(o.t0 * 21) * 0.12 * e; }
          else if (o.mode === 'bow') { o.ry += Math.atan2(Math.sin(o.face - o.ry), Math.cos(o.face - o.ry)) * Math.min(1, dt * 4); lean = 0.5 * e * Math.max(0, Math.sin(Math.min(1, o.t0 / 1.4) * Math.PI / 2)); } // 對著你鞠躬
          else if (o.mode === 'stomp') { bob = Math.abs(Math.sin(o.t0 * 4)) * 0.3 * e; tilt = Math.sin(o.t0 * 4) * 0.1 * e; }
          else { bob = Math.abs(Math.sin(o.t0 * 6 + a)) * 0.12 * e; tilt = Math.sin(o.t0 * 6 + a) * 0.16 * e; o.ry += Math.sin(o.t0 * 2 + a) * dt * 1.4; }
        } else if (!o.rest) {
          const hit = fall(o, dt, o.floor, home); o.ry += o.spin * dt; o.spin *= 1 - Math.min(1, dt * 1.2); tilt = o.rest ? 0 : Math.min(0.5, Math.hypot(o.v[0], o.v[2]) * 0.12);
          if (hit > 1.5) sfx(HIT[o.d.ring] ?? 'wood');
          const v = Math.hypot(o.v[0], o.v[2]); if (o.rest) o.hurled = null;
          if (o.hurled && v > 1.1) for (const q of objs.values()) { // 撞到別的東西：把它撞倒
            if (q === o || !q.rest || q.by || q.love || q.home || Math.abs(q.p[1] - o.p[1]) > 0.8 || Math.hypot(q.p[0] - o.p[0], q.p[2] - o.p[2]) > (o.size[0] * o.k + q.size[0] * q.k) / 2 + 0.12) continue;
            q.v = [o.v[0] * 0.8, 1.4, o.v[2] * 0.8]; q.rest = false; q.live = 0; q.spin = v * 2; o.v[0] *= 0.35; o.v[2] *= 0.35; sfx(HIT[q.d.ring] ?? 'wood'); reveal(special('strike')); o.hurled = null; break;
          }
        }
        o.g.position.set(o.p[0] + dx, o.p[1] + bob, o.p[2] + dz); o.g.rotation.set(tilt * 0.6 + lean, o.ry, tilt, 'YXZ');
      }
      if (line3 >= 3 && !found.has('parade')) reveal(special('parade'));
      if (visit.m) { // 走過來的影子
        visit.t -= dt; const w = visit.m, u = Math.min(1, (visit.dur - visit.t) / 2.4), e = u * u * (3 - 2 * u); w.position.set(visit.a[0] + (visit.b[0] - visit.a[0]) * e, visit.y + Math.abs(Math.sin(u * 16)) * 0.03, visit.a[1] + (visit.b[1] - visit.a[1]) * e);
        look(); w.rotation.y = Math.atan2(eye.x - w.position.x, eye.z - w.position.z); w.material.opacity = Math.max(0, Math.min(0.75, (visit.dur - visit.t) / 0.8, visit.t / 1.2)); if (visit.t <= 0 || world.isDark()) { w.visible = false; visit.m = null; }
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
