/* Scroll motion. Each part of the page plays like a slide: words first, then pictures,
   then both vanish. It is tied to the scroll position, so scrolling up plays it backwards.
   html[data-motion] is set in index.html: "calm" keeps the fades and drops the movement. */
(() => {
  const root = document.documentElement;
  const full = root.dataset.motion !== "calm";
  const all = (q, el = document) => [...el.querySelectorAll(q)];
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const ramp = (y, [a, b]) => clamp((y - a) / (b - a));
  const easeOut = (t) => 1 - (1 - t) ** 3;

  /* motion switch in the footer */
  const toggle = document.getElementById("motion-toggle");
  toggle.textContent = full ? "Turn motion off" : "Turn motion on";
  toggle.onclick = () => {
    try { localStorage.setItem("motion", full ? "calm" : "full"); } catch (e) {}
    location.replace(location.pathname + "?motion=" + (full ? "calm" : "full"));
  };

  /* background colour of each section; the page fades between them */
  const TONES = { top: "ink", certificates: "ink", projects: "mid", blog: "mid", videos: "ink", reels: "ink", about: "maroon", contact: "maroon" };
  const sections = Object.keys(TONES).map((id) => document.getElementById(id));
  const hero = sections[0], sheet = document.getElementById("blog");
  const links = all("#nav-links a");
  const bar = document.createElement("i");
  bar.className = "progress";
  document.getElementById("nav").append(bar);

  /* scenes hold still on wide screens while their words and pictures play */
  const scenes = all(".box.wide, .project, .posts, .theatre, .talks, .about-grid").map((el) => {
    const box = document.createElement("div");
    box.className = "scene";
    el.before(box);
    box.append(el);
    return { box, el, pinned: false };
  });

  /* headings and opening lines arrive word by word */
  all("main h2, .contact h2, .project h3, .box.wide h3, .project .lead, .about .lead").forEach((h) => {
    const words = h.textContent.trim().split(/\s+/);
    h.textContent = "";
    words.forEach((w, i) => {
      const s = document.createElement("span");
      s.className = "word";
      s.textContent = w;
      h.append(s, i < words.length - 1 ? " " : "");
    });
  });

  const PICS = ".box-pic, .panel, .post .pic, .player, .talk .pic, .reel .pic, .about img";
  const TEXT = "main h2, .contact h2, .box.wide h3, .box.wide .row, .box:not(.wide), .project-text > *, .post > :not(.pic), .more, .now, .playlist li, .reach, .talk-text, .reel > :not(.pic), .kit div, .about-grid > div > p, .mail, .resume, .links li";
  const pics = new Set(all(PICS));
  const items = all(PICS + "," + TEXT).map((el) => {
    el.classList.add("mv");
    return { el, pic: pics.has(el), words: all(".word", el), scene: scenes.find((s) => s.el.contains(el)), last: "" };
  });

  const docTop = (el) => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };
  const docLeft = (el) => { let x = 0; for (; el; el = el.offsetParent) x += el.offsetLeft; return x; };
  let vh = 0, max = 0;

  function measure() {
    vh = innerHeight;
    const wide = innerWidth > 900, nav = 64;
    scenes.forEach((s) => {
      const h = s.el.offsetHeight;
      s.pinned = wide && h <= vh - nav - 24;
      s.stick = nav + (vh - nav - h) / 2;
      s.hold = s.pinned ? Math.round(vh * 0.65) : 0;
      s.box.classList.toggle("pinned", s.pinned);
      s.box.style.setProperty("--stick", s.stick + "px");
      s.box.style.height = s.pinned ? h + s.hold + "px" : "";
    });
    max = root.scrollHeight - vh;
    scenes.forEach((s) => { s.start = docTop(s.box) - s.stick; });
    const texts = new Map();
    items.forEach((it) => { if (it.scene?.pinned && !it.pic) texts.set(it.scene, (texts.get(it.scene) || 0) + 1); });
    const nth = new Map();
    let flip = 0;
    items.forEach((it) => {
      const { el, pic, scene } = it;
      if (scene?.pinned) {
        const a = scene.start, b = a + scene.hold;
        const key = pic ? scene.box : scene, i = nth.get(key) || 0;
        nth.set(key, i + 1);
        if (pic) {
          it.in = [a - vh * (0.12 - i * 0.07), a + vh * (0.24 + i * 0.05)];
          it.out = [b + vh * 0.16, b + vh * 0.58];
        } else {
          const at = -0.5 + 0.34 * (i / Math.max(1, texts.get(scene) - 1));
          it.in = [a + vh * at, a + vh * (at + 0.22)];
          it.out = [b + vh * 0.06, b + vh * 0.46];
        }
      } else {
        /* no room to hold still: play as the element crosses the screen */
        const top = docTop(el), h = el.offsetHeight;
        it.in = [top - vh * (pic ? 0.94 : 0.98), top - vh * (pic ? 0.6 : 0.74)];
        it.out = [top + h - vh * 0.26, top + h - vh * 0.07];
      }
      /* things near the end of the page must finish arriving before the scroll runs out */
      if (it.in[1] > max - 4) it.in = [Math.min(it.in[0], max - vh * 0.3), max - 4];
      if (pic) {
        const w = el.offsetWidth, mid = docLeft(el) + w / 2;
        const row = el.closest(".reel-row");
        it.dx = row ? 0 : w > innerWidth * 0.7 ? (flip++ % 2 ? -1 : 1) : mid < innerWidth / 2 ? -1 : 1;
      }
      it.last = "";
    });
    wake();
  }

  function paint(y) {
    const w = innerWidth;
    items.forEach((it) => {
      const i = ramp(y, it.in), o = ramp(y, it.out), key = i.toFixed(3) + o.toFixed(3);
      if (key === it.last) return;
      it.last = key;
      const s = it.el.style, e = easeOut(i), gone = o * o;
      const split = it.words.length > 0;
      s.opacity = ((split ? 1 : e) * (1 - o)).toFixed(3);
      s.pointerEvents = i < 0.3 || o > 0.8 ? "none" : "";
      if (full) {
        if (it.pic) {
          const side = it.dx * (1 - e) * Math.min(w * 0.32, 420), rise = it.dx ? 0 : (1 - e) * 90;
          s.translate = `${side.toFixed(1)}px ${(rise - gone * 70).toFixed(1)}px`;
          s.scale = ((0.86 + 0.14 * e) * (1 - gone * 0.14)).toFixed(4);
          s.rotate = (it.dx * (1 - e) * 5).toFixed(2) + "deg";
        } else {
          s.translate = `0px ${((split ? 0 : (1 - e) * 46) - gone * 54).toFixed(1)}px`;
        }
      }
      const n = it.words.length;
      it.words.forEach((word, k) => {
        const t = easeOut(clamp((i - (k / n) * 0.65) / 0.35));
        word.style.opacity = t.toFixed(3);
        if (full) word.style.translate = `0px ${((1 - t) * 0.7).toFixed(3)}em`;
      });
    });
    if (y < hero.offsetHeight) hero.style.setProperty("--p", clamp(y / hero.offsetHeight).toFixed(4));
    const b = sheet.offsetTop - y, end = b + sheet.offsetHeight;
    if (b < vh && end > 0) sheet.style.setProperty("--q", (1 - Math.min(clamp((vh - b) / (vh * 0.75)), clamp(end / (vh * 0.6)))).toFixed(4));
  }

  let current = "", shown = scrollY, raf = 0, then = 0;
  function chrome() {
    bar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max) : 0})`;
    let at = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= vh * 0.55) at = i; });
    const id = sections[at].id;
    if (id === current) return;
    current = id;
    document.body.dataset.tone = TONES[id];
    links.forEach((a) => a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  }
  /* the drawn position glides after the real one, so a mouse wheel feels smooth */
  function step(now) {
    const dt = Math.min(64, now - then);
    then = now;
    const gap = scrollY - shown;
    shown = Math.abs(gap) < 0.5 || Math.abs(gap) > vh * 3 ? scrollY : shown + gap * (1 - Math.exp(-dt / 95));
    paint(shown);
    chrome();
    raf = shown === scrollY ? 0 : requestAnimationFrame(step);
  }
  function wake() { if (!raf) { then = performance.now(); raf = requestAnimationFrame(step); } }

  addEventListener("scroll", wake, { passive: true });
  let lastSize = "";
  new ResizeObserver(() => {
    const size = [innerWidth, innerHeight, document.body.offsetHeight].join();
    if (size !== lastSize) { measure(); lastSize = [innerWidth, innerHeight, document.body.offsetHeight].join(); }
  }).observe(document.body);
  addEventListener("resize", measure);
  document.fonts?.ready.then(measure);
  measure();
  shown = scrollY;
  paint(shown);
  chrome();
})();
