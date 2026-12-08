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

test("Doprovod: volby jsou mimo posuvný výklad a před ním, skryté v ostatních lekcích",()=>{
 const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8"),css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
 const a=html.indexOf('id="pairModeOptions"'),b=html.indexOf('id="academyCoach"'),c=html.indexOf('id="pairStudy"');
 assert.ok(a>=0&&a<b&&b<c);assert.match(html.slice(a,c),/hidden><\/div>/);
 assert.match(js,/prepinace\.hidden=panel\.hidden/);
 const tail=css.split("/* 0.1.8.173")[1];assert.ok(tail);
 assert.match(tail,/#pairModeOptions\[hidden\]\{display:none!important;/);
 assert.match(tail,/academy-guide:has\(> #pairStudy:not\(\[hidden\]\)\)\{\s*overflow:hidden/);
 assert.match(tail,/> #academyCoach,[\s\S]*?display:none;/);
 assert.match(tail,/> #pairModeOptions:not\(\[hidden\]\)\{\s*flex:0 0 auto/);
 assert.match(tail,/> #pairStudy\{\s*flex:1 1 0;min-height:0;overflow-y:auto/);
});
test("Doprovod: volba mimo výklad se zobrazí jen v lekci souhry",()=>{
 const panel={},bar={},ui={lessonPractice:{}};
 const ctx={document:{getElementById:id=>id==="pairStudy"?panel:bar},jeLekceDvojic:()=>false,ui};
 fn("vykresliUvodDvojic",ctx)();assert.equal(panel.hidden,true);assert.equal(bar.hidden,true);assert.equal(ui.lessonPractice.disabled,false);
});

test("Doprovod: posuvný sloupec nesmršťuje osnovu, tlačítko ani text; stav nepřekrývá volby",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8").split("/* 0.1.8.174")[1];
 assert.ok(css);
 assert.match(css,/> #pairStudy\{\s*display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch/);
 assert.match(css,/#pairStudy > \*\{flex:0 0 auto;min-width:0/);
 assert.match(css,/#pairStudy > svg\{height:clamp\(120px,42vw,180px\);max-height:none/);
 assert.match(css,/> \.lesson-status-chip\{display:none/);
 assert.match(css,/> #academyMastered\{display:block;flex:0 0 auto/);
});

test("Doprovod: celý prostor učiteli, pevná osnova a poslech, scroll pouze textu",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8").split("/* 0.1.8.175")[1];
 assert.ok(css);
 assert.match(css,/#lessonPanel:has\(#pairStudy:not\(\[hidden\]\)\) > \.trainer-panel\{\s*display:none/);
 assert.match(css,/#pairModeOptions:not\(\[hidden\]\)\{\s*display:flex;flex-wrap:nowrap;overflow-x:auto/);
 assert.match(css,/> #pairStudy\{\s*flex:1 1 0;min-height:0;overflow:hidden/);
 assert.match(css,/#pairStudy > svg\{\s*flex:0 0 auto/);
 assert.match(css,/#pairStudy > \[data-souhra-listen\]\{\s*flex:0 0 auto/);
 assert.match(css,/#pairStudy > p\{\s*flex:1 1 0;min-height:0;overflow-y:auto/);
 assert.match(css,/#pairStudy > svg\{grid-column:1;grid-row:1\/4/);
 assert.match(css,/#pairStudy > p\{grid-column:2;grid-row:3\/5/);
 assert.match(js,/prepinace\.scrollLeft=posunVoleb/);
});
