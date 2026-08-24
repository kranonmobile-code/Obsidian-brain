// Bundelt de app tot één zelfstandig HTML-bestand (CSS + JS + alle assets als data-URI's).
// Run: node build-single.js  ->  dist/nachtwinkel-app.html
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const DIST_ASSETS = path.join(ROOT, "dist-assets");
const OUT_DIR = path.join(ROOT, "dist");
fs.mkdirSync(OUT_DIR, { recursive: true });

let html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
const js = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");

// CSS + JS inline — replacer-functies: anders interpreteert String.replace "$$" in de code als patroon
html = html.replace('<link rel="stylesheet" href="styles.css">', () => "<style>\n" + css + "\n</style>");
html = html.replace('<script src="app.js"></script>', () => "<script>\n" + js + "\n</script>");

// assets -> data-URI's (manifest: origineel pad | dist-bestand)
const manifest = fs.readFileSync(path.join(DIST_ASSETS, "_manifest.txt"), "utf8")
  .replace(/^﻿/, "")
  .split(/\r?\n/).filter(Boolean).map(l => l.split("|"));
let replaced = 0, missed = [];
for (const [orig, distName] of manifest) {
  const p = path.join(DIST_ASSETS, distName);
  if (!fs.existsSync(p)) { missed.push(orig); continue; }
  const mime = distName.endsWith(".jpg") ? "image/jpeg" : "image/png";
  const uri = "data:" + mime + ";base64," + fs.readFileSync(p).toString("base64");
  const before = html.length;
  html = html.split(orig).join(uri);
  if (html.length !== before) replaced++;
}

fs.writeFileSync(path.join(OUT_DIR, "nachtwinkel-app.html"), html);
const mb = (fs.statSync(path.join(OUT_DIR, "nachtwinkel-app.html")).size / 1024 / 1024).toFixed(2);
console.log("dist/nachtwinkel-app.html: " + mb + " MB, " + replaced + "/" + manifest.length + " assets ingebed" +
  (missed.length ? " — GEMIST: " + missed.join(", ") : ""));
