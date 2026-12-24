/* Scroll motion. Everything here runs both ways: scrolling back up plays it in reverse.
   With the system's reduced-motion setting on, only the fades and colour changes run. */
(() => {
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = (q) => [...document.querySelectorAll(q)];
  const clamp = (n) => Math.max(0, Math.min(1, n));

  /* background colour of each section; the page fades between them */
  const TONES = { top: "ink", certificates: "ink", projects: "mid", blog: "mid", videos: "ink", reels: "ink", about: "maroon", contact: "maroon" };
  const sections = Object.keys(TONES).map((id) => document.getElementById(id));
  const hero = sections[0], sheet = document.getElementById("blog");
  const links = all("#nav-links a");
  const bar = document.createElement("i");
  bar.className = "progress";
  document.getElementById("nav").append(bar);

  let current = "", queued = false;
  function update() {
    queued = false;
    const vh = innerHeight;
    const rects = sections.map((s) => s.getBoundingClientRect());
    const max = root.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max) : 0})`;

    let at = 0;
    rects.forEach((r, i) => { if (r.top <= vh * 0.55) at = i; });
    const id = sections[at].id;
    if (id !== current) {
      current = id;
      document.body.dataset.tone = TONES[id];
      links.forEach((a) => a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    }
    if (still) return;
    if (rects[0].bottom > 0) hero.style.setProperty("--p", clamp(-rects[0].top / rects[0].height).toFixed(4));
    const b = rects[sections.indexOf(sheet)];
    if (b.top < vh && b.bottom > 0) {
      sheet.style.setProperty("--q", (1 - Math.min(clamp((vh - b.top) / (vh * 0.75)), clamp(b.bottom / (vh * 0.6)))).toFixed(4));
    }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  update();
  if (!("IntersectionObserver" in window)) return;

  /* headings rise word by word */
  all("main h2, .contact h2").forEach((h) => {
    const words = h.textContent.trim().split(/\s+/);
    h.textContent = "";
    words.forEach((w, i) => {
      const s = document.createElement("span");
      s.className = "word";
      s.style.setProperty("--n", i);
      s.textContent = w;
      h.append(s, i < words.length - 1 ? " " : "");
    });
    h.classList.add("words");
  });

  /* everything else fades and slides, neighbours slightly after each other */
  const groups = [".box", ".project-text > *", ".panel", ".post", ".more", ".theatre > *", ".reach", ".talk", ".reel", ".about img", ".about-grid > div > :not(h2)", ".mail", ".resume", ".links li"];
  const items = all(groups.join(","));
  items.forEach((el) => {
    el.classList.add("rv");
    el.style.setProperty("--n", Math.min(5, [...el.parentNode.children].indexOf(el)));
  });
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    e.target.classList.toggle("in", e.isIntersecting);
    e.target.classList.toggle("past", !e.isIntersecting && e.boundingClientRect.top < innerHeight / 3);
  }), { rootMargin: "-7% 0px -7% 0px" });
  [...items, ...all(".words")].forEach((el) => seen.observe(el));
})();
