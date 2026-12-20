// Drive mode: a small original open world where each stop is a part of the portfolio.
import * as T from "./vendor/three.module.min.js";
import { atmosphere, currentTheme } from "./world.js?v=15";

const STOPS = [
  { id: "certs", x: -60, z: -30, name: "Container yard", text: "CKAD and four AWS certificates, stacked and sealed.", go: "certificates", cta: "See certificates" },
  { id: "dust", x: 0, z: -30, name: "DustTrack", text: "The cluster that rolled back its own bad release at 2:30 AM.", go: "projects", cta: "See the project" },
  { id: "bluegreen", x: 60, z: -30, name: "Blue-green towers", text: "Two sets of servers. Users only move when the new one is healthy.", go: "projects", cta: "See the project" },
  { id: "videos", x: -60, z: 30, name: "Drive-in cinema", text: "Linux, Terraform and DevOps career videos from my channel.", go: "videos", cta: "Watch videos" },
  { id: "blog", x: 60, z: 30, name: "The press", text: "What I learned about GitOps and observability, written down.", go: "blog", cta: "Read articles" },
  { id: "reels", x: -60, z: 90, name: "Main stage", text: "Kunal Kushwaha (920K+), AWS global leaders and 700+ people at DTU.", go: "reels", cta: "See reels" },
  { id: "contact", x: 60, z: 90, name: "Signal tower", text: "Have a cloud or DevOps role? This is where you call.", go: "contact", cta: "Contact me" },
];
const GATES = [{ x: 90, z: 0, name: "Build" }, { x: 0, z: 90, name: "Scan" }, { x: -90, z: -60, name: "Deploy" }];
const RUN_TIME = 50;

export function drive(api) {
  T.ColorManagement.enabled = false;
  const touch = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  const root = document.createElement("div");
  root.className = "drive" + (touch ? " touch" : "");
  root.setAttribute("role", "application");
  root.setAttribute("aria-label", "Drive mode");
  const star = '<svg viewBox="0 0 24 24"><path d="M12 1l3.200 7.200 7.800.800-5.900 5.200 1.700 7.800L12 18l-6.800 4 1.700-7.800L1 9l7.800-.800z"/></svg>';
  root.innerHTML = `<canvas class="view"></canvas><canvas class="dmap" width="340" height="340"></canvas>
    <div class="dtop"><div><button class="dbtn" data-a="exit">Exit</button><button class="dbtn" data-a="run">Release</button><button class="dbtn" data-a="phone">Phone</button></div>
    <div class="dstat"><span class="dcash"></span><span class="dstars" role="img" aria-label="Incident level">${star.repeat(5)}</span><span class="dspeed"></span></div></div>
    <div class="dgoal"></div>
    <div class="dcard"><h3></h3><p></p><button class="btn btn-small"></button></div>
    <div class="dhelp">W A S D or arrows to drive<br>Space to drift, R to reset, Esc to leave</div>
    <div class="pads"><div class="stick"><i></i></div><button class="pad drift">Drift</button><button class="pad brake">Brake</button><button class="pad gas">Gas</button></div>`;
  const $ = (s) => root.querySelector(s);
  const canvas = $(".view");
  const renderer = new T.WebGLRenderer({ canvas, antialias: !touch, powerPreference: "high-performance" });
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  document.body.append(root);
  document.documentElement.style.overflow = "hidden";

  const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .3, 1100);
  cam.userData.roams = true;
  const air = atmosphere(T, scene, { waterY: -1.2, waterAlpha: 1, fogNear: 80, fogFar: 360, neutral: .5 });
  const lam = (color, map) => new T.MeshLambertMaterial({ color, map: map || null });
  const unit = new T.BoxGeometry(1, 1, 1);
  const solids = []; // [x0, z0, x1, z1]
  const textures = [];
  const load = (src) => { const t = new T.TextureLoader().load(src); t.anisotropy = 4; textures.push(t); return t; };
  const paintTex = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; textures.push(t); return t; };
  const box = (m, x, y, z, w, h, d, p = scene) => { const o = new T.Mesh(unit, m); o.position.set(x, y, z); o.scale.set(w, h, d); p.add(o); return o; };
  const solid = (x, z, w, d) => solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const lamp = new T.MeshBasicMaterial({ color: 0xffe9b8 });
  const dark = lam(0x2a1738);

  /* ---------- ground ---------- */
  const S = 232, px = touch ? 1024 : 2048;
  const ground = new T.Mesh(new T.PlaneGeometry(S, S), lam(0xffffff, paintTex(px, px, (g) => {
    const k = px / S, r = (x, z, w, d, c) => { g.fillStyle = c; g.fillRect((x + S / 2) * k, (z + S / 2) * k, w * k, d * k); };
    r(-116, -116, 232, 232, "#e8c79a");
    r(-99, -99, 198, 198, "#b9a8b4");
    for (const v of [-90, -30, 30, 90]) { r(v - 7, -97, 14, 194, "#55495f"); r(-97, v - 7, 194, 14, "#55495f"); }
    for (const v of [-90, -30, 30, 90]) for (let s = -95; s < 95; s += 6) {
      if ([-90, -30, 30, 90].some((c) => Math.abs(s + 1.5 - c) < 10)) continue;
      r(v - .2, s, .4, 3, "#ffd27a"); r(s, v - .2, 3, .4, "#ffd27a");
    }
    for (const a of [-90, -30, 30, 90]) for (const b of [-90, -30, 30, 90]) for (let i = -5.5; i < 6; i += 2.2) {
      r(a + i, b - 10, 1.1, 2.2, "#e9dfe4"); r(a + i, b + 7.800, 1.1, 2.2, "#e9dfe4"); r(a - 10, b + i, 2.2, 1.1, "#e9dfe4"); r(a + 7.800, b + i, 2.2, 1.1, "#e9dfe4");
    }
    r(-21, -21, 42, 42, "#7fa77a"); r(-3, -23, 6, 46, "#d9c3b4"); r(-23, -3, 46, 6, "#d9c3b4");
  })));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  box(lam(0x9a7a66), 0, -1.55, 0, S, 3, S);

  /* ---------- buildings ---------- */
  const windows = paintTex(128, 128, (g) => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x * 7 + y * 5) % 3 ? "#5d4a6e" : "#ffe6a8"; g.fillRect(x * 32 + 7, y * 32 + 8, 18, 17); }
  });
  function building(x, z, w, h, d, color, trim = 0xffeeda) {
    const side = (n) => { const t = windows.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(n / 9)), Math.max(1, Math.round(h / 10))); t.needsUpdate = true; textures.push(t); return lam(color, t); };
    const a = side(d), b = side(w), top = lam(color);
    const m = new T.Mesh(unit, [a, a, top, top, b, b]);
    m.position.set(x, h / 2, z); m.scale.set(w, h, d); scene.add(m);
    box(lam(trim), x, h + .35, z, w + .9, .7, d + .9);
    box(lam(trim), x, 3.6, z, w + .6, .35, d + .6);
    solid(x, z, w, d);
  }
  function board(x, z, w, h, src, y = 4, frame = 0x2a1738) {
    box(lam(frame), x, y + h / 2, z, w + 1, h + 1, .7);
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: typeof src === "string" ? load(src) : src }));
    p.position.set(x, y + h / 2, z + .4); scene.add(p);
    for (const s of [-1, 1]) box(dark, x + s * w * .36, y / 2, z, .6, y, .6);
    solid(x, z, w * .8, 1.4);
  }
  const sign = (text, bg, fg, w = 1024, h = 256) => paintTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    let s = h * .74; do { g.font = `900 ${s}px "Big Shoulders Display", Impact, sans-serif`; s -= 4; } while (g.measureText(text).width > w * .9);
    g.fillText(text, w / 2, h * .54);
  });

  // container yard
  const ribs = paintTex(256, 128, (g) => {
    g.fillStyle = "#e8e8e8"; g.fillRect(0, 0, 256, 128);
    for (let x = 8; x < 248; x += 12) { g.fillStyle = "#a9a9a9"; g.fillRect(x, 8, 4, 112); g.fillStyle = "#fff"; g.fillRect(x + 5, 8, 3, 112); }
  });
  const hues = [0x2f62d9, 0xd9433f, 0xf0913a, 0xf3cfa0, 0x15796c].map((c) => lam(c, ribs));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const x = -74 + i * 14, z = -78 + j * 11, n = 1 + Math.floor(rnd() * 4);
    for (let k = 0; k < n; k++) box(hues[Math.floor(rnd() * 5)], x, 1.5 + k * 3, z, 9, 3, 3.4);
    solid(x, z, 9, 3.4);
  }
  board(-60, -42, 13, 10, "assets/cert-ckad.webp", 3.5, 0x2f62d9);
  // data centre
  const led = new T.MeshBasicMaterial({ color: 0x35d0a5 });
  for (const x of [-14, 0, 14]) { box(lam(0x4a3560), x, 4.5, -64, 10, 9, 26); solid(x, -64, 10, 26); for (let i = 0; i < 4; i++) box(led, x, 2 + i * 1.8, -50.9, 7.5, .25, .15); }
  board(0, -45, 22, 5.5, sign("DustTrack", "#1d0c2b", "#ffb454"), 11);
  // blue-green towers
  building(50, -62, 14, 36, 14, 0x5b8cff, 0xdfe8ff); building(71, -62, 14, 36, 14, 0x35c79d, 0xdffff2);
  box(lam(0xffeeda), 60.5, 25, -62, 8, 2.4, 4);
  // drive-in
  board(-60, -12, 30, 16.9, "assets/yt-x5QPMop0fTQ.webp", 4);
  for (const x of [-76, -69, -51, -44]) { box(lam([0x13796a, 0xf0913a, 0xffeeda, 0x8a3fa0][(x + 76) % 4]), x, .8, 8, 2, 1, 4.2); box(dark, x, 1.5, 8.3, 1.7, .7, 2); solid(x, 8, 2, 4.2); }
  // plaza
  board(0, -14, 26, 6.5, sign("Parth Pathak", "#e8472f", "#ffeeda"), 7);
  const me = new T.Mesh(new T.PlaneGeometry(6.6, 13), new T.MeshBasicMaterial({ map: load("assets/hero-parth.webp"), transparent: true, alphaTest: .4, side: T.DoubleSide }));
  me.position.set(0, 7.5, 0); scene.add(me); box(lam(0xffeeda), 0, .5, 0, 8, 1, 4); solid(0, 0, 8, 4);
  // the press
  building(48, -6, 16, 16, 18, 0xf6a6a0); building(72, -6, 16, 22, 18, 0xffdcb0, 0xe8472f);
  board(60, 9, 20, 11.2, "assets/blog-gitops.webp", 3);
  // stage
  box(dark, -60, .8, 56, 30, 1.6, 14); solid(-60, 56, 30, 14);
  board(-60, 51, 12, 15.8, "assets/reel-devverse.webp", 2);
  for (const s of [-1, 1]) { box(dark, -60 + s * 13, 8, 56, 2.4, 14, 3); box(lamp, -60 + s * 13, 13, 57.6, 1.6, 1.6, .2); }
  // beach hotels
  building(-13, 54, 15, 18, 16, 0x8fd6c9); building(8, 52, 17, 26, 14, 0xf9b6c4, 0x8a3fa0); building(0, 72, 26, 9, 12, 0xffdf9e, 0x13796a);
  // signal tower
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(lam(0xe8472f), 60 + a * 2.2, 20, 56 + b * 2.2, .7, 40, .7); l.rotation.set(b * -.09, 0, a * .09); }
  for (let i = 1; i < 7; i++) box(lam(0xffeeda), 60, i * 5.6, 56, 8 - i, .4, 8 - i);
  box(lamp, 60, 40.5, 56, 1.4, 1.4, 1.4); solid(60, 56, 8, 8);
  building(76, 66, 12, 8, 16, 0xffb59a); building(44, 66, 12, 11, 16, 0xa9c8ff);

  /* ---------- palms and lamps ---------- */
  const inst = (geo, mat, list) => { const m = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(); list.forEach((f, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); f(o); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; scene.add(m); };
  const palms = [], posts = [];
  for (let i = -100; i <= 100; i += 20) palms.push([i, -105], [i, 106], [-106, i], [106, i]);
  for (const a of [-17, 17]) for (const b of [-18, 18]) palms.push([a, b]);
  for (const v of [-60, 0, 60]) for (const w of [-21.5, 21.5]) palms.push([v + w, 21.5], [v + w, -38.5 + 0], [v + w, 81.5]);
  const trunks = [], leaves = [];
  for (const [x, z] of palms) {
    const h = 6.5 + rnd() * 3, lean = (rnd() - .5) * .18;
    trunks.push((o) => { o.position.set(x, h / 2, z); o.rotation.z = lean; o.scale.set(1, h, 1); });
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28 + rnd(); leaves.push((o) => { o.position.set(x - lean * h * .5 + Math.cos(a) * 1.5, h - .1, z + Math.sin(a) * 1.5); o.rotation.set(0, -a, -.42, "YXZ"); o.scale.set(3.7, .12, .75); }); }
    solid(x, z, .8, .8);
  }
  inst(new T.CylinderGeometry(.16, .3, 1, 6), lam(0x8a5a44), trunks);
  inst(unit, lam(0x2f9468), leaves);
  for (const v of [-60, 0, 60]) for (const r of [-90, -30, 30, 90]) for (const s of [-1, 1]) { posts.push([v + 12 * s, r + 8.2 * s, 0, -s]); posts.push([r + 8.2 * s, v + 12 * s, -s, 0]); }
  inst(unit, dark, posts.map(([x, z]) => (o) => { o.position.set(x, 3.2, z); o.scale.set(.2, 6.4, .2); }));
  inst(unit, lamp, posts.map(([x, z, a, b]) => (o) => { o.position.set(x + a * .7, 6.4, z + b * .7); o.scale.set(a ? 1.6 : .5, .2, b ? 1.6 : .5); }));

  /* ---------- cars ---------- */
  const shape = new T.Shape([[-2.2, .35], [2.2, .35], [2.25, .85], [1.1, 1.02], [.45, 1.55], [-1.15, 1.55], [-1.75, 1.05], [-2.25, 1]].map(([x, y]) => new T.Vector2(x, y)));
  const bodyGeo = new T.ExtrudeGeometry(shape, { depth: 1.7, bevelEnabled: true, bevelSize: .08, bevelThickness: .1, bevelSegments: 1 });
  bodyGeo.translate(0, 0, -.85); bodyGeo.rotateY(Math.PI / 2); // nose points to -z
  const glassGeo = new T.BoxGeometry(1.93, .34, 1.5), wheelGeo = new T.CylinderGeometry(.42, .42, .3, 14).rotateZ(Math.PI / 2);
  const blob = paintTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, "rgba(0,0,0,.6)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const tail = new T.MeshBasicMaterial({ color: 0xff3b30 }), glass = lam(0x1a1028), tyre = lam(0x150d1c);
  function car(color, roof) {
    const g = new T.Group(), b = new T.Group(); g.add(b); g.userData.body = b;
    b.add(new T.Mesh(bodyGeo, lam(color)));
    const w = new T.Mesh(glassGeo, glass); w.position.set(0, 1.27, .32); b.add(w);
    const pane = (z, y, len, tilt) => { const o = box(glass, 0, y, z, 1.6, .05, len, b); o.rotation.x = tilt; };
    pane(-.8, 1.34, .7, -.68); pane(1.48, 1.35, .62, .7);
    box(tyre, 0, .48, 2.32, 1.7, .2, .12, b); box(tyre, 0, .46, -2.32, 1.7, .2, .12, b);
    for (const s of [-1, 1]) { box(lamp, s * .62, .74, -2.3, .45, .18, .12, b); box(tail, s * .62, .82, 2.3, .5, .16, .12, b); }
    g.userData.wheels = [[-.92, -1.4], [.92, -1.4], [-.92, 1.4], [.92, 1.4]].map(([x, z]) => { const m = new T.Mesh(wheelGeo, tyre); m.position.set(x, .42, z); g.add(m); return m; });
    if (roof) { box(dark, 0, 1.75, .3, 1.3, .16, .4, b); g.userData.beacon = [box(new T.MeshBasicMaterial({ color: 0xffb454 }), -.4, 1.93, .3, .45, .22, .35, b), box(new T.MeshBasicMaterial({ color: 0x5b8cff }), .4, 1.93, .3, .45, .22, .35, b)]; }
    const sh = new T.Mesh(new T.PlaneGeometry(3.6, 6), new T.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .04; g.add(sh);
    scene.add(g); return g;
  }
  const me3 = car(0xe23b34);
  for (const s of [-1, 1]) box(lam(0xffeeda), s * .28, 1.655, .35, .26, .03, 1.5, me3.userData.body);
  const crate = box(hues[0], 0, 2.2, .3, 1.5, 1, 2.1, me3.userData.body); crate.visible = false;
  const p = { x: 0, z: 30, h: 0, v: 0, vx: 0, vz: 0, r: 1.7 };
  p.h = Math.PI / 2; p.x = 20;
  let home = { x: 20, z: 30, h: Math.PI / 2 };

  const traffic = [];
  const ROADS = [-90, -30, 30, 90];
  for (let i = 0; i < 10; i++) {
    const g = car([0x13796a, 0xf0913a, 0xffeeda, 0x8a3fa0, 0x5b8cff][i % 5]);
    traffic.push({ g, road: ROADS[i % 4], alongX: i % 2 === 0, s: -90 + rnd() * 180, dir: i % 3 ? 1 : -1, sp: 9 + rnd() * 5, x: 0, z: 0, h: 0, off: 0, fly: null });
  }
  const patrols = [0, 1, 2].map(() => ({ g: car(0xf4f4fa, true), on: false, x: 0, z: 0, h: 0, v: 0, dodge: 0, side: 1 }));
  patrols.forEach((q) => (q.g.visible = false));

  /* ---------- cones ---------- */
  const coneGeo = new T.ConeGeometry(.45, 1.2, 10), coneMat = lam(0xff7a2f);
  const cones = [];
  for (let i = 0; i < 44; i++) {
    const r = ROADS[i % 4], s = -84 + rnd() * 168, o = (rnd() > .5 ? 1 : -1) * 5.6, alongX = rnd() > .5;
    const m = new T.Mesh(coneGeo, coneMat); const x = alongX ? s : r + o, z = alongX ? r + o : s;
    m.position.set(x, .6, z); scene.add(m); cones.push({ m, x, z, v: null, t: 0 });
  }

  /* ---------- markers ---------- */
  const beamGeo = new T.CylinderGeometry(4, 4, 9, 28, 1, true);
  const beamTex = paintTex(4, 64, (g) => { const l = g.createLinearGradient(0, 64, 0, 0); l.addColorStop(0, "rgba(255,255,255,.75)"); l.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = l; g.fillRect(0, 0, 4, 64); });
  function beam(x, z, color, name) {
    const g = new T.Group(); g.position.set(x, 0, z);
    const b = new T.Mesh(beamGeo, new T.MeshBasicMaterial({ map: beamTex, color, transparent: true, side: T.DoubleSide, depthWrite: false })); b.position.y = 4.5; g.add(b);
    const t = paintTex(512, 96, (c) => { c.font = '800 62px "Big Shoulders Display", Impact, sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 12; c.strokeStyle = "rgba(20,8,30,.9)"; c.strokeText(name, 256, 50); c.fillStyle = "#ffeeda"; c.fillText(name, 256, 50); });
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, fog: false })); s.position.y = 10.6; s.scale.set(16, 3, 1); g.add(s);
    g.userData.beam = b; g.userData.label = s; scene.add(g); return g;
  }
  const marks = STOPS.map((s) => beam(s.x, s.z, api.stops.includes(s.id) ? 0x35d0a5 : 0xffb454, s.name));
  const gates = GATES.map((g) => { const b = beam(g.x, g.z, 0x5b8cff, g.name); b.visible = false; return b; });
  const arrow = new T.Mesh(new T.ConeGeometry(.6, 1.9, 4).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x8fb0ff })); arrow.visible = false; scene.add(arrow);

  /* ---------- input ---------- */
  const keys = {}, pad = { steer: 0, gas: 0, brake: 0, drift: 0 };
  const MAP = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", Space: "s" };
  const phoneOpen = () => !!document.querySelector("dialog[open]");
  const onKey = (e) => {
    if (phoneOpen()) return;
    const k = MAP[e.code], down = e.type === "keydown";
    if (k && !(k === "s" && e.target.tagName === "BUTTON" && root.contains(e.target))) { keys[k] = down; e.preventDefault(); $(".dhelp").classList.add("off"); }
    if (down && e.code === "KeyR") reset();
    if (down && e.code === "Escape") { e.preventDefault(); exit(); }
  };
  const letGo = () => { for (const k in keys) keys[k] = false; Object.assign(pad, { steer: 0, gas: 0, brake: 0, drift: 0 }); knob.style.transform = ""; root.querySelectorAll(".down").forEach((b) => b.classList.remove("down")); };
  addEventListener("keydown", onKey); addEventListener("keyup", onKey); addEventListener("blur", letGo);
  root.addEventListener("contextmenu", (e) => e.preventDefault());
  const stick = $(".stick"), knob = $(".stick i");
  const steer = (e) => { const r = stick.getBoundingClientRect(); pad.steer = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * .36))); knob.style.transform = `translateX(${pad.steer * 38}px)`; };
  stick.onpointerdown = (e) => { stick.setPointerCapture(e.pointerId); steer(e); };
  stick.onpointermove = (e) => { if (stick.hasPointerCapture(e.pointerId)) steer(e); };
  stick.onpointerup = stick.onpointercancel = () => { pad.steer = 0; knob.style.transform = ""; };
  for (const k of ["gas", "brake", "drift"]) {
    const b = $(".pad." + k);
    b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); pad[k] = 1; b.classList.add("down"); };
    b.onpointerup = b.onpointercancel = () => { pad[k] = 0; b.classList.remove("down"); };
  }

  /* ---------- helpers ---------- */
  const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
  function pushOut(o, r) {
    let hit = 0;
    for (const [x0, z0, x1, z1] of solids) {
      if (o.x < x0 - r || o.x > x1 + r || o.z < z0 - r || o.z > z1 + r) continue;
      const cx = Math.max(x0, Math.min(x1, o.x)), cz = Math.max(z0, Math.min(z1, o.z));
      let dx = o.x - cx, dz = o.z - cz, d = Math.hypot(dx, dz);
      if (d === 0) { const m = [o.x - x0, x1 - o.x, o.z - z0, z1 - o.z], i = m.indexOf(Math.min(...m)); dx = i === 0 ? -1 : i === 1 ? 1 : 0; dz = i === 2 ? -1 : i === 3 ? 1 : 0; o.x += dx * (m[i] + r); o.z += dz * (m[i] + r); hit = 1; }
      else if (d < r) { dx /= d; dz /= d; o.x += dx * (r - d); o.z += dz * (r - d); hit = Math.max(hit, Math.abs((o.vx || 0) * dx + (o.vz || 0) * dz) + .01); if (o.vx !== undefined) { const n = o.vx * dx + o.vz * dz; if (n < 0) { o.vx -= 1.25 * n * dx; o.vz -= 1.25 * n * dz; } } }
    }
    for (const a of ["x", "z"]) if (Math.abs(o[a]) > 110) { o[a] = Math.sign(o[a]) * 110; hit = Math.max(hit, .01); if (o.vx !== undefined) o["v" + a] = 0; }
    return hit;
  }

  /* ---------- incident level ---------- */
  let level = 0, mess = 0, calmFor = 0, caught = 0, bump = 0;
  const starEls = [...root.querySelectorAll(".dstars svg")];
  function setLevel(n) {
    n = Math.max(0, Math.min(5, n));
    if (n === level) return;
    if (n > level && level === 0) api.say("Incident opened", "The on-call team is after you", "info");
    level = n; starEls.forEach((s, i) => s.classList.toggle("on", i < n));
    $(".dstars").setAttribute("aria-label", `Incident level ${n} of 5`);
    patrols.forEach((q, i) => {
      const want = i < Math.ceil(n / 2);
      if (want && !q.on) { const c = ROADS.flatMap((x) => ROADS.map((z) => ({ x, z }))).filter((c) => near(c, p) > 45).sort((a, b) => near(a, p) - near(b, p))[i] || { x: -90, z: -90 }; Object.assign(q, { on: true, x: c.x, z: c.z, v: 0, h: Math.atan2(-(p.x - c.x), -(p.z - c.z)) }); }
      if (!want) q.on = false;
      q.g.visible = q.on;
    });
  }
  const trouble = (n) => { mess += n; calmFor = 0; if (mess >= 3) { mess = 0; setLevel(level + 1); } };

  /* ---------- release run ---------- */
  let run = null;
  function startRun() {
    if (run) return endRun(false, "Run cancelled", "Tap Release to go again");
    run = { i: 0, t: RUN_TIME }; gates[0].visible = true; crate.visible = true;
    $('[data-a="run"]').textContent = "Cancel";
    api.say("Release run", `Build, scan, deploy. You have ${RUN_TIME} seconds.`, "info");
  }
  function endRun(won, title, sub) {
    gates.forEach((g) => (g.visible = false)); crate.visible = arrow.visible = false; run = null;
    $(".dgoal").textContent = ""; $('[data-a="run"]').textContent = "Release";
    if (won && api.complete("run")) return;
    api.say(title, sub, won ? "win" : "fail"); api.sfx(won ? "win" : "fail");
  }

  function reset(to = home) { Object.assign(p, { x: to.x, z: to.z, h: to.h, v: 0, vx: 0, vz: 0 }); letGo(); snap = true; }

  /* ---------- frame ---------- */
  let snap = true, atStop = null, cashShown = "", spin = 0, time = 0, steerNow = 0;
  const look = new T.Vector3(), want = new T.Vector3(), card = $(".dcard");
  function step(dt) {
    time += dt;
    const gas = (keys.u || pad.gas ? 1 : 0), brake = (keys.d || pad.brake ? 1 : 0), drift = keys.s || pad.drift;
    const target = keys.l || keys.r ? (keys.r ? 1 : 0) - (keys.l ? 1 : 0) : pad.steer;
    steerNow += (target - steerNow) * Math.min(1, dt * 9);
    const top = api.cheats.turbo ? 58 : 34, size = api.cheats.big ? 2.1 : 1;
    p.r = 1.7 * size;
    const fx = -Math.sin(p.h), fz = -Math.cos(p.h);
    p.v = p.vx * fx + p.vz * fz;
    const force = gas * (api.cheats.turbo ? 44 : 24) * (1 - Math.max(0, p.v) / top) - brake * (p.v > .5 ? 46 : 14 * (1 + Math.min(0, p.v) / 12)) - p.v * (gas || brake ? .12 : .75);
    p.h -= steerNow * 2.25 * Math.max(-1, Math.min(1, p.v / 9)) * (drift ? 1.35 : 1) * dt;
    const nfx = -Math.sin(p.h), nfz = -Math.cos(p.h), nv = p.v + force * dt;
    const grip = 1 - Math.exp(-(drift ? 1.7 : 9) * dt);
    p.vx += (nfx * nv - p.vx) * (drift ? grip : 1) * (drift ? 1 : grip) + (drift ? nfx : 0) * gas * 8 * dt;
    p.vz += (nfz * nv - p.vz) * (drift ? grip : 1) * (drift ? 1 : grip) + (drift ? nfz : 0) * gas * 8 * dt;
    if (!drift) { const f = p.vx * nfx + p.vz * nfz, add = (nv - f); p.vx += nfx * add; p.vz += nfz * add; }
    p.x += p.vx * dt; p.z += p.vz * dt;
    if (pushOut(p, p.r) > 9) { api.sfx("hit"); bump = .25; }

    // cones
    const moon = api.cheats.moon;
    for (const c of cones) {
      if (c.v) {
        c.t += dt; c.v.y -= (moon ? 2 : 22) * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += dt * 7; c.m.rotation.z += dt * 5;
        if (c.m.position.y < .3 && c.v.y < 0) { c.m.position.y = .3; c.v.multiplyScalar(.45); c.v.y *= -1; }
        if (c.t > 9 && near(c, p) > 40) { c.v = null; c.t = 0; c.m.position.set(c.x, .6, c.z); c.m.rotation.set(0, 0, 0); }
      } else if (Math.hypot(p.x - c.x, p.z - c.z) < p.r + .5 && Math.abs(p.v) > 2) {
        c.v = new T.Vector3(p.vx * .9 + (Math.random() - .5) * 6, 6 + Math.abs(p.v) * .25, p.vz * .9 + (Math.random() - .5) * 6); c.t = 0; api.sfx("hit"); trouble(1);
      }
    }
    // traffic
    for (const c of traffic) {
      if (c.fly) {
        c.fly.t += dt; c.fly.y = Math.max(0, c.fly.y + c.fly.vy * dt); c.fly.vy -= (moon ? 5 : 26) * dt;
        c.x += c.fly.vx * dt; c.z += c.fly.vz * dt; c.fly.vx *= 1 - dt * 1.4; c.fly.vz *= 1 - dt * 1.4; c.h += dt * c.fly.vx * .12; pushOut(c, 1.7);
        if (c.fly.t > 5 && near(c, p) > 35) c.fly = null;
      } else {
        const ahead = { x: c.x - Math.sin(c.h) * 6, z: c.z - Math.cos(c.h) * 6 };
        c.s += c.dir * c.sp * (near(ahead, p) < 5 ? 0 : 1) * dt;
        if (Math.abs(c.s) > 93) { c.s = Math.sign(c.s) * 93; c.dir *= -1; }
        const lane = 3.2 * c.dir;
        if (c.alongX) { c.x = c.s; c.z = c.road + lane; c.h = c.dir > 0 ? -Math.PI / 2 : Math.PI / 2; } else { c.z = c.s; c.x = c.road - lane; c.h = c.dir > 0 ? Math.PI : 0; }
      }
      const d = near(c, p), m = p.r + 1.7;
      if (d < m && (!c.fly || c.fly.t > .4)) {
        const nx = (c.x - p.x) / (d || 1), nz = (c.z - p.z) / (d || 1), sp = Math.max(0, p.vx * nx + p.vz * nz);
        if (sp > 3) { c.fly = { t: 0, y: 0, vx: nx * sp * 1.1, vz: nz * sp * 1.1, vy: moon ? 12 : Math.min(7, sp * .25) }; p.vx -= nx * sp * (size > 1 ? .2 : .7); p.vz -= nz * sp * (size > 1 ? .2 : .7); api.sfx("hit"); bump = .25; trouble(2); }
        else { p.x -= nx * (m - d); p.z -= nz * (m - d); }
      }
      c.g.position.set(c.x, c.fly ? c.fly.y : 0, c.z); c.g.rotation.y = c.h;
    }
    // on-call team
    let closest = 1e9;
    for (const q of patrols) {
      if (!q.on) continue;
      const d = near(q, p); closest = Math.min(closest, d);
      if (q.dodge > 0) q.dodge -= dt;
      const to = Math.atan2(-(p.x - q.x), -(p.z - q.z)) + (q.dodge > 0 ? q.side * 1.5 : 0);
      q.h += Math.max(-2.6 * dt, Math.min(2.6 * dt, turnTo(q.h, to)));
      q.v += ((d < 5 ? Math.max(2, Math.abs(p.v)) : 23 + level * 2) - q.v) * Math.min(1, dt * 1.5);
      q.x -= Math.sin(q.h) * q.v * dt; q.z -= Math.cos(q.h) * q.v * dt;
      if (pushOut(q, 1.7)) { q.v *= 1 - Math.min(1, dt * 5); if (q.dodge <= 0) { q.dodge = .9; q.side = Math.random() > .5 ? 1 : -1; } }
      if (d < p.r + 1.6) { const nx = (q.x - p.x) / (d || 1), nz = (q.z - p.z) / (d || 1); q.x = p.x + nx * (p.r + 1.6); q.z = p.z + nz * (p.r + 1.6); p.vx -= nx * 3 * dt; p.vz -= nz * 3 * dt; }
      const a = Math.floor(time * 1.5) % 2; q.g.userData.beacon[0].visible = !a; q.g.userData.beacon[1].visible = !!a;
      q.g.position.set(q.x, 0, q.z); q.g.rotation.y = q.h;
    }
    if (level) {
      calmFor += dt * (closest > 40 ? 2 : closest > 22 ? 1 : 0);
      if (calmFor > 7) { calmFor = 0; setLevel(level - 1); if (!level && !api.complete("escape")) api.say("Incident resolved", "The on-call team stood down"); }
      caught = closest < 5.5 && Math.abs(p.v) < 4 ? caught + dt : 0;
      if (caught > 1.8) { caught = 0; mess = 0; setLevel(0); if (run) endRun(false, "Rolled back", "The on-call team restored the last good version"); else { api.say("Rolled back", "The on-call team restored the last good version", "fail"); api.sfx("fail"); } reset(); }
    }

    // stops
    let here = null;
    STOPS.forEach((s, i) => { marks[i].userData.label.visible = Math.hypot(p.x - s.x, p.z - s.z) > 20; marks[i].userData.beam.rotation.y += dt * .5; if (Math.hypot(p.x - s.x, p.z - s.z) < 6.5) here = s; });
    if (here !== atStop) {
      atStop = here; card.classList.toggle("on", !!here);
      if (here) {
        $(".dcard h3").textContent = here.name; $(".dcard p").textContent = here.text; $(".dcard button").textContent = here.cta;
        home = { x: here.x, z: here.z, h: Math.PI / 2 };
        marks[STOPS.indexOf(here)].userData.beam.material.color.set(0x35d0a5); api.sfx("gate"); api.visit(here.id);
      }
    }
    // run
    if (run) {
      run.t -= dt;
      const g = GATES[run.i];
      if (Math.hypot(p.x - g.x, p.z - g.z) < 7.5) {
        gates[run.i].visible = false; run.i++; api.sfx("gate");
        if (run.i === GATES.length) endRun(true, "Shipped", `With ${run.t.toFixed(1)} seconds to spare`); else gates[run.i].visible = true;
      } else if (run.t <= 0) endRun(false, "Release failed", "Out of time. The old version is still live.");
      if (run) {
        const n = GATES[run.i]; $(".dgoal").textContent = `${n.name}: ${Math.ceil(run.t)}s`;
        arrow.visible = true; arrow.position.set(p.x, 4.6 * size + Math.sin(time * 4) * .2, p.z); arrow.rotation.y = Math.atan2(-(n.x - p.x), -(n.z - p.z));
      }
    }

    // player car
    me3.position.set(p.x, 0, p.z); me3.rotation.y = p.h; me3.scale.setScalar(size);
    me3.userData.body.rotation.z = steerNow * Math.min(1, Math.abs(p.v) / 25) * .07; me3.userData.body.rotation.x = (gas - brake) * .018;
    spin -= (p.v * dt) / .42;
    me3.userData.wheels.forEach((w, i) => w.rotation.set(spin, i < 2 ? -steerNow * .42 : 0, 0, "YXZ"));

    // camera
    const tall = cam.aspect < 1, back = (tall ? 11.5 : 9) * (1 + (size - 1) * .6) + Math.abs(p.v) * .06, up = (tall ? 5.4 : 4) * (1 + (size - 1) * .6);
    const dir = p.v < -2 ? p.h : Math.hypot(p.vx, p.vz) > 4 ? p.h + turnTo(p.h, Math.atan2(-p.vx, -p.vz)) * .35 : p.h;
    const eye = { x: p.x + Math.sin(dir) * back, z: p.z + Math.cos(dir) * back }; pushOut(eye, .8);
    want.set(eye.x, up, eye.z);
    cam.position.lerp(want, snap ? 1 : 1 - Math.exp(-5.5 * dt));
    look.lerp(want.set(p.x + nfx * 5, 1.9, p.z + nfz * 5), snap ? 1 : 1 - Math.exp(-10 * dt)); snap = false;
    bump = Math.max(0, bump - dt);
    cam.position.y += Math.sin(time * 60) * bump * .25;
    cam.lookAt(look);
    const fov = (tall ? 70 : 56) + Math.min(14, Math.abs(p.v) * .22); if (Math.abs(fov - cam.fov) > .1) { cam.fov = fov; cam.updateProjectionMatrix(); }
    air.tick(dt, cam);

    // HUD
    const c = api.money(api.cash()); if (c !== cashShown) $(".dcash").textContent = cashShown = c;
    $(".dspeed").textContent = `${Math.round(Math.abs(p.v) * 4)} km/h`;
    minimap();
  }

  const mm = $(".dmap").getContext("2d");
  function minimap() {
    const W = 340, k = 2.1, g = mm;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); g.save();
    g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.clip();
    g.translate(W / 2, W / 2); g.rotate(p.h); g.scale(k, k); g.translate(-p.x, -p.z);
    g.fillStyle = "#cbb08c"; g.fillRect(-116, -116, 232, 232); g.fillStyle = "#6d5f78"; g.fillRect(-97, -97, 194, 194);
    g.fillStyle = "#f1e6ea"; for (const v of ROADS) { g.fillRect(v - 6, -96, 12, 192); g.fillRect(-96, v - 6, 192, 12); }
    g.restore(); g.save(); g.translate(W / 2, W / 2);
    const dot = (o, color, r, edge) => { // keep far-away targets on the rim
      let dx = (o.x - p.x) * k, dz = (o.z - p.z) * k; const a = p.h, x = dx * Math.cos(a) - dz * Math.sin(a), y = dx * Math.sin(a) + dz * Math.cos(a), d = Math.hypot(x, y), l = W / 2 - 16;
      if (d > l && !edge) return; const s = d > l ? l / d : 1;
      g.beginPath(); g.arc(x * s, y * s, r, 0, 7); g.fillStyle = color; g.fill(); g.lineWidth = 3; g.strokeStyle = "#1d0c2b"; g.stroke();
    };
    STOPS.forEach((s) => dot(s, api.stops.includes(s.id) ? "#1fa37f" : "#ff9a2e", 10, !api.stops.includes(s.id)));
    patrols.forEach((q) => q.on && dot(q, "#e8302a", 9));
    if (run) dot(GATES[run.i], "#3f74ff", 14, true);
    g.beginPath(); g.moveTo(0, -17); g.lineTo(12, 13); g.lineTo(0, 6); g.lineTo(-12, 13); g.closePath(); g.fillStyle = "#e8302a"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#fff"; g.stroke(); g.restore();
  }

  /* ---------- run loop ---------- */
  let raf = 0, last = performance.now(), slow = 0, ratio = Math.min(devicePixelRatio, touch ? 1.5 : 1.75), dead = false;
  function size() { renderer.setPixelRatio(ratio); renderer.setSize(root.clientWidth, root.clientHeight, false); cam.aspect = root.clientWidth / root.clientHeight; cam.updateProjectionMatrix(); snap = true; }
  const ro = new ResizeObserver(size); ro.observe(root); size();
  function loop(t) {
    if (dead) return;
    raf = requestAnimationFrame(loop);
    const raw = (t - last) / 1000; last = t;
    if (phoneOpen()) { letGo(); renderer.render(scene, cam); return; }
    // drop the resolution a little on slow devices
    slow = raw > .03 && raw < .2 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 50 && ratio > .8) { ratio = Math.max(.8, ratio - .25); slow = 0; size(); }
    let dt = Math.max(0, Math.min(.1, raw));
    while (dt > 0) { step(Math.min(dt, 1 / 40)); dt -= 1 / 40; }
    renderer.render(scene, cam);
  }
  raf = requestAnimationFrame(loop);
  const onTheme = () => air.apply(currentTheme());
  addEventListener("port-theme", onTheme);

  /* ---------- leaving ---------- */
  let goAfter;
  function close() {
    if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect();
    removeEventListener("keydown", onKey); removeEventListener("keyup", onKey); removeEventListener("blur", letGo); removeEventListener("popstate", close); removeEventListener("port-theme", onTheme);
    scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => m.dispose()); });
    textures.forEach((t) => t.dispose()); renderer.dispose(); renderer.forceContextLoss();
    root.remove(); document.documentElement.style.overflow = ""; api.closed(goAfter);
  }
  function exit(id) { goAfter = id; if (history.state?.drive) history.back(); else close(); }
  history.pushState({ drive: true }, ""); addEventListener("popstate", close); // the phone's back button leaves the car, not the site
  root.addEventListener("click", (e) => {
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (a) e.target.closest("button").blur();
    if (a === "exit") exit(); else if (a === "run") startRun(); else if (a === "phone") api.openPhone();
  });
  $(".dcard button").onclick = () => atStop && exit(atStop.go);
  setTimeout(() => $(".dhelp")?.classList.add("off"), 9000);

  return { exit, state: () => ({ ...p, level, run, stop: atStop?.id, ratio, calls: renderer.info.render.calls }), place: (o) => { Object.assign(p, o); snap = true; } };
}
