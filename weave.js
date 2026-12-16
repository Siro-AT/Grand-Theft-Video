import * as T from "three";
import cloth from "./assets/normal.png?inline";
import orm from "./assets/orm.png?inline";
const loader = new T.TextureLoader();
const maps = await Promise.all([cloth, orm].map((u) => loader.loadAsync(u)));
function tile(index, x, y) {
  const t = maps[index].clone();
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(x, y);
  t.anisotropy = 4;
  return t;
}
export function weave(m, x, y) {
  m.normalMap = tile(0, x, y);
  m.normalScale.set(0.27, 0.27);
  m.roughnessMap = tile(1, x, y);
  return m;
}
