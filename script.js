/* ============ EDIT YOUR CONTENT HERE ============ */
const EMAIL = "pathakparthixc7503@gmail.com";

const CERTS = [
  { name: "Certified Kubernetes Application Developer", by: "Cloud Native Computing Foundation", date: "December 2026", color: "#2f62d9", img: "assets/cert-ckad.webp", verify: "https://training.linuxfoundation.org/certification/verify", wide: true },
  { name: "AWS CloudOps Engineer, Associate", by: "Amazon Web Services", date: "May 2026", color: "#a32a3c" },
  { name: "AWS Data Engineer, Associate", by: "Amazon Web Services", date: "May 2026", color: "#f0913a", text: "#2a0b1a", img: "assets/cert-dea.webp" },
  { name: "AWS AI Practitioner", by: "Amazon Web Services", color: "#ffdcb0", text: "#2a0b1a" },
  { name: "AWS Cloud Practitioner", by: "Amazon Web Services", color: "#136b60" },
];

const POSTS = [
  { title: "I don't deploy to Kubernetes. Git does.", date: "14 December 2026", img: "assets/blog-gitops.webp", url: "https://www.linkedin.com/pulse/i-dont-deploy-kubernetes-git-does-parth-pathak-jboxc",
    text: "How I moved DustTrack to pull-based GitOps with Argo CD, why I didn't autoscale everything, and the night a release rolled itself back." },
  { title: "Why observability matters in the age of AI", date: "10 September 2026", img: "assets/blog-observability.webp", url: "https://www.linkedin.com/pulse/why-observability-matters-age-ai-parth-pathak-lk6gf/",
    text: "Monitoring tells you something is wrong. Logs, metrics and traces help you find out why." },
];

const VIDEOS = [
  { id: "x5QPMop0fTQ", title: "Why Linux is everywhere in DevOps and AI", len: "25:44" },
  { id: "8r2GCtRUbOc", title: "What is a Terraform workspace?", len: "3:31" },
  { id: "DFpjUC8TZ54", title: "How freshers can get a DevOps job in 2026", len: "7:25" },
  { id: "RqVacwNuGME", title: "Where is DevOps heading? CNCF meetup at Paytm", len: "3:54" },
  { id: "BU0KG1FlcXI", title: "Install Ubuntu on Windows 11 with VirtualBox", len: "4:15" },
  { id: "k_Ly6udmNC0", title: "I met tech legends at DTU", len: "4:32" },
  { id: "IXG6FI0WYjs", title: "6 hours to build an AI agent: NSUT Agenthon", len: "2:22" },
];

// Subscriber counts read from each YouTube channel on 21 December 2026, rounded down
const TALKS = [
  { name: "Kunal Kushwaha", tag: "920K+ YouTube subscribers", title: "Walked Kunal Kushwaha through my DevOps projects", who: "Founder of WeMakeDevs, a community of 200,000+ developers. Bharat Builds Tour at DTU.", img: "assets/talk-kunal.webp", video: "assets/kunal-talk.mp4", alt: "Parth holding a mic to Kunal Kushwaha" },
  { name: "AWS global leaders", tag: "700+ people in the room", title: "In conversation with AWS global leaders", who: "Took the mic from the floor at DTU during the AWS fireside chat on the Bharat Builds Tour.", img: "assets/talk-dtu.webp", video: "assets/dtu-mic.mp4", alt: "Parth speaking into a mic in the DTU auditorium, AWS leaders on stage" },
];

const REELS = [
  { code: "DgvNcmNyUW2", img: "jatin", name: "Jatin Goel", tag: "AWS Golden Jacket holder", title: "Are AWS certificates enough?", who: "DevOps trainer" },
  { code: "DgIfkNXhYDL", img: "ajay", name: "Ajay Suneja", tag: "620K+ YouTube subscribers", title: "Skills developers need for 2027", who: "Senior SDE at adidas" },
  { code: "Df4hzDxKfmt", img: "saumya", name: "Saumya Singh", tag: "380K+ YouTube subscribers", title: "Becoming irreplaceable in the AI era", who: "Software Engineer at IBM, ex-Red Hat" },
  { code: "Df2OgzCqeNG", img: "devverse", name: "DevVerse 2026", tag: "speaker", title: "My talk on stage", who: "GDG Cloud Noida, New Delhi" },
  { code: "DejekveK3UC", img: "class", name: "My classmates", tag: "live class", title: "Why Kubernetes if Docker does the job?", who: "Teaching container orchestration" },
];

const LINKS = [
  ["WhatsApp: +91 90448 83117", "https://wa.me/919044883117"],
  ["LinkedIn", "https://www.linkedin.com/in/parth-pathak-741556217/"],
  ["GitHub", "https://github.com/parth1234560"],
  ["YouTube", "https://www.youtube.com/@parth_pathak_27"],
  ["Instagram", "https://www.instagram.com/heyparthpathak/"],
  ["X", "https://x.com/parth_pathak_27"],
];

const NIGHT = [
  { t: "2:13 AM", k: "", b: "I push the migration", s: "SQLite to PostgreSQL" },
  { k: "", b: "GitHub Actions builds and scans the images", s: "Then pushes them to Amazon ECR" },
  { k: "", b: "The new image tag is committed to Git", s: "The pipeline never touches the cluster directly" },
  { k: "", b: "Argo CD spots the change", s: "It checks the repository every 60 seconds" },
  { k: "bad", b: "The release fails", s: "The new version can't go live" },
  { k: "", b: "The pipeline reverts its own commit", s: "A rollback is just another Git change" },
  { t: "2:30 AM", k: "good", b: "The previous version is live again", s: "Zero manual rollback commands" },
];
/* ================================================ */

const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ext = 'target="_blank" rel="noopener"';

$("stack").innerHTML = CERTS.map((c, i) => {
  const btn = c.img ? `<button class="btn btn-small" data-cert="${i}">View certificate</button>` : "";
  const verify = c.verify ? `<a class="btn btn-small" href="${c.verify}" ${ext}>Verify</a>` : "";
  const style = `style="--c:${c.color};--t:${c.text || "#fff"};--i:${i}"`;
  const meta = `<p>${c.by}${c.date ? `<br>${c.date}` : ""}</p>`;
  return c.wide
    ? `<article class="box wide" ${style}><div><h3>${c.name}</h3><div class="row">${meta}${btn}${verify}</div></div>
       <button class="box-pic" data-cert="${i}" aria-label="Enlarge certificate"><img src="${c.img}" width="1200" height="927" alt="${c.name} certificate"></button></article>`
    : `<article class="box" ${style}><h3>${c.name}</h3><div class="row">${meta}${btn}</div></article>`;
}).join("");

document.querySelectorAll("[data-cert]").forEach((b) => b.addEventListener("click", () => {
  const c = CERTS[b.dataset.cert];
  $("cert-img").src = c.img;
  $("cert-img").alt = `${c.name} certificate`;
  $("cert-view").showModal();
}));
$("cert-close").onclick = () => $("cert-view").close();
$("cert-view").onclick = (e) => { if (e.target === $("cert-view")) $("cert-view").close(); };

/* resume: show it first, download from inside the preview */
document.querySelectorAll("[data-resume]").forEach((a) => a.addEventListener("click", (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  $("resume-view").showModal();
}));
$("resume-close").onclick = () => $("resume-view").close();
$("resume-view").onclick = (e) => { if (e.target === $("resume-view")) $("resume-view").close(); };

$("posts").innerHTML = POSTS.map((p) => `<a class="post" href="${p.url}" ${ext}>
  <div class="pic"><img src="${p.img}" width="1100" height="619" loading="lazy" alt=""></div>
  <h3>${p.title}</h3><p>${p.text}</p><p>${p.date}</p><span class="go">Read on LinkedIn</span></a>`).join("");

const credit = (r) => `<span class="who-line"><strong>${r.name}</strong> <em>(${r.tag})</em></span><b>${r.title}</b><small>${r.who}</small>`;
$("talks").innerHTML = TALKS.map((t) => `<article class="talk"><div class="pic"><video src="${t.video}" poster="${t.img}" controls playsinline preload="none" aria-label="${t.alt}"></video></div><div class="talk-text">${credit(t)}</div></article>`).join("");
$("reel-row").innerHTML = REELS.map((r) => `<a class="reel" href="https://www.instagram.com/reel/${r.code}/" ${ext}>
  <div class="pic"><img src="assets/reel-${r.img}.webp" loading="lazy" alt="${r.name} with Parth"></div>${credit(r)}</a>`).join("");

$("links").innerHTML = LINKS.map(([n, u]) => `<li><a href="${u}" ${ext}>${n}</a></li>`).join("");
$("mail").href = `mailto:${EMAIL}`;
$("mail").textContent = EMAIL;

/* videos: nothing loads from YouTube until you press play */
$("playlist").innerHTML = VIDEOS.map((v, i) => `<li><button data-v="${i}">
  <img src="assets/yt-${v.id}.webp" width="118" height="66" loading="lazy" alt=""><div><b>${v.title}</b><span>${v.len}</span></div></button></li>`).join("");
function cue(i, play) {
  const v = VIDEOS[i];
  $("player").innerHTML = play
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" title="${v.title}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`
    : `<button aria-label="Play: ${v.title}"><img src="assets/yt-${v.id}.webp" alt=""><span class="play"><svg viewBox="0 0 24 24"><path d="M5 2l17 10L5 22z"/></svg></span></button>`;
  if (!play) $("player").firstChild.onclick = () => cue(i, true);
  $("now").textContent = v.title;
  document.querySelectorAll("[data-v]").forEach((b) => b.setAttribute("aria-current", +b.dataset.v === i));
}
document.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => {
  cue(+b.dataset.v, true);
  if (innerWidth < 900) $("player").scrollIntoView({ block: "center" });
}));
cue(0, false);

/* DustTrack replay */
$("steps").innerHTML = NIGHT.map((n) => `<li class="${n.k} on"><b>${n.b}</b><span>${n.s}</span></li>`).join("");
let nightTimer;
function replay() {
  clearInterval(nightTimer);
  const list = $("steps"), items = [...list.children], btn = $("replay-btn");
  list.classList.add("playing");
  items.forEach((li) => li.classList.remove("on"));
  btn.disabled = true;
  let i = 0;
  const tick = () => {
    items[i].classList.add("on");
    $("clock").textContent = NIGHT[i].t || "2:" + Math.round(13 + (17 * i) / (NIGHT.length - 1)) + " AM";
    if (++i === items.length) { clearInterval(nightTimer); btn.disabled = false; }
  };
  tick();
  nightTimer = setInterval(tick, 1100);
}
$("replay-btn").onclick = replay;

/* blue-green traffic */
const NS = "http://www.w3.org/2000/svg", wires = document.querySelectorAll(".wire");
let share = 0, target = 0, bgOn = false, dots = [], last = 0, spawn = 0, shipping = false;
function frame(t) {
  if (!bgOn) return;
  const dt = Math.max(0, Math.min(50, t - last));
  last = t;
  share += Math.sign(target - share) * Math.min(Math.abs(target - share), dt / 3200);
  if ((spawn += dt) > 130) {
    spawn = 0;
    const g = Math.random() < share, c = document.createElementNS(NS, "circle");
    c.setAttribute("r", 6);
    c.setAttribute("fill", g ? "#35d0a5" : "#5b8cff");
    $("dots").append(c);
    dots.push({ c, w: wires[g ? 1 : 0], p: 0 });
  }
  dots = dots.filter((d) => {
    d.p += dt / 1100;
    if (d.p >= 1) { d.c.remove(); return false; }
    const q = d.w.getPointAtLength(d.p * d.w.getTotalLength());
    d.c.setAttribute("cx", q.x);
    d.c.setAttribute("cy", q.y);
    return true;
  });
  if (shipping && share === target) {
    shipping = false;
    const g = target === 1;
    $("env-blue").classList.toggle("off", g);
    $("env-green").classList.toggle("off", !g);
    $("bg-status").textContent = g ? "All traffic on green. Blue waits in case of rollback." : "Rolled back. All traffic on blue.";
    $("ship-btn").textContent = g ? "Roll back" : "Ship version 2";
    $("ship-btn").disabled = false;
  }
  requestAnimationFrame(frame);
}
$("ship-btn").onclick = () => {
  const go = target === 0;
  $("ship-btn").disabled = true;
  $("env-green").classList.remove("off");
  $("env-blue").classList.remove("off");
  $("bg-status").textContent = go ? "Green is starting. Waiting for health checks." : "Moving traffic back to blue.";
  setTimeout(() => {
    if (go) $("bg-status").textContent = "Green is healthy. Shifting traffic.";
    target = go ? 1 : 0;
    shipping = true;
    if (calm) share = target;
  }, go ? 1400 : 200);
};
new IntersectionObserver(([e]) => {
  const was = bgOn;
  bgOn = e.isIntersecting;
  if (bgOn && !was) { last = performance.now(); requestAnimationFrame(frame); }
}).observe($("bg"));

/* containers drop in; the replay runs once when first seen */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  if (e.target.id === "replay") { if (!calm) replay(); }
  else [...e.target.children].forEach((b) => b.classList.add("in"));
}), { threshold: 0.12 });
io.observe($("stack"));
io.observe($("replay"));

/* nav */
const nav = $("nav"), solid = () => nav.classList.toggle("solid", scrollY > 80);
addEventListener("scroll", solid, { passive: true });
solid();
const menu = (o) => { nav.classList.toggle("open", o); $("nav-toggle").setAttribute("aria-expanded", o); };
$("nav-toggle").onclick = () => menu(!nav.classList.contains("open"));
$("nav-links").onclick = (e) => { if (e.target.closest("a")) menu(false); };
