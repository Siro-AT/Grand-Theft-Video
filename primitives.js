import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export const V = T.Vector3,
  pi = Math.PI,
  obstacles = [],
  blockers = [];
let seed = 8501;
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function put(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
export function group(p, ...xyz) {
  return put(p, new T.Group(), ...xyz);
}
export function mat(color, opts = {}) {
  return new T.MeshStandardMaterial({ color, ...opts });
}
export function mesh(p, g, m, ...xyz) {
  let o = put(p, new T.Mesh(g, m.isMaterial ? m : mat(m)), ...xyz);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export function box(p, m, x, y, z, w, h, d, r = 0) {
  return mesh(
    p,
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
    m,
    x,
    y,
    z,
  );
}
export function tube(p, m, x, y, z, a, h, b = a, n = 32) {
  return mesh(p, new T.CylinderGeometry(a, b, h, n), m, x, y, z);
}
export function oval(p, m, x, y, z, w, h, d) {
  let o = mesh(p, new T.SphereGeometry(1, 24, 16), m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function rod(p, m, a, b, r, t = r) {
  let A = new V(...a),
    B = new V(...b),
    o = tube(
      p,
      m,
      ...A.clone().lerp(B, 0.5).toArray(),
      t,
      A.distanceTo(B),
      r,
      10,
    );
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), B.sub(A).normalize());
  return o;
}
export function paint(w, h, draw) {
  let el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d"), w, h);
  let tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}
export function fabric(col, size = 3) {
  let map = paint(256, 256, (a, w, h) => {
    a.fillStyle = "#eee";
    a.fillRect(0, 0, w, h);
    for (let i = 0; i < 32000; i++) {
      a.fillStyle = "rgba(40,25,10," + rand() * 0.075 + ")";
      a.fillRect(rand() * 256, rand() * 256, 1, 2);
    }
  });
  map.repeat.set(size, size);
  return mat(col, { map, roughness: 0.92 });
}
export function panel(p, map, x, y, z, w, h) {
  return put(
    p,
    new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true }),
    ),
    x,
    y,
    z,
  );
}
export function label(p, str, x, y, z, w, h, col = "#fff1d2") {
  return panel(
    p,
    paint(1024, 160, (a) => {
      a.font = "bold 124px Arial";
      a.textAlign = "center";
      a.fillStyle = col;
      a.fillText(str, 512, 125, 995);
    }),
    x,
    y,
    z,
    w,
    h,
  );
}
const shade = paint(128, 128, (a) => {
  let g = a.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#2c1201bb");
  g.addColorStop(0.55, "#30170555");
  g.addColorStop(1, "#30170500");
  a.fillStyle = g;
  a.fillRect(0, 0, 128, 128);
});
export function contact(p, x, y, z, w, d) {
  let o = panel(p, shade, x, y + 0.003, z, w, d);
  o.rotation.x = -pi / 2;
  o.material.depthWrite = false;
  return o;
}
