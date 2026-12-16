import { gait } from "./gait";
import { anatomy } from "./anatomy";
import { groom } from "./groom";
import * as T from "three";
import { group, oval, contact, pi } from "./primitives";
export function actor(s) {
  let root = group(s),
    body = group(root, 0, 0.958, 0),
    head = group(body, 0, 0.734, -0.056);
  groom(head);
  const man = anatomy(root);
  man.drive(body, "spine01");
  man.drive(head, "head");
  const eyes = [];
  for (let side of [-1, 1]) {
    oval(head, 0x231813, side * 0.084, -0.037, 0.005, 0.006, 0.008, 0.008);
    const eye = group(head, side * 0.0303, 0.0005, -0.08);
    eyes.push(eye);
    oval(eye, 0xcac0b1, 0, 0, 0, 0.014, 0.011, 0.013);
    oval(eye, 0x293740, 0, 0, -0.0121, 0.0058, 0.0058, 0.0012);
    oval(
      eye,
      new T.MeshStandardMaterial({
        color: 0x6a94aa,
        emissive: 0x284152,
        roughness: 0.24,
      }),
      0,
      0,
      -0.0127,
      0.0049,
      0.0049,
      0.001,
    );
    oval(eye, 0x100e0b, 0, 0, -0.0135, 0.00245, 0.00245, 0.0006);
    oval(
      eye,
      new T.MeshBasicMaterial({ color: 0xfff5df }),
      0.0016,
      0.0019,
      -0.014,
      0.0009,
      0.0009,
      0.00045,
    );
  }
  let limbs = [];
  for (let side of [-1, 1]) {
    let arm = group(body, 0.191 * side, 0.487, -0.022),
      elbow = group(arm, 0, -0.263, 0);
    let hip = group(body, 0.113 * side, 0.006, -0.004),
      knee = group(hip, 0, -0.444, 0),
      foot = group(knee, 0, -0.45, 0);
    const suffix = side < 0 ? ".L" : ".R";
    man.drive(arm, "upperarm01" + suffix, "lowerarm01" + suffix);
    man.drive(elbow, "lowerarm01" + suffix, "wrist" + suffix);
    man.drive(elbow, "wrist" + suffix, "finger3-1" + suffix);
    man.drive(hip, "upperleg01" + suffix, "lowerleg01" + suffix);
    man.drive(knee, "lowerleg01" + suffix, "foot" + suffix);
    man.drive(foot, "foot" + suffix);
    limbs.push({ side, arm, elbow, hip, knee, foot });
  }
  let shadow = contact(root, 0, 0.02, 0, 0.94, 0.68);
  root.traverse((o) => (o.castShadow = !!o.isMesh && !o.material.transparent));
  let time = 0,
    phase = 0,
    blend = 0,
    grip = 0;
  function pose(distance, dt, carry) {
    blend = T.MathUtils.damp(blend, distance ? 1 : 0, 14, dt);
    grip = T.MathUtils.damp(grip, carry ? 1 : 0, 11, dt);
    phase = (phase + distance / 1.26) % 1;
    const walk = gait(phase, blend);
    body.position.set(walk.sway, walk.height, 0);
    body.rotation.y = walk.twist * (1 - grip * 0.8);
    head.rotation.y = -body.rotation.y * 0.8;
    head.rotation.x = -0.04 + 0.023 * blend * Math.sin(phase * 4 * pi);
    man.bones.root.position.copy(man.points.root);
    man.bones.root.position.y += body.position.y - 0.958;
    man.bones.root.position.x = body.position.x;
    for (const { side, arm, elbow, hip, knee, foot } of limbs) {
      const step = walk.step(side);
      hip.rotation.x = step.hip;
      knee.rotation.x = step.knee;
      hip.rotation.y = -body.rotation.y;
      foot.rotation.x = step.foot;
      arm.rotation.z = side * T.MathUtils.lerp(0.14, 0.036, grip);
      arm.rotation.x = T.MathUtils.lerp(step.arm, 0.38, grip);
      elbow.rotation.x = T.MathUtils.lerp(step.elbow, 1.22, grip);
      elbow.rotation.z = -side * 0.16 * grip;
    }
    time += dt;
    const blink =
      Math.exp(-((((time % 4.73) - 2.67) / 0.078) ** 2)) +
      Math.exp(-((((time % 7.61) - 5.01) / 0.066) ** 2));
    for (const eye of eyes) {
      eye.rotation.y = 0.07 * Math.tanh(6 * Math.sin(time * 1.8)) * (1 - grip);
      eye.rotation.x = 0.03 * Math.sin(time * 2.7) - 0.085 * grip;
      eye.scale.y = 1 - 0.91 * Math.min(blink, 1);
    }
    head.rotation.y += 0.052 * Math.sin(time * 1.12) * (1 - blend) * (1 - grip);
    man.update(
      grip,
      Math.min(blink, 1),
      0.023 * Math.sin(time * 2.4) + blend * 0.036 * Math.cos(phase * 2 * pi),
    );
  }
  function resetPose() {
    time = 0;
    phase = 0;
    blend = 0;
    grip = 0;
    pose(0, 0, false);
  }
  return {
    root,
    body,
    pose,
    resetPose,
    get expressionFrame() {
      return Math.floor(time * 24);
    },
    get grip() {
      return grip;
    },
  };
}
