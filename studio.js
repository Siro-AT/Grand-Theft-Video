import { hardwood, lounge, foliage, weave } from "./materials";
import * as T from "three";
import {
  V,
  pi,
  obstacles,
  rand,
  put,
  group,
  mat,
  mesh,
  box,
  tube,
  oval,
  rod,
  paint,
  fabric,
  panel,
  label,
  contact,
} from "./primitives";
const black = mat(0x19191b),
  steel = mat(0x47474a, { metalness: 0.55 }),
  wood = hardwood(),
  white = mat(0xfff6e8),
  gold = mat(0xd58637),
  lit = (color) => new T.MeshBasicMaterial({ color });
function plant(p, x, z, k) {
  let g = group(p, x, 0, z);
  g.scale.setScalar(k);
  solid(x, z, 0.44 * k, 0.44 * k, 0.6 * k);
  contact(g, 0, 0, 0, 0.98, 0.98);
  tube(g, fabric(0xc59370), 0, 0.227, 0, 0.24, 0.45, 0.17);
  tube(g, black, 0, 0.45, 0, 0.22, 0.02);
  for (let i = 0; i < 28; i++) {
    let ang = i * 2.4,
      H = 0.72 + rand() * 0.96,
      R = 0.12 + rand() * 0.36,
      X = Math.sin(ang) * R,
      Z = Math.cos(ang) * R;
    rod(g, 0x596236, [0, 0.44, 0], [X, H, Z], 0.008);
    const blade = new T.PlaneGeometry(1, 1, 6, 16),
      v = blade.attributes.position;
    for (let j = 0; j < v.count; j++) {
      const t = v.getY(j) + 0.5,
        u = v.getX(j) * 2;
      v.setXYZ(
        j,
        0.084 * u * Math.sin(pi * t) ** 0.83,
        0.47 * t,
        0.038 * Math.abs(u) * Math.sin(pi * t) -
          0.19 * t * t +
          0.01 * Math.sin(16 * t) * u,
      );
    }
    blade.computeVertexNormals();
    let leaf = mesh(
      g,
      blade,
      mat([0x446a2d, 0x203e23, 0x668645][i % 3], {
        side: T.DoubleSide,
        roughness: 0.43,
      }),
      X,
      H,
      Z,
    );
    leaf.rotation.order = "YXZ";
    leaf.rotation.y = ang;
    leaf.rotation.x = 0.49 + rand() * 1.12;
  }
}
function solid(x, z, w, d, h = 1, y = 0) {
  obstacles.push(
    new T.Box3(
      new V(x - w / 2, y, z - d / 2),
      new V(x + w / 2, y + h, z + d / 2),
    ),
  );
}
function table(p, x, z, w, d, h) {
  solid(x, z, w, d, h);
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      contact(p, x + i * (w / 2 - 0.12), 0, z + j * (d / 2 - 0.08), 0.37, 0.37);
  contact(p, x, 0, z, w * 1.56, d * 1.9);
  box(p, wood, x, h - 0.035, z, w, 0.07, d, 0.016);
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      box(
        p,
        steel,
        x + i * (w / 2 - 0.12),
        h / 2 - 0.036,
        z + j * (d / 2 - 0.08),
        0.06,
        h - 0.071,
        0.06,
      );
}
function bend(p, m, points, r) {
  const path = new T.CatmullRomCurve3(points.map((a) => new V(...a)));
  return mesh(p, new T.TubeGeometry(path, 24, r, 8), m);
}
export function rig(p, x, y, z) {
  const g = group(p, x, y, z),
    anodized = mat(0x37383b, { metalness: 0.48, roughness: 0.31 }),
    red = mat(0xd6442d);
  box(g, black, 0, 0.117, 0, 0.204, 0.156, 0.162, 0.024);
  box(g, steel, 0, 0.034, -0.01, 0.196, 0.026, 0.188, 0.005);
  box(g, anodized, 0, 0.123, 0.093, 0.132, 0.125, 0.054, 0.009);
  for (let i = 0; i < 8; i++)
    box(g, black, 0, 0.08 + i * 0.011, 0.12, 0.099, 0.005, 0.006, 0.002);
  const barrel = (m, z, r, d) =>
    (tube(g, m, 0, 0.115, z, r, d, r, 64).rotation.x = pi / 2);
  barrel(steel, -0.093, 0.071, 0.033);
  barrel(black, -0.191, 0.067, 0.178);
  for (const z of [-0.135, -0.217]) {
    for (let i = 0; i < 11; i++)
      barrel(
        i % 2 ? black : anodized,
        z + i * 0.004,
        0.076 - (i % 2) * 0.002,
        0.004,
      );
  }
  barrel(red, -0.247, 0.069, 0.006);
  barrel(anodized, -0.273, 0.081, 0.037);
  barrel(black, -0.293, 0.073, 0.005);
  barrel(
    mat(0x264955, { roughness: 0.08, metalness: 0.68 }),
    -0.296,
    0.054,
    0.003,
  );
  barrel(black, -0.299, 0.03, 0.004);
  oval(g, lit(0x99bebe), 0.021, 0.142, -0.299, 0.014, 0.004, 0.001).rotation.z =
    -0.6;
  for (let i of [-1, 1]) {
    tube(g, steel, i * 0.061, 0.014, -0.055, 0.009, 0.4).rotation.x = pi / 2;
    box(g, anodized, i * 0.112, 0.12, 0, 0.019, 0.19, 0.127, 0.006);
    for (let j = 0; j < 7; j++) {
      tube(
        g,
        black,
        i * 0.122,
        0.057 + j * 0.022,
        0.035,
        0.007,
        0.002,
      ).rotation.z = pi / 2;
      box(g, black, i * 0.122, 0.055 + j * 0.014, -0.024, 0.003, 0.006, 0.058);
    }
    rod(g, steel, [i * 0.115, 0.105, 0], [i * 0.154, 0.105, 0], 0.022);
    rod(
      g,
      black,
      [i * 0.155, 0.046, 0.017],
      [i * 0.155, 0.159, -0.012],
      0.024,
      0.019,
    );
    tube(g, red, i * 0.155, 0.161, -0.012, 0.013, 0.008);
  }
  box(g, steel, 0, 0.209, 0, 0.24, 0.018, 0.128, 0.004);
  for (let i = -5; i <= 5; i++)
    tube(g, black, i * 0.02, 0.219, 0.045, 0.006, 0.002);
  bend(
    g,
    anodized,
    [
      [0, 0.211, 0.046],
      [0, 0.25, 0.041],
      [0, 0.251, -0.11],
      [0, 0.211, -0.109],
    ],
    0.012,
  );
  bend(
    g,
    black,
    [
      [0.114, 0.167, 0],
      [0.176, 0.224, 0],
      [0.151, 0.322, -0.01],
      [0.086, 0.329, -0.014],
    ],
    0.004,
  );
  tube(g, steel, 0, 0.266, 0, 0.012, 0.046);
  const lcd = group(g, 0, 0.336, 0);
  lcd.rotation.x = -0.19;
  box(lcd, black, 0, 0, 0, 0.19, 0.111, 0.029, 0.008);
  for (let i = -4; i <= 4; i++)
    box(lcd, anodized, i * 0.015, 0, -0.015, 0.007, 0.078, 0.006, 0.001);
  box(lcd, black, 0, 0, -0.02, 0.089, 0.03, 0.007);
  label(lcd, "8501  /  CINE", 0, 0, -0.024, 0.073, 0.013).rotation.y = pi;
  box(lcd, lit(0x264051), 0, 0, 0.015, 0.17, 0.091, 0.002);
  label(lcd, "STBY     4K", 0, 0.031, 0.017, 0.106, 0.014);
  return g;
}
function taskChair(chair) {
  contact(chair, 0, 0, 0, 1.22, 1.22);
  tube(chair, black, 0, 0.233, 0, 0.041, 0.219, 0.052);
  tube(chair, steel, 0, 0.37, 0, 0.029, 0.16);
  for (let i = 0; i < 5; i++) {
    const spoke = group(chair);
    spoke.rotation.y = (i * 2 * pi) / 5;
    rod(spoke, steel, [0, 0.15, 0], [0, 0.078, 0.323], 0.034, 0.018);
    tube(spoke, black, 0, 0.067, 0.324, 0.023, 0.052);
    for (const k of [-1, 1])
      tube(spoke, black, k * 0.018, 0.034, 0.338, 0.034, 0.018).rotation.z =
        pi / 2;
  }
  box(chair, black, 0, 0.432, 0, 0.45, 0.071, 0.419, 0.03);
  box(
    chair,
    weave(fabric(0x393e41), 5, 6),
    0,
    0.498,
    0,
    0.549,
    0.114,
    0.53,
    0.056,
  );
  const net = paint(16, 16, (c) => {
    c.fillStyle = "#504d4b";
    c.fillRect(0, 0, 16, 16);
    c.clearRect(4, 3, 8, 10);
  });
  net.repeat.set(78, 93);
  const surface = new T.PlaneGeometry(1, 1, 32, 32),
    pos = surface.attributes.position;
  const back = (u, v) => [
    u * (0.275 - 0.043 * Math.sin(pi * v) - 0.024 * v),
    0.55 + 0.659 * v - 0.037 * u * u * (2 * v - 1) ** 5,
    0.224 + 0.121 * v - 0.067 * Math.sin(2 * pi * v) - 0.068 * u * u,
  ];
  for (let i = 0; i < pos.count; i++)
    pos.setXYZ(i, ...back(2 * pos.getX(i), pos.getY(i) + 0.5));
  surface.computeVertexNormals();
  mesh(
    chair,
    surface,
    mat(0xffffff, { map: net, alphaTest: 0.49, side: T.DoubleSide }),
  );
  for (const k of [-1, 1]) {
    const steps = Array.from({ length: 13 }, (_, j) => j / 12);
    bend(
      chair,
      black,
      steps.map((v) => back(k, v)),
      0.018,
    );
    bend(
      chair,
      black,
      steps.map((u) => back(u * 2 - 1, (k + 1) / 2)),
      0.018,
    );
    bend(
      chair,
      steel,
      [
        [0, 0.43, 0.09],
        [0, 0.46, 0.303],
        [k * 0.051, 0.706, 0.296],
        [k * 0.208, 0.937, 0.303],
      ],
      0.021,
    );
    bend(
      chair,
      black,
      [
        [k * 0.174, 0.44, 0],
        [k * 0.297, 0.478, 0],
        [k * 0.3, 0.692, 0],
      ],
      0.02,
    );
    box(chair, black, k * 0.3, 0.716, -0.032, 0.073, 0.044, 0.268, 0.021);
  }
  rod(chair, steel, [0, 0.401, 0], [0.314, 0.403, 0.053], 0.009);
  oval(chair, black, 0.311, 0.403, 0.053, 0.04, 0.016, 0.026);
}

export const softboxes = [];
function stand(p, x, z, ang) {
  let g = group(p, x, 0, z);
  g.rotation.y = ang;
  solid(x, z, 0.45, 0.45, 2.4);
  for (let i = 0; i < 3; i++)
    rod(
      g,
      black,
      [0, 0.34, 0],
      [Math.cos(i * 2.09) * 0.43, 0.01, Math.sin(i * 2.09) * 0.43],
      0.015,
    );
  tube(g, steel, 0, 1, 0, 0.016, 2);
  tube(g, black, 0, 0.68, 0, 0.026, 1.1);
  let head = group(g, 0, 2.04, 0);
  head.rotation.x = 0.37;
  softboxes.push(
    new T.Sphere(
      new V(x + 0.15 * Math.sin(ang), 1.98, z + 0.15 * Math.cos(ang)),
      0.69,
    ),
  );
  tube(head, black, 0, 0, 0, 0.546, 0.4, 0.14, 8).rotation.x = pi / 2;
  // Hinged yoke, tightening handles and individually braced legs.
  for (const height of [0.33, 1.19, 1.68]) {
    tube(g, black, 0, height, 0, 0.039, 0.08);
    rod(g, steel, [0, height, 0], [0.069, height, 0], 0.008);
    box(g, black, 0.074, height, 0, 0.019, 0.052, 0.025, 0.007);
  }
  for (let i = 0; i < 3; i++) {
    const dx = Math.cos(i * 2.09),
      dz = Math.sin(i * 2.09);
    rod(g, steel, [0, 0.12, 0], [dx * 0.224, 0.169, dz * 0.224], 0.007);
    oval(g, black, dx * 0.425, 0.019, dz * 0.425, 0.03, 0.021, 0.03);
  }
  box(head, black, 0, 0, -0.294, 0.188, 0.18, 0.218, 0.019);
  for (let i = -4; i <= 4; i++)
    box(head, steel, 0, i * 0.015, -0.407, 0.145, 0.007, 0.012);
  for (const side of [-1, 1]) {
    rod(
      head,
      steel,
      [side * 0.113, 0, -0.29],
      [side * 0.113, -0.27, -0.29],
      0.018,
    );
    tube(head, black, side * 0.117, 0, -0.29, 0.041, 0.046).rotation.z = pi / 2;
  }
  rod(head, black, [-0.12, -0.27, -0.29], [0.12, -0.27, -0.29], 0.017);
  const wire = new T.CatmullRomCurve3(
    [
      [0, 1.99, -0.37],
      [-0.12, 1.44, -0.22],
      [-0.053, 1, -0.04],
      [0.062, 0.45, -0.03],
      [0.13, 0.025, 0.083],
      [0.36, 0.012, 0.22],
      [0.55, 0.012, 0],
      [0.26, 0.012, -0.29],
      [0.012, 0.013, -0.13],
      [0.16, 0.014, 0.1],
    ].map((q) => new V(...q)),
  );
  mesh(g, new T.TubeGeometry(wire, 68, 0.006, 6), black);
  const diffuser = lit(new T.Color(2.5, 2.38, 2.17));
  tube(head, diffuser, 0, 0, 0.207, 0.506, 0.018, 0.506, 8).rotation.x = pi / 2;
  contact(g, 0, 0, 0, 1, 1);
}
function lens(p) {
  let g = group(p, 2, 0.92, 0.35);
  contact(g, 0, 0, 0, 0.47, 0.47);
  for (let [y, h, r, m] of [
    [0.025, 0.05, 0.101, steel],
    [0.151, 0.21, 0.119, black],
    [0.07, 0.009, 0.121, gold],
    [0.109, 0.051, 0.125, steel],
    [0.225, 0.057, 0.127, steel],
    [0.265, 0.023, 0.13, black],
    [0.28, 0.006, 0.126, gold],
  ]) {
    tube(g, m, 0, y, 0, r, h, r, 64);
  }
  let map = paint(2048, 128, (a) => {
    a.fillStyle = "#17171b";
    a.fillRect(0, 0, 2048, 128);
    a.font = "bold 49px Arial";
    for (let i = 0; i < 4; i++) {
      a.fillStyle = "#ffae48";
      a.fillText("85", 512 * i + 16, 80);
      a.fillStyle = "white";
      a.fillText("CINE   T1.5", 512 * i + 110, 80);
    }
  });
  mesh(
    g,
    new T.CylinderGeometry(0.121, 0.121, 0.049, 96, 1, true),
    mat(0xffffff, { map }),
    0,
    0.163,
    0,
  );
  const scale = paint(2048, 96, (a) => {
    a.fillStyle = "#242528";
    a.fillRect(0, 0, 2048, 96);
    a.font = "bold 34px monospace";
    for (let i = 0; i < 160; i++) {
      const x = i * 12.8;
      a.fillStyle = i % 5 ? "#b9b8ae" : "#ffb357";
      a.fillRect(x, 0, 2, i % 5 ? 16 : 37);
      if (i % 5 === 0)
        a.fillText(
          ["∞", "10", "5", "3", "2", "1.5", "1.2", "1"][(i / 5) % 8],
          x,
          76,
        );
    }
  });
  mesh(
    g,
    new T.CylinderGeometry(0.123, 0.123, 0.028, 96, 1, true),
    mat(0xffffff, { map: scale }),
    0,
    0.051,
    0,
  );
  let rib = paint(1024, 64, (a) => {
    for (let i = 0; i < 1024; i++) {
      a.fillStyle = ["#191a20", "#3b3c40", "#545459", "#272729"][i % 4];
      a.fillRect(i, 0, 1, 64);
    }
  });
  for (let y of [0.109, 0.225])
    tube(g, mat(0xffffff, { map: rib }), 0, y, 0, 0.128, 0.052, 0.128, 96);
  for (let i = 0; i < 5; i++)
    tube(
      g,
      i % 2 ? steel : black,
      0,
      0.285 + i * 0.002,
      0,
      0.12 - i * 0.011,
      0.002,
      0.12 - i * 0.011,
      64,
    );
  let glass = paint(256, 256, (a) => {
    let v = a.createRadialGradient(85, 71, 0, 128, 128, 135);
    ["#d7f4ff", "#668e99", "#18243f", "#060814", "#523052", "#0b1521"].forEach(
      (c, i) => v.addColorStop(i / 5, c),
    );
    a.fillStyle = v;
    a.fillRect(0, 0, 256, 256);
    a.fillStyle = "#ffffff88";
    a.fillRect(71, 45, 46, 16);
  });
  let front = oval(
    g,
    mat(0x394467, {
      metalness: 0.78,
      roughness: 0.11,
      envMapIntensity: 3.3,
      emissive: 0x8982cc,
      emissiveMap: glass,
    }),
    0,
    0.293,
    0,
    0.074,
    0.012,
    0.074,
  );
  front.rotation.y = 0.4;
  return g;
}
export function studio(s) {
  s.background = new T.Color(0xe4cdb0);
  s.add(new T.HemisphereLight(0xdce9ff, 0xc3a3a1, 0.32));
  let sun = put(s, new T.DirectionalLight(0xffdfad, 3.8), 6, 2.45, 1.65);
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
  const wall = fabric(0xfff5e6);
  box(s, hardwood(true), 0, -0.06, 0, 8, 0.12, 7);
  for (let i of [-1, 1]) {
    box(s, wall, i * 4.06, 1.6, 0, 0.12, 3.2, 7).castShadow = false;
    box(s, white, i * 3.98, 0.058, 0, 0.04, 0.116, 7);
    box(s, wall, i * 2.35, 1.6, 3.56, 3.3, 3.2, 0.12).castShadow = false;
    solid(i * 2.35, 3.54, 3.3, 0.1, 3);
    box(s, wood, i * 0.7, 1.2, 3.46, 0.09, 2.4, 0.15);
  }
  box(s, wall, 0, 1.6, -3.56, 8, 3.2, 0.12);
  box(s, wall, 0, 2.8, 3.56, 1.4, 0.8, 0.12);
  box(s, wall, 0, 3.25, 0, 8, 0.1, 7).castShadow = false;
  box(s, wood, 0, -0.05, 3.87, 1.5, 0.1, 0.76);
  box(s, wall, 0, 1.6, 4.27, 1.6, 3.2, 0.1).castShadow = false;
  for (let i of [-1, 1])
    box(s, wall, i * 0.76, 1.6, 3.9, 0.12, 3.2, 0.8).castShadow = false;
  // rear acoustic wall
  box(s, black, -1.62, 1.59, -3.46, 4.76, 3.18, 0.06);
  for (let i = 0; i < 59; i++)
    box(s, wood, -3.955 + i * 0.08, 1.59, -3.39, 0.057, 3.18, 0.09, 0.005);
  label(s, "STUDIO 8501", -1.42, 2.32, -3.325, 2.34, 0.34);
  box(s, lit(0xffce88), -1.62, 3.1, -3.31, 4.74, 0.026, 0.03);
  put(s, new T.PointLight(0xffae69, 1.65, 3), -1.4, 2.65, -2.81);
  table(s, -1.43, -2.83, 2.68, 0.87, 0.78);
  const scopes = paint(768, 416, (a) => {
    a.fillStyle = "#10141c";
    a.fillRect(0, 0, 768, 416);
    a.font = "16px monospace";
    a.fillStyle = "#b9ccdb";
    a.fillText(
      "8501    /    COLOR      •      RGB PARADE                     UHD    25p",
      12,
      25,
    );
    for (let i = 0; i < 10; i++) {
      a.fillStyle = "#33404d";
      a.fillRect(10, 45 + i * 21, 748, 1);
    }
    for (let i = 0; i < 3; i++) {
      a.fillStyle = ["#ff705e45", "#6df59945", "#5ec2ff45"][i];
      for (let j = 0; j < 11000; j++) {
        let x = rand() * 235;
        a.fillRect(
          15 + 248 * i + x,
          95 +
            27 * i +
            22 * Math.cos(x * 0.037) +
            38 * rand() +
            37 * Math.sin(x * 0.17) * rand(),
          1.7,
          1.7,
        );
      }
    }
    for (let x = 112; x <= 680; x += 182) {
      for (let j = 0; j < 120; j++) {
        a.fillStyle = "hsl(" + j * 3 + " 66% 57%)";
        a.beginPath();
        a.moveTo(x, 333);
        a.arc(x, 333, 55, (j * pi) / 60, ((j + 1) * pi) / 60 + 0.01);
        a.fill();
      }
      a.fillStyle = "#20272d";
      a.beginPath();
      a.arc(x, 333, 48, 0, 7);
      a.fill();
      a.fillStyle = "#fff";
      a.fillRect(x - 2, 331, 5, 5);
    }
  });
  const screen = paint(768, 416, (a) => {
    a.fillStyle = "#18212e";
    a.fillRect(0, 0, 768, 416);
    let sky = a.createLinearGradient(0, 0, 0, 234);
    sky.addColorStop(0, "#416c83");
    sky.addColorStop(1, "#ffb16b");
    a.fillStyle = sky;
    a.fillRect(215, 20, 395, 210);
    for (let i = 0; i < 4; i++) {
      a.fillStyle = ["#a96a5e", "#653e48", "#334152", "#152935"][i];
      for (let x = 0; x < 395; x++) {
        let y = 116 + i * 25 + Math.cos(x * 0.033 + i) * 18 + rand() * 6;
        a.fillRect(215 + x, y, 1, 232 - y);
      }
    }
    for (let i = 0; i < 120; i++) {
      a.fillStyle = ["#4881ad", "#64ba9b", "#ab87bc"][i % 3];
      a.fillRect(
        rand() * 700,
        262 + Math.floor(rand() * 7) * 20,
        rand() * 82,
        15,
      );
    }
    for (let i = 0; i < 10; i++) {
      a.fillStyle = "#566476";
      a.fillRect(15, 24 + i * 20, rand() * 174, 9);
    }
  });
  for (let i of [-1, 1]) {
    let g = group(s, -1.43 + i * 0.51, 0.78, -2.97);
    g.rotation.y = -i * 0.16;
    box(g, black, 0, 0.17, 0, 0.065, 0.34, 0.07);
    box(g, black, 0, 0.015, 0, 0.33, 0.03, 0.21, 0.01);
    box(g, black, 0, 0.415, 0, 1, 0.56, 0.052, 0.024);
    panel(g, i === 1 ? scopes : screen, 0, 0.415, 0.029, 0.97, 0.526);
    put(
      g,
      new T.PointLight(i === 1 ? 0x849fff : 0x68bbff, 0.36, 1.45),
      0,
      0.41,
      0.19,
    );
    for (const [y, r] of [
      [0.154, 0.071],
      [0.324, 0.034],
    ]) {
      mesh(g, new T.TorusGeometry(r, 0.008, 8, 40), steel, i * 0.663, y, 0.143);
      oval(g, black, i * 0.663, y, 0.143, r * 0.44, 0.44 * r, 0.015);
    }
    oval(g, lit(0xa6ffba), i * 0.663, 0.044, 0.127, 0.005, 0.005, 0.003);
    box(g, black, i * 0.663, 0.207, 0, 0.21, 0.414, 0.25, 0.022);
    for (let j of [0, 1])
      tube(
        g,
        j ? steel : 0xb8a68d,
        i * 0.663,
        0.154 + j * 0.17,
        0.127,
        0.077 - j * 0.04,
        0.025,
      ).rotation.x = pi / 2;
  }
  box(s, black, -1.4, 0.8, -2.54, 0.56, 0.035, 0.18, 0.011);
  const keys = new T.InstancedMesh(
    new T.BoxGeometry(0.033, 0.011, 0.029),
    steel,
    56,
  );
  for (let i = 0; i < 56; i++)
    keys.setMatrixAt(
      i,
      new T.Matrix4().makeTranslation(
        -1.64 + (i % 14) * 0.037,
        0.821,
        -2.6 + Math.floor(i / 14) * 0.04,
      ),
    );
  s.add(keys);
  oval(s, black, -0.96, 0.795, -2.52, 0.045, 0.03, 0.073);
  const mug = group(s, -0.56, 0.78, -2.62);
  contact(mug, 0, 0, 0, 0.23, 0.23);
  tube(mug, white, 0, 0.058, 0, 0.051, 0.116, 0.044);
  tube(mug, 0x331809, 0, 0.117, 0, 0.045, 0.002);
  mesh(mug, new T.TorusGeometry(0.034, 0.007, 10, 26), white, 0.05, 0.062, 0);
  label(mug, "8501", 0, 0.06, 0.052, 0.059, 0.02, "#161611");
  for (const side of [-1, 1]) {
    const x = -1.43 + side * 0.51;
    const path = new T.CatmullRomCurve3([
      new V(x, 1.13, -3.02),
      new V(x + 0.12, 0.8, -3.17),
      new V(x, 0.69, -3.3),
      new V(x - 0.23, 0.22, -3.16),
      new V(-1.5, 0.04, -3.04),
    ]);
    mesh(s, new T.TubeGeometry(path, 34, 0.009, 7, false), black);
  }
  let chair = group(s, -1.87, 0, -1.86);
  chair.rotation.y = 0.4;
  solid(-1.87, -1.86, 0.55, 0.55, 1.19);
  taskChair(chair);
  // lounge
  const couch = group(s, -3.37, 0, 0.73);
  solid(-3.37, 0.73, 1.2, 2.85, 1);
  contact(couch, 0, 0.022, 0, 2, 4.25);
  lounge(couch);
  box(
    s,
    weave(fabric(0xc2ac92, 8), 8, 12),
    -2.37,
    0.009,
    0.78,
    2.29,
    0.016,
    3.24,
  );
  for (let i = 0; i < 7; i++)
    box(s, 0x816954, -1.33 - i * 0.064, 0.019, 0.78, 0.014, 0.002, 3.21);
  let art = group(s, -3.96, 2, 0.69);
  art.rotation.y = pi / 2;
  for (let i of [-1, 1]) {
    box(art, black, i * 0.55, 0, 0, 0.92, 1.22, 0.04);
    panel(
      art,
      paint(320, 420, (a) => {
        a.fillStyle = "#f6ead7";
        a.fillRect(0, 0, 320, 420);
        a.fillStyle = i > 0 ? "#b64f25" : "#27483c";
        a.beginPath();
        a.arc(160, 168, 113, 0, 7);
        a.fill();
        a.fillStyle = "#252521";
        for (let j = 0; j < 13; j++) a.fillRect(42, 192 + j * 13, 236, 8);
        a.font = "bold 17px Arial";
        a.fillText(i > 0 ? "KINO  /  08" : "GRAZ  /  01", 44, 389);
      }),
      i * 0.55,
      0,
      0.022,
      0.86,
      1.16,
    );
  }

  plant(s, -3.35, 2.87, 0.92);
  // drapes
  function curtain(x, z, w, ang) {
    let g = group(s, x, 0, z);
    g.rotation.y = ang;
    let geo = new T.PlaneGeometry(w, 3.15, Math.ceil(w * 42), 10),
      a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) {
      let X = a.getX(i),
        Y = a.getY(i);
      a.setZ(
        i,
        0.082 * Math.sin(X * 24 + Y * 0.23) +
          0.026 * Math.cos(X * 48) +
          0.018 * Math.sin(X * 7),
      );
    }
    geo.computeVertexNormals();
    let cloth = weave(fabric(0xf7e5cd, 5), 14, 14);
    cloth.side = T.DoubleSide;
    mesh(g, geo, cloth, 0, 1.59, 0).castShadow = false;
  }
  curtain(2.61, -2.74, 2.78, 0);
  solid(2.61, -2.74, 2.78, 0.18, 3);
  curtain(3.74, -1.78, 2.04, -pi / 2);
  curtain(3.74, 2.82, 1.34, -pi / 2);
  for (const [x, z, k] of [
    [3.1, -1.93, 1.15],
    [-3.34, -1.46, 1.06],
  ]) {
    const g = group(s, x, 0, z);
    g.scale.setScalar(k);
    foliage(g);
    solid(x, z, 0.58, 0.58, 1);
    contact(g, 0, 0, 0, 1.1, 1.1);
  }
  stove(s);
  solid(3.12, 2.8, 0.73, 0.73, 3);
  table(s, 2, 0.35, 1.55, 1.06, 0.92);
  stand(s, 1.04, -0.94, 0.76);
  stand(s, 3.24, 0.89, -1.93);
  box(
    s,
    fabric(0x312f30),
    1.04,
    1.26,
    -0.94,
    0.53,
    0.63,
    0.033,
    0.014,
  ).rotation.y = 0.76;
  table(s, 0.31, -2.04, 0.98, 0.62, 0.84);
  let camera = rig(s, 0.31, 0.84, -2.04);
  camera.rotation.y = -0.83;
  camera.traverse((o) => (o.castShadow = false));
  contact(s, 0.31, 0.84, -2.04, 0.65, 0.59);
  // Moulded transport case, rubber gasket, handle and recessed catches.
  const kit = group(s, 2.47, 0.92, 0.16);
  kit.rotation.y = -0.23;
  contact(kit, 0, 0, 0, 0.7, 0.52);
  box(kit, black, 0, 0.082, 0, 0.44, 0.155, 0.31, 0.027);
  box(kit, steel, 0, 0.113, 0, 0.449, 0.014, 0.316, 0.006);
  for (const i of [-1, 1]) {
    for (const j of [1, 2])
      box(kit, black, i * j * 0.083, 0.092, 0, 0.017, 0.155, 0.323, 0.008);
    box(kit, steel, i * 0.119, 0.099, 0.163, 0.053, 0.08, 0.019, 0.008);
    box(kit, black, i * 0.119, 0.096, 0.176, 0.04, 0.055, 0.011, 0.003);
    rod(kit, black, [i * 0.069, 0.072, 0.15], [i * 0.069, 0.072, 0.202], 0.011);
  }
  rod(kit, steel, [-0.07, 0.072, 0.202], [0.07, 0.072, 0.202], 0.014);
  box(kit, gold, 0, 0.161, 0, 0.12, 0.004, 0.046);
  label(
    kit,
    "GTV   /   01",
    0,
    0.164,
    0.003,
    0.104,
    0.022,
    "#1b1916",
  ).rotation.x = -pi / 2;
  tube(s, black, 1.56, 0.946, 0.58, 0.112, 0.05);
  label(s, "8501   /   OPTICS", 2, 0.883, 0.884, 0.365, 0.055);
  for (let i of [-1, 1]) {
    box(s, black, i * 1.95, 3.12, 0, 0.055, 0.06, 6.7);
    for (let j = -2; j <= 2; j += 2) {
      tube(s, black, i * 1.95, 2.98, j, 0.077, 0.24);
      tube(s, lit(0xffe0ac), i * 1.95, 2.855, j, 0.069, 0.012);
    }
  }
  put(s, new T.PointLight(0xfff7f0, 3.1, 4), 2, 2.35, 0.61);
  put(s, new T.PointLight(0xffcd94, 1.8, 3), -2.6, 2.25, 1.4);
  return { camera, target: lens(s) };
}
function stove(s) {
  const g = group(s, 3.12, 0, 2.8);
  g.rotation.y = -2.21;
  const iron = mat(0x28272a, { roughness: 0.52, metalness: 0.34 });
  contact(g, 0, 0, 0, 1.36, 1.36);
  tube(g, steel, 0, 0.009, 0, 0.434, 0.018);
  tube(g, black, 0, 0.135, 0, 0.248, 0.232, 0.28);
  tube(g, iron, 0, 0.68, 0, 0.319, 0.887);
  for (const y of [0.23, 1.133]) tube(g, black, 0, y, 0, 0.326, 0.032);
  tube(g, iron, 0, 2.13, 0, 0.093, 2.1);
  for (const y of [1.168, 1.82, 2.56, 3.03])
    tube(g, black, 0, y, 0, 0.102, 0.049);
  // Wrap a continuous glazed door around the cast iron shell.
  const pane = (m, r, h, a) =>
    mesh(
      g,
      new T.CylinderGeometry(r, r, h, 40, 1, true, -a / 2, a),
      m,
      0,
      0.696,
      0,
    );
  pane(black, 0.322, 0.68, 1.75);
  pane(steel, 0.325, 0.598, 1.51);
  const glow = paint(512, 512, (c) => {
    const light = c.createRadialGradient(256, 425, 5, 256, 425, 285);
    light.addColorStop(0, "#e4772d");
    light.addColorStop(0.33, "#883020");
    light.addColorStop(1, "#15141a");
    c.fillStyle = light;
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 200; i++) {
      c.fillStyle = ["#311518", "#1c1114", "#ed6d27", "#ffb749"][i % 4];
      c.beginPath();
      c.ellipse(
        rand() * 512,
        410 + rand() * 107,
        rand() * (i % 4 < 2 ? 63 : 13),
        rand() * 10,
        rand() - 0.5,
        0,
        2 * pi,
      );
      c.fill();
    }
  });
  pane(new T.MeshBasicMaterial({ map: glow }), 0.327, 0.564, 1.42);
  bend(
    g,
    steel,
    [
      [0.228, 0.52, 0.233],
      [0.265, 0.55, 0.278],
      [0.265, 0.85, 0.278],
      [0.228, 0.88, 0.233],
    ],
    0.012,
  );
  tube(g, black, 0.265, 0.7, 0.278, 0.019, 0.212);
  for (let i = -6; i <= 6; i++) {
    const vent = group(g);
    vent.rotation.y = i * 0.093;
    box(vent, black, 0, 0.321, 0.319, 0.015, 0.057, 0.006, 0.003);
  }
}
