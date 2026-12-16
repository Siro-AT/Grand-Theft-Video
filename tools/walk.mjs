import { readFileSync, writeFileSync } from "node:fs";
import { BVHLoader } from "three/addons/loaders/BVHLoader.js";
import { AnimationMixer, Vector3 } from "three";
const { skeleton, clip } = new BVHLoader().parse(
  readFileSync(process.argv[2], "utf8"),
);
const root = skeleton.bones[0],
  mixer = new AnimationMixer(root);
mixer.clipAction(clip).play();
const point = (name) =>
  skeleton.getBoneByName(name).getWorldPosition(new Vector3());
function frame(i) {
  mixer.setTime(i * 0.0083333);
  root.updateMatrixWorld(true);
}
frame(290);
const dir = point("Hips");
frame(12);
dir.sub(point("Hips"));
dir.y = 0;
dir.normalize();
const right = new Vector3(-dir.z, 0, dir.x);
const delta = (a, b) => point(a).sub(point(b));
const pitch = (a, b) => {
  const d = delta(b, a);
  return Math.atan2(d.dot(dir), -d.y);
};
function sample(i) {
  frame(i);
  const shoulders = delta("RightArm", "LeftArm");
  const row = [
    point("Hips").y,
    point("Hips").dot(right),
    shoulders.dot(dir) / shoulders.length(),
  ];
  for (const side of ["Left", "Right"]) {
    const upper = pitch(side + "Arm", side + "ForeArm");
    const foot = delta(side + "Foot", side + "UpLeg");
    const toe = delta(side + "ToeBase", side + "Foot");
    row.push(
      foot.dot(dir),
      point(side + "Foot").y,
      Math.atan2(toe.y, toe.dot(dir)),
      upper,
      pitch(side + "ForeArm", side + "Hand") - upper,
    );
  }
  return row;
}
// Remove drift of the capture volume and close the periodic boundary.
const start = sample(60),
  stop = sample(190);
const cycle = Array.from({ length: 65 }, (_, i) =>
  sample(60 + i * 2).map((v, k) => v - ((stop[k] - start[k]) * i) / 65),
);
for (let k = 0; k < start.length; k++) {
  const values = cycle.map((r) => r[k]);
  const pivot = [4, 9].includes(k)
    ? Math.min(...values)
    : values.reduce((a, b) => a + b) / values.length;
  for (const row of cycle) row[k] = +(row[k] - pivot).toFixed(5);
  console.log(
    k,
    Math.min(...cycle.map((r) => r[k])),
    Math.max(...cycle.map((r) => r[k])),
  );
}
writeFileSync("assets/walk.json", JSON.stringify(cycle));
