import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+(js.slice(Math.max(0,a-6),a)==="async "?"async ":"")+js.slice(a,b)+")}")(ctx);}
test("MIDI souhra 3–5: další krátká nota přijata před note-off předchozí",()=>{
 const f=fn("odpovedNaNezavislost");
 for(const rezim of ["drzi-leva","drzi-prava","rytmus-leva","rytmus-prava","metronom-leva","metronom-prava"]){
  const g=fn(rezim.startsWith("drzi")?"serieNezavislosti":"serieRytmuRukou"),a=g(rezim.startsWith("drzi")?4:2,rezim,()=>0),d=a[0].drzeni;
  const id=m=>"midi:0:"+m,kratka=n=>d.klic==="bass"?n.midi:n.druhaMidi,L=id(d.midi),K=id(kratka(a[0])),held=new Set([L]);
  assert.equal(f(a[0],d.midi,L,held),"wait");held.add(K);assert.equal(f(a[0],kratka(a[0]),K,held),"ok");
  const K2=id(kratka(a[1]));held.add(K2);assert.equal(f(a[1],kratka(a[1]),K2,held),"ok");held.delete(K);assert.equal(d.pohyb,K2);
  held.delete(L);assert.equal(f(a[1],kratka(a[1]),K2,held),"restart");
 }
});
test("MIDI ruční obnova: otevřený port skutečně zavře a otevře právě jednou",async()=>{
 let close=0,open=0,added=0,removed=0;
 const vstup={name:"USB",state:"connected",connection:"open",async close(){close++;this.connection="closed";},async open(){open++;this.connection="open";},addEventListener(){added++;},removeEventListener(){removed++;}};
 const ctx={midiPristup:{inputs:new Map([[1,vstup]])},midiVstup:vstup,midiAktivni:new Set(["0:60"]),ui:{shell:{classList:{add(){},remove(){}}},midiStatus:{},midi:{}},prijmiMidi(){},zpetnaVazba(){},requestAnimationFrame(){},vykresliOsnovu(){}};
 const f=fn("obnovMidiJednou",ctx);
 await f();assert.equal(open,0);await f(true);assert.equal(close,1);assert.equal(open,1);assert.equal(added,1);assert.equal(removed,1);assert.equal(ctx.midiVstup,vstup);assert.equal(ctx.midiAktivni.size,0);
});
