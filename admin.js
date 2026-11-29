import { DEFAULTS, THEMES } from "./defaults.js";
import { mergeData, getLayout, SECTION_LABELS } from "./render.js";
import { firebaseConfig, ADMIN_EMAIL, EMAILJS } from "./firebase-config.js";

const $ = s => document.querySelector(s);
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));

/* ---------- schema: every editable thing on the site ---------- */
const T = (k, label, extra = {}) => ({ k, label, type: "text", ...extra });
const A = (k, label, extra = {}) => ({ k, label, type: "area", ...extra });
const I = (k, label, extra = {}) => ({ k, label, type: "image", ...extra });
const L = (k, label, item, itemLabel, extra = {}) => ({ k, label, type: "list", item, itemLabel, ...extra });
const heading = p => [T(p + ".eyebrow", "Small label above title"), T(p + ".titleBefore", "Title (normal part)"), T(p + ".titleAccent", "Title (coloured part)")];

const SCHEMA = [
  { id: "theme", tab: "Design & Dark mode", title: "Website design, Dark / Light mode and animations", hint: "Pick one of the 4 designs. The whole website changes. Then choose how visitors see the site: Light, Dark, or follow their device. You can also show or hide the Dark/Light button on the site.", custom: "theme", fields: [
    { k: "defaultMode", label: "First look for visitors", type: "select", options: ["light", "dark", "system"] },
    { k: "modeToggle", label: "Show Dark / Light button on website", type: "select", options: ["true", "false"], bool: true },
    { k: "animations", label: "Animations ON / OFF (master switch)", type: "select", options: ["true", "false"], bool: true },
    { k: "animStyle", label: "Scroll animation style", type: "select", options: ["smooth", "slide", "zoom", "flip", "blur", "mixed"] },
    { k: "bgEffect", label: "Animated background behind the top banner", type: "select", options: ["dots", "stars", "bubbles", "aurora", "waves", "none"] },
    { k: "planes", label: "Aeroplanes (flying across banner + on the globe)", type: "select", options: ["true", "false"], bool: true },
    { k: "scrollBar", label: "Scroll progress line at top", type: "select", options: ["true", "false"], bool: true },
    { k: "cardGlow", label: "Glow that follows mouse on cards", type: "select", options: ["true", "false"], bool: true },
    { k: "parallax", label: "Photo moves slightly while scrolling", type: "select", options: ["true", "false"], bool: true },
    { k: "clientsMarquee", label: "Regions strip scrolls like a ticker", type: "select", options: ["true", "false"], bool: true },
    { k: "customColors.on", label: "Use MY OWN colours (instead of the design's colours)", type: "select", options: ["false", "true"], bool: true },
    { k: "customColors.accent", label: "My main colour (buttons, highlights)", type: "color" },
    { k: "customColors.bg", label: "My page background", type: "color" },
    { k: "customColors.card", label: "My card colour", type: "color" },
    { k: "customColors.ink", label: "My text colour", type: "color" },
    { k: "customColors.dark", label: "My dark panel / menu colour", type: "color" } ] },
  { id: "layout", tab: "Page layout", title: "Page layout: what comes first, what comes last", hint: "Use the arrows to move a section up or down, and the Show / Hide box to switch it on or off. The top section (your photo and big title) always stays first.", custom: "layout" },
  { id: "reviews", tab: "Client reviews", title: "Client reviews", hint: "Add as many reviews as you want. Put the client's photo and a screenshot of the original review. To show this section on the website: Page layout tab, set Client reviews to Show. The 3 default reviews are only templates: replace them with real ones.", fields: [
    ...heading("reviews"), A("reviews.intro", "Intro", { full: 1 }),
    { k: "reviews.autoplay", label: "Slide automatically", type: "select", options: ["true", "false"], bool: true },
    L("reviews.items", "Reviews", [T("name", "Client name"), T("role", "Role / business"), T("country", "Country"),
      { k: "rating", label: "Stars (1 to 5)", type: "number", max: 5 }, A("text", "Review text", { full: 1 }),
      I("photo", "Client photo (optional)", { full: 1 }), I("screenshot", "Screenshot of the review (optional)", { full: 1 })], "Review") ] },
  { id: "brand", tab: "Brand & SEO", title: "Brand, name and Google text", fields: [
    T("brand.name", "Your name"), T("brand.mark", "Logo letters (2 letters)"),
    T("seo.title", "Browser / Google title", { full: 1 }), A("seo.description", "Google description", { full: 1 }) ] },
  { id: "hero", tab: "Top banner", title: "Top banner (the first thing visitors see)", hint: "Your name is shown big in the middle. Add your own photo (best: PNG with no background). Happy clients number: write only your real number, e.g. 25+. Leave empty to hide it.", fields: [
    T("hero.pill", "Small pill above name"), T("hero.nameLead", "Word before your name (I'm)"),
    T("hero.subtitle", "Line under your name", { full: 1 }),
    I("hero.photo", "Your photo (PNG with transparent background)", { full: 1 }),
    { k: "hero.showBlob", label: "Coloured circle behind photo (turn OFF if your PNG has no background)", type: "select", options: ["false", "true"], bool: true },
    T("hero.primaryText", "Main button text"), T("hero.primaryLink", "Main button link"),
    T("hero.secondaryText", "Second button text (when CV link is added)"),
    T("hero.followText", "Text above social icons"), T("hero.badgeText", "Round spinning badge text", { full: 1 }),
    A("hero.quote", "Short line on the right side", { full: 1 }),
    L("hero.chips", "Small tags on the right side", [T("text", "Tag")], "Tag"),
    T("hero.happyValue", "Happy clients number (e.g. 25+)"), T("hero.happyLabel", "Happy clients label"),
    T("hero.happyRating", "Rating (optional, e.g. 4.9 of 5)"), T("hero.happyNote", "Small text under it"),
    L("hero.happyAvatars", "Photos of happy clients (optional)", [I("photo", "Photo", { full: 1 })], "Photo") ] },
  { id: "intro", tab: "Intro heading", title: "Intro section under the banner", hint: "The big heading 'Building Websites & Brands That Sell', your intro paragraph and the 3 numbers.", fields: [
    T("hero.titleBefore", "Heading: first word"), T("hero.titleAccent", "Heading: coloured word"), T("hero.titleAfter", "Heading: rest", { full: 1 }),
    A("hero.intro", "Intro paragraph", { full: 1 }),
    L("roles", "Role words above heading", [T("text", "Role")], "Role"),
    L("stats", "Numbers", [T("value", "Number"), T("label", "Label")], "Number") ] },
  { id: "process", tab: "How I work", title: "How I work (steps)", hint: "Steps are numbered in order. Add, delete or move them.", fields: [
    ...heading("process"), L("process.items", "Steps", [T("title", "Title"), A("text", "Text", { full: 1 })], "Step") ] },
  { id: "faq", tab: "Questions (FAQ)", title: "Frequently asked questions", hint: "Check the answers and change anything that is not true for you.", fields: [
    ...heading("faq"), L("faq.items", "Questions", [T("q", "Question", { full: 1 }), A("a", "Answer", { full: 1 })], "Question") ] },
  { id: "world", tab: "World globe", title: "Worldwide globe", hint: "A rotating earth with lines from your country to your client countries. Latitude and longitude: search the city on Google Maps, right click and copy the two numbers.", fields: [
    ...heading("world"), A("world.text", "Text", { full: 1 }),
    { k: "world.bgGlobe", label: "Faint rotating globe behind the whole website", type: "select", options: ["true", "false"], bool: true },
    T("world.home.name", "Your location name"), T("world.home.lat", "Your latitude"), T("world.home.lng", "Your longitude"),
    L("world.markers", "Client countries on the globe", [T("name", "Name"), T("lat", "Latitude"), T("lng", "Longitude")], "Country"),
    L("world.items", "Numbers beside the globe", [T("value", "Number"), T("label", "Label")], "Number") ] },
  { id: "clients", tab: "Regions strip", title: "Regions / clients strip", fields: [
    T("clients.label", "Left label"), T("clients.note", "Right note"),
    L("clients.items", "Regions", [T("text", "Name")], "Region"),
    L("band.items", "Scrolling words band (Cream, Red, Forest looks)", [T("text", "Word")], "Word") ] },
  { id: "expertise", tab: "Services", title: "Services (How I bring ideas to life)", hint: "Add as many services as you want. The 2nd one opens first; visitors click any row to open it.", fields: [
    ...heading("expertise"), A("expertise.intro", "Intro", { full: 1 }), T("expertise.linkText", "Link text"),
    L("expertise.items", "Cards", [
      T("title", "Title"), T("tags", "Small tags (comma separated)", { full: 1 }), A("text", "Text", { full: 1 })], "Service") ] },
  { id: "about", tab: "About", title: "About me", fields: [
    ...heading("about"), A("about.text1", "Paragraph 1", { full: 1 }), A("about.text2", "Paragraph 2", { full: 1 }), A("about.text3", "Paragraph 3", { full: 1 }),
    L("about.facts", "Quick facts", [T("label", "Label"), T("value", "Value")], "Fact") ] },
  { id: "projects", tab: "Projects", title: "Featured projects", hint: "The 3 sample projects are placeholders. Replace them with your real work.", fields: [
    ...heading("projects"), A("projects.intro", "Intro", { full: 1 }), T("projects.linkText", "Link text"), T("projects.linkUrl", "Link URL"),
    { k: "projects.showFilters", label: "Show category buttons (All / Shopify / Web / Graphic)", type: "select", options: ["true", "false"], bool: true },
    L("projects.categories", "Categories (add, rename, delete)", [T("text", "Category name")], "Category"),
    L("projects.items", "Projects", [{ k: "category", label: "Category", type: "catselect" }, T("title", "Title"), T("tags", "Tags (comma separated)"), A("text", "Description", { full: 1 }), I("image", "Image", { full: 1 }), T("link", "Project link (optional)", { full: 1 })], "Project") ] },
  { id: "caseStudy", tab: "Case study", title: "Case study", fields: [
    ...heading("caseStudy"), T("caseStudy.heading", "Case study heading", { full: 1 }), A("caseStudy.text", "Text", { full: 1 }),
    I("caseStudy.image", "Image", { full: 1 }), T("caseStudy.linkText", "Link text"), T("caseStudy.linkUrl", "Link URL"),
    T("caseStudy.stat1Value", "Stat 1 value"), T("caseStudy.stat1Label", "Stat 1 label"),
    T("caseStudy.stat2Value", "Stat 2 value"), T("caseStudy.stat2Label", "Stat 2 label"),
    T("caseStudy.stat3Value", "Stat 3 value"), T("caseStudy.stat3Label", "Stat 3 label") ] },
  { id: "tech", tab: "Tools & skills", title: "Tech stack and skill bars", fields: [
    ...heading("tech"), T("tech.capsTitle", "Skill bars title"),
    L("tech.tools", "Tools", [T("abbr", "2 letters"), T("name", "Name")], "Tool"),
    L("tech.skills", "Skill bars", [T("name", "Skill"), { k: "percent", label: "Percent (0-100)", type: "number" }], "Skill") ] },
  { id: "journey", tab: "Experience", title: "Experience timeline", fields: [
    ...heading("journey"),
    L("journey.items", "Steps", [T("year", "Year"), T("title", "Title"), A("text", "Text", { full: 1 })], "Step") ] },
  { id: "contact", tab: "Contact & Email", title: "Contact details", hint: "Add your email, WhatsApp and phone here. Empty fields are hidden on the site.", fields: [
    T("contact.titleBefore", "Title (normal part)"), T("contact.titleAccent", "Title (coloured part)"),
    A("contact.text", "Text", { full: 1 }), T("contact.buttonText", "Button text"),
    T("contact.email", "Your email"), T("contact.whatsapp", "WhatsApp number (with country code, e.g. 923001234567)"), T("contact.phone", "Phone"),
    T("contact.location", "Location"), T("contact.availability", "Availability text"),
    T("contact.cvUrl", "CV link (PDF link or Google Drive link)", { full: 1 }),
    { k: "contact.formEnabled", label: "Show contact form on website", type: "select", options: ["true", "false"], bool: true },
    T("contact.formTitle", "Form title"), T("contact.formSuccess", "Message shown after sending", { full: 1 }) ] },
  { id: "messages", tab: "Messages", title: "Messages from your contact form", hint: "Messages sent by visitors appear here. Click Reply to answer by email.", custom: "messages" },
  { id: "footer", tab: "Social & Footer", title: "Social links and footer", fields: [
    L("social", "Social links", [T("name", "Name (GitHub, LinkedIn, Instagram, Behance...)"), T("url", "Link")], "Link"),
    T("footer.role", "Footer role line", { full: 1 }), T("footer.tagline", "Footer tagline", { full: 1 }) ] }
];

/* ---------- state ---------- */
let data = clone(DEFAULTS), dirty = false, fb = null, active = "theme";
const get = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
const set = (o, p, v) => { const ks = p.split("."); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; };
function mark(v = true) { dirty = v; const s = $("#status"); s.textContent = v ? "Unsaved changes" : "All changes saved"; s.classList.toggle("dirty", v); }
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2600); }

/* ---------- rendering ---------- */
function fieldHtml(f, base, val) {
  const path = base ? base + "." + f.k : f.k;
  const attr = `data-path="${esc(path)}"`;
  const cls = f.full ? "full" : "";
  if (f.type === "area") return `<label class="${cls}">${esc(f.label)}<textarea ${attr}>${esc(val)}</textarea></label>`;
  if (f.type === "color") return `<label class="${cls}">${esc(f.label)}<input type="color" ${attr} value="${esc(/^#[0-9a-f]{6}$/i.test(val) ? val : "#000000")}" style="height:44px;padding:4px"></label>`;
  if (f.type === "catselect") {
    const cats = (get(data, "projects.categories") || []).map(c => c.text);
    if (val && !cats.includes(val)) cats.push(val);
    return `<label class="${cls}">${esc(f.label)}<select ${attr}><option value="">(none)</option>${cats.map(o => `<option ${o === val ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`;
  }
  if (f.type === "number") return `<label class="${cls}">${esc(f.label)}<input type="number" min="0" max="${f.max || 100}" ${attr} value="${esc(val)}"></label>`;
  if (f.type === "select") return `<label class="${cls}">${esc(f.label)}<select ${attr}>${f.options.map(o => `<option ${o === val ? "selected" : ""}>${o}</option>`).join("")}</select></label>`;
  if (f.type === "image") {
    const src = String(val || "");
    return `<div class="full imgfield" data-imgpath="${esc(path)}"><img alt="" data-prev="${esc(src)}"><div class="col"><strong style="font-size:.85rem">${esc(f.label)}</strong>
      <input type="text" ${attr} value="${esc(src)}" placeholder="Image link, or upload below">
      <div><input type="file" accept="image/*" data-upload="${esc(path)}"></div></div></div>`;
  }
  if (f.type === "list") {
    const arr = get(data, path) || [];
    return `<div class="full"><strong>${esc(f.label)}</strong>${arr.map((it, i) => `
      <div class="item"><div class="item-head"><span>${esc(f.itemLabel)} ${i + 1}</span><span class="acts">
        <button class="btn small" data-act="up" data-list="${esc(path)}" data-i="${i}">↑</button>
        <button class="btn small" data-act="down" data-list="${esc(path)}" data-i="${i}">↓</button>
        <button class="btn small danger" data-act="del" data-list="${esc(path)}" data-i="${i}">Delete</button></span></div>
        <div class="grid">${f.item.map(sf => fieldHtml(sf, `${path}.${i}`, it[sf.k])).join("")}</div></div>`).join("")}
      <p><button class="btn small" data-act="add" data-list="${esc(path)}">+ Add ${esc(f.itemLabel)}</button></p></div>`;
  }
  return `<label class="${cls}">${esc(f.label)}<input type="text" ${attr} value="${esc(val)}"></label>`;
}

function renderTabs() {
  $("#tabs").innerHTML = SCHEMA.map(s => `<button class="${s.id === active ? "on" : ""}" data-tab="${s.id}">${esc(s.tab)}</button>`).join("");
}

function renderPanel() {
  const s = SCHEMA.find(x => x.id === active);
  let body = "";
  if (s.custom === "messages") { renderMessages(); return; }
  if (s.custom === "layout") {
    data.layout = getLayout(data);
    body = data.layout.map((x, i) => `<div class="item"><div class="item-head"><span>${i + 1}. ${esc(SECTION_LABELS[x.id])}</span><span class="acts">
      <select data-path="layout.${i}.visible" style="width:auto"><option value="true" ${x.visible ? "selected" : ""}>Show</option><option value="false" ${x.visible ? "" : "selected"}>Hide</option></select>
      <button class="btn small" data-act="up" data-list="layout" data-i="${i}">↑ Up</button>
      <button class="btn small" data-act="down" data-list="layout" data-i="${i}">↓ Down</button></span></div></div>`).join("");
  } else if (s.custom === "theme") {
    body = `<div class="grid">${s.fields.map(f => fieldHtml(f, "", String(get(data, f.k)))).join("")}</div><h3 style="margin:22px 0 10px">Website design</h3><div class="themes">${Object.entries(THEMES).map(([k, t]) => `<button type="button" class="theme ${data.theme === k ? "on" : ""}" data-theme="${k}"><i style="background:linear-gradient(90deg,${t.preview[0]} 0 34%,${t.preview[1]} 34% 67%,${t.preview[2]} 67%)"></i><strong>${esc(t.label)}</strong><small style="display:block;color:#5a6473;font-size:.74rem;margin-top:3px">${esc(t.desc)}</small></button>`).join("")}</div>`;
  } else {
    body = `<div class="grid">${s.fields.map(f => fieldHtml(f, "", f.type === "list" ? null : get(data, f.k))).join("")}</div>`;
  }
  $("#panel").innerHTML = `<div class="group"><h2>${esc(s.title)}</h2><p class="hint">${esc(s.hint || "")}</p>${body}</div>`;
  loadPreviews();
}

let msgs = [];
async function renderMessages() {
  $("#panel").innerHTML = `<div class="group"><h2>Messages from your contact form</h2><p class="hint">Messages sent by visitors appear here. Click Reply to answer by email.</p><div id="msgList">Loading...</div></div>`;
  try {
    const q = fb.query(fb.collection(fb.db, "messages"), fb.orderBy("at", "desc"));
    const snap = await fb.getDocs(q);
    msgs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) { $("#msgList").textContent = "Could not load messages: " + (e.code || e.message) + ". Check that you published the new firestore.rules."; return; }
  const un = msgs.filter(m => !m.read).length;
  const tab = document.querySelector('[data-tab="messages"]'); if (tab) tab.textContent = "Messages" + (un ? ` (${un})` : "");
  $("#msgList").innerHTML = msgs.length ? msgs.map(m => `<div class="item" style="${m.read ? "" : "border-color:#9be22a;background:#fbfff0"}"><div class="item-head"><span>${esc(m.name)} &middot; <a href="mailto:${esc(m.email)}">${esc(m.email)}</a></span><span class="acts">
      <button class="btn small" data-msg="reply" data-id="${m.id}">Reply</button>
      <button class="btn small" data-msg="read" data-id="${m.id}">${m.read ? "Mark unread" : "Mark read"}</button>
      <button class="btn small danger" data-msg="del" data-id="${m.id}">Delete</button></span></div>
      <div style="font-size:.78rem;color:#5a6473">${new Date(m.at).toLocaleString()}${m.subject ? " &middot; " + esc(m.subject) : ""}</div>
      <p style="white-space:pre-wrap;margin:10px 0 0">${esc(m.message)}</p>
      ${m.reply ? `<div style="margin-top:10px;padding:10px 12px;border-left:3px solid #9be22a;background:#f4f8ea;border-radius:8px"><strong style="font-size:.78rem">Your reply (${new Date(m.repliedAt).toLocaleString()})</strong><p style="white-space:pre-wrap;margin:6px 0 0">${esc(m.reply)}</p></div>` : ""}
      <div class="replybox" id="rb-${m.id}" hidden><textarea id="rt-${m.id}" placeholder="Write your reply to ${esc(m.name)}..."></textarea><p><button class="btn primary small" data-msg="send" data-id="${m.id}">${EMAILJS.publicKey ? "Send reply to " + esc(m.email) : "Open in my email app"}</button></p></div></div>`).join("") : "<p>No messages yet.</p>";
}
async function resolveSrc(src) {
  if (/^fs:/.test(src)) {
    if (!fb) return "";
    try { const s = await fb.getDoc(fb.doc(fb.db, "images", src.slice(3))); return s.exists() ? s.data().data : ""; } catch (e) { return ""; }
  }
  return src;
}
function loadPreviews() {
  document.querySelectorAll("img[data-prev]").forEach(async img => { const u = await resolveSrc(img.dataset.prev); if (u) img.src = u; });
}

/* ---------- events ---------- */
document.addEventListener("input", e => {
  const el = e.target;
  if (el.dataset && el.dataset.path) {
    let v = el.value;
    if (el.type === "number") v = Math.max(0, Math.min(Number(el.max) || 100, Number(v) || 0));
    set(data, el.dataset.path, v); mark();
    if (el.closest("[data-imgpath]")) { const img = el.closest("[data-imgpath]").querySelector("img"); resolveSrc(v).then(u => { if (u) img.src = u; }); }
  }
});
document.addEventListener("change", async e => {
  const el = e.target;
  if (el.dataset && el.dataset.path && el.tagName === "SELECT") { set(data, el.dataset.path, el.value === "true" ? true : el.value === "false" ? false : el.value); mark(); }
  if (el.dataset && el.dataset.upload) {
    const file = el.files[0]; if (!file) return;
    if (!fb || !fb.user) return toast("Log in first (Firebase must be set up).");
    try {
      toast("Uploading...");
      const url = await shrink(file);
      const id = "img" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      await fb.setDoc(fb.doc(fb.db, "images", id), { data: url, name: file.name, at: Date.now() });
      set(data, el.dataset.upload, "fs:" + id); mark(); renderPanel(); toast("Image uploaded. Press Save changes.");
    } catch (err) { toast("Upload failed: " + (err.code || err.message)); }
  }
});
document.addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.msg) {
    const m = msgs.find(x => x.id === b.dataset.id); if (!m) return;
    if (b.dataset.msg === "reply") { const rb = document.getElementById("rb-" + m.id); rb.hidden = !rb.hidden; return; }
    if (b.dataset.msg === "send") {
      const text = document.getElementById("rt-" + m.id).value.trim(); if (!text) return toast("Write a reply first.");
      const subj = "Re: " + (m.subject || "your message");
      if (!EMAILJS.publicKey || !EMAILJS.serviceId || !EMAILJS.replyTemplate) { location.href = "mailto:" + m.email + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(text); return; }
      b.disabled = true;
      try {
        const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ service_id: EMAILJS.serviceId, template_id: EMAILJS.replyTemplate, user_id: EMAILJS.publicKey, template_params: { to_email: m.email, to_name: m.name, subject: subj, message: text, original_message: m.message, from_name: data.brand.name, reply_to: data.contact.email || "" } }) });
        if (!res.ok) throw new Error(await res.text());
        await fb.updateDoc(fb.doc(fb.db, "messages", m.id), { reply: text, repliedAt: Date.now(), read: true });
        toast("Reply sent to " + m.email); renderMessages();
      } catch (err) { b.disabled = false; toast("Could not send: " + String(err.message || err).slice(0, 80)); }
      return;
    }
    try {
      if (b.dataset.msg === "del") { if (!confirm("Delete this message?")) return; await fb.deleteDoc(fb.doc(fb.db, "messages", m.id)); }
      else await fb.updateDoc(fb.doc(fb.db, "messages", m.id), { read: !m.read });
      renderMessages();
    } catch (err) { toast("Failed: " + (err.code || err.message)); }
    return;
  }
  if (b.dataset.tab) { active = b.dataset.tab; renderTabs(); renderPanel(); }
  if (b.dataset.theme) { data.theme = b.dataset.theme; mark(); renderPanel(); toast("Design chosen. Press Save changes."); }
  if (b.dataset.act) {
    const arr = get(data, b.dataset.list), i = Number(b.dataset.i);
    if (b.dataset.act === "del") { if (confirm("Delete this item?")) arr.splice(i, 1); else return; }
    if (b.dataset.act === "up" && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    if (b.dataset.act === "down" && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    if (b.dataset.act === "add") {
      const f = findList(b.dataset.list);
      const blank = {}; f.item.forEach(x => blank[x.k] = x.type === "number" ? 80 : x.type === "select" ? x.options[0] : "");
      arr.push(blank);
    }
    mark(); renderPanel();
  }
});
function findList(path) {
  const stack = [];
  SCHEMA.forEach(s => (s.fields || []).forEach(f => { if (f.type === "list") stack.push(f); }));
  return stack.find(f => f.k === path.replace(/\.\d+.*$/, ""));
}
function shrink(file) {
  return new Promise((res, rej) => {
    const img = new Image(), r = new FileReader();
    r.onload = () => { img.src = r.result; };
    r.onerror = rej;
    img.onerror = rej;
    img.onload = () => {
      const png = file.type === "image/png" || file.type === "image/webp";
      const sizes = png ? [1400, 1100, 900, 700, 540] : [1400, 1100];
      for (const max of sizes) {
        const sc = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        let out = c.toDataURL(png ? "image/png" : "image/jpeg", 0.84);
        if (!png && out.length > 900000) out = c.toDataURL("image/jpeg", 0.7);
        if (out.length <= 950000) return res(out);
      }
      rej(new Error("Image too big, use a smaller one"));
    };
    r.readAsDataURL(file);
  });
}

/* ---------- firebase ---------- */
async function boot() {
  const bad = !firebaseConfig.apiKey || /PASTE/i.test(firebaseConfig.apiKey);
  $("#loginView").hidden = false;
  $("#email").value = ADMIN_EMAIL;
  if (bad) { $("#loginMsg").textContent = "Firebase is not set up yet. Paste your config in firebase-config.js (see README)."; return; }
  const V = "11.0.2";
  const [A, F, AU] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`)]);
  const app = A.initializeApp(firebaseConfig);
  fb = { db: F.getFirestore(app), doc: F.doc, getDoc: F.getDoc, setDoc: F.setDoc, collection: F.collection, getDocs: F.getDocs, query: F.query, orderBy: F.orderBy, deleteDoc: F.deleteDoc, updateDoc: F.updateDoc, auth: AU.getAuth(app), AU };
  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault(); $("#loginMsg").textContent = "";
    try { await AU.signInWithEmailAndPassword(fb.auth, $("#email").value.trim(), $("#password").value); }
    catch (err) { $("#loginMsg").textContent = "Login failed (" + (err.code || err.message) + "). Check email and password."; }
  });
  $("#forgot").addEventListener("click", async () => {
    try { await AU.sendPasswordResetEmail(fb.auth, $("#email").value.trim()); $("#loginMsg").className = "msg ok"; $("#loginMsg").textContent = "Reset email sent."; }
    catch (err) { $("#loginMsg").textContent = err.code || err.message; }
  });
  AU.onAuthStateChanged(fb.auth, async user => {
    fb.user = user;
    $("#loginView").hidden = !!user; $("#adminView").hidden = !user;
    if (user) await start();
  });
}
async function start() {
  try {
    const s = await fb.getDoc(fb.doc(fb.db, "portfolio", "main"));
    if (s.exists() && s.data().content) data = mergeData(DEFAULTS, JSON.parse(s.data().content));
  } catch (e) { toast("Could not load saved content: " + (e.code || e.message)); }
  mark(false); renderTabs(); renderPanel();
}
$("#saveBtn").addEventListener("click", async () => {
  try {
    await fb.setDoc(fb.doc(fb.db, "portfolio", "main"), { content: JSON.stringify(data), updatedAt: Date.now() });
    mark(false); toast("Saved. Your website is updated.");
  } catch (e) { toast("Save failed: " + (e.code || e.message)); }
});
$("#resetBtn").addEventListener("click", () => {
  if (!confirm("Reset ALL text, images and colours to the original defaults? (Press Save to apply)")) return;
  data = clone(DEFAULTS); mark(); renderPanel();
});
$("#logoutBtn").addEventListener("click", () => fb.AU.signOut(fb.auth));
window.addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
boot();
