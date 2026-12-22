// Only these public files are needed by a static host.
const fs = require("node:fs");
const path = require("node:path");
const out = path.join(__dirname, "deploy");
const assets = ["app.js", "core.js", "ui.js", "style.css", "icon.svg", "landing.css", "landing.js"];
const pages = {
  "index.html": ["landing.html", "index.html", "builder.html"],
  "builder.html": ["index.html", "landing.html", "index.html"]
};
const manifest = [...assets, ...Object.keys(pages)];
fs.mkdirSync(out, {recursive:true});
for (const entry of fs.readdirSync(out,{withFileTypes:true})) {
  if (!manifest.includes(entry.name) || !entry.isFile()) {
    throw new Error("Unexpected deploy entry: " + entry.name + ". Move it before rebuilding.");
  }
}
for (const asset of assets) fs.copyFileSync(path.join(__dirname,asset), path.join(out,asset));
for (const [name,[source,from,to]] of Object.entries(pages)) {
  let html = fs.readFileSync(path.join(__dirname,source),"utf8").replaceAll('href="'+from+'"','href="'+to+'"');
  if (name === "index.html") html = html.replaceAll('href="landing.html"', 'href="index.html"');
  fs.writeFileSync(path.join(out,name),html);
}
console.log("Prepared " + manifest.length + " public files in deploy/");
