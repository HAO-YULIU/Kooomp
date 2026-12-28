// 第四幕的特別場景（灰盒）：屋頂的符文石板（P29）、機械室的大齒輪與鐘擺、蝕巢的黑根、屋頂的月亮。
import * as THREE from 'three';
import { mergeGeometries } from '../../../prototype/vendor/addons/utils/BufferGeometryUtils.js';
import { ROOF, ROOF_AT } from '../data/act4-ch1.mjs';
import { ROOMS } from '../data/world-ch1.mjs';
import { rootGeo, rootMat } from '../art/dread.mjs';
import { bloodPool, bloodSplat, bloodTrail, wallSmear, bones, buildVictim } from '../art/gore.mjs';

function runeTexture(ch) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#3a3a44'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#22222a'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 122);
  g.fillStyle = '#c9d4ff'; g.font = 'bold 84px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 70);
  return new THREE.CanvasTexture(c);
}

const NEST_H = ROOMS.find((r) => r.id === 'a4_nest').h;
export function createAct4Scene(scene) {
  const root = new THREE.Group(); root.userData.static = true; scene.add(root); // static：不會移動的場景，world.mjs 只畫玩家附近房間的部分
  // ---- 屋頂的石板 ----
  const tiles = [];
  ROOF.forEach((row, r) => [...row].forEach((ch, c) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ROOF_AT.tile - 0.08, ROOF_AT.tile - 0.08), new THREE.MeshStandardMaterial({ map: runeTexture(ch), roughness: 0.8 }));
    m.rotation.x = -Math.PI / 2; m.position.set(ROOF_AT.x0 + (c + 0.5) * ROOF_AT.tile, 0.02, ROOF_AT.z0 + (r + 0.5) * ROOF_AT.tile);
    root.add(m); tiles.push(m);
  }));
  // 屋頂的月亮
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 14), new THREE.MeshBasicMaterial({ color: '#e8ecff' }));
  moon.position.set(175, 40, -80); root.add(moon);
  // 月光：只有在屋頂上才亮（一直放在場景裡、只調亮度，避免畫面重新編譯而卡一下）
  const moonlight = new THREE.DirectionalLight('#b8c8ff', 0); moonlight.position.set(175, 40, -80); moonlight.target.position.set(155, 0, -30);
  root.add(moonlight, moonlight.target);
  const sky = new THREE.HemisphereLight('#6070a0', '#101018', 0); root.add(sky);
  // ---- 機械室：大齒輪、鐘擺 ----
  const iron = new THREE.MeshStandardMaterial({ color: '#6a5a44', metalness: 0.35, roughness: 0.55 });
  const gears = [];
  for (const [x, y, z, r] of [[152, 4, 12.4, 2.4], [157, 6, 17.6, 3.2], [161, 3, 4.6, 1.8], [149, 7, 17.6, 2]]) {
    const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.3, 24), iron); g.rotation.x = Math.PI / 2; g.position.set(x, y, z); root.add(g); gears.push(g);
    for (let k = 0; k < 12; k++) { const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.45, 0.3), iron); const a = (k / 12) * Math.PI * 2; tooth.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.add(tooth); }
  }
  const pend = new THREE.Group(); pend.position.set(155, 11, 8); root.add(pend);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 8, 6), iron); rod.position.y = -4; pend.add(rod);
  const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.2, 20), new THREE.MeshStandardMaterial({ color: '#8a6a2a', metalness: 0.8, roughness: 0.3 })); bob.rotation.x = Math.PI / 2; bob.position.y = -8; pend.add(bob);
  // ---- 蝕巢：牆上和地上的黑根 ----
  // 2026-12-28：原本是直直的棍子，換成從天花板、牆角彎彎曲曲長下來的根
  const geos = [], rv = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 22; i++) { // 沿著牆：從天花板垂到地上（中間空出來，人要走得過去）
    const a = (i / 22) * Math.PI * 2 + rv(i, 1) * 0.3, ex = 169 + Math.max(-3.6, Math.min(3.6, Math.cos(a) * 5.4)), ez = 2 + Math.max(-3.6, Math.min(3.6, Math.sin(a) * 5.4));
    if (ex < 166 && Math.abs(ez - 2) < 1.6) continue; // 門口
    const inx = (169 - ex) * 0.16, inz = (2 - ez) * 0.16, j = (k) => (rv(i, k) - 0.5) * 0.9;
    geos.push(rootGeo([[ex + inx * 2.4, NEST_H, ez + inz * 2.4], [ex + inx + j(2), NEST_H * 0.72, ez + inz + j(3)], [ex + j(4) * 0.5, NEST_H * 0.4, ez + j(5) * 0.5], [ex + inx * 0.6, 0.25, ez + inz * 0.6], [ex + inx * 2.6 + j(6), 0.03, ez + inz * 2.6 + j(7)]], 0.17 - rv(i, 8) * 0.07, 0.03, { seg: 22, seed: i + 1 }));
  }
  for (let i = 0; i < 12; i++) { const x = 166 + rv(i, 11) * 6, z = -1.2 + rv(i, 12) * 6.4, l = 0.7 + rv(i, 13) * 1.5; geos.push(rootGeo([[x, NEST_H, z], [x + 0.12, NEST_H - l * 0.5, z - 0.08], [x - 0.05, NEST_H - l, z + 0.05]], 0.05, 0.008, { seg: 8, seed: i + 50 })); } // 天花板垂下來的細根
  root.add(new THREE.Mesh(mergeGeometries(geos), rootMat()));
  // 蝕巢地上的血：被拖進來的人留下的（帳號二）
  bloodPool(root, 169.5, 2, 1.3, { seed: 21 }); bloodPool(root, 167.2, -0.6, 0.6, { seed: 22 });
  bloodSplat(root, 172.82, 1.4, 3.5, { size: 1.3, name: 'drip', normal: [-1, 0, 0], spin: Math.PI });
  bloodSplat(root, 170.5, 1.1, -1.82, { size: 1.0, name: 'drip', normal: [0, 0, 1], spin: Math.PI });
  bloodSplat(root, 166.4, 0, 4.4, { size: 1.2, name: 'spray', spin: 1.3 });
  // 加重（2026-11-04）：被拖進來的拖痕、牆上的血手印、啃乾淨的骨頭；頭朝牆仰躺著一個被撐開胸口的學生（模型到第四幕才載入）
  bloodTrail(root, { x: 166.2, z: 4.6 }, { x: 171.6, z: 1.2 }, { width: 0.9, seed: 23, hands: 4 });
  wallSmear(root, 172.82, 1.2, 0.2, { normal: [-1, 0, 0], w: 1.2, seed: 33 });
  wallSmear(root, 168.4, 1.1, -1.82, { normal: [0, 0, 1], w: 1.0, seed: 34 });
  bones(root, 167.6, 3.4, { n: 10, spread: 1.2, seed: 24 });
  let victim = null; // 第四幕開場劇情時就載入（2026-11-14：原本走進通道才載入，追逐一開始畫面會停一下）
  const wakeNest = () => (victim ??= buildVictim(root, 171.2, 2.6, [-1, 0]).catch((e) => console.warn('蝕巢屍體載入失敗', e)));
  let t = 0;
  return {
    wake: wakeNest,
    frame(dt, zone) {
      if (zone === 'a4_pass' || zone === 'a4_gears' || zone === 'a4_nest') wakeNest();
      moonlight.intensity = zone === 'a4_roof' ? 1.6 : 0; sky.intensity = zone === 'a4_roof' ? 0.8 : 0;
      if (zone !== 'a4_gears') return;
      t += dt; gears.forEach((g, i) => { g.rotation.y += dt * (i % 2 ? -0.3 : 0.3); }); pend.rotation.z = Math.sin(t * 1.2) * 0.35;
    },
    crack(c, r) { const m = tiles[r * 6 + c]; if (!m) return; m.visible = false; setTimeout(() => { m.visible = true; }, 2500); }, // 碎掉的石板一陣子後恢復
    glow(c, r) { const m = tiles[r * 6 + c]; if (m) m.material.emissive = new THREE.Color('#304080'); },
    resetGlow() { tiles.forEach((m) => { m.material.emissive = new THREE.Color('#000000'); }); },
  };
}
