import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Doprovod: 20 dob, shodná melodie pro tři způsoby, správné počty tónů a rozsahy",()=>{
 const g=fn("serieDoprovodu");
 for(const seed of [0,.5,.999]){
  const a=g(20,"bas",()=>seed),b=g(20,"rozlozeny",()=>seed),c=g(20,"akord",()=>seed);
  assert.deepEqual(a.map(n=>n.midi),b.map(n=>n.midi));assert.deepEqual(a.map(n=>n.midi),c.map(n=>n.midi));
  const map={C:[48,52,55],F:[48,53,57],G:[50,55,59],Am:[48,52,57]};
  for(let i=0;i<20;i++){
   for(const n of [a[i],b[i],c[i]]){assert.ok(n.midi>=60&&n.midi<=71);assert.ok(n.druhaMidi>=48&&n.druhaMidi<=59);}
   assert.equal(a[i].tretiMidi,undefined);assert.equal(b[i].tretiMidi,undefined);
   assert.ok(map[b[i].harmonie].includes(b[i].druhaMidi));assert.deepEqual([c[i].druhaMidi,c[i].tretiMidi,c[i].ctvrtaMidi],map[c[i].harmonie]);
   assert.equal(new Set([c[i].midi,c[i].druhaMidi,c[i].tretiMidi,c[i].ctvrtaMidi]).size,4);
  }
  assert.equal(a.length,20);assert.equal(a.at(-1).midi,60);assert.equal(a.at(-1).harmonie,"C");
  assert.notDeepEqual(a.map(n=>n.midi),g(20,"bas",()=>seed,a).map(n=>n.midi));
 }
});
test("Doprovod: rozložený akord dvěma prsty, celý akord vyžaduje čtyři MIDI stisky",()=>{
 const g=fn("serieDoprovodu"),a=g(4,"rozlozeny",()=>0),b=g(4,"akord",()=>0);
 const d=new Set(),h=fn("odpovedNaDvojici"),k=fn("odpovedNaTrojici");
 for(const n of a){d.clear();d.add("dotyk:1");assert.equal(h(n,n.druhaMidi,"dotyk:1",d),"wait");d.add("dotyk:2");assert.equal(h(n,n.midi,"dotyk:2",d),"ok");}
 for(const n of b){d.clear();for(const [i,m] of [n.druhaMidi,n.tretiMidi,n.ctvrtaMidi,n.midi].entries()){const id="midi:0:"+m;d.add(id);assert.equal(k(n,m,id,d),i===3?"ok":"wait");}}
});
test("Doprovod: generátor při odpojeném MIDI nepřipustí čtyři tóny",()=>{
 const ctx={jeLekceDvojic:()=>true,nastavPocetSouhry:()=>2,souhraPocet:4,ucitelProfil:()=>"dotyk",doprovodRezim:"akord",CELKEM:20,cviceni:[],serieDoprovodu:fn("serieDoprovodu")};
 const a=fn("vygenerujCviceni",ctx)();assert.equal(ctx.souhraPocet,2);assert.ok(a.every(n=>n.doprovod==="rozlozeny"&&n.tretiMidi===undefined));
 ctx.ucitelProfil=()=>"midi";const b=fn("vygenerujCviceni",ctx)();assert.equal(ctx.souhraPocet,4);assert.ok(b.every(n=>Number.isInteger(n.ctvrtaMidi)));
});
test("Doprovod: nový režim nedává zkoušku ani nepřepisuje pokrok",()=>{
 const ui={resultTitle:{},resultSummary:{},resultAgain:{},resultRecord:{}};
 const ctx={akademieAktivni:true,jeLekceDvojic:()=>true,cviceni:fn("serieDoprovodu")(20,"bas",()=>0),ui,dalsiKrokAkademie:"exam",lekceRezim:"exam"};
 fn("vyhodnotLekci",ctx)(20,100);assert.equal(ctx.dalsiKrokAkademie,"practice");assert.equal(ui.resultAgain.textContent,"Nová melodie 🎹");
});
test("Doprovod: poslouchá čtyři doby a stop uvolní všechny hlasy",()=>{
 let id=0;const timers=new Map(),played=[],released=[],b={};
 const ctx={doprovodCasovac:null,doprovodTlacitko:null,doprovodHlasy:new Set(),aktualniObrazovka:"lesson",zvukZapnuty:true,setTimeout:(f,ms)=>{assert.equal(ms,750);timers.set(++id,f);return id},clearTimeout:id=>timers.delete(id),vytvorZvukovyHlas:(m,d,s)=>{played.push(m);return {m}},ukonciDrzenyZvuk:h=>released.push(h.m)};
 ctx.zastavDoprovodUkazku=fn("zastavDoprovodUkazku",ctx);
 const p=fn("poslechDoprovodu",ctx),a=fn("serieDoprovodu")(4,"akord",()=>0);
 p(a,b);assert.equal(played.length,4);assert.equal(b.textContent,"■ Zastavit");
 for(let i=0;i<4;i++){const [key,cb]=timers.entries().next().value;timers.delete(key);cb();}
 assert.equal(played.length,16);assert.equal(released.length,16);assert.equal(timers.size,0);
 p(a,b);p(a,b);assert.equal(timers.size,0);assert.equal(ctx.doprovodHlasy.size,0);
});
