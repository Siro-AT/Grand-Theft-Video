import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import url from "./blender/Studio8501.glb?url&inline";
import { V, put, obstacles, contact } from "./primitives";
export const softboxes = [];
function solid(x, z, w, d, h) {
  obstacles.push(
    new T.Box3(new V(x - w / 2, 0, z - d / 2), new V(x + w / 2, h, z + d / 2)),
  );
}
function collision(room) {
  obstacles.length = softboxes.length = 0;
  for (const spec of [
    [-2.35, 3.54, 3.3, 0.1, 3],
    [2.35, 3.54, 3.3, 0.1, 3],
    [-1.43, -2.83, 2.68, 0.87, 0.78],
    [-1.87, -1.86, 0.55, 0.55, 1.19],
    [-3.37, 0.73, 1.2, 2.85, 1],
    [-3.35, 2.87, 0.41, 0.41, 0.56],
    [2.61, -2.74, 2.78, 0.18, 3],
    [3.1, -1.93, 0.58, 0.58, 1],
    [-3.34, -1.46, 0.58, 0.58, 1],
    [3.12, 2.8, 0.73, 0.73, 3],
    [2, 0.35, 1.55, 1.06, 0.92],
    [0.31, -2.04, 0.98, 0.62, 0.84],
  ])
    solid(...spec);
  for (const name of ["Couchtisch", "Opalglas"]) {
    const bounds = new T.Box3().setFromObject(room.getObjectByName(name));
    bounds.min.y = 0;
    obstacles.push(bounds);
  }
  for (const [x, z, a] of [
    [1.04, -0.94, 0.76],
    [3.24, 0.89, -1.93],
  ]) {
    solid(x, z, 0.45, 0.45, 2.4);
    softboxes.push(
      new T.Sphere(
        new V(x + 0.15 * Math.sin(a), 1.98, z + 0.15 * Math.cos(a)),
        0.69,
      ),
    );
  }
}
function illuminate(scene) {
  scene.background = new T.Color(0xe4cdb0);
  scene.add(new T.HemisphereLight(0xfff3e5, 0xd9c4b8, 0.48));
  const sun = put(scene, new T.DirectionalLight(0xffdfad, 3.9), 6, 2.3, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -6,
    right: 6,
    top: 6,
    bottom: -6,
    near: 0.1,
    far: 19,
  });
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.0001;
  for (const [x, y, z, color, intensity, reach] of [
    [-3.51, 1.76, -1.94, 0xffbb79, 1.1, 2.3],
    [-1.47, 2.65, -2.81, 0xffba78, 1.7, 3],
    [2, 2.35, 0.61, 0xfff7f0, 3.1, 4],
    [-2.6, 2.25, 1.4, 0xffcd94, 1.8, 3],
  ])
    put(scene, new T.PointLight(color, intensity, reach), x, y, z);
  // Softbox highlights in the convex element and machined rings.
  const key = put(
    scene,
    new T.RectAreaLight(0xfff1de, 6, 0.72, 0.72),
    1.22,
    2.01,
    -0.78,
  );
  key.lookAt(2, 1.09, 0.35);
  const rim = put(
    scene,
    new T.RectAreaLight(0xdce9ff, 4, 0.65, 0.65),
    3.08,
    2,
    0.81,
  );
  rim.lookAt(2, 1.09, 0.35);
  for (const [y, z, w, power] of [
    [3.05, -3.18, 4.52, 5],
    [1.8, -3.04, 3.12, 3],
  ]) {
    const strip = put(
      scene,
      new T.RectAreaLight(0xffba72, power, w, 0.09),
      -1.54,
      y,
      z,
    );
    strip.lookAt(-1.54, y - 1, -3.37);
  }
}
export async function loadStudio(scene) {
  const { scene: room } = await new GLTFLoader().loadAsync(url);
  room.name = "Studio 8501";
  scene.add(room);
  room.updateMatrixWorld(true);
  const find = (name) => {
    const o = room.getObjectByProperty(
      "name",
      T.PropertyBinding.sanitizeNodeName(name),
    );
    if (!o) throw Error("Studio-Objekt fehlt: " + name);
    return o;
  };
  const camera = find("Rig"),
    target = find("Cine 85");
  // The Blender additions are siblings in world space. Keep them out of
  // the line-of-sight raycasts together with the original lens barrel.
  for (const name of ["Frontlinse", "Fokusring", "Fokusring.001"])
    target.attach(find(name));
  const discard = [];
  room.traverse((o) => {
    if (o.isLight || o.isCamera) discard.push(o);
    if (!o.isMesh) return;
    const m = o.material;
    o.receiveShadow = true;
    o.castShadow = !m.transparent;
    if (m.name.startsWith("Display")) {
      o.material = new T.MeshBasicMaterial({
        map: m.map,
        transparent: true,
        side: T.DoubleSide,
      });
    } else if (m.name.startsWith("Lamp") || m.name === "Opalglas") {
      o.material = new T.MeshBasicMaterial({
        color: m.emissive.clone().multiplyScalar(m.emissiveIntensity),
      });
      o.castShadow = false;
    } else if (m.name.startsWith("Oak") && m.normalMap) {
      // Blender's height texture is a scalar, not a tangent-space normal.
      m.bumpMap = m.normalMap;
      m.normalMap = null;
      m.bumpScale = 0.0018;
    }
  });
  discard.forEach((o) => o.removeFromParent());
  camera.traverse((o) => (o.castShadow = false));
  collision(room);
  illuminate(scene);
  for (const [x, y, z, w, d] of [
    [2, 0.923, 0.35, 0.47, 0.47],
    [-1.87, 0.001, -1.86, 1.22, 1.22],
    [-2.03, 0.024, 0.74, 1.38, 1.38],
    [-3.37, 0.024, 0.73, 2, 4.25],
    [3.1, 0, -1.93, 1.1, 1.1],
    [-3.34, 0, -1.46, 1.1, 1.1],
  ])
    contact(scene, x, y, z, w, d);
  return { camera, target };
}
