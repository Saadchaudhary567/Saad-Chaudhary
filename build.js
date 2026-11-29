// Optional: node build.js  -> pre-renders the default content into index.html (better SEO / instant first paint).
import fs from "node:fs";
import { DEFAULTS } from "./defaults.js";
import { renderPage } from "./render.js";
const f = new URL("./index.html", import.meta.url);
let html = fs.readFileSync(f, "utf8");
html = html.replace(/<!--SSR-->[\s\S]*?<!--\/SSR-->/, "<!--SSR-->" + renderPage(DEFAULTS) + "<!--/SSR-->");
fs.writeFileSync(f, html);
console.log("index.html pre-rendered");
