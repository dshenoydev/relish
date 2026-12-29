// How wide the posed body is on screen, so it can be kept inside it. Each skinned mesh gets one small box per bone
// (round the vertices that bone moves), worked out once; a frame then only projects the boxes' corners.
import { Box3, Vector3 } from "three";

const cache = new WeakMap();      // mesh -> [{ bone, box }]
const v = new Vector3();

function boxes(mesh) {
  let list = cache.get(mesh);
  if (list) return list;
  const { position, skinIndex, skinWeight } = mesh.geometry.attributes, by = [];
  for (let i = 0; i < position.count; i++) {
    // into the box of every bone with a real say in it: soft skin lies between where those bones would each put it
    for (let j = 0; j < 4; j++) {
      if (skinWeight.getComponent(i, j) < 0.15) continue;
      const b = skinIndex.getComponent(i, j);
      v.fromBufferAttribute(position, i).applyMatrix4(mesh.bindMatrix).applyMatrix4(mesh.skeleton.boneInverses[b]);
      (by[b] || (by[b] = new Box3())).expandByPoint(v);
    }
  }
  list = [];
  by.forEach((box, b) => list.push({ bone: mesh.skeleton.bones[b], box }));
  cache.set(mesh, list);
  return list;
}

/** [left, right] of everything visible of the character, as -1..1 across the camera's view. null if nothing shows. */
export function span(ch, camera) {
  let lo = Infinity, hi = -Infinity;
  ch.group.updateMatrixWorld(true);
  ch.model.traverseVisible((o) => {
    if (!o.isSkinnedMesh || o.userData.outline) return;
    for (const { bone, box } of boxes(o)) {
      for (let c = 0; c < 8; c++) {
        v.set(c & 1 ? box.max.x : box.min.x, c & 2 ? box.max.y : box.min.y, c & 4 ? box.max.z : box.min.z).applyMatrix4(bone.matrixWorld).project(camera);
        if (v.x < lo) lo = v.x;
        if (v.x > hi) hi = v.x;
      }
    }
  });
  return lo < hi ? [lo, hi] : null;
}
