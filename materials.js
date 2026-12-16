import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import sofaURL from "./assets/GlamVelvetSofa.glb?url&inline";
import plantURL from "./assets/DiffuseTransmissionPlant.glb?url&inline";
import diffuse from "./assets/diffuse.jpg?inline";
import height from "./assets/bump.jpg?inline";
import rough from "./assets/roughness.jpg?inline";

const loader = new GLTFLoader(),
  textureLoader = new T.TextureLoader();
const [sofa, plant, ...maps] = await Promise.all([
  loader.loadAsync(sofaURL),
  loader.loadAsync(plantURL),
  ...[diffuse, height, rough].map((u) => textureLoader.loadAsync(u)),
]);
maps[0].colorSpace = T.SRGBColorSpace;
function tile(index, x, y) {
  const t = maps[index].clone();
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(x, y);
  t.anisotropy = 4;
  return t;
}
export function hardwood(floor) {
  const tex = (i) => tile(i, floor ? 2 : 1, floor ? 3.5 : 1);
  return new T.MeshStandardMaterial({
    color: floor ? 0xe0d5c9 : 0xa78268,
    map: tex(0),
    bumpMap: tex(1),
    roughnessMap: tex(2),
    bumpScale: 0.0018,
    roughness: 0.88,
  });
}
export { weave } from "./weave";
function place(parent, model, w, h, d) {
  const bounds = new T.Box3().setFromObject(model, true);
  const center = bounds.getCenter(new T.Vector3()),
    size = bounds.getSize(new T.Vector3());
  const pivot = new T.Group();
  pivot.add(model);
  model.position.sub(new T.Vector3(center.x, bounds.min.y, center.z));
  pivot.scale.set(w / size.x, h / size.y, d / size.z);
  parent.add(pivot);
  model.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = true;
    }
  });
  return pivot;
}
export function lounge(parent) {
  const model = sofa.scene.clone();
  model.traverse((o) => {
    if (o.material?.name.includes("fabric")) {
      o.material.color.setHex(0xb69c7e);
      if (o.material.sheenColor) o.material.sheenColor.setHex(0xfde5c6);
    }
  });
  place(parent, model, 2.77, 0.91, 1.1).rotation.y = Math.PI / 2;
}
export function foliage(parent) {
  const model = plant.scene.clone();
  for (const child of [...model.children])
    if (!["pot", "leaves", "dirt"].includes(child.name))
      child.removeFromParent();
  place(parent, model, 1.0, 1.4, 1.0);
}
