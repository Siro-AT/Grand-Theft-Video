import * as T from "three";
import { mesh, oval } from "./primitives";

// Guide curves in millimetres, relative to the eye line. Each column
// follows a lock from the hairline to the knot, or from cheek to jaw.
const scalp = [
  [
    [0, 62, -96],
    [27, 66, -89],
    [49, 59, -71],
    [62, 29, -58],
    [71, 18, -34],
    [74, -9, -18],
    [73, 6, 9],
    [62, -39, 40],
    [0, -54, 74],
  ],
  [
    [0, 84, -94],
    [32, 86, -85],
    [56, 78, -68],
    [72, 56, -48],
    [78, 39, -24],
    [80, 21, -4],
    [81, 13, 26],
    [69, -17, 65],
    [0, -34, 105],
  ],
  [
    [0, 114, -69],
    [33, 112, -61],
    [59, 99, -44],
    [74, 79, -19],
    [80, 61, 6],
    [82, 42, 29],
    [79, 28, 54],
    [63, 6, 87],
    [0, -5, 121],
  ],
  [
    [0, 132, -20],
    [32, 129, -15],
    [56, 114, 1],
    [72, 97, 23],
    [79, 77, 44],
    [79, 59, 64],
    [71, 46, 83],
    [53, 32, 104],
    [0, 30, 125],
  ],
  [
    [0, 134, 40],
    [27, 130, 45],
    [48, 121, 54],
    [61, 108, 66],
    [67, 94, 79],
    [64, 81, 91],
    [56, 72, 103],
    [37, 65, 115],
    [0, 63, 121],
  ],
  [
    [0, 112, 102],
    [15, 111, 102],
    [28, 108, 102],
    [37, 104, 104],
    [39, 100, 106],
    [33, 94, 107],
    [25, 90, 109],
    [14, 87, 111],
    [0, 84, 114],
  ],
];
const beard = [
  [
    [0, -73, -108],
    [18, -72, -102],
    [32, -64, -96],
    [44, -53, -87],
    [56, -41, -75],
    [64, -33, -56],
    [71, -20, -34],
    [73, -9, -19],
    [70, -22, -12],
  ],
  [
    [0, -93, -118],
    [20, -89, -114],
    [36, -79, -102],
    [48, -70, -94],
    [58, -61, -82],
    [66, -54, -64],
    [71, -45, -43],
    [74, -39, -24],
    [69, -44, -16],
  ],
  [
    [0, -126, -127],
    [22, -124, -123],
    [37, -117, -113],
    [50, -107, -100],
    [59, -98, -84],
    [64, -91, -67],
    [65, -84, -47],
    [62, -79, -30],
    [51, -78, -17],
  ],
  [
    [0, -150, -120],
    [18, -152, -116],
    [32, -148, -108],
    [43, -141, -95],
    [49, -135, -80],
    [51, -128, -65],
    [48, -120, -50],
    [40, -114, -37],
    [0, -109, -26],
  ],
  [
    [0, -163, -101],
    [15, -166, -100],
    [25, -163, -95],
    [32, -159, -88],
    [36, -154, -78],
    [35, -149, -68],
    [28, -145, -58],
    [19, -140, -51],
    [0, -138, -47],
  ],
];
const moustache = [
  [
    [0, -52, -114],
    [9, -50, -114],
    [18, -49, -106],
    [29, -54, -96],
  ],
  [
    [2, -58, -120],
    [13, -57, -117],
    [24, -58, -110],
    [34, -62, -102],
  ],
  [
    [6, -65, -121],
    [20, -66, -117],
    [31, -69, -109],
    [41, -76, -102],
  ],
  [
    [11, -69, -118],
    [26, -76, -115],
    [36, -82, -111],
    [45, -91, -100],
  ],
];
const curve = (points) =>
  new T.CatmullRomCurve3(points, false, "catmullrom", 0.45);
export function groom(head) {
  let seed = 8501;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const positions = [],
    colors = [],
    indices = [];
  // A recessed continuous undercoat keeps the background out of the gaps
  // between fine locks, especially around the ears and at the nape.
  function undercoat(guide, scalp) {
    const offset = positions.length / 3,
      width = 64,
      height = 20;
    for (let i = 0; i <= width; i++) {
      const path = guide(i / width);
      for (let j = 0; j <= height; j++) {
        const t = 0.045 + (0.925 * j) / height;
        const p = path.getPoint(t);
        p.lerp(new T.Vector3(0, scalp ? 49 : -100, scalp ? 4 : -68), 0.032);
        positions.push(p.x * 0.001, p.y * 0.001, p.z * 0.001);
        colors.push(...new T.Color(scalp ? 0x39251c : 0x432a20).toArray());
        const k = offset + i * (height + 1) + j;
        if (i && j)
          indices.push(
            k - height - 2,
            k - height - 1,
            k,
            k - height - 2,
            k,
            k - 1,
          );
      }
    }
  }
  function strip(pts, width, color) {
    let last = positions.length / 3;
    for (let i = 0; i < pts.length; i++) {
      const t = i / (pts.length - 1);
      const [p, across] = pts[i];
      const w = width * (0.13 + 0.87 * Math.sin(Math.PI * t) ** 0.48);
      for (const sign of [-1, 1]) {
        const v = p.clone().addScaledVector(across, w * sign);
        positions.push(v.x * 0.001, v.y * 0.001, v.z * 0.001);
        colors.push(
          ...color
            .clone()
            .multiplyScalar(0.58 + 0.42 * Math.sin(Math.PI * t))
            .toArray(),
        );
      }
      if (i) indices.push(last - 2, last - 1, last, last, last - 1, last + 1);
      last += 2;
    }
  }
  for (const side of [-1, 1]) {
    for (const [grid, n, amp] of [
      [scalp, 490, 1.1],
      [beard, 440, 2.1],
      [moustache, 140, 0.72],
    ]) {
      const rows = grid.map((row) =>
        curve(row.map(([x, y, z]) => new T.Vector3(x * side, y, z))),
      );
      const guide = (u) =>
        curve(rows.map((r) => r.getPoint(Math.min(1, Math.max(0, u)))));
      if (grid !== moustache) undercoat(guide, grid === scalp);
      for (let i = 0; i < n; i++) {
        const u = i / n,
          a = guide(u),
          b = guide(u + 0.001);
        const phase = random() * 6.28,
          lift = random() ** 4 * 3,
          fine = i % 3 !== 0;
        const length = grid === beard ? 0.89 + random() * 0.11 : 1;
        const pts = [];
        for (let j = 0; j <= 18; j++) {
          const t = (j / 18) * length;
          const p = a.getPoint(t),
            across = b.getPoint(t).sub(p).normalize();
          const normal = new T.Vector3()
            .crossVectors(a.getTangent(t), across)
            .normalize()
            .multiplyScalar(side);
          if (grid !== scalp) normal.negate();
          const bulge = Math.sin(t * Math.PI);
          const wave =
            amp * Math.sin(phase + t * 12) * 0.55 +
            amp * Math.sin(u * 83 + t * 9);
          p.addScaledVector(
            across,
            (wave + 2.6 * Math.sin(u * 19 + t * 7)) * bulge,
          );
          p.addScaledVector(
            normal,
            (wave * 0.7 + lift + 1.05 * Math.cos(u * 61 + t * 5)) * bulge,
          );
          if (grid !== scalp) p.y += Math.sin(phase) * 3;
          else p.y += Math.sin(phase) * 1.6;
          pts.push([p, across]);
        }
        const tint = new T.Color(
          grid === scalp ? 0x57392b : 0x603e2e,
        ).multiplyScalar(0.38 + random() ** 2 * 1.6);
        strip(pts, fine ? 0.42 : 2.4, tint);
      }
    }
  }
  const knot = new T.MeshStandardMaterial({ color: 0x35231c });
  oval(head, knot, 0, 0.115, 0.118, 0.053, 0.041, 0.045);
  for (let i = 0; i < 340; i++) {
    const a = i * 2.39996,
      r = 1 + random() * 0.13;
    const pts = [];
    for (let j = 0; j <= 18; j++) {
      const t = j / 18,
        b = a + t * 2.2,
        v = Math.PI * t;
      pts.push([
        new T.Vector3(
          55 * r * Math.sin(v) * Math.cos(b),
          116 + 44 * r * Math.sin(v) * Math.sin(b),
          118 - 47 * Math.cos(v) + 4 * Math.sin(5 * b),
        ),
        new T.Vector3(-Math.sin(b), Math.cos(b), 0),
      ]);
    }
    strip(pts, 1.35, new T.Color(0x56372a).multiplyScalar(0.4 + random()));
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  mesh(
    head,
    g,
    new T.MeshStandardMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      roughness: 0.82,
      emissive: 0x1e1009,
      emissiveIntensity: 0.55,
    }),
  );
}
