import { cinema } from "./cinema";
import { lighting } from "./lighting";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import * as T from "three";
const r = new T.WebGLRenderer({ antialias: true }),
  s = new T.Scene(),
  c = new T.PerspectiveCamera(60, innerWidth / innerHeight, 0.02, 40);
document.body.append(r.domElement);
r.setSize(innerWidth, innerHeight);
import { V, pi, obstacles } from "./primitives";
import { loadStudio, softboxes } from "./room";
const { camera: rig, target } = await loadStudio(s);
RectAreaLightUniformsLib.init();
lighting(s, r, true);
const render = cinema(r);
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
r.shadowMap.autoUpdate = false;
r.shadowMap.needsUpdate = true;
import { actor } from "./julian";
const julian = actor(s),
  player = julian.root,
  pos = player.position;
const hud = document.querySelector("#hud"),
  bar = document.querySelector("#bar"),
  mark = document.querySelector("#marker"),
  dialog = document.querySelector("#dialog");
const canvas = r.domElement,
  keys = new Set(),
  clamp = T.MathUtils.clamp;
let stage,
  yaw,
  pitch,
  mm,
  finder,
  mode,
  take,
  attempts,
  active = false,
  drag = false,
  prev,
  nearest;
const lensBounds = new T.Box3().setFromObject(target, true);
const aim = lensBounds.getCenter(new V());
const radius = (lensBounds.max.x - lensBounds.min.x) / 2;
const points = [
  new V(-1.06, 1.63, -2.72),
  new V(0.31, 1.37, -2.04),
  new V(aim.x, lensBounds.max.y + 0.08, aim.z),
];

const jobs = [
  "Briefing am Schnittplatz",
  "Kamerarig aufnehmen",
  "Objektiv im Raum",
  "Detail des Objektivs",
];
const stills = [];
function reset() {
  stills.length = 0;
  julian.resetPose();
  stage = attempts = yaw = 0;
  pitch = -0.149;
  mm = 35;
  finder = false;
  take = prev = null;
  mode = "";
  pos.set(-0.12, 0, 1.16);
  player.rotation.y = 0;
  s.add(rig);
  rig.position.set(0.31, 0.84, -2.04);
  rig.rotation.y = -0.83;
  dialog.innerHTML = "";
  keys.clear();
}
reset();
function resize() {
  r.setPixelRatio(
    Math.min(devicePixelRatio, 1600 / innerWidth, 1000 / innerHeight),
  );
  r.setSize(innerWidth, innerHeight);
  c.aspect = innerWidth / innerHeight;
}
resize();
window.onresize = () => {
  resize();
  viewKey = "";
  idle = false;
};
let captured = false;
function play() {
  mode = "";
  dialog.innerHTML = "";
  active = true;
  idle = false;
  viewKey = "";
  try {
    canvas.requestPointerLock()?.catch(() => {});
  } catch {}
}
function modal(type, title, copy, button) {
  mode = type;
  keys.clear();
  drag = active = false;
  captured = false;
  document.exitPointerLock?.();
  dialog.innerHTML = `<article><small>STUDIO 8501　 /　 ${type}</small><h1>${title}</h1>${copy}<button>${button}　↵</button>${type === "Pause" ? "<button>Neustart</button>" : ""}</article>`;
  dialog.querySelector("button").onclick = accept;
  if (type === "Pause")
    dialog.querySelector("button:last-child").onclick = () => {
      reset();
      play();
    };
}
function accept() {
  if (mode === "Briefing") stage = 1;
  if (mode === "Abschluss") reset();
  play();
}
function pause() {
  if (!active) return;
  take = null;
  modal(
    "Pause",
    "Drehpause",
    "<p>WASD bewegen · Maus umsehen · E interagieren<br>C Sucher · F Motiv anpeilen · R Aufnahme<br>Mausrad oder Q / X Brennweite ändern</p><p>Ohne Maussperre mit gedrückter Maustaste ziehen oder Pfeiltasten verwenden.</p>",
    "Weiter",
  );
}
document.onpointerlockchange = () => {
  const lost = captured && !document.pointerLockElement;
  captured = document.pointerLockElement === canvas;
  if (lost) pause();
};
window.onblur = () => {
  keys.clear();
  pause();
};
canvas.onmousedown = () => {
  if (!active) play();
  drag = true;
};
window.onmouseup = () => (drag = false);
window.onmousemove = (e) => {
  if (active && (document.pointerLockElement || drag)) {
    let sens = finder ? (0.0016 * 35) / mm : 0.0027;
    yaw -= e.movementX * sens;
    pitch = clamp(pitch - e.movementY * sens, -1.47, 1.2);
  }
};
window.onwheel = (e) => {
  if (active && finder)
    mm = clamp(mm * Math.pow(1.12, -Math.sign(e.deltaY)), 18, 200);
};
function interact() {
  if (!nearest) return;
  if (stage === 0)
    modal(
      "Briefing",
      "Das gute Glas",
      `<b>Neue Anfrage　 /　 Optik Leitner</b>
 <p>„Julian, bitte hochwertig. Am besten alles auf 85 mm. Aber man soll auch das ganze Studio sehen. Geht sich eh aus, oder?“</p>
 <p>Hol das Rig und filme das große Cine-Objektiv mit dem goldenen Ring auf dem Produkttisch.</p>
 <p><b>01</b>　Halbtotale mit Umgebung<br><b>02</b>　Detail mit der Gravur</p><p>Je mindestens 4 Sekunden ruhig halten. Die Brennweite bestimmst du.</p>`,
      "Auftrag annehmen",
    );
  else if (stage === 1) {
    stage = 2;
    julian.body.add(rig);
    rig.position.set(0, 0.121, -0.48);
    rig.rotation.y = 0;
  }
}
window.onkeydown = (e) => {
  keys.add(e.code);
  if (e.repeat) return;
  if (mode) {
    if (e.code === "Enter" || (mode === "Pause" && e.code === "Escape"))
      accept();
    return;
  }
  if (!active) {
    if (e.code === "Enter") play();
    return;
  }
  if (e.code === "Escape" || e.code === "KeyP") pause();
  if (e.code === "KeyE") interact();
  if (e.code === "KeyC" && stage >= 2 && !take) {
    finder = !finder;
    prev = null;
    player.rotation.y = yaw;
  }
  if (e.code === "KeyF" && finder && !take) {
    let d = aim.clone().sub(pos);
    d.y -= 1.69;
    yaw = Math.atan2(-d.x, -d.z);
    pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
  }
  if (e.code === "KeyR" && finder) {
    if (take) finish();
    else {
      attempts++;
      take = { start: performance.now(), samples: 0, bad: {}, distance: 0 };
      prev = null;
    }
  }
};
window.onkeyup = (e) => keys.delete(e.code);
const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
function move(dt) {
  const old = pos.clone();
  if (active) {
    yaw += axis("ArrowLeft", "ArrowRight") * dt * (finder ? 22 / mm : 1.8);
    pitch = clamp(
      pitch + axis("ArrowUp", "ArrowDown") * dt * (finder ? 18 / mm : 1.2),
      -1.47,
      1.2,
    );
    if (finder)
      mm = clamp(mm * Math.exp(axis("KeyX", "KeyQ") * dt * 0.93), 18, 200);
    let d = new V(axis("KeyD", "KeyA"), 0, axis("KeyS", "KeyW"))
      .normalize()
      .applyAxisAngle(new V(0, 1, 0), yaw);
    if (!finder && d.lengthSq()) {
      let delta = Math.atan2(-d.x, -d.z) - player.rotation.y;
      player.rotation.y +=
        Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-13 * dt));
    }
    pos.addScaledVector(d, dt * (finder ? 0.66 : 1.47));
    pos.x =
      pos.z > 3.15 ? clamp(pos.x, -0.37, 0.37) : clamp(pos.x, -3.54, 3.48);
    pos.z = clamp(pos.z, -3.02, Math.abs(pos.x) < 0.38 ? 3.88 : 3.15);
    for (let b of obstacles) {
      let dx = pos.x - clamp(pos.x, b.min.x, b.max.x),
        dz = pos.z - clamp(pos.z, b.min.z, b.max.z),
        l = Math.hypot(dx, dz);
      if (l && l < 0.297) {
        pos.x += dx * (0.297 / l - 1);
        pos.z += dz * (0.297 / l - 1);
      }
    }
  }
  const dist = old.distanceTo(pos);
  if (take) take.distance += dist;
  julian.pose(dist, dt, stage >= 2);
  player.visible = !finder;
  c.fov = finder ? (2 * Math.atan(12 / mm) * 180) / pi : 54;
  c.updateProjectionMatrix();
  c.rotation.set(
    clamp(pitch, finder ? -1.5 : -0.68, finder ? 1.3 : 0.56),
    yaw,
    0,
    "YXZ",
  );
  c.position.copy(pos);
  c.position.y = 1.69;
  if (!finder) {
    const portrait = keys.has("KeyV");
    let offset = portrait
      ? new V(0.33, 0.075, -0.79).applyAxisAngle(new V(0, 1, 0), yaw)
      : new V(0.53, 0, 2.19).applyQuaternion(c.quaternion);
    let ray = new T.Ray(c.position.clone(), offset.clone().normalize()),
      hit = new V(),
      len = offset.length();
    for (const sphere of softboxes)
      if (!sphere.containsPoint(ray.origin) && ray.intersectSphere(sphere, hit))
        len = Math.min(len, hit.distanceTo(ray.origin));
    for (let b of obstacles)
      if (ray.intersectBox(b.clone().expandByScalar(0.105), hit))
        len = Math.min(len, hit.distanceTo(ray.origin));
    for (let [axis, max, min] of [
      ["x", 3.58, -3.83],
      ["z", 3.37, -3.16],
      ["y", 2.97, 0.32],
    ]) {
      let v = ray.direction[axis];
      if (v) len = Math.min(len, ((v > 0 ? max : min) - ray.origin[axis]) / v);
    }
    c.position.addScaledVector(ray.direction, Math.max(0, len));
    if (portrait) c.lookAt(pos.x, 1.606, pos.z);
    player.visible = len > (portrait ? 0.36 : 0.54);
  }
  c.updateMatrixWorld();
  nearest =
    stage < 2 &&
    Math.hypot(pos.x - points[stage].x, pos.z - points[stage].z) <
      (stage ? 1.43 : 1.78);
}
const samples = [];
for (let y of [lensBounds.min.y + 0.005, lensBounds.max.y - 0.005])
  for (let i = 0; i < 12; i++)
    samples.push(
      new V(
        aim.x + radius * Math.sin((i * pi) / 6),
        y,
        aim.z + radius * Math.cos((i * pi) / 6),
      ),
    );
const occluders = [];
s.traverse((o) => {
  if (o.isMesh && !o.material.transparent) occluders.push(o);
});
const visibleObjects = occluders.filter((o) => {
  for (let p = o; p; p = p.parent)
    if (p === target || p === player || p === rig) return false;
  return true;
});
const raycast = new T.Raycaster();
function assess(dt) {
  let center = aim.clone().project(c),
    bounds = new T.Box3().setFromPoints(
      samples.map((v) => v.clone().project(c)),
    );
  let size = (bounds.max.y - bounds.min.y) / 2;
  const wide = stage === 2,
    min = wide ? 0.105 : 0.38,
    max = wide ? 0.295 : 0.79;
  let change = prev
    ? Math.hypot(prev.x - center.x, prev.y - center.y, prev.size - size)
    : 0;
  prev = { x: center.x, y: center.y, size };
  let issue = "";
  if (
    center.z > 1 ||
    center.z < 0 ||
    Math.abs(center.x) > 1 ||
    Math.abs(center.y) > 1
  )
    issue = "Motiv ins Bild holen";
  else {
    let blocked = 0;
    for (let v of [aim, samples[2], samples[8], samples[14], samples[20]]) {
      raycast.set(c.position, v.clone().sub(c.position).normalize());
      raycast.far = c.position.distanceTo(v) - 0.015;
      if (raycast.intersectObjects(visibleObjects, false).length) blocked++;
    }
    if (blocked >= 2) issue = "Motiv verdeckt – Standort wechseln";
    else if (size < min) issue = "Näher ran oder einzoomen";
    else if (size > max) issue = "Mehr Abstand oder auszoomen";
    else if (
      Math.abs(center.x) > 0.53 ||
      Math.abs(center.y) > 0.48 ||
      bounds.max.y > 0.91 ||
      bounds.min.y < -0.91 ||
      bounds.min.x < -0.96 ||
      bounds.max.x > 0.96
    )
      issue = "Motiv mittiger platzieren";
    else if (change > Math.max(0.009, dt * 0.26))
      issue = "Kamera ruhiger halten";
  }
  if (take) {
    take.samples++;
    if (issue) take.bad[issue] = (take.bad[issue] || 0) + 1;
  }
  return { issue, size };
}
function finish() {
  const t = take,
    secs = (performance.now() - t.start) / 1000;
  take = null;
  let worst = Object.entries(t.bad).sort((a, b) => b[1] - a[1])[0];
  let why =
    secs < 4 || t.samples < 4
      ? "Zu kurz – mindestens 4 Sekunden halten"
      : t.distance > 0.32
        ? "Kamera ruhiger halten – stehen bleiben"
        : worst &&
            Object.values(t.bad).reduce((a, b) => a + b, 0) > t.samples * 0.17
          ? worst[0]
          : "";
  if (!why) {
    // Capture only the rendered scene, before the HTML monitor overlay.
    render(s, c);
    const image = document.createElement("canvas");
    image.width = 480;
    image.height = Math.round(480 / c.aspect);
    image.getContext("2d").drawImage(canvas, 0, 0, image.width, image.height);
    stills.push(image.toDataURL("image/jpeg", 0.9));
  }
  let info = `<p>Take ${attempts}　·　${secs.toFixed(1)} s　·　${Math.round(mm)} mm</p>`;
  if (why)
    modal(
      "Take prüfen",
      "Noch einmal",
      info + "<p>" + why + ".</p>",
      "Zurück zum Sucher",
    );
  else if (++stage === 3)
    modal(
      "01 / 02",
      "Halbtotale im Kasten",
      '<img class="still" alt="Halbtotale" src="' +
        stills[0] +
        '">' +
        info +
        "<p>Jetzt das Detail. Geh näher ran oder verlängere die Brennweite, bis das Objektiv das Bild füllt.</p>",
      "Zum Detail",
    );
  else
    modal(
      "Abschluss",
      "Dreh abgeschlossen",
      `<div class="stills">${stills.map((url, i) => `<img alt="Einstellung ${i + 1}" src="${url}">`).join("")}</div><b>✓ Halbtotale　 ✓ Detail</b><p>Beide Einstellungen abgenommen. ${attempts} Takes im Studio 8501.</p><p>„Perfekt, Julian! Und das Ganze gibt’s eh auch hochkant?“</p>`,
      "Neu spielen",
    );
}
function set(el, html) {
  if (el._html !== html) {
    el.innerHTML = html;
    el._html = html;
  }
}
function draw(now, dt) {
  document.body.classList.toggle("finder", finder);
  mark.style.display = "none";
  if (mode) return;
  if (finder) {
    let { issue, size } = assess(dt);
    let seconds = take ? (now - take.start) / 1000 : 0;
    set(
      hud,
      `<div class="frame">${[0, 1, 2, 3].map((i) => `<i style="${i % 2 ? "right" : "left"}:-2px;${i < 2 ? "top" : "bottom"}:-2px;border-${i % 2 ? "left" : "right"}:0;border-${i < 2 ? "bottom" : "top"}:0"></i>`).join("")}</div>
 <footer><span class="${take ? "rec" : ""}">${take ? "● REC" : "○ STBY"}　${seconds.toFixed(1)} s</span><span>0${stage - 1} / 02　 ${jobs[stage]}</span><span>${Math.round(mm)} mm　 F2.8</span></footer>
 <div class="hint ${issue ? "" : "good"}">${issue || "✓ Bild passt"}　·　${Math.round(clamp(size, 0, 1) * 100)} %　/　${stage === 2 ? "11–29" : "38–79"} %</div>`,
    );
    set(
      bar,
      take
        ? "<kbd>R</kbd> Stopp　 ·　 mindestens 4 s halten"
        : "<kbd>R</kbd> REC　 <kbd>Q / X</kbd> Zoom　 <kbd>F</kbd> Anpeilen　 <kbd>C</kbd> Ablegen",
    );
  } else {
    let pt = points[Math.min(stage, 2)].clone();
    if (stage === 0) {
      pt.x += 0.75;
      pt.y -= 0.16;
    }
    pt.project(c);
    if (
      pt.z < 1 &&
      pt.z > 0 &&
      Math.abs(pt.x) < 0.85 &&
      Math.abs(pt.y) < 0.69
    ) {
      mark.style.display = "block";
      mark.style.left = (pt.x + 1) * 50 + "%";
      mark.style.top = (1 - pt.y) * 50 + "%";
      set(
        mark,
        `<span>${["Schnittplatz", "Rig", "Cine 85"][Math.min(stage, 2)]}</span><i></i>`,
      );
    }
    set(
      hud,
      `<header><div class="logo">GTV</div><div><small>Auftrag 01　 /　 ${stage < 2 ? "Vorbereitung" : "Take 0" + (stage - 1)}</small>${jobs[stage]}</div></header><div class="tag">Lieboch　 /　 Studio 8501</div>`,
    );
    set(
      bar,
      !active
        ? '<span class="cta">Zum Spielen klicken</span> WASD　·　Maus'
        : nearest
          ? "<kbd>E</kbd> " + (stage ? "Rig aufnehmen" : "Briefing öffnen")
          : stage >= 2
            ? "<kbd>C</kbd> Sucher öffnen　 <kbd>P</kbd> Pause"
            : "<kbd>WASD</kbd> Bewegen　 <kbd>V</kbd> Porträt　 <kbd>P</kbd> Pause",
    );
  }
}
let wasFinder = false,
  viewKey = "",
  idle = false,
  last = performance.now();
function frame() {
  let now = performance.now(),
    dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (active || !idle) {
    move(dt);
    draw(now, dt);
    const view = [
      ...c.position.toArray(),
      yaw,
      pitch,
      mm,
      finder,
      stage,
      player.rotation.y,
      julian.body.position.y,
      julian.grip.toFixed(3),
      finder ? 0 : julian.expressionFrame,
    ].join();
    if (view !== viewKey) {
      r.shadowMap.needsUpdate = !finder || !wasFinder;
      wasFinder = finder;
      render(s, c);
      viewKey = view;
    }
  }
  idle = !active;
  requestAnimationFrame(frame);
}
frame();
document.getElementById("loading")?.remove();
