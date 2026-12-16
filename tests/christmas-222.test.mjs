import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const source=js.slice(js.indexOf("function vanocniRepertoar(){"),js.indexOf("function vytvorVanocniPredlohu("));
const api=new Function(source+";return {vanocniRepertoar,vanocniMelodie,vanocniTaktyNaRadek};")();
test("Koledy: pět skladeb, úplné takty, obě osnovy a správné délky",()=>{
 const songs=api.vanocniRepertoar();assert.equal(songs.length,5);
 assert.deepEqual(songs.map(s=>s.data().length),[8,23,8,14,12]);
 for(const song of songs){for(const bar of song.data()){
  for(const staff of [0,1]){let t=0;for(const n of bar.notes.filter(n=>n.s===staff)){assert.equal(n.t,t);t+=n.d;}assert.equal(t,song.beats*4);}
  for(const e of bar.events){assert.equal(e.notes.length,new Set(e.notes.map(n=>n.m)).size);assert.ok(e.notes.every(n=>n.m>=36&&n.m<=83));}
 }}
 assert.deepEqual(songs[0].data()[0].notes.filter(n=>n.s===0).map(n=>n.m),[72,67,67,65]);
});
test("Koledy: melodie bez MIDI, pomlky bez zvukových událostí a předznamenání",()=>{
 const songs=api.vanocniRepertoar();for(const song of songs){
  const low=song.id==="vanoce-nesem"?48:60;
  for(const bar of api.vanocniMelodie(song)){assert.ok(bar.notes.every(n=>n.s===0));assert.ok(bar.events.every(e=>e.notes.every(n=>n.m>=low&&n.m<=83)));}
 }
 assert.equal(songs[3].data()[0].notes.find(n=>n.m===66).y,65);
 assert.equal(songs[4].data()[2].notes.find(n=>n.m===71).a,"natural");
 assert.ok(songs[4].data()[2].notes.some(n=>n.k==="16th"));
 assert.ok(songs[4].data().at(-1).notes.some(n=>n.rest));
});
test("Koledy: přístup k předloze bez MIDI, hra a délka taktu",()=>{
 assert.match(js,/moon\?bar\*unitsPerBar\+/);assert.match(js,/\(\(b-od\)\*unitsPerBar\+event\.t\)/);
 assert.match(js,/unitsPerBar=moon\?\(meta\.beats\?meta\.beats\*4:12\)/);
 assert.match(js,/vytvorVanocniPredlohu\(vanocni\)/);assert.match(js,/vanocniDotyk\?vanocniMelodie\(vanocni\):vanocni\.data\(studovna\.endsWith\("-oktavy"\)\)/);
 assert.equal((js.match(/pridejVanocniKarty\(cilKaret\)/g)||[]).length,2);
});
test("Koledy: celý osm taktů dlouhý nápěv má na šířku dva řádky",()=>{
 assert.equal(api.vanocniTaktyNaRadek(2,true,false),4);
 assert.equal(api.vanocniTaktyNaRadek(3,true,false),3);
 assert.equal(api.vanocniTaktyNaRadek(2,true,true),2);
 assert.equal(api.vanocniTaktyNaRadek(2,false,false),2);
 assert.match(js,/sheet\.classList\.toggle\("vanocni-compact"/);
});
test("Koledy: oktávový rozklad, 8 šestnáctin v 2/4 a žádný souběh držené klávesy",()=>{
 const songs=api.vanocniRepertoar(),jak=songs.find(s=>s.id==="vanoce-jak");
 assert.deepEqual(jak.data(true)[0].notes.filter(n=>n.s===1).map(n=>n.m),[48,55,60,55,48,55,60,55]);
 assert.deepEqual(jak.data()[0].notes.filter(n=>n.s===1).map(n=>n.m),[48,55,52,55]);
 for(const song of songs)for(const bar of song.data(true)){
   const bass=bar.notes.filter(n=>n.s===1);
   assert.equal(bass.length,song.beats*4);
   for(const n of bass){
     assert.equal(n.d,1);assert.equal(n.k,"16th");
     assert.ok(!bar.notes.some(v=>!v.rest&&v.s===0&&v.m===n.m&&v.t<=n.t&&v.t+v.d>n.t));
   }
 }
});
