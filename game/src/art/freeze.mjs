// 擺好姿勢就不再動的角色（屍體）：把骨架算好的樣子直接存成普通的模型（2026-12-28 第四幕追逐卡頓）。
// 有骨架的模型每一格都要重算全身的骨頭，而且「只畫附近房間」不會管到它：兩具屍體在整個第四幕每一格都在算、在畫。
import * as THREE from 'three';

export function freezeSkinned(root) {
  root.updateMatrixWorld(true);
  const skinned = [], bones = []; root.traverse((o) => { if (o.isSkinnedMesh) skinned.push(o); if (o.isBone) bones.push(o); });
  const p = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Vector3();
  for (const o of skinned) {
    const src = o.geometry, N = src.attributes.position.count, pos = new Float32Array(N * 3), nor = src.attributes.normal ? new Float32Array(N * 3) : null;
    for (let i = 0; i < N; i++) {
      o.getVertexPosition(i, p); p.toArray(pos, i * 3); // 含表情（morph）和骨架
      if (nor) { q.fromBufferAttribute(src.attributes.position, i); n.fromBufferAttribute(src.attributes.normal, i).add(q); o.applyBoneTransform(i, q); o.applyBoneTransform(i, n); n.sub(q).normalize().toArray(nor, i * 3); }
    }
    const geo = new THREE.BufferGeometry(); if (src.index) geo.setIndex(src.index); for (const g of src.groups) geo.addGroup(g.start, g.count, g.materialIndex);
    for (const [k, a] of Object.entries(src.attributes)) if (!/^(position|normal|tangent|skinIndex|skinWeight)$/.test(k)) geo.setAttribute(k, a);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (nor) geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    const m = new THREE.Mesh(geo, o.material); m.name = o.name; m.visible = o.visible; m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder;
    m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); m.userData = o.userData;
    o.parent.add(m); m.updateMatrixWorld(true);
    for (const c of [...o.children]) m.attach(c); // 骨頭下面一步再拿掉
    o.removeFromParent();
  }
  // 掛在骨頭上的東西搬到 root，骨頭拿掉
  const inBones = new Set(bones);
  for (const b of bones) for (const c of [...b.children]) if (!inBones.has(c)) root.attach(c);
  for (const b of bones) b.removeFromParent();
  return root;
}
