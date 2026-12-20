// The hero scene: a container port at sunset.
import * as T from "./vendor/three.module.min.js";
import { atmosphere, currentTheme } from "./world.js?v=15";

const canvas = document.getElementById("port");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true }); } catch { canvas.remove(); }
if (renderer) start();

function start() {
  T.ColorManagement.enabled = false;
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  const scene = new T.Scene();
  const air = atmosphere(T, scene);
  const cam = new T.PerspectiveCamera(42, 1, 0.1, 900);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // corrugated container side
  const cv = document.createElement("canvas");
  cv.width = 256; cv.height = 128;
  const g = cv.getContext("2d");
  g.fillStyle = "#e8e8e8"; g.fillRect(0, 0, 256, 128);
  for (let x = 8; x < 248; x += 12) {
    g.fillStyle = "#a9a9a9"; g.fillRect(x, 8, 4, 112);
    g.fillStyle = "#fff"; g.fillRect(x + 5, 8, 3, 112);
  }
  g.strokeStyle = "#8a8a8a"; g.lineWidth = 8; g.strokeRect(3, 3, 250, 122);
  const ribs = new T.CanvasTexture(cv);
  ribs.anisotropy = 8;
  const paint = new T.MeshLambertMaterial({ map: ribs });
  const dark = new T.MeshLambertMaterial({ color: 0x3a1640 });
  const steel = new T.MeshLambertMaterial({ color: 0xd3423f });
  const white = new T.MeshLambertMaterial({ color: 0xf3d9c0 });
  const lamp = new T.MeshBasicMaterial({ color: 0xffe2a0, fog: false });
  const colors = [0xd9433f, 0xf0913a, 0x2f62d9, 0x7d1f3a, 0x15796c, 0xf3cfa0, 0x8a3fa0].map((c) => new T.Color(c));
  const unit = new T.BoxGeometry(1, 1, 1);
  const CW = 6.2, CH = 2.5, CD = 2.5;

  const boxes = [];
  for (const side of [-1, 1]) for (let row = 0; row < 13; row++) for (let col = 0; col < 5; col++) {
    const tall = Math.floor(rnd() * 3.4 + Math.min(col, 2) * 0.9 + (row > 1 ? 0.7 : 0));
    for (let k = 0; k < tall; k++)
      boxes.push([side * (14.5 + col * (CW + 0.25)), 1.1 + CH / 2 + k * CH, -4 - row * 6.2, colors[Math.floor(rnd() * colors.length)]]);
  }
  const towers = [];
  for (let i = 0; i < 90; i++) towers.push([(i - 45) * 5 + rnd() * 3, 6 + rnd() * rnd() * 46, -215 - rnd() * 25, 3 + rnd() * 5]);
  const cargo = [];
  for (let x = -2; x < 4; x++) for (let z = 0; z < 2; z++) for (let k = 0; k < 2 + Math.floor(rnd() * 3); k++)
    cargo.push([x * 6.4 + 1, 6.8 + k * CH, 2.4 + z * 3, colors[Math.floor(rnd() * 6)]]);

  const movers = [];
  const bar = (p, m, x, y, z, w, h, d) => {
    const o = new T.Mesh(unit, m);
    o.position.set(x, y, z); o.scale.set(w, h, d); p.add(o);
    return o;
  };
  const instanced = (list, mat, place) => {
    const m = new T.InstancedMesh(unit, mat, list.length), o = new T.Object3D();
    list.forEach((b, i) => {
      place(o, b); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      if (b[3].isColor) m.setColorAt(i, b[3]);
    });
    m.frustumCulled = false;
    return m;
  };
  const asBox = (o, b) => { o.position.set(b[0], b[1], b[2]); o.scale.set(CW, CH, CD); };

  function crane(p, side, z, phase) {
    const c = new T.Group();
    c.position.set(side * 14, 1, z); c.scale.x = -side; p.add(c);
    for (const x of [0, -9]) for (const dz of [-3, 3]) bar(c, steel, x, 9, dz, 0.75, 18, 0.75);
    for (const dz of [-3, 3]) { bar(c, steel, -4.5, 9, dz, 9, 0.6, 0.6); bar(c, steel, -1, 18.4, dz * 0.5, 33, 0.9, 0.55); }
    bar(c, steel, 0, 22, 0, 0.8, 9, 0.8);
    for (const [x, len, rot] of [[7, 15.8, -0.42], [-6.5, 15, 0.42]]) bar(c, steel, x, 23.1, 0, len, 0.18, 0.18).rotation.z = rot;
    bar(c, dark, -10, 20, 0, 6, 2.6, 4);
    bar(c, lamp, 15, 19.2, 0, 0.45, 0.45, 0.45);
    bar(c, lamp, 0, 26.8, 0, 0.45, 0.45, 0.45);
    const trolley = new T.Group(); c.add(trolley);
    bar(trolley, dark, 0, 17.6, 0, 2, 0.8, 3);
    const load = bar(trolley, paint.clone(), 0, 0, 0, CW, CH, CD);
    load.material.color = colors[phase % 3 === 0 ? 1 : 2];
    const ropes = [-2, 2].map((x) => bar(trolley, dark, x, 0, 0, 0.09, 1, 0.09));
    movers.push((t) => {
      const s = calm ? 0.3 + phase : t * 0.22 + phase;
      trolley.position.x = 5 + Math.sin(s) * 6.5;
      const y = 9 + Math.sin(s * 1.7) * 3.2;
      load.position.y = y;
      ropes.forEach((r) => { r.position.y = (17.4 + y + CH / 2) / 2; r.scale.y = 17.4 - y - CH / 2; });
    });
  }

  const hull = new T.Shape([[-23, 5.5], [-21, 0], [19, 0], [25, 5.5]].map(([x, y]) => new T.Vector2(x, y)));
  const hullGeo = new T.ExtrudeGeometry(hull, { depth: 8, bevelEnabled: false });

  function build() {
    const p = new T.Group();
    for (const s of [-1, 1]) {
      bar(p, dark, s * 41, 0.4, -41, 60, 1.3, 90);
      for (let i = 0; i < 9; i++) bar(p, lamp, s * 11.3, 1.5, -2 - i * 10, 0.22, 0.5, 0.22);
    }
    p.add(instanced(boxes, paint, asBox));
    p.add(instanced(towers, dark, (o, b) => { o.position.set(b[0], b[1] / 2, b[2]); o.scale.set(b[3], b[1], 5); }));
    crane(p, -1, -22, 0); crane(p, 1, -36, 2); crane(p, -1, -62, 4); crane(p, 1, -72, 3);
    const ship = new T.Group();
    ship.position.z = -118; p.add(ship);
    ship.add(new T.Mesh(hullGeo, dark));
    ship.add(instanced(cargo, paint, asBox));
    bar(ship, white, -18, 11, 4, 4.5, 11, 7);
    bar(ship, lamp, -18, 15, 7.6, 4.6, 0.7, 0.2);
    movers.push((t) => { ship.position.x = ((t * 0.9 + 50) % 190) - 95; });
    return p;
  }
  scene.add(build());
  const mirror = build(); // the reflection, seen through the water
  mirror.scale.y = -1;
  scene.add(mirror);

  let mx = 0, my = 0, cx = 0, cy = 0, on = true, raf = 0, shown = 0;
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

  function draw(dt) {
    shown += dt;
    cx += (mx - cx) * 0.04;
    cy += (my - cy) * 0.04;
    const dolly = calm ? 0 : Math.min(1, scrollY / innerHeight);
    cam.position.set(cx * 5, 6.2 - cy * 2 + dolly * 5, 25 - dolly * 9);
    cam.lookAt(cx * 1.5, 7.5, -60);
    movers.forEach((m) => m(shown));
    air.tick(dt, cam);
    renderer.render(scene, cam);
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.fov = w < h ? 56 : 42;
    cam.updateProjectionMatrix();
    draw(0);
  }
  new ResizeObserver(size).observe(canvas);
  size();
  addEventListener("port-theme", () => { air.apply(currentTheme()); draw(0); });
  if (calm) return;

  const clock = new T.Clock();
  let paused = false;
  addEventListener("port-pause", () => { paused = true; });
  addEventListener("port-resume", () => { paused = false; if (on && !raf) { clock.getDelta(); raf = requestAnimationFrame(loop); } });
  function loop() {
    raf = 0;
    if (!on || paused) return;
    draw(Math.min(clock.getDelta(), 0.05));
    raf = requestAnimationFrame(loop);
  }
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    if (on && !raf && !paused) { clock.getDelta(); raf = requestAnimationFrame(loop); }
  }).observe(canvas);
}
