import * as T from "three";
import outfit from "./assets/outfit.json";
import { weave } from "./weave";

export function dress(root, skeleton) {
  const cloth = (color, r = 0.85) =>
    new T.MeshStandardMaterial({
      color,
      roughness: r,
      vertexColors: true,
      side: T.DoubleSide,
    });
  const shirt = weave(cloth(0xd0b497), 4, 5);
  const denim = weave(cloth(0x303540), 5, 7);
  const options = [
    [shirt, cloth(0xc5a98b), denim],
    [cloth(0x432e24, 0.54), cloth(0xb7a58d), cloth(0x252327)],
  ];
  for (const [index, data] of outfit.entries()) {
    const g = new T.BufferGeometry();
    const attr = (name, array, n) =>
      g.setAttribute(name, new T.Float32BufferAttribute(array, n));
    attr("position", data.pos, 3);
    attr(
      "color",
      data.shade.flatMap((v) => [v, v, v]),
      3,
    );
    attr("skinWeight", data.factors, 4);
    g.setAttribute("skinIndex", new T.Uint16BufferAttribute(data.skin, 4));
    g.setIndex(data.groups.flat());
    let start = 0;
    data.groups.forEach((group, i) => {
      g.addGroup(start, group.length, i);
      start += group.length;
    });
    g.computeVertexNormals();
    const uv = [];
    for (let i = 0; i < data.pos.length; i += 3)
      uv.push(data.pos[i] + data.pos[i + 2] * 0.7, data.pos[i + 1]);
    attr("uv", uv, 2);
    const suit = new T.SkinnedMesh(g, options[index]);
    root.add(suit);
    suit.bind(skeleton, new T.Matrix4());
    suit.normalizeSkinWeights();
    suit.frustumCulled = false;
    suit.castShadow = suit.receiveShadow = true;
  }
}
