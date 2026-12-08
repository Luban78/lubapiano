import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(name){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return new Function("return ("+js.slice(a,b)+")")();}
test("Lekce 47: dvacet dvojic v dosažitelných oktávách",()=>{for(const zk of [false,true]){const a=fn("serieDvojic")(20,zk);assert.equal(a.length,20);assert.ok(a.every(n=>[64,65,67,69,71].includes(n.midi)&&[48,50,52,53,55].includes(n.druhaMidi)&&n.klic==="treble"));}});
test("Dvojice: dotyk musí být současný, postupný ani smíšený zdroj se neuzná",()=>{const f=fn("odpovedNaDvojici"),n={midi:64,druhaMidi:48},d=new Set(["dotyk:1"]);assert.equal(f(n,64,"dotyk:1",d),"wait");d.delete("dotyk:1");d.add("dotyk:2");assert.equal(f(n,48,"dotyk:2",d),"wait");d.add("dotyk:3");assert.equal(f(n,64,"dotyk:3",d),"ok");assert.equal(f(n,64,"dotyk:3",d),"wait");d.add("midi:0:48");assert.equal(f(n,48,"midi:0:48",d),"wait");assert.equal(f(n,65,"dotyk:3",d),"wrong");});
test("Dvojice: přesný MIDI stisk, v obou pořadích",()=>{for(const [a,b] of [[48,64],[64,48]]){const f=fn("odpovedNaDvojici"),n={midi:64,druhaMidi:48},d=new Set(["midi:0:"+a]);assert.equal(f(n,a,"midi:0:"+a,d),"wait");d.add("midi:0:"+b);assert.equal(f(n,b,"midi:0:"+b,d),"ok");}});
test("Dvojice: samostatná nepovinná lekce, pevné takty a dvě oktávy",()=>{assert.match(js,/nazev:"Dva tóny současně",nepovinna:true,volnePristupna:true/);assert.match(js,/lekce: \[38,39,40,41,42,46\]/);assert.match(js,/volba.mode="bars";volba.answer="keyboard"/);assert.match(js,/zacatek = dvojice\?48/);assert.match(js,/kompaktni = !dvojice&&jenJednaOktava/);assert.match(js,/dotykDvojiceAktivni.delete/);});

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
