import * as T from "three";
import url from "./assets/skin.jpg?inline";
const map = await new T.TextureLoader().loadAsync(url);
map.colorSpace = T.SRGBColorSpace;
map.anisotropy = 4;

// Landmark projection in bind space. Coordinates on the 400-unit scan atlas.
const vertical = [
  [1.548, 309],
  [1.592, 236],
  [1.628, 187],
  [1.65, 164],
  [1.693, 119],
  [1.71, 103],
  [1.754, 60],
  [1.806, 12],
];
function row(y) {
  for (let i = 1; i < vertical.length; i++) {
    const [top, b] = vertical[i],
      [bottom, a] = vertical[i - 1];
    if (y <= top) return T.MathUtils.mapLinear(y, bottom, top, a, b);
  }
  return 12;
}
export function complexion(g) {
  const pos = g.attributes.position,
    uv = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    if (y < 1.4) {
      // Sample a featureless neck patch across each hand.
      uv.push(
        0.09 + (Math.abs(x) - 0.51) * 0.65,
        0.18 + (y - 1) * 0.52 + z * 0.12,
      );
      continue;
    }
    const side = T.MathUtils.smoothstep(z, -0.136, -0.06);
    const u = x * (948 + side * 220);
    const back = T.MathUtils.smoothstep(z, -0.042, 0.045);
    uv.push(0.5 + u / 400, 1 - T.MathUtils.lerp(row(y), 316, back) / 400);
  }
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  return new T.MeshStandardMaterial({
    map,
    color: 0xfff3ec,
    roughness: 0.65,
    bumpMap: map,
    bumpScale: 0.00035,
    emissiveMap: map,
    emissive: 0xffe6da,
    emissiveIntensity: 0.115,
  });
}
