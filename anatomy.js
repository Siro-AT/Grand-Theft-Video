import { complexion } from "./skin";
import { dress } from "./outfit";
import * as T from "three";
import data from "./assets/julian.json";

// MakeHuman's joint coordinates are in model space. Establish the neutral
// bind pose before fitting the artist-facing arm and leg controls.
export function anatomy(root) {
  const bones = {},
    points = {};
  for (const [name, , x, y, z] of data.bones) {
    const b = new T.Bone();
    b.name = name;
    points[name] = new T.Vector3(x, y, z);
    bones[name] = b;
  }
  for (const [name, parent] of data.bones) {
    const b = bones[name];
    b.position.copy(points[name]);
    if (parent) b.position.sub(points[parent]);
    (bones[parent] || root).add(b);
  }
  const geometry = new T.BufferGeometry();
  geometry.setIndex(data.tri);
  geometry.setAttribute("position", new T.Float32BufferAttribute(data.pos, 3));
  geometry.setAttribute("skinIndex", new T.Uint16BufferAttribute(data.skin, 4));
  geometry.setAttribute(
    "skinWeight",
    new T.Float32BufferAttribute(data.factors, 4),
  );
  sculpt(geometry.attributes.position);
  geometry.computeVertexNormals();
  const human = new T.SkinnedMesh(geometry, complexion(geometry));
  root.add(human);
  root.updateMatrixWorld(true);
  const skeleton = new T.Skeleton(Object.values(bones));
  human.bind(skeleton);
  human.normalizeSkinWeights();
  dress(root, skeleton);
  human.frustumCulled = false;
  // A control's local -Y axis points along each limb.
  const down = new T.Vector3(0, -1, 0);
  const links = [];
  function drive(node, name, end) {
    const fix = end
      ? new T.Quaternion().setFromUnitVectors(
          points[end].clone().sub(points[name]).normalize(),
          down,
        )
      : new T.Quaternion();
    links.push({ node, b: bones[name], fix });
  }
  const world = new T.Quaternion(),
    local = new T.Quaternion();
  function update(grip, blink, relax) {
    root.updateMatrixWorld(true);
    for (const { node, b, fix } of links) {
      node.getWorldQuaternion(world).multiply(fix);
      b.parent.getWorldQuaternion(local).invert();
      b.quaternion.copy(local.multiply(world));
    }
    for (const side of [".L", ".R"]) {
      bones["orbicularis03" + side].rotation.x = -0.44 * blink;
      bones["orbicularis04" + side].rotation.x = 0.14 * blink;
      const sign = side === ".L" ? 1 : -1;
      bones["finger1-1" + side].rotation.y = sign * (0.09 + 0.31 * grip);

      for (let i = 2; i <= 5; i++)
        for (let j = 1; j <= 3; j++) {
          const finger = bones["finger" + i + "-" + j + side];
          if (finger)
            finger.rotation.z =
              sign *
              T.MathUtils.lerp(
                (0.14 + 0.056 * (i - 2) + relax) * [0, 1, 1.26, 0.68][j],
                [0, 0.66, 1.01, 0.57][j],
                grip,
              );
        }
    }
  }
  return { bones, drive, update, points };
}

// Smooth, bilateral falloffs in millimetres. Keep the eyelid and ear anchors.
function sculpt(pos) {
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) * 1000,
      y = pos.getY(i) * 1000 - 1692,
      z = pos.getZ(i) * 1000 + 56;
    if (y < -118 || z > -18) continue;
    const a = Math.abs(x);
    const zone = (cx, cy, w, h) =>
      Math.exp(-(((a - cx) / w) ** 2 + ((y - cy) / h) ** 2));
    const front = 1 - T.MathUtils.smoothstep(z, -82, -18);
    const bridge = zone(0, -18, 11, 19),
      tip = zone(0, -38, 14, 9);
    const brow = zone(27, 18, 24, 8),
      cheek = zone(44, -19, 20, 13);
    const temple = zone(58, 19, 15, 23),
      jaw = zone(51, -65, 20, 22);
    const dx =
      -1.3 * temple + 2.4 * cheek - 2.1 * jaw - 1.6 * zone(12, -40, 7, 9);
    const dz =
      -3.3 * bridge -
      1.7 * tip -
      2.6 * brow -
      2.2 * cheek +
      2 * zone(44, -40, 17, 14);
    pos.setXYZ(
      i,
      (x + Math.sign(x) * dx * front) / 1000,
      (1692 + y - 1.6 * tip + 1.1 * brow) / 1000,
      (z - 56 + dz * front) / 1000,
    );
  }
}
