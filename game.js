// The in-game phone: missions, map, radio, themes, cheats, and the way into drive mode.
import { THEMES, currentTheme } from "./world.js?v=15";
import * as radio from "./radio.js?v=15";

const MISSIONS = [
  { id: "cert", name: "Check the papers", how: "Open one of my certificates", pay: 500 },
  { id: "replay", name: "The 2:13 AM job", how: "Replay the DustTrack rollback", pay: 1000 },
  { id: "ship", name: "Blue to green", how: "Ship version 2 on the load balancer", pay: 1000 },
  { id: "video", name: "Drive-in movie", how: "Play one of my videos", pay: 500 },
  { id: "read", name: "Required reading", how: "Open one of my articles", pay: 500 },
  { id: "drive", name: "Get behind the wheel", how: "Take the car out", pay: 1000 },
  { id: "tour", name: "Know the port", how: "Drive to all seven stops", pay: 2500 },
  { id: "run", name: "Release run", how: "Build, scan and deploy before time runs out", pay: 5000 },
  { id: "escape", name: "Incident resolved", how: "Lose the on-call team after causing trouble", pay: 3000 },
];
const PLACES = [["Certificates", "certificates"], ["Projects", "projects"], ["Blog", "blog"], ["Videos", "videos"], ["On the mic", "reels"], ["About me", "about"], ["Contact", "contact"]];
const CHEATS = [["turbo", "Scale up", "Twice the horsepower"], ["big", "Oversized instance", "A much bigger car"], ["moon", "Serverless gravity", "Traffic and cones fly away"]];

const $ = (s, r = document) => r.querySelector(s);
const store = { get() { try { return JSON.parse(localStorage.getItem("port-save")) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem("port-save", JSON.stringify(v)); } catch {} } };
const save = Object.assign({ done: [], stops: [] }, store.get());
export const cheats = {};
const cash = () => MISSIONS.reduce((n, m) => n + (save.done.includes(m.id) ? m.pay : 0), 0);
const money = (n) => "$" + n.toLocaleString("en-US");

/* ---------- banner ---------- */
const banner = document.createElement("div");
banner.className = "banner"; banner.setAttribute("role", "status");
document.body.append(banner);
let bannerTimer;
export function say(title, sub = "", tone = "win") {
  banner.innerHTML = `<b>${title}</b><span>${sub}</span>`;
  banner.dataset.tone = tone;
  banner.classList.add("on");
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => banner.classList.remove("on"), 2800);
}
export function complete(id) {
  if (save.done.includes(id)) return false;
  const m = MISSIONS.find((x) => x.id === id);
  save.done.push(id); store.set(save);
  say("Mission complete", `${m.name}, ${money(m.pay)}`);
  radio.sfx("win"); refresh();
  return true;
}

/* ---------- phone ---------- */
const icons = {
  drive: '<path d="M3 13l2-6h14l2 6v5h-3v-2H6v2H3z"/><circle cx="7" cy="13" r="1.4" fill="#0006"/><circle cx="17" cy="13" r="1.4" fill="#0006"/>',
  missions: '<path d="M5 3h14v18l-7-4-7 4z"/>', map: '<path d="M12 2a7 7 0 017 7c0 5-7 13-7 13S5 14 5 9a7 7 0 017-7z"/><circle cx="12" cy="9" r="2.6" fill="#0006"/>',
  radio: '<path d="M9 4l11-2v14a3 3 0 11-2-2.800V7l-7 1.300V19a3 3 0 11-2-2.800z"/>', themes: '<circle cx="12" cy="12" r="5"/><path d="M11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4z"/>',
  cheats: '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>', call: '<path d="M6 2l4 5-2 3c1 3 3 5 6 6l3-2 5 4c0 3-2 4-4 4C9 22 2 15 2 6c0-2 1-4 4-4z"/>',
};
const APPS = [["drive", "Drive"], ["missions", "Missions"], ["map", "Map"], ["radio", "Radio"], ["themes", "Themes"], ["cheats", "Cheats"]];
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg>`;

const fab = document.createElement("button");
fab.className = "phone-btn"; fab.setAttribute("aria-label", "Open game phone");
fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M8 1h8a2 2 0 012 2v18a2 2 0 01-2 2H8a2 2 0 01-2-2V3a2 2 0 012-2zm0 4v13h8V5z"/></svg><span></span>';
document.body.append(fab);

const phone = document.createElement("dialog");
phone.className = "gphone"; phone.setAttribute("aria-label", "Game phone");
document.body.append(phone);
let view = "home";

const row = (attrs, title, sub, end = "", cls = "") => `<li><button class="prow ${cls}" ${attrs}><span><b>${title}</b><small>${sub}</small></span>${end}</button></li>`;
const VIEWS = {
  home: () => `<div class="apps">${APPS.map(([k, n]) => `<button class="app a-${k}" data-app="${k}"><i>${svg(k)}</i>${n}</button>`).join("")}</div>
    <a class="pcall" href="https://wa.me/919044883117" target="_blank" rel="noopener">${svg("call")}WhatsApp Parth</a>`,
  missions: () => `<ul>${MISSIONS.map((m) => { const d = save.done.includes(m.id);
    return `<li class="prow ${d ? "done" : ""}"><span><b>${m.name}</b><small>${m.id === "tour" && !d ? `${m.how} (${save.stops.length} of 7)` : m.how}</small></span><em>${d ? "Done" : money(m.pay)}</em></li>`; }).join("")}</ul>`,
  map: () => `<ul>${PLACES.map(([n, id]) => row(`data-go="${id}"`, n, "Jump to this section")).join("")}</ul>`,
  radio: () => `<ul>${radio.STATIONS.map((s, i) => row(`data-station="${i}" aria-pressed="${radio.playing === i}"`, s.name, s.about, radio.playing === i ? "<em>On air</em>" : "")).join("")}
    ${row(`data-station="-1" aria-pressed="${radio.playing < 0}"`, "Radio off", "Silence and sound effects off")}</ul>`,
  themes: () => `<ul>${Object.entries(THEMES).map(([k, t]) => row(`data-theme-pick="${k}" aria-pressed="${currentTheme() === k}"`, t.label, currentTheme() === k ? "In use" : "Change the weather", `<i class="sw">${t.swatch.map((c) => `<u style="background:${c}"></u>`).join("")}</i>`)).join("")}</ul>`,
  cheats: () => `<ul>${CHEATS.map(([k, n, d]) => row(`data-cheat="${k}" aria-pressed="${!!cheats[k]}"`, n, d, `<em>${cheats[k] ? "On" : "Off"}</em>`)).join("")}</ul><p class="pnote">Cheats work while you drive.</p>`,
};
function refresh() {
  fab.querySelector("span").textContent = `${save.done.length}/${MISSIONS.length}`;
  if (!phone.open) return;
  const focus = document.activeElement?.dataset || {};
  const title = view === "home" ? "" : APPS.find((a) => a[0] === view)[1];
  phone.innerHTML = `<div class="pstat"><span>${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span><b>${money(cash())}</b></div>
    <div class="phead">${view === "home" ? "<h2>Port phone</h2>" : `<button class="pback" data-home>Back</button><h2>${title}</h2>`}</div>
    <div class="pbody">${VIEWS[view]()}</div><button class="pclose" data-close>Put phone away</button>`;
  for (const [k, v] of Object.entries(focus)) {
    const el = phone.querySelector(`[data-${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}="${v}"]`);
    if (el) { el.focus(); break; }
  }
}
export function openPhone(v = "home") { view = v; if (!phone.open) phone.showModal(); refresh(); }
fab.onclick = () => openPhone();

phone.addEventListener("click", (e) => {
  if (e.target === phone) {
    const r = phone.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) phone.close();
    return;
  }
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if ("close" in d) phone.close();
  else if ("home" in d) { view = "home"; refresh(); }
  else if (d.app === "drive") { phone.close(); startDrive(); }
  else if (d.app) { view = d.app; refresh(); }
  else if (d.go) { phone.close(); if (driving) driving.exit(d.go); else goTo(d.go); }
  else if (d.station) { radio.play(+d.station); refresh(); }
  else if (d.themePick) { setTheme(d.themePick); refresh(); }
  else if (d.cheat) { cheats[d.cheat] = !cheats[d.cheat]; refresh(); }
});

const goTo = (id) => document.getElementById(id)?.scrollIntoView();

/* ---------- themes ---------- */
export function setTheme(name) {
  document.documentElement.dataset.theme = name;
  try { localStorage.setItem("port-theme", name); } catch {}
  $('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
  dispatchEvent(new CustomEvent("port-theme", { detail: name }));
}

/* ---------- drive mode ---------- */
export let driving = null;
let loading = false;
async function startDrive() {
  if (driving || loading) return;
  loading = true;
  say("Starting the engine", "Opening the port", "info");
  try {
    const { drive } = await import("./drive.js?v=15");
    driving = drive({
      cheats, say, money, sfx: radio.sfx, openPhone, complete, cash, stops: save.stops,
      visit(id) {
        if (save.stops.includes(id)) return;
        save.stops.push(id); store.set(save);
        if (save.stops.length >= 7) complete("tour");
      },
      closed(id) { driving = null; dispatchEvent(new Event("port-resume")); fab.focus({ preventScroll: true }); if (id) goTo(id); },
    });
    dispatchEvent(new Event("port-pause"));
    complete("drive");
  } catch (err) {
    console.error(err);
    say("Couldn't start the car", "This browser may not support 3D graphics", "fail");
  }
  loading = false;
}
document.querySelectorAll("[data-drive]").forEach((b) => (b.onclick = startDrive));

/* ---------- things on the page that count as missions ---------- */
document.addEventListener("click", (e) => {
  const hit = (s) => e.target.closest(s);
  if (hit("[data-cert]")) complete("cert");
  else if (hit("#replay-btn")) complete("replay");
  else if (hit("#ship-btn")) complete("ship");
  else if (hit("#player button, [data-v]")) complete("video");
  else if (hit(".post")) complete("read");
}, true);
refresh();
