const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const out=path.join(__dirname,"../deploy");
test("deploy contains only public files and matches source assets",()=>{
  const assets = ["app.js","core.js","ui.js","icon.svg","style.css","landing.css","landing.js"];
  assert.deepEqual(fs.readdirSync(out).sort(),[...assets,"index.html","builder.html"].sort());
  for (const name of assets) {
    assert.deepEqual(fs.readFileSync(path.join(out,name)),fs.readFileSync(path.join(__dirname,"..",name)));
  }
});
test("landing and builder links resolve within deploy",()=>{
  for(const page of ["index.html","builder.html"]) {
    const html=fs.readFileSync(path.join(out,page),"utf8");
    for (const [,url] of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
      assert.ok(fs.readdirSync(out).includes(url),url);
    }
    if(page==="index.html") assert.equal(html.match(/href="builder.html"/g)?.length,2);
    else assert.match(html,/href="index.html"/);
  }
});
