const {test} = require("node:test");
const assert = require("node:assert/strict");
const sk = require("../core.js");

test("sample hours and USD total", () => {
  const q = sk.calculate(sk.create(true).items);
  assert.deepEqual(q.amounts,[51000n,153000n,204000n,34000n]);
  assert.equal(sk.decimal(q.hours), "52");
  assert.equal(sk.money(q.total,"USD",true),"$4,420.00");
});
test("fractional hours and half-cent ties round per item", () => {
  const q = sk.calculate([{hours:".5",rate:"0.01"},{hours:"0.50",rate:".01"},{hours:"1.55",rate:"11.11"}]);
  assert.deepEqual(q.amounts,[1n,1n,1722n]);
  assert.equal(sk.money(q.total,"EUR",true),"€17.24");
  assert.equal(sk.decimal(q.hours),"2.55");
});
test("zero, blank and removed rows", () => {
  assert.equal(sk.calculate([]).total,0n);
  assert.equal(sk.calculate([sk.item(),{hours:"0",rate:"40"}]).total,0n);
  assert.equal(sk.money(0n,"GBP",true),"£0.00");
});
test("invalid numeric input suppresses totals", () => {
  for(const hours of ["-1","0.555","1e2",".","1,2","100000","NaN"]) {
    assert.equal(sk.calculate([{hours,rate:"1"}]).total,null);
  }
  assert.equal(sk.parseUnits("100000000","rate"),null);
});
test("large quotes retain cents past Number safe integer bounds", () => {
  const q = sk.calculate(Array(100).fill({hours:"99999.99",rate:"99999999.99"}));
  assert.equal(q.total,99999989990000000n);
  assert.equal(sk.money(q.total+1n,"USD",true),"$999,999,899,900,000.01");
});
test("local storage saves, reloads and keeps unfinished input", () => {
  const store = new Map();
  const storage = {getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  const d = sk.load(storage);
  d.client = "A & B"; d.items[0].hours = "."; d.color = "Teal";
  sk.save(storage,d);
  assert.deepEqual(sk.load(storage),d);
  assert.throws(()=>sk.importProposal(store.get(sk.key)));
  store.set(sk.key,"broken");
  assert.throws(()=>sk.load(storage));
  assert.equal(store.get(sk.key),"broken");
});
test("storage errors propagate for visible recovery", () => {
  assert.throws(()=>sk.save({setItem(){throw Error("quota");}},sk.create()),/quota/);
});
test("backup round trip and malformed import rejection", () => {
  const d = sk.create(true,new Date(2026,11,22));
  assert.equal(d.date,"2026-12-22");
  assert.deepEqual(sk.importProposal(JSON.stringify(d)),d);
  for(const changes of [{version:2},{currency:"XYZ"},{color:"__proto__"},{date:"2026-02-29"},
    {project:123},{client:"x".repeat(121)},{items:[{}]},{milestones:Array(101).fill(sk.milestone())}]) {
    assert.throws(()=>sk.importProposal(JSON.stringify({...d,...changes})));
  }
});
