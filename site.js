import { DEFAULTS } from "./defaults.js";
import { renderPage, mergeData, themeAccent } from "./render.js";

window.__fbReady = new Promise(r => { window.__fbResolve = r; });
let heroRaf = 0, globeRaf = 0, globeList = [], DOTS = null;
let extrasBound = false, autoTimer = null, ticking = false;
const FONTS = { lime: "Barlow+Condensed:wght@600;700;800", red: "Poppins:wght@500;600;700", forest: "Outfit:wght@500;600;700" };
function loadThemeFonts(t) {
  const q = FONTS[t]; if (!q || document.getElementById("font-" + t)) return;
  const l = document.createElement("link"); l.id = "font-" + t; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=" + q + "&display=swap"; document.head.appendChild(l);
}
async function notifyOwner(rec, to) {
  try {
    const { EMAILJS } = await import("./firebase-config.js");
    if (!EMAILJS || !EMAILJS.publicKey || !EMAILJS.serviceId || !EMAILJS.notifyTemplate || !to) return;
    await fetch("https://api.emailjs.com/api/v1.0/email/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ service_id: EMAILJS.serviceId, template_id: EMAILJS.notifyTemplate, user_id: EMAILJS.publicKey, template_params: { to_email: to, from_name: rec.name, from_email: rec.email, reply_to: rec.email, subject: rec.subject || "New website message", message: rec.message } }) });
  } catch (e) {}
}
const CACHE_KEY = "portfolio-cache-v1";
const app = document.getElementById("app");
let current = DEFAULTS;
let lastHtml = null;

function modeFor(d) {
  let saved = null;
  try { saved = localStorage.getItem("portfolio-mode"); } catch (e) {}
  if (d.modeToggle !== false && (saved === "dark" || saved === "light")) return saved;
  if (d.defaultMode === "dark") return "dark";
  if (d.defaultMode === "system") return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  return "light";
}
function customTheme(d) {
  let el = document.getElementById("custom-theme");
  const c = d.customColors, ok = v => /^#[0-9a-f]{3,8}$/i.test(String(v || "").trim());
  if (!c || !(c.on === true || c.on === "true") || !ok(c.accent) || !ok(c.bg) || !ok(c.card) || !ok(c.ink) || !ok(c.dark)) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement("style"); el.id = "custom-theme"; document.head.appendChild(el); }
  el.textContent = `html[data-theme][data-theme]{--accent:${c.accent};--blob:${c.accent}}
html[data-theme][data-theme]:not([data-mode="dark"]){--bg:${c.bg};--card:${c.card};--surface:${c.card};--ink:${c.ink};--ink-2:${c.ink};--client:${c.ink};--muted:color-mix(in srgb,${c.ink} 62%,${c.bg});--line:color-mix(in srgb,${c.ink} 14%,${c.bg});--track:color-mix(in srgb,${c.ink} 12%,${c.bg});--divider:color-mix(in srgb,${c.ink} 18%,${c.bg});--btn-bg:${c.dark};--badge:${c.dark};--dark-bg:${c.dark};--glass:color-mix(in srgb,${c.card} 80%,transparent);--soft:color-mix(in srgb,${c.card} 60%,transparent)}`;
}
function applyTheme(d) {
  customTheme(d);
  loadThemeFonts(d.theme);
  document.documentElement.setAttribute("data-anim", d.animations === false ? "off" : "on");
  document.documentElement.setAttribute("data-glow", d.cardGlow === false ? "off" : "on");
  document.documentElement.setAttribute("data-mode", modeFor(d));
  try { localStorage.setItem("portfolio-default-mode", d.defaultMode || "light"); localStorage.setItem("portfolio-toggle", d.modeToggle === false ? "0" : "1"); } catch (e) {}
  document.documentElement.setAttribute("data-theme", d.theme || "lime");
  try { localStorage.setItem("portfolio-theme", d.theme || "lime"); } catch (e) {}
}

function show(d) {
  current = d;
  applyTheme(d);
  if (d.seo && d.seo.title) document.title = d.seo.title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta && d.seo && d.seo.description) meta.setAttribute("content", d.seo.description);
  const html = renderPage(d);
  if (html !== lastHtml) {
    // first run: compare with the pre-rendered markup to avoid needless repaint
    app.innerHTML = html;
    lastHtml = html;
    bind();
    animate(d);
    extras(d);
    interactive(d);
    initGlobes(d);
    initHeroBg(d);
    hydrateImages();
  }
}

let io2 = null;
function variant(d, i) {
  const st = d.animStyle || "smooth";
  if (st === "slide") return i % 2 ? "from-right" : "from-left";
  if (st === "zoom") return "zoom";
  if (st === "flip") return "flip";
  if (st === "blur") return "blur";
  if (st === "mixed") return ["", "from-left", "zoom", "blur", "from-right", "flip", "drop"][i % 7];
  return "";
}
function animate(d) {
  if (io2) io2.disconnect();
  if (d.animations === false || !("IntersectionObserver" in window)) return;
  const groups = [
    [".section-head > *, .about-text, .facts, .case-head, .tech-head, .journey-head", ""],
    [".card.service", "stagger"], [".project", "stagger"], [".tool", "stagger"], [".timeline li", "stagger"],
    [".cap", "stagger"], [".clients-row", ""], [".case-img", "from-left"], [".case-body", "from-right"],
    [".cta-grid > *", "stagger"], [".stats > div", "stagger"], [".foot-grid, .foot-bottom", ""]
  ];
  const els = [];
  let k = 0;
  groups.forEach(([sel, mode]) => {
    let n = 0, lastParent = null;
    document.querySelectorAll(sel).forEach(el => {
      if (el.closest(".hero")) return;
      if (el.parentElement !== lastParent) { n = 0; lastParent = el.parentElement; }
      el.classList.add("reveal");
      if (mode === "from-left" || mode === "from-right") el.classList.add(mode);
      else { const v = variant(d, k++); if (v) el.classList.add(v); }
      if (mode === "stagger") el.style.setProperty("--d", Math.min(n * 0.08, 0.6) + "s");
      n++; els.push(el);
    });
  });
  io2 = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io2.unobserve(e.target); }
  }), { threshold: 0.05, rootMargin: "0px 0px -3% 0px" });
  els.forEach(el => io2.observe(el));
  // count-up for numbers like 4+ / 100%
  document.querySelectorAll(".stats dt, .case-stats dt").forEach(el => {
    const m = el.textContent.trim().match(/^(\d+)(.*)$/);
    if (!m) return;
    const end = +m[1], suf = m[2];
    const c = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; c.disconnect();
      const t0 = performance.now();
      (function tick(t) { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(tick); })(t0);
    }));
    c.observe(el);
  });
}

function bind() {
  const btn = document.getElementById("menuBtn");
  const nav = document.getElementById("mainNav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }));
  }
  const mb = document.getElementById("modeBtn");
  if (mb) mb.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-mode") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-mode", next);
    try { localStorage.setItem("portfolio-mode", next); } catch (e) {}
  });
  const header = document.querySelector(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const links = [...document.querySelectorAll("[data-nav]")];
  const map = { home: "home", about: "about", projects: "projects", reviews: "reviews", journey: "journey", contact: "contact" };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) links.forEach(l => l.classList.toggle("active", l.dataset.nav === e.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.values(map).forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
  }
}

const imgCache = {};
async function hydrateImages() {
  const nodes = [...document.querySelectorAll("img[data-fs]")];
  if (!nodes.length || !window.__fb) return;
  const { db, doc, getDoc } = window.__fb;
  for (const img of nodes) {
    const id = img.dataset.fs;
    try {
      if (!imgCache[id]) {
        const s = await getDoc(doc(db, "images", id));
        imgCache[id] = s.exists() ? s.data().data : "";
      }
      if (imgCache[id]) img.src = imgCache[id];
    } catch (e) {}
  }
}

// 1) show cached/default content instantly
let cached = null;
try { cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch (e) {}
show(cached ? mergeData(DEFAULTS, cached) : DEFAULTS);

// 2) then fetch the latest from Firebase (if configured), after the page has painted
(async () => {
  await new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 400)));
  try {
    const { firebaseConfig } = await import("./firebase-config.js");
    if (!firebaseConfig || !firebaseConfig.apiKey || /PASTE|YOUR/i.test(firebaseConfig.apiKey)) { window.__fbResolve && window.__fbResolve(null); return; }
    const appMod = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js");
    const fs = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js");
    const fbApp = appMod.initializeApp(firebaseConfig);
    const db = fs.getFirestore(fbApp);
    window.__fb = { db, doc: fs.doc, getDoc: fs.getDoc, addDoc: fs.addDoc, collection: fs.collection };
    window.__fbResolve && window.__fbResolve(window.__fb);
    const snap = await fs.getDoc(fs.doc(db, "portfolio", "main"));
    if (snap.exists()) {
      const remote = snap.data().content ? JSON.parse(snap.data().content) : null;
      if (remote) {
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(remote)); } catch (e) {}
        show(mergeData(DEFAULTS, remote));
      }
    }
    hydrateImages();
  } catch (e) { window.__fbResolve && window.__fbResolve(null); /* site keeps working with defaults/cache */ }
})();

/* ---------- extras: reviews slider, lightbox, progress bar, glow, parallax, word reveal ---------- */
function extras(d) {
  const on = d.animations !== false;
  // word-by-word headline
  const h1 = document.querySelector(".hero h1");
  if (h1 && on) {
    let i = 0;
    const split = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "w";
          const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++); w.appendChild(inner); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) split(n);
    });
    split(h1); h1.classList.add("split");
  }
  // reviews slider
  const track = document.getElementById("revTrack");
  clearInterval(autoTimer);
  if (track) {
    const step = () => (track.querySelector(".review") ? track.querySelector(".review").offsetWidth + 18 : 300);
    const go = dir => {
      const max = track.scrollWidth - track.clientWidth - 4;
      if (dir > 0 && track.scrollLeft >= max) track.scrollTo({ left: 0, behavior: "smooth" });
      else if (dir < 0 && track.scrollLeft <= 4) track.scrollTo({ left: max, behavior: "smooth" });
      else track.scrollBy({ left: dir * step(), behavior: "smooth" });
    };
    document.getElementById("revPrev").onclick = () => go(-1);
    document.getElementById("revNext").onclick = () => go(1);
    const sec = document.getElementById("reviews");
    if (sec.dataset.autoplay === "1" && on && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let paused = false;
      ["mouseenter", "focusin", "touchstart"].forEach(ev => sec.addEventListener(ev, () => paused = true, { passive: true }));
      ["mouseleave", "focusout"].forEach(ev => sec.addEventListener(ev, () => paused = false));
      autoTimer = setInterval(() => { if (!paused && !document.hidden) go(1); }, 4500);
    }
    track.querySelectorAll(".proof img").forEach(img => img.addEventListener("click", () => {
      const lb = document.createElement("div"); lb.className = "lightbox"; lb.setAttribute("role", "dialog");
      const big = document.createElement("img"); big.src = img.src; big.alt = img.alt; lb.appendChild(big);
      const close = () => { lb.remove(); document.removeEventListener("keydown", esc); };
      const esc = e => { if (e.key === "Escape") close(); };
      lb.addEventListener("click", close); document.addEventListener("keydown", esc); document.body.appendChild(lb);
    }));
  }
  // progress bar
  let bar = document.getElementById("progress");
  if (d.scrollBar !== false && on) { if (!bar) { bar = document.createElement("div"); bar.id = "progress"; document.body.appendChild(bar); } }
  else if (bar) bar.remove();
  window.__anim = { on, parallax: on && d.parallax !== false, bar: d.scrollBar !== false && on };
  if (extrasBound) return;
  extrasBound = true;
  const tick = () => {
    ticking = false;
    const y = window.scrollY, A = window.__anim || {};
    const b = document.getElementById("progress");
    if (b && A.bar) b.style.width = (y / Math.max(1, document.documentElement.scrollHeight - innerHeight) * 100) + "%";
    const root = document.documentElement;
    if (A.parallax && y < 1400) { root.style.setProperty("--py", (y * 0.07).toFixed(1) + "px"); root.style.setProperty("--pb", (y * -0.05).toFixed(1) + "px"); root.style.setProperty("--ps", (y * 0.12).toFixed(1) + "px"); }
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
  document.addEventListener("mousemove", e => {
    const el = e.target.closest && e.target.closest(".service,.project,.review,.facts");
    if (!el) return; const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left) + "px"); el.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });
}

/* ---------- project filters, contact form, magnetic buttons, card tilt ---------- */
let tiltBound = false;
function interactive(d) {
  const filters = document.querySelectorAll(".filters button");
  filters.forEach(b => b.addEventListener("click", () => {
    filters.forEach(x => x.classList.toggle("on", x === b));
    const cat = b.dataset.cat; let n = 0;
    document.querySelectorAll(".proj-grid .project").forEach(p => {
      const show = cat === "*" || p.dataset.cat === cat;
      p.hidden = !show;
      p.classList.remove("pop");
      if (show) { void p.offsetWidth; p.style.animationDelay = (n++ * 0.07) + "s"; p.classList.add("pop"); }
    });
  }));
  const form = document.getElementById("contactForm");
  if (form) form.addEventListener("submit", async e => {
    e.preventDefault();
    const msg = form.querySelector(".form-msg"), btn = form.querySelector("button[type=submit]");
    const v = n => String(form.elements[n].value || "").trim();
    msg.className = "form-msg";
    if (form.elements.website.value) return; // spam trap
    if (!v("name") || !v("message") || !/^\S+@\S+\.\S+$/.test(v("email"))) { msg.classList.add("err"); msg.textContent = "Please enter your name, a valid email and a message."; return; }
    let last = 0; try { last = Number(localStorage.getItem("portfolio-last-msg") || 0); } catch (x) {}
    if (Date.now() - last < 30000) { msg.classList.add("err"); msg.textContent = "Please wait a few seconds before sending another message."; return; }
    btn.disabled = true; msg.textContent = "Sending...";
    try {
      const fb = await Promise.race([window.__fbReady, new Promise(r => setTimeout(() => r(null), 6000))]);
      if (!fb) throw new Error("offline");
      const rec = { name: v("name").slice(0, 80), email: v("email").slice(0, 120), subject: v("subject").slice(0, 120), message: v("message").slice(0, 2000), at: Date.now(), read: false };
      await fb.addDoc(fb.collection(fb.db, "messages"), rec);
      notifyOwner(rec, form.dataset.email);
      try { localStorage.setItem("portfolio-last-msg", String(Date.now())); } catch (x) {}
      form.reset(); msg.classList.add("ok"); msg.textContent = form.dataset.ok || "Thank you! Your message has been sent.";
    } catch (err) {
      const to = form.dataset.email;
      msg.classList.add("err");
      if (to) { msg.innerHTML = "Could not send right now. <a href=\"mailto:" + to + "?subject=" + encodeURIComponent(v("subject") || "Website message") + "&body=" + encodeURIComponent(v("message")) + "\">Send by email instead</a>."; }
      else msg.textContent = "Could not send right now. Please try again later.";
    }
    btn.disabled = false;
  });
  if (d.animations === false || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover:hover)").matches) return;
  document.querySelectorAll(".btn-dark").forEach(b => {
    b.addEventListener("mousemove", e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * 10}px,${((e.clientY - r.top) / r.height - .5) * 8}px)`; });
    b.addEventListener("mouseleave", () => { b.style.transform = ""; });
  });
  document.querySelectorAll(".project").forEach(p => {
    p.addEventListener("mousemove", e => { const r = p.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; p.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`; });
    p.addEventListener("mouseleave", () => { p.style.transform = ""; });
  });
}

/* ---------- services accordion + globes ---------- */
(function () {
  document.addEventListener("click", e => {
    const h = e.target.closest(".svc-head"); if (!h) return;
    const item = h.parentElement, was = item.classList.contains("open");
    document.querySelectorAll(".svc").forEach(x => { x.classList.remove("open"); x.querySelector(".svc-head").setAttribute("aria-expanded", "false"); });
    if (!was) { item.classList.add("open"); h.setAttribute("aria-expanded", "true"); }
  });
})();

const LAND = [
  [[-168,66],[-160,70],[-140,70],[-125,70],[-95,72],[-80,68],[-62,60],[-55,52],[-67,45],[-70,41],[-76,35],[-81,30],[-80,25],[-84,29],[-90,29],[-97,27],[-97,21],[-92,18],[-88,21],[-87,16],[-83,10],[-79,9],[-83,8],[-86,12],[-92,15],[-105,20],[-110,24],[-114,31],[-117,32],[-121,35],[-124,40],[-124,48],[-130,55],[-140,60],[-152,60],[-165,55],[-160,59],[-165,63]],
  [[-80,9],[-72,12],[-62,10],[-52,5],[-50,0],[-35,-6],[-39,-14],[-41,-22],[-48,-26],[-53,-34],[-58,-38],[-65,-41],[-66,-47],[-69,-52],[-72,-54],[-75,-50],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0]],
  [[-10,36],[-9,43],[-1,46],[-4,48],[2,51],[8,54],[10,58],[5,62],[14,68],[25,71],[40,68],[60,69],[70,73],[90,76],[110,77],[130,72],[160,70],[180,68],[180,64],[165,60],[155,57],[142,52],[140,46],[131,42],[129,35],[126,38],[122,40],[121,32],[120,23],[108,21],[106,10],[100,13],[103,2],[98,8],[94,17],[88,22],[80,15],[77,8],[73,18],[68,23],[57,25],[50,30],[48,29],[56,26],[60,22],[52,15],[43,13],[35,28],[34,31],[36,36],[28,37],[27,41],[23,40],[20,40],[18,40],[15,38],[12,42],[8,44],[3,43],[-1,37]],
  [[-17,21],[-10,30],[-6,36],[10,37],[11,33],[20,31],[32,31],[34,28],[38,20],[43,12],[51,12],[46,4],[40,-3],[40,-15],[35,-24],[32,-29],[27,-34],[20,-35],[17,-30],[12,-17],[14,-8],[9,0],[9,4],[-5,5],[-13,8],[-17,14]],
  [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[135,-34],[129,-32],[116,-35],[113,-26]],
  [[-55,60],[-42,60],[-20,70],[-18,80],[-40,83],[-65,80],[-72,76],[-58,70]],
  [[-5,50],[1,51],[2,53],[-2,57],[-5,58.5],[-6,55],[-5,52]],
  [[95,5],[103,-1],[106,-6],[114,-8],[110,-3],[117,1],[109,2],[100,3]],
  [[131,31],[135,34],[140,36],[142,40],[141,44],[145,44],[140,38],[136,33]],
  [[172,-35],[178,-38],[174,-41],[168,-46],[167,-44],[172,-40]]
];
function inPoly(lon, lat, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1]; if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c; } return c; }
function dots() {
  if (DOTS) return DOTS;
  DOTS = [];
  for (let lat = -78; lat <= 80; lat += 2.6) {
    const step = 2.6 / Math.max(0.2, Math.cos(lat * Math.PI / 180));
    for (let lon = -180; lon < 180; lon += step) if (LAND.some(p => inPoly(lon, lat, p))) DOTS.push([lat, lon]);
  }
  return DOTS;
}
function initGlobes(d) {
  window.__planes = !(d.planes === false || d.planes === "false");
  cancelAnimationFrame(globeRaf);
  const old = document.getElementById("bgGlobe"); if (old) old.remove();
  const w = d.world || {};
  globeList = [];
  const cfgFor = el => { try { return JSON.parse(el.dataset.globe); } catch (e) { return { home: w.home, markers: w.markers || [] }; } };
  const main = document.getElementById("globe");
  if (main) globeList.push({ el: main, full: true, vis: true, cfg: cfgFor(main) });
  if (w.bgGlobe !== false && d.animations !== false) {
    const bg = document.createElement("canvas"); bg.id = "bgGlobe"; bg.className = "bg-globe"; bg.setAttribute("aria-hidden", "true");
    document.body.appendChild(bg);
    globeList.push({ el: bg, full: false, vis: true, cfg: { home: w.home, markers: w.markers || [] } });
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { const g = globeList.find(x => x.el === e.target); if (g) g.vis = e.isIntersecting; }));
    globeList.forEach(g => { if (g.full) io.observe(g.el); });
  }
  const still = d.animations === false || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frame = 0, colors = null, t0 = performance.now();
  const loop = now => {
    if ((frame++ % 90) === 0 || !colors) { const cs = getComputedStyle(document.documentElement); colors = { accent: cs.getPropertyValue("--accent").trim() || "#9be22a", ink: cs.getPropertyValue("--ink").trim() || "#111", line: cs.getPropertyValue("--line").trim() || "#ddd" }; }
    globeList.forEach(g => { if (g.vis && (g.full || frame % 2 === 0)) drawGlobe(g, now - t0, colors, still); });
    if (!still) globeRaf = requestAnimationFrame(loop);
  };
  globeRaf = requestAnimationFrame(loop);
}
function drawGlobe(g, t, col, still) {
  const cv = g.el, dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
  if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  const R = Math.min(W, H) * (g.full ? 0.4 : 0.46), cx = W / 2, cy = H / 2, tilt = 0.32;
  const lc = (still ? 40 : 40 + t * 0.006) + (window.scrollY || 0) * 0.04;
  const proj = (lat, lon, r = 1) => { const la = lat * Math.PI / 180, dl = (lon - lc) * Math.PI / 180; const x = Math.cos(la) * Math.sin(dl), y = Math.sin(la), z = Math.cos(la) * Math.cos(dl); const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt); return [cx + R * r * x, cy - R * r * y2, z2, x, y, z]; };
  const grd = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
  grd.addColorStop(0, col.accent); grd.addColorStop(1, col.accent);
  ctx.globalAlpha = g.full ? 0.1 : 0.05; ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
  ctx.globalAlpha = 0.5; ctx.strokeStyle = col.line; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
  ctx.fillStyle = col.ink;
  const rr = Math.max(1, R * 0.0105);
  dots().forEach(([la, lo]) => { const p = proj(la, lo); if (p[2] <= 0) return; ctx.globalAlpha = 0.18 + 0.6 * p[2]; ctx.beginPath(); ctx.arc(p[0], p[1], rr, 0, 7); ctx.fill(); });
  const home = g.cfg.home && isFinite(parseFloat(g.cfg.home.lat)) ? [parseFloat(g.cfg.home.lat), parseFloat(g.cfg.home.lng)] : null;
  const marks = (g.cfg.markers || []).map(m => ({ n: m.name, la: parseFloat(m.lat), lo: parseFloat(m.lng) })).filter(m => isFinite(m.la) && isFinite(m.lo));
  const pulse = (t % 2200) / 2200;
  ctx.lineWidth = 1.6; ctx.strokeStyle = col.accent; ctx.fillStyle = col.accent;
  if (home) marks.forEach(m => {
    const a = proj(home[0], home[1]), b = proj(m.la, m.lo); const dot = a[3] * b[3] + a[4] * b[4] + a[5] * b[5]; const ang = Math.acos(Math.max(-1, Math.min(1, dot)));
    ctx.beginPath(); let started = false; const pts = [];
    for (let i = 0; i <= 28; i++) {
      const f = i / 28, s = Math.sin(ang) || 1e-6; const k1 = Math.sin((1 - f) * ang) / s, k2 = Math.sin(f * ang) / s;
      const x = k1 * a[3] + k2 * b[3], y = k1 * a[4] + k2 * b[4], z = k1 * a[5] + k2 * b[5];
      const lift = 1 + 0.22 * Math.sin(Math.PI * f) * (ang / Math.PI + 0.3); const L = Math.hypot(x, y, z) || 1;
      const X = x / L * lift, Y = y / L * lift, Z = z / L * lift;
      const y2 = Y * Math.cos(tilt) - Z * Math.sin(tilt), z2 = Y * Math.sin(tilt) + Z * Math.cos(tilt);
      if (z2 < 0) { started = false; continue; }
      const px = cx + R * X, py = cy - R * y2; pts[i] = [px, py]; if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
    }
    ctx.globalAlpha = g.full ? 0.55 : 0.3; ctx.setLineDash([5, 5]); ctx.lineDashOffset = -t * 0.02; ctx.stroke(); ctx.setLineDash([]);
    if (g.full && window.__planes !== false) { const f = ((t * 0.00018 + marks.indexOf(m) * 0.23) % 1), k = Math.min(27, Math.floor(f * 28)); const A = pts[k], B = pts[k + 1]; if (A && B) { ctx.save(); ctx.globalAlpha = 1; ctx.translate(A[0], A[1]); ctx.rotate(Math.atan2(B[1] - A[1], B[0] - A[0])); ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-7, 6); ctx.lineTo(-3, 0); ctx.lineTo(-7, -6); ctx.closePath(); ctx.fillStyle = col.accent; ctx.fill(); ctx.restore(); } }
  });
  const mk = (la, lo, name, big) => { const p = proj(la, lo); if (p[2] <= 0.05) return; ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(p[0], p[1], big ? 5.5 : 4, 0, 7); ctx.fill(); ctx.globalAlpha = 0.5 * (1 - pulse); ctx.beginPath(); ctx.arc(p[0], p[1], 5 + pulse * 18, 0, 7); ctx.stroke();
    if (g.full && name) { ctx.globalAlpha = 0.95; ctx.fillStyle = col.ink; ctx.font = "600 12px Inter,system-ui,sans-serif"; ctx.fillText(name, p[0] + 9, p[1] + 4); ctx.fillStyle = col.accent; } };
  marks.forEach(m => mk(m.la, m.lo, m.n, false));
  if (home) mk(home[0], home[1], g.cfg.home.name, true);
  ctx.globalAlpha = 1;
}

/* ---------- banner background effects ---------- */

function initHeroBg(d) {
  cancelAnimationFrame(heroRaf);
  const cv = document.querySelector(".hero-bg"), fx = d.bgEffect || "dots";
  if (!cv || fx === "none" || d.animations === false) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = cv.getContext("2d"); let W = 0, H = 0, P = [], vis = true, mx = -999, my = -999, acc = "#f6a21a", fr = 0;
  const size = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const n = fx === "dots" ? Math.round(W * H / 14000) : fx === "stars" ? 120 : fx === "bubbles" ? 22 : 0; P = []; for (let i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * W, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4, r: 4 + Math.random() * 14, a: Math.random() * 6 }); };
  size(); addEventListener("resize", size);
  const hero = cv.parentElement;
  hero.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(hero);
  const frame = now => {
    if (fr++ % 120 === 0) acc = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || acc;
    if (vis) {
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = acc; ctx.strokeStyle = acc;
      if (fx === "dots") { P.forEach((p, i) => { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; const dx = mx - p.x, dy = my - p.y; if (Math.hypot(dx, dy) < 120) { p.x += dx * .012; p.y += dy * .012; } ctx.globalAlpha = .55; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 7); ctx.fill(); for (let j = i + 1; j < P.length; j++) { const q = P[j], e = Math.hypot(p.x - q.x, p.y - q.y); if (e < 90) { ctx.globalAlpha = (1 - e / 90) * .35; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } } }); }
      else if (fx === "stars") { P.forEach(p => { p.z -= 1.6; if (p.z <= 1) { p.x = Math.random() * W; p.y = Math.random() * H; p.z = W; } const k = W / p.z, x = W / 2 + (p.x - W / 2) * k, y = H / 2 + (p.y - H / 2) * k; ctx.globalAlpha = .5; ctx.beginPath(); ctx.arc(x, y, Math.max(.4, (1 - p.z / W) * 2.4), 0, 7); ctx.fill(); }); }
      else if (fx === "bubbles") { P.forEach(p => { p.y -= p.r * .03 + .15; p.a += .02; if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; } ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.a) * 8, p.y, p.r, 0, 7); ctx.stroke(); ctx.globalAlpha = .06; ctx.fill(); }); }
      else if (fx === "waves") { const t = now * .0016; [[.8, 20, 1.2, .1], [.88, 16, 1.7, .14], [.95, 12, 2.3, .2]].forEach(w => { ctx.globalAlpha = w[3]; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 8) ctx.lineTo(x, H * w[0] + Math.sin(x * .008 * w[2] + t * w[2]) * w[1]); ctx.lineTo(W, H); ctx.fill(); }); }
      else if (fx === "aurora") { const t = now * .0003; [[.2, .3, .5], [.8, .4, .4], [.5, .9, .45]].forEach((b, i) => { const x = W * (b[0] + Math.sin(t * (i + 1) + i) * .12), y = H * (b[1] + Math.cos(t * (i + 1.3)) * .1), r = Math.max(W, H) * b[2]; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, acc); g.addColorStop(1, "transparent"); ctx.globalAlpha = .22; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }); }
      ctx.globalAlpha = 1;
    }
    if (!reduce) heroRaf = requestAnimationFrame(frame);
  };
  heroRaf = requestAnimationFrame(frame);
}
