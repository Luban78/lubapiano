import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const read = path => readFileSync(new URL("../dist/" + path, import.meta.url), "utf8");
const html = read("index.html"), js = read("app.js"), css = read("style.css"), worker = read("sw.js");
const verze = worker.match(/const APP_VERSION = "([^"]+)"/)[1];

test("PWA: všechny odkazy na styly a skripty odpovídají vydání", () => {
  assert.ok(js.includes('const DEBUG_VERZE = "' + verze + '"'));
  for (const file of ["style.css","app.js","ucitel.js","zaklady.js","statistiky.js","prstoklad.js"]) {
    assert.ok(html.includes('./' + file + '?v=' + verze + '"'), file);
  }
  assert.doesNotMatch(worker, /ignoreSearch\s*:\s*true/);
});

test("PWA: při výpadku sítě se nevrací soubor jiné verze", async () => {
  const events = new Map(), scope = "https://example.test/lubapiano/";
  const url = new URL("style.css?v=" + verze, scope).href;
  const matches = [];
  const cache = {match: async req => {matches.push(req.url || String(req)); return (req.url || String(req)) === url ? "current-css" : undefined;}};
  vm.runInNewContext(worker, {
    URL, caches:{open:async()=>cache}, fetch:async()=>{throw Error("offline");},
    self:{registration:{scope},location:{origin:new URL(scope).origin},addEventListener:(type,fn)=>events.set(type,fn)}
  });
  const request = href => {let promise;events.get("fetch")({request:{url:href,method:"GET",mode:"cors"},respondWith:p=>promise=p});return promise;};
  assert.equal(await request(url),"current-css");
  await assert.rejects(request(new URL("style.css?v=old",scope).href),/offline/);
  assert.ok(matches.includes(url));
});

test("Akademie: nové větve a rozložení v obou orientacích", () => {
  assert.match(html,/id="academyPanel"[^>]*hidden/);
  assert.match(html,/class="academy-panel academy-redesign"/);
  assert.match(html,/class="academy-main-pane" hidden/);
  const layout = css.split("/* 0.1.8.178 – Akademie")[1];
  assert.ok(layout);
  assert.match(layout,/\.academy-main-pane\[hidden\]\{display:none!important;\}/);
  assert.match(layout,/@media \(orientation:landscape\)[\s\S]*?\.academy-chapter-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\);\}/);
  assert.match(layout,/\.academy-note-preview\{display:block/);
  assert.match(js,/obsah\.hidden = !rozbalena;/);
  assert.match(html,/id="academyCards"[^>]*hidden/);
  const split = css.split("/* 0.1.8.180 – Akademie")[1];
  assert.match(split,/grid-template-columns:minmax\(210px, \.34fr\) minmax\(0, \.66fr\)/);
  assert.match(split,/#academyCards[\s\S]*?overflow-y:auto/);
});
