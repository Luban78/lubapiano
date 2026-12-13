import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Menuet: 32 taktů, jedna melodie, každá nota v C4–H5",()=>{const t=fn("mobilniMenuet")();assert.equal(t.length,32);for(const m of t){assert.equal(m.notes.reduce((s,n)=>s+n.d,0),12);assert.ok(m.notes.every(n=>n.m>=60&&n.m<=83&&n.s===0));assert.ok(m.events.every(e=>e.notes.length===1));}assert.deepEqual(t[0].notes.map(n=>n.m),[74,67,69,71,72]);});
test("Dotykový Menuet: 24 kláves a průchod kompletní melodií",()=>{const nodes=[],node=tag=>({tag,children:[],textContent:"",style:{},classList:{remove(){},toggle(){},add(){}},append(...a){this.children.push(...a)},setAttribute(){},addEventListener(){},clientWidth:0,clientHeight:0});const ctx={document:{createElement:t=>{const n=node(t);nodes.push(n);return n;}},svg:node,performance:{now:()=>0},clearInterval(){},setInterval(){return 1},nazevNoty:m=>String(m),zahrajKlikRytmu(){}};const data=fn("mobilniMenuetDveOsnovy",{mobilniMenuet:fn("mobilniMenuet")})();const box=fn("vytvorStudovnuBach",ctx)(data,true);assert.equal(nodes.filter(n=>n.className?.startsWith("piano-key ")).length,24);nodes.find(n=>n.textContent==="Začít cvičení").onclick();for(const m of data)for(const e of m.events)for(const n of e.notes)box.prijmiMidiStudovny(n.m);assert.match(nodes.find(n=>n.className==="feedback").textContent,/Hotovo.*100 %/);});
test("Moonlight: neviditelná posuvka má připomínku i v dalším taktu",()=>{const node=(tag,attr={},text="")=>({tag,attr,text,children:[],append(...v){this.children.push(...v)},replaceChildren(){this.children=[]}});const render=fn("kresliMoonlight",{svg:node,vyskaNoty:(m,k,y,r)=>y+2*r}),score=node("g"),note={id:1,t:0,d:1,s:0,v:1,k:"quarter",c:"G",y:60,m:60};const m={notes:[note],dirs:[]};render(score,m,0,{r:12,vrch:{treble:30,bass:150},gap:55},new Map(),null);assert.ok(score.children.some(n=>n.children.some(v=>v.text==="(♮)")));render(score,{notes:[{...note,m:61}],dirs:[]},1,{r:12,vrch:{treble:30,bass:150},gap:55,previous:m},new Map(),null);assert.ok(score.children.some(n=>n.children.some(v=>v.text==="(♯)")));});

test("Menuet na dvě osnovy: zachovává melodii o oktávu níž, basy, pomlky a hratelné souzvuky",()=>{
 const original=fn("mobilniMenuet")(),data=fn("mobilniMenuetDveOsnovy",{mobilniMenuet:()=>original})();
 assert.equal(data.length,32);let chords=0;
 for(const [i,m] of data.entries()){
  const notes=m.notes.filter(n=>!n.rest);assert.ok(notes.every(n=>n.m>=48&&n.m<=71));
  for(const n of original[i].notes){const v=notes.find(x=>x.id===n.id);assert.equal(v.m,n.m-12);assert.equal(v.t,n.t);assert.equal(v.d,n.d);}
  for(const staff of [0,1]){const ns=m.notes.filter(n=>n.s===staff).sort((a,b)=>a.t-b.t);let end=0;for(const n of ns){assert.equal(n.t,end);end+=n.d;}assert.equal(end,12);}
  for(const e of m.events){assert.equal(e.notes.length,new Set(e.notes.map(n=>n.m)).size);if(e.notes.length>1)chords++;}
 }
 assert.ok(chords>0);assert.deepEqual(data[0].events[0].notes.map(n=>n.m),[62,55]);
});
test("Dotykové skladby: dvě osnovy se vejdou i do malé výšky",()=>{
 const f=fn("rozvrhDotykoveSkladby");
 for(const [w,h] of [[810,120],[810,170],[350,340]]){const g=f(w,h);assert.ok(g.vrch.treble>0);assert.ok(g.vrch.bass>g.vrch.treble+4*g.r);assert.ok(g.vrch.bass+4*g.r<h);assert.ok(g.caraX<w);}
});
test("Dotykové skladby: volby jsou mimo osnovu a při hraní se skryjí",()=>{
 const nodes=[],node=tag=>({tag,children:[],textContent:"",style:{},hidden:false,classList:{remove(){},toggle(){},add(){}},append(...a){this.children.push(...a)},setAttribute(){},addEventListener(){},clientWidth:0,clientHeight:0});
 const ctx={document:{createElement:t=>{const n=node(t);nodes.push(n);return n;}},svg:node,performance:{now:()=>0},clearInterval(){},setInterval(){return 1},nazevNoty:m=>String(m),zahrajKlikRytmu(){}};
 const box=fn("vytvorStudovnuBach",ctx)(fn("mobilniMenuetDveOsnovy",{mobilniMenuet:fn("mobilniMenuet")})(),true);
 const get=t=>nodes.find(n=>n.textContent===t),toolbar=nodes.find(n=>n.className==="song-toolbar"),settings=get("⚙ Volby skladby");
 assert.equal(toolbar.hidden,true);settings.onclick();assert.equal(toolbar.hidden,false);get("Začít cvičení").onclick();assert.equal(toolbar.hidden,true);assert.equal(settings.hidden,true);const actions=nodes.find(n=>n.className==="play-actions"),heading=nodes.find(n=>n.className==="practice-heading"),tap=nodes.find(n=>n.className==="song-score-tap");assert.equal(actions.hidden,true);assert.equal(heading.hidden,true);assert.equal(tap.hidden,false);box.prijmiMidiStudovny(62);tap.onclick();assert.equal(actions.hidden,false);assert.equal(tap.hidden,true);box.prijmiMidiStudovny(55);get("Pokračovat").onclick();assert.equal(actions.hidden,true);box.prijmiMidiStudovny(55);assert.match(nodes.find(n=>n.className==="feedback").textContent,/Správně/);box.ukonciStudovnu();assert.equal(settings.hidden,false);assert.equal(actions.hidden,false);
});

test("Dotykové skladby: čistá plocha uvolní místo pro větší noty",()=>{const f=fn("rozvrhDotykoveSkladby");assert.ok(f(810,220).r>f(810,135).r);assert.ok(f(810,250).r>14);});
