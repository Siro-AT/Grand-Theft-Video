import * as T from "three";
import { paint, box, group, mat, contact } from "./primitives";

// A low resolution lighting probe for brushed metal, glass and varnish.
export function lighting(scene, renderer, imported = false) {
  const sky = paint(512, 256, (a) => {
    const grad = a.createLinearGradient(0, 0, 0, 256);
    for (const [y, col] of [
      [0, "#978d89"],
      [0.48, "#635656"],
      [0.51, "#302b2d"],
      [1, "#a47950"],
    ])
      grad.addColorStop(y, col);
    a.fillStyle = grad;
    a.fillRect(0, 0, 512, 256);
    a.fillStyle = "white";
    for (let i = 0; i < 4; i++) a.fillRect(12 + i * 23, 76, 21, 65);
    a.fillRect(318, 92, 48, 38);
    a.fillStyle = "#ffba73";
    a.fillRect(164, 70, 102, 5);
  });
  sky.mapping = T.EquirectangularReflectionMapping;
  scene.environment = sky;
  scene.environmentIntensity = 0.23;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  const win = group(scene, 3.83, 0, 0.68);
  win.rotation.y = -Math.PI / 2;
  const frame = mat(0x362d28);
  // Soft silhouettes of distant foliage through frosted glass.
  const outside = paint(768, 512, (a) => {
    const g = a.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#a3c4ea");
    g.addColorStop(0.55, "#fff4db");
    g.addColorStop(1, "#a8a798");
    a.fillStyle = g;
    a.fillRect(0, 0, 768, 512);
    a.filter = "blur(9px)";
    for (let i = 0; i < 450; i++) {
      const x = 385 + 421 * Math.sin(i * 21.2),
        y = 350 + 168 * Math.cos(i * 1.35) + 98 * Math.sin(x * 0.012);
      a.fillStyle = ["#34492b55", "#7c893580", "#a6ac6080", "#d4d79555"][i % 4];
      a.beginPath();
      a.arc(x, y, 17 + 12 * Math.sin(i * 4.11), 0, 7);
      a.fill();
    }
  });
  const pane = new T.MeshBasicMaterial({
    map: outside,
    color: new T.Color(2.4, 2.7, 3.2),
  });
  box(win, pane, 0, 1.76, 0, 3.22, 2.1, 0.04).castShadow = false;
  if (!imported) {
    for (const x of [-1.6, -0.54, 0.54, 1.6])
      box(win, frame, x, 1.76, 0.045, 0.055, 2.15, 0.095);
    for (const y of [0.72, 2.26, 2.8])
      box(win, frame, 0, y, 0.045, 3.24, 0.05, 0.09);
    box(win, frame, 0, 0.71, 0.07, 3.38, 0.066, 0.26, 0.012);
  }
  const daylight = new T.RectAreaLight(0xcbe3ff, 2.9, 3.1, 2.15);
  daylight.position.set(3.65, 1.83, 0.68);
  daylight.lookAt(0, 1, 0.68);
  scene.add(daylight);
  // Restrict the direct light to the window opening.
  if (!imported) {
    const mask = new T.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      side: T.DoubleSide,
    });
    for (const [z, d] of [
      [-2.23, 2.62],
      [2.91, 1.26],
    ])
      box(scene, mask, 3.99, 1.6, z, 0.02, 3.2, d);
    for (const [y, h] of [
      [0.35, 0.7],
      [3, 0.4],
    ])
      box(scene, mask, 3.99, y, 0.68, 0.02, h, 3.22);
  }
  for (const i of [-1, 1]) {
    contact(scene, i * 3.93, 0, 0, 1.2, 13);
    contact(scene, 0, 0, i * 3.43, 14, 1.4);
  }
}
