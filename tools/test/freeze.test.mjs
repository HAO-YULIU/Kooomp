// 屍體不會動，不該每一格重算骨架（game/src/art/freeze.mjs，2026-12-28 第四幕追逐卡頓）
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('./three-loader.mjs', import.meta.url);
const THREE = await import('three');
const { freezeSkinned } = await import('../../game/src/art/freeze.mjs');

function rig() { // 兩根骨頭的手臂，上半段跟著第二根骨頭彎 90 度
  const geo = new THREE.BoxGeometry(0.2, 2, 0.2, 1, 4, 1), n = geo.attributes.position.count, si = [], sw = [];
  for (let i = 0; i < n; i++) { const up = geo.attributes.position.getY(i) > 0 ? 1 : 0; si.push(0, 1, 0, 0); sw.push(1 - up, up, 0, 0); }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const a = new THREE.Bone(), b = new THREE.Bone(); a.position.y = -1; b.position.y = 1; a.add(b);
  const m = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ name: 'robe' })); m.add(a); m.bind(new THREE.Skeleton([a, b]));
  const root = new THREE.Group(); root.position.set(5, 0, 3); root.rotation.y = 0.7; root.add(m); b.rotation.z = Math.PI / 2; root.updateMatrixWorld(true);
  return { root, m };
}

test('擺好姿勢後變成普通的模型：樣子一樣、不再有骨架', () => {
  const { root, m } = rig(), want = [], v = new THREE.Vector3();
  for (let i = 0; i < m.geometry.attributes.position.count; i++) want.push(m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).clone());
  freezeSkinned(root);
  const out = []; root.traverse((o) => { assert.ok(!o.isSkinnedMesh, '還有骨架'); assert.ok(!o.isBone, '骨頭還在'); if (o.isMesh) out.push(o); });
  assert.equal(out.length, 1); assert.equal(out[0].material.name, 'robe'); assert.equal(out[0].frustumCulled, true);
  root.updateMatrixWorld(true);
  want.forEach((w, i) => { v.fromBufferAttribute(out[0].geometry.attributes.position, i).applyMatrix4(out[0].matrixWorld); assert.ok(v.distanceTo(w) < 1e-4, `第 ${i} 點差 ${v.distanceTo(w)}`); });
  assert.ok(!out[0].geometry.attributes.skinIndex);
  for (let i = 0; i < want.length; i++) { v.fromBufferAttribute(out[0].geometry.attributes.normal, i); assert.ok(Math.abs(v.length() - 1) < 1e-3); }
});

test('掛在骨頭上的東西（肋骨、鞋扣）留在原地', () => {
  const { root, m } = rig(), pin = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); m.skeleton.bones[1].add(pin); pin.position.y = 0.5; root.updateMatrixWorld(true);
  const before = pin.getWorldPosition(new THREE.Vector3()); freezeSkinned(root); root.updateMatrixWorld(true);
  assert.ok(pin.parent, '不見了'); assert.ok(pin.getWorldPosition(new THREE.Vector3()).distanceTo(before) < 1e-4);
});
