import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(name){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return new Function("return ("+js.slice(a,b)+")")();}
test("Lekce 47: dvacet dvojic v dosažitelných oktávách",()=>{for(const zk of [false,true]){const a=fn("serieDvojic")(20,zk);assert.equal(a.length,20);assert.ok(a.every(n=>[64,65,67,69,71].includes(n.midi)&&[48,50,52,53,55].includes(n.druhaMidi)&&n.klic==="treble"));}});
test("Dvojice: dotyk musí být současný, postupný ani smíšený zdroj se neuzná",()=>{const f=fn("odpovedNaDvojici"),n={midi:64,druhaMidi:48},d=new Set(["dotyk:1"]);assert.equal(f(n,64,"dotyk:1",d),"wait");d.delete("dotyk:1");d.add("dotyk:2");assert.equal(f(n,48,"dotyk:2",d),"wait");d.add("dotyk:3");assert.equal(f(n,64,"dotyk:3",d),"ok");assert.equal(f(n,64,"dotyk:3",d),"wait");d.add("midi:0:48");assert.equal(f(n,48,"midi:0:48",d),"wait");assert.equal(f(n,65,"dotyk:3",d),"wrong");});
test("Dvojice: přesný MIDI stisk, v obou pořadích",()=>{for(const [a,b] of [[48,64],[64,48]]){const f=fn("odpovedNaDvojici"),n={midi:64,druhaMidi:48},d=new Set(["midi:0:"+a]);assert.equal(f(n,a,"midi:0:"+a,d),"wait");d.add("midi:0:"+b);assert.equal(f(n,b,"midi:0:"+b,d),"ok");}});
test("Dvojice: samostatná nepovinná lekce, pevné takty a dvě oktávy",()=>{assert.match(js,/nazev:"Souhra obou rukou",nepovinna:true,volnePristupna:true/);assert.match(js,/lekce: \[38,39,40,41,42,46\]/);assert.match(js,/volba.mode="bars";volba.answer="keyboard"/);assert.match(js,/zacatek = dvojice\?48/);assert.match(js,/kompaktni = !dvojice&&jenJednaOktava/);assert.match(js,/dotykDvojiceAktivni.delete/);});

test("Dvojice: skutečná konstrukce klaviatury, původní rozsahy a evidence dvou dotyků",()=>{
 const a=js.indexOf("function vytvorKlaviaturu("),b=js.indexOf("\n}",a)+2,kod=js.slice(a,b);
 function postav(clef,pair,w,h){
  const keys=[],stisky=[],drzene=new Set(),vzorky=[];
  const ctx={
   ui:{keyboard:{clientWidth:w,style:{},replaceChildren(){keys.length=0;},append:k=>keys.push(k)}},
   document:{createElement(){const tridy=new Set();return {style:{},dataset:{},handlery:{},classList:{add:k=>tridy.add(k),remove:k=>tridy.delete(k)},setAttribute(){},append(){},addEventListener(k,f){this.handlery[k]=f;},setPointerCapture(){}};}},
   window:{innerWidth:w,innerHeight:h},volba:{clef},BILE:new Set([0,2,4,5,7,9,11]),
   jeLekceDvojic:()=>pair,jenJednaOktava:width=>width<616,presnaDotykovaOdpoved:()=>w>h&&w>=616&&clef!=="both",
   nazevNoty:m=>String(m),jmenoBezOktavy:m=>String(m%12),
   uvolniVsechnyZvuky:()=>drzene.clear(),pripravVzorkyKlaviatury:(...v)=>vzorky.push(v),
   dotykDvojiceAktivni:drzene,vytvorZvukovyHlas:m=>({m}),ukonciDrzenyZvuk(){},casVstupu:()=>0,
   odpovez:(...v)=>stisky.push(v),jeLekceDelek:()=>false
  };
  new Function(...Object.keys(ctx),"return ("+kod+")")(...Object.values(ctx))();
  return {keys,stisky,drzene,vzorky};
 }
 for(const [clef,pair,w,h,od,do_] of [["treble",false,390,840,60,71],["bass",false,900,400,36,59],["both",false,900,400,36,59],["both",true,834,375,48,71],["both",true,375,834,48,71]]){
  const t=postav(clef,pair,w,h);
  assert.equal(Number(t.keys[0].dataset.midi),od);assert.equal(Number(t.keys.at(-1).dataset.midi),do_);
  assert.equal(t.keys.length,do_-od+1);
 }
 const t=postav("both",true,834,375),l=t.keys[0],r=t.keys[16];
 l.handlery.pointerdown({pointerId:1,pointerType:"touch"});r.handlery.pointerdown({pointerId:2,pointerType:"touch"});
 assert.deepEqual([...t.drzene],["dotyk:1","dotyk:2"]);
 assert.equal(t.stisky[0][0],48);assert.equal(t.stisky[1][0],64);assert.equal(t.stisky[0][1],false);
 l.handlery.pointerup({pointerId:1});r.handlery.pointercancel({pointerId:2});assert.equal(t.drzene.size,0);
});

test("Dvojice: odpověď přes skutečný vstup na výšku i na šířku, pauza a pokračování",()=>{
 const a=js.indexOf("function odpovez(midi"),b=js.indexOf("\n}",a)+2,kod=js.slice(a,b);
 for(const [w,h] of [[375,834],[834,375]]){
  const n={midi:64,druhaMidi:48},d=new Set(),logs=[];
  const ctx={window:{innerWidth:w,innerHeight:h},volba:{mode:"bars",error:"continue"},spusteno:true,hotovo:false,rucnePozastaveno:false,bezi:true,cekamNaOpravu:false,index:0,cviceni:[n,{midi:67,druhaMidi:48}],CELKEM:2,midiAktivni:new Set(),dotykDvojiceAktivni:d,jeLekceDvojic:()=>true,odpovedNaPar:()=>{throw Error("starý režim");},odpovedNaDvojici:fn("odpovedNaDvojici"),nazevNoty:String,sediNota:(a,b)=>a===b,zpetnaVazba:m=>logs.push(m),zmenaStatistik(){},posunNot(){},konciCviceni(){},debugCteni:(...a)=>logs.push(a)};
  const f=new Function("ctx","with(ctx){return ("+kod+")}")(ctx);
  d.add("dotyk:1");f(48,false,"dotyk:1");assert.equal(ctx.index,0);
  d.add("dotyk:2");f(64,false,"dotyk:2");assert.equal(ctx.index,1);assert.equal(n.stav,"ok");
  d.clear();ctx.rucnePozastaveno=true;ctx.bezi=false;d.add("dotyk:3");f(48,false,"dotyk:3");d.add("dotyk:4");f(67,false,"dotyk:4");assert.equal(ctx.index,1);
  ctx.rucnePozastaveno=false;ctx.bezi=true;d.clear();d.add("dotyk:5");f(48,false,"dotyk:5");d.add("dotyk:6");f(67,false,"dotyk:6");assert.equal(ctx.index,2);
 }
});
test("Dvojice: tlačítko pokračování reaguje na stav hry a orientace nevyvolá pauzu",()=>{
 const a=js.indexOf("function aktualizujPauzuDvojic("),b=js.indexOf("\n}",a)+2,button={hidden:true};
 const ctx={document:{getElementById:()=>button},jeLekceDvojic:()=>true,spusteno:true,hotovo:false,rucnePozastaveno:true};
 const f=new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);
 f();assert.equal(button.hidden,false);ctx.rucnePozastaveno=false;f();assert.equal(button.hidden,true);ctx.rucnePozastaveno=true;ctx.hotovo=true;f();assert.equal(button.hidden,true);
 assert.match(js,/if \(zTlacitka && bezi && !\(typeof jeLekceDvojic/);
 assert.doesNotMatch(js,/if\(dvojice&&identifikator.startsWith\("dotyk:"\)&&window.innerWidth<=window.innerHeight\)/);
});

test("Dvojice: každá nová série je odlišná i při shodné náhodě, jednoduché fráze",()=>{
 const g=fn("serieDvojic");
 for(const zk of [false,true])for(const x of [0,.3,.5,.999]){
  const a=g(20,zk,()=>x),b=g(20,zk,()=>x,a);
  const popis=a=>a.map(n=>[n.midi,n.druhaMidi]);
  assert.notDeepEqual(popis(a),popis(b));
  for(const s of [a,b]){assert.equal(s.length,20);assert.ok(s.every((n,i)=>!i||n.midi!==s[i-1].midi||n.druhaMidi!==s[i-1].druhaMidi));assert.ok(s.every(n=>[48,50,52,53,55].includes(n.druhaMidi)&&[64,65,67,69,71].includes(n.midi)));}
 }
 const a=g(20,false,()=>0),b=g(20,false,()=>.999);
 assert.notDeepEqual(a.map(n=>n.midi),b.map(n=>n.midi));
});
test("Dvojice: automatické otočení pouze při dotykovém startu na výšku",()=>{
 const a=js.indexOf("function otoceniDvojicPredHrou("),b=js.indexOf("\n}",a)+2,log=[];
 const ctx={jeLekceDvojic:()=>true,ucitelProfil:()=>"dotyk",window:{innerWidth:375,innerHeight:834},zpetnaVazba:m=>log.push(m),nastavOrientaci:(...a)=>log.push(a)};
 const f=new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);
 assert.equal(f(),true);assert.deepEqual(log[1],["landscape",true]);assert.match(log[0],/více místa/);
 ctx.window={innerWidth:834,innerHeight:375};assert.equal(f(),false);
 ctx.window={innerWidth:375,innerHeight:834};ctx.ucitelProfil=()=>"midi";assert.equal(f(),false);
 ctx.ucitelProfil=()=>"dotyk";ctx.jeLekceDvojic=()=>false;assert.equal(f(),false);
 assert.equal(log.length,2);
});

test("Dvojice: celý výklad a ukázka mají společný scroll uvnitř karty učitele",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8"),html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
 const p=css.split("/* 0.1.8.160")[1];
 assert.ok(p);
 assert.match(p,/#lessonPanel \.academy-guide:has\(> #pairStudy:not\(\[hidden\]\)\)\{\s*min-height:0;overflow-y:auto;overflow-x:hidden;\s*overscroll-behavior:contain;touch-action:pan-y/);
 assert.match(p,/:has\(> #pairStudy:not\(\[hidden\]\)\) > \*\{\s*flex-shrink:0/);
 assert.match(p,/> #academyCoach\{\s*flex:0 0 auto;overflow:visible;min-height:auto/);
 assert.match(p,/#pairStudy\{\s*flex:0 0 auto;align-content:start/);
 assert.match(p,/@media \(orientation:landscape\)[\s\S]*?#pairStudy svg\{\s*max-height:150px/);
 assert.doesNotMatch(p,/\.scale-training|\.virtual-keyboard|\.trainer-panel\s*\{|\.lesson-actions-row\s*\{/);
 assert.match(html,/id="academyCoach"[\s\S]*?id="pairStudy"[\s\S]*?Poslechnout oba tóny/);
});

test("Trojice: nové souzvuky mají tři různé tóny v dostupných oktávách",()=>{
 const g=fn("serieTrojic");
 for(const x of [0,.5,.999]){
  const a=g(20,()=>x),b=g(20,()=>x,a);
  const popis=a=>a.map(n=>[n.druhaMidi,n.midi,n.tretiMidi]);
  assert.notDeepEqual(popis(a),popis(b));
  for(const s of [a,b]){assert.equal(s.length,20);assert.ok(s.every((n,i)=>n.druhaMidi>=48&&n.druhaMidi<=55&&n.midi>=64&&n.tretiMidi<=71&&n.tretiMidi>n.midi&&(!i||n.druhaMidi!==s[i-1].druhaMidi)));}
 }
});
test("Trojice: tři skutečně držené tóny ze stejného zdroje, libovolné pořadí",()=>{
 const f=fn("odpovedNaTrojici"),cil=()=>({midi:64,druhaMidi:48,tretiMidi:67});
 for(const druh of ["midi","dotyk"])for(const poradi of [[48,64,67],[67,48,64],[64,67,48]]){
  const n=cil(),d=new Set();
  for(const [i,m] of poradi.entries()){const id=druh+":"+(druh==="midi"?"0:"+m:i);d.add(id);assert.equal(f(n,m,id,d),i===2?"ok":"wait");}
 }
 const n=cil(),d=new Set(["dotyk:1"]);
 assert.equal(f(n,48,"dotyk:1",d),"wait");d.delete("dotyk:1");d.add("dotyk:2");assert.equal(f(n,64,"dotyk:2",d),"wait");d.add("dotyk:3");assert.equal(f(n,67,"dotyk:3",d),"wait");d.add("dotyk:4");assert.equal(f(n,48,"dotyk:4",d),"ok");
 const m=cil(),e=new Set(["dotyk:1","dotyk:2","midi:0:67"]);assert.equal(f(m,48,"dotyk:1",e),"wait");assert.equal(f(m,64,"dotyk:2",e),"wait");assert.equal(f(m,67,"midi:0:67",e),"wait");assert.equal(f(m,65,"midi:0:67",e),"wrong");
});
test("Trojice: skutečný MIDI vstup odpovez posune krok až při třetím tónu",()=>{
 const a=js.indexOf("function odpovez(midi"),b=js.indexOf("\n}",a)+2,kod=js.slice(a,b);
 const n={midi:64,druhaMidi:48,tretiMidi:67},d=new Set();
 const ctx={volba:{mode:"bars",error:"continue"},spusteno:true,hotovo:false,rucnePozastaveno:false,bezi:true,cekamNaOpravu:false,index:0,cviceni:[n,{midi:65,druhaMidi:50,tretiMidi:69}],CELKEM:2,midiAktivni:new Set(),dotykDvojiceAktivni:d,jeLekceDvojic:()=>true,odpovedNaPar(){throw Error("starý režim");},odpovedNaTrojici:fn("odpovedNaTrojici"),nazevNoty:String,sediNota:(a,b)=>a===b,zpetnaVazba(){},zmenaStatistik(){},posunNot(){},konciCviceni(){}};
 const f=new Function("ctx","with(ctx){return ("+kod+")}")(ctx);
 d.add("dotyk:1");f(48,false,"dotyk:1");assert.equal(ctx.index,0);d.clear();
 for(const [i,m] of [48,67,64].entries()){const id="0:"+m;ctx.midiAktivni.add(id);f(m,false,"midi:"+id);assert.equal(ctx.index,i===2?1:0);}
 assert.equal(n.stav,"ok");
});
test("Trojice: dvě hlavičky sdílí jeden viditelný stonek",()=>{
 const a=js.indexOf("function kresliSouzvukPrave("),b=js.indexOf("\n}",a)+2;
 const svg=(tag,attrs={})=>({tag,attrs,children:[],append(...a){this.children.push(...a);},setAttribute(k,v){this.attrs[k]=v;}});
 const ctx={svg,vyskaNoty:m=>m===64?60:50,kresliJednuNotu(){const skupina=svg("g"),hlavicka=svg("ellipse"),stonek=svg("line");skupina.append(hlavicka,stonek);return {skupina,hlavicka,stonek};}};
 const f=new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx),g=f(64,67,12,12,"#65deeb");
 assert.equal(g.children.length,3);assert.equal(g.children[0].children[1].attrs.visibility,"hidden");assert.equal(g.children[1].children[1].attrs.visibility,"hidden");assert.equal(g.children[2].attrs.class,"chord-shared-stem");assert.equal(g.children[2].attrs.stroke,"#65deeb");
 assert.match(js,/if\(k==="treble"&&Number.isInteger\(n.tretiMidi\)\)/);
});

test("Souhra: jedna lekce, mobil jen dvě noty, MIDI volba 2 až 5",()=>{
 const a=js.indexOf("function nastavPocetSouhry("),b=js.indexOf("\n}",a)+2;
 const f=new Function("povoleneSouhry","return ("+js.slice(a,b)+")")(fn("povoleneSouhry"));
 assert.deepEqual(fn("povoleneSouhry")("dotyk"),[2]);assert.deepEqual(fn("povoleneSouhry")("midi"),[2,3,4,5]);
 for(const p of [2,3,4,5]){assert.equal(f(p,"dotyk"),2);assert.equal(f(p,"midi"),p);}
 assert.equal(f(6,"midi"),2);assert.doesNotMatch(js,/nazev:"Tři tóny současně",nepovinna/);
});
test("Souhra: 4 a 5 tónů v generátoru i vyhodnocení, zkoušky se migrují odděleně",()=>{
 const g=fn("serieTrojic"),h=fn("odpovedNaTrojici");
 for(const p of [3,4,5]){
  const a=g(20,()=>.5,[],p),b=g(20,()=>.5,a,p);
  assert.notDeepEqual(a,b);
  for(const n of a){const t=[n.midi,n.druhaMidi,n.tretiMidi,n.ctvrtaMidi,n.pataMidi].filter(Number.isInteger);assert.equal(new Set(t).size,p);const d=new Set();for(const [i,m] of t.entries()){const id="midi:0:"+m;d.add(id);assert.equal(h(n,m,id,d),i===p-1?"ok":"wait");}}
 }
 const ulozene={poradiTeckovanych:1,zkousky:Array(48).fill(0)};ulozene.zkousky[47]=2;
 assert.deepEqual(fn("nactiZkouskySouhry")(ulozene),{3:2,4:0,5:0});
 ulozene.souhra={3:1,4:2,5:0};assert.deepEqual(fn("nactiZkouskySouhry")(ulozene),{3:1,4:2,5:0});
});
