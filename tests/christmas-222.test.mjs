import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
const api=new Function(js.slice(js.indexOf("function vanocniRepertoar(){"),js.indexOf("function vytvorVanocniPredlohu("))+";return {vanocniRepertoar,vanocniNoty};")();
test("Koledy: pět původních tónin a úplné melodické takty",()=>{
 const songs=api.vanocniRepertoar();
 assert.deepEqual(songs.map(s=>s.fifths),[0,2,0,-1,-2]);
 assert.deepEqual(songs.map(s=>s.rows.length),[8,8,8,12,20]);
 for(const s of songs){
  assert.equal(s.systems.reduce((a,b)=>a+b,0),s.rows.length);
  for(const row of s.rows){const n=api.vanocniNoty(s,row);assert.equal(n.reduce((a,b)=>a+b.d,0),s.beats*4);assert.ok(n.every(n=>n.s===0));}
 }
 assert.equal(api.vanocniNoty(songs[3],songs[3].rows[2])[0].sign,"♮");
 assert.equal(api.vanocniNoty(songs[4],songs[4].rows[0])[0].m,65);
});
test("Koledy: jedna karta, čtecí režim, žádný generovaný doprovod",()=>{
 assert.match(js,/cil=vanocni\?"vanoce-zpevnik"/);
 assert.match(js,/panel\.studovny\[cil\]=vanocni\?vytvorVanocniPredlohu\(\)/);
 assert.ok(!js.includes("function vanocniOktavovyDoprovod"));
 assert.ok(!js.includes("vanocniDotyk"));
 assert.match(js,/nastavOrientaci\("portrait",true\)/);
 assert.match(css,/scroll-snap-type:x mandatory/);
 assert.equal((js.match(/pridejVanocniKarty\(cilKaret\)/g)||[]).length,2);
});
test("Koledy: původní 2/4, 3/4, posuvky, pomlky a repetice",()=>{
 const s=api.vanocniRepertoar();assert.deepEqual(s.map(x=>x.beats),[2,3,2,2,3]);
 assert.ok(s[1].rows[3].repeatEnd&&s[1].rows[4].repeatStart);
 assert.ok(s[4].rows[8].repeatStart&&s[4].rows[11].repeatEnd);
 assert.ok(api.vanocniNoty(s[3],s[3].rows.at(-1)).some(n=>n.rest));
 assert.ok(api.vanocniNoty(s[3],s[3].rows[2]).every(n=>n.k==="16th"));
});