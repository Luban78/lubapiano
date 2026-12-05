import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const app=fs.readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const html=fs.readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
const css=fs.readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
const ctx=vm.createContext({});
vm.runInContext(app.slice(app.indexOf("function midiZapisnikNoty("),app.indexOf("let midiZapisnikData=")),ctx);
const e=(t,m,v)=>({t,data:[144,m,v]});
const z={bpm:60,rezim:"takt",konec:4130,events:[e(100,60,90),e(900,60,0),e(1100,62,90),e(1900,62,0),e(2100,64,90),e(2900,64,0),e(3100,65,90),e(4100,65,0)]};
test("MIDI zápisník: C D E F jako čtyři čtvrťové v jednom taktu",()=>{
 const n=ctx.midiZapisnikPrepis(z);
 assert.equal(JSON.stringify(n.map(q=>[q.midi,q.pozice,q.delka,q.takt])),JSON.stringify([[60,0,4,0],[62,4,4,0],[64,8,4,0],[65,12,4,0]]));
});
test("MIDI zápisník: dvě půlové a celá nota",()=>{
 const pul={...z,events:[e(100,60,90),e(2000,60,0),e(2100,64,90),e(4100,64,0)]};
 assert.equal(JSON.stringify(ctx.midiZapisnikPrepis(pul).map(q=>q.delka)),"[8,8]");
 const cela={...z,events:[e(100,60,90),e(4100,60,0)]};
 assert.equal(ctx.midiZapisnikPrepis(cela)[0].delka,16);
});
test("MIDI zápisník: plán poslechu zachová kanál, velocity, pedál a skutečné délky, bez mutace",()=>{
 const take={...z,events:[{t:0,data:[176,64,127]},...z.events,{t:4200,data:[176,64,0]}]};
 const orig=JSON.stringify(take),p=ctx.midiZapisnikPlanPrehravani(take);
 assert.equal(p.events[1].t,0);
 assert.equal(p.events[2].t,800);
 assert.equal(p.events.at(-1).t,4100);
 assert.equal(p.events[0].data[1],64);
 assert.equal(p.events[1].data[2],90);
 assert.equal(JSON.stringify(take),orig);
 assert.equal(ctx.midiZapisnikPlanPrehravani({events:[]}),null);
});
test("MIDI zápisník: nový režim i poslech a responzivní osnova",()=>{
 for(const id of ["mzRecordBar","mzRecord","mzPlay","mzStop"])assert.ok(html.includes('id="'+id+'"'));
 assert.match(css,/\.mz-score-scroll svg\{display:block;width:100%;/);
 assert.ok(app.includes('lubapiano-midi-zapisnik-01'));
});

test("MIDI zápisník: podrobný takt – tečkovaná čtvrťová, osminová a půlová",()=>{
 const take={bpm:60,rezim:"takt",podrobny:true,konec:4000,events:[e(0,60,90),e(1500,60,0),e(1500,62,90),e(2000,62,0),e(2000,64,90),e(4000,64,0)]};
 const n=ctx.midiZapisnikPrepis(take);
 assert.equal(JSON.stringify(n.map(q=>[q.pozice,q.delka])),"[[0,6],[6,2],[8,8]]");
});
test("MIDI zápisník: podrobný takt – čtvrťová pomlka",()=>{
 const take={bpm:60,rezim:"takt",podrobny:true,konec:4000,events:[e(0,60,90),e(1000,60,0),e(2000,64,90),e(4000,64,0)]};
 assert.equal(JSON.stringify(ctx.midiZapisnikPomlky(ctx.midiZapisnikPrepis(take),"treble")),'[{"pozice":4,"delka":4}]');
});
test("MIDI zápisník: šestnáctiny a mazání",()=>{
 const take={bpm:60,rezim:"takt",podrobny:true,konec:4000,events:[e(0,60,90),e(250,60,0),e(250,62,90),e(500,62,0),e(500,64,90),e(750,64,0),e(750,65,90),e(1000,65,0),e(1000,67,90),e(4000,67,0)]};
 assert.equal(JSON.stringify(ctx.midiZapisnikPrepis(take).map(q=>q.delka)),"[1,1,1,1,12]");
 assert.ok(html.includes('id="mzDelete"'));assert.ok(html.includes('id="mzDetail"'));
});

test("MIDI zápisník: volitelné vyrovnání čtyř šestnáctin s dlouhým závěrem",()=>{
 for(const [bpm,starts,durs] of [[60,[0,250,475,590,810],[226,242,319,274,2521]],[30,[0,600,1100,1900,2450],[730,645,697,638,4775]]]){
  const notes=[60,62,64,65,67],take={bpm,rezim:"takt",podrobny:true,konec:60000/bpm*4,events:notes.flatMap((m,i)=>[e(starts[i],m,90),e(starts[i]+durs[i],m,0)]).sort((a,b)=>a.t-b.t)};
  const original=JSON.stringify(take);
  const n=ctx.midiZapisnikPrepis({...take,vyrovnat:true});
  assert.equal(JSON.stringify(n.map(q=>[q.pozice,q.delka])),"[[0,1],[1,1],[2,1],[3,1],[4,12]]");
  assert.equal(JSON.stringify(take),original);
  assert.equal(ctx.midiZapisnikTramce(n).length,1);
 }
});
test("MIDI zápisník: vyrovnání nemění čtvrťovou pomlku ani současný akord",()=>{
 const take={bpm:60,rezim:"takt",podrobny:true,konec:4000,events:[e(0,60,90),e(1000,60,0),e(2000,64,90),e(4000,64,0)]};
 assert.equal(JSON.stringify(ctx.midiZapisnikPrepis(take)),JSON.stringify(ctx.midiZapisnikPrepis({...take,vyrovnat:true})));
 const akord={...take,events:[e(0,60,90),e(20,64,90),e(30,67,90),e(2000,60,0),e(2020,64,0),e(2030,67,0)]};
 assert.equal(JSON.stringify(ctx.midiZapisnikPrepis({...akord,vyrovnat:true}).map(q=>q.pozice)),"[0,0,0]");
 assert.ok(html.includes('id="mzSmooth"'));assert.ok(css.includes(".debug-overlay.mz-fullscreen"));
});

test("MIDI zápisník: více taktů, ligatura a původní MIDI",()=>{
 const take={bpm:60,rezim:"takty",konec:8000,events:[e(0,60,90),e(3000,60,0),e(3000,62,90),e(5000,62,0),e(5000,64,90),e(8000,64,0)]};
 const orig=JSON.stringify(take),n=ctx.midiZapisnikPrepis(take),d=n.filter(q=>q.midi===62);
 assert.equal(JSON.stringify(d.map(q=>[q.takt,q.pozice,q.delka,q.vazbaZpet,q.vazbaDal])),"[[0,12,4,false,true],[1,0,4,true,false]]");
 assert.equal(JSON.stringify(ctx.midiZapisnikTakty(n,true)),"[0,1]");
 assert.equal(JSON.stringify(take),orig);
});
test("MIDI zápisník: prázdný vnitřní takt a dlouhý tón přes dva takty",()=>{
 const t={bpm:60,rezim:"takty",konec:13000,events:[e(0,60,90),e(1000,60,0),e(12000,62,90),e(13000,62,0)]};
 assert.equal(JSON.stringify(ctx.midiZapisnikTakty(ctx.midiZapisnikPrepis(t),true)),"[0,1,2,3]");
 const n=ctx.midiZapisnikPrepis({...t,events:[e(0,48,90),e(9000,48,0)]});
 assert.equal(JSON.stringify(n.map(q=>q.delka)),"[16,16,4]");
 assert.ok(html.includes('id="mzRecordMulti"'));
});

test("MIDI zápisník: základní vícetaktový režim nezkrátí tří-dobou notu",()=>{
 const take={bpm:60,rezim:"takty",konec:4000,events:[e(0,60,90),e(3000,60,0),e(3000,62,90),e(4000,62,0)]};
 const n=ctx.midiZapisnikPrepis(take).filter(q=>q.midi===60);
 assert.equal(JSON.stringify(n.map(q=>[q.pozice,q.delka,q.vazbaZpet,q.vazbaDal])),"[[0,8,false,true],[8,4,true,false]]");
});
