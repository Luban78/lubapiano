import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Nezávislost: pět taktů, obě role, jedna dlouhá nota a čtyři různé krátké",()=>{
 const g=fn("serieNezavislosti");
 for(const r of ["drzi-leva","drzi-prava"]){
  const a=g(20,r,()=>0);assert.equal(a.length,20);
  for(let i=0;i<20;i+=4){const b=a.slice(i,i+4),d=b[0].drzeni;assert.ok(b.every(n=>n.drzeni===d));assert.deepEqual(b.map(n=>n.dobaDrzeni),[0,1,2,3]);assert.equal(d.klic,r==="drzi-leva"?"bass":"treble");assert.equal(new Set(b.map(n=>d.klic==="bass"?n.midi:n.druhaMidi)).size,4);}
  assert.notEqual(g(20,r,()=>0,a)[0].drzeni.midi,a[0].drzeni.midi);
 }
});
test("Nezávislost: držení stejného tónu přes čtyři stisky, dotyk i MIDI",()=>{
 const g=fn("serieNezavislosti"),f=fn("odpovedNaNezavislost");
 for(const r of ["drzi-leva","drzi-prava"])for(const zdroj of ["dotyk","midi"]){
  const a=g(4,r,()=>0),d=a[0].drzeni,dlouhy=zdroj+":long",drzene=new Set([dlouhy]);
  assert.equal(f(a[0],d.midi,dlouhy,drzene),"wait");
  for(let i=0;i<4;i++){const id=zdroj+":"+i,kratka=d.klic==="bass"?a[i].midi:a[i].druhaMidi;drzene.add(id);assert.equal(f(a[i],kratka,id,drzene),"ok");drzene.delete(id);}
  drzene.clear();drzene.add(zdroj+":new");assert.equal(f(a[1],d.klic==="bass"?a[1].midi:a[1].druhaMidi,zdroj+":new",drzene),"restart");
 }
});
test("Nezávislost: předčasné puštění vrací takt a zachová chybu",()=>{
 const a=fn("serieNezavislosti")(8,"drzi-leva",()=>0);a[4].drzeni.id="dotyk:1";a[4].stav=a[5].stav="ok";
 const ctx={cviceni:a,index:6,spusteno:true,hotovo:false,zmenaStatistik(){},posunNot(){},zpetnaVazba(){}};
 assert.equal(fn("obnovDrzeniSouhry",ctx)("dotyk:2"),false);assert.equal(ctx.index,6);
 assert.equal(fn("obnovDrzeniSouhry",ctx)("dotyk:1"),true);assert.equal(ctx.index,4);assert.equal(a[4].stav,"bad");assert.equal(a[5].stav,null);assert.equal(a[4].drzeni.id,null);
});
test("Nezávislost: poslech dlouhý tón spustí jednou a všechny hlasy uvolní",()=>{
 const a=fn("serieNezavislosti")(4,"drzi-leva",()=>0),timers=new Map(),played=[],released=[],b={};let id=0;
 const ctx={doprovodCasovac:null,doprovodTlacitko:null,doprovodHlasy:new Set(),aktualniObrazovka:"lesson",zvukZapnuty:true,setTimeout:(f,ms)=>{assert.equal(ms,750);timers.set(++id,f);return id},clearTimeout:id=>timers.delete(id),vytvorZvukovyHlas:m=>{played.push(m);return {m}},ukonciDrzenyZvuk:h=>released.push(h.m)};
 ctx.zastavDoprovodUkazku=fn("zastavDoprovodUkazku",ctx);const p=fn("poslechNezavislosti",ctx);p(a,b);
 for(let i=0;i<3;i++){const [key,cb]=timers.entries().next().value;timers.delete(key);cb();assert.ok(!released.includes(a[0].drzeni.midi));}
 assert.equal(played.length,5);const [key,cb]=timers.entries().next().value;timers.delete(key);cb();assert.equal(released.length,5);assert.equal(ctx.doprovodHlasy.size,0);
});
test("Nezávislost: oddělený zápis celé noty a propojení obou vstupů",()=>{
 assert.match(js,/if\(n\.drzeni\?\.klic===k\)/);
 assert.match(js,/n\.hlavicka\.setAttribute\("fill","none"\)/);
 assert.match(js,/obnovDrzeniSouhry\(`dotyk:\$\{event\.pointerId\}`\)/);
 assert.match(js,/obnovDrzeniSouhry\(`midi:\$\{identifikator\}`\)/);
});

test("Nezávislost: Android může opakovaně použít stejné ID prstu i v dalším taktu",()=>{
 const a=fn("serieNezavislosti")(8,"drzi-leva",()=>0),d=a[0].drzeni;
 const ctx={cviceni:a,index:0,spusteno:true,hotovo:false,zmenaStatistik(){},posunNot(){},zpetnaVazba(){}};
 const f=fn("odpovedNaNezavislost"),u=fn("obnovDrzeniSouhry",ctx),drzene=new Set(["dotyk:1"]);
 assert.equal(f(a[0],d.midi,"dotyk:1",drzene),"wait");
 for(let i=0;i<4;i++){drzene.add("dotyk:2");assert.equal(f(a[i],a[i].midi,"dotyk:2",drzene),"ok");ctx.index=i+1;drzene.delete("dotyk:2");u("dotyk:2");}
 drzene.delete("dotyk:1");u("dotyk:1");assert.equal(d.id,null);assert.equal(d.pohyb,null);assert.equal(ctx.index,4);
 drzene.add("dotyk:1");assert.equal(f(a[4],a[4].drzeni.midi,"dotyk:1",drzene),"wait");
 drzene.add("dotyk:2");assert.equal(f(a[4],a[4].midi,"dotyk:2",drzene),"ok");
});

test("Nezávislost: první souzvuk v obou pořadích, krátký tón nesmí být puštěn",()=>{
 const g=fn("serieNezavislosti"),f=fn("odpovedNaNezavislost");
 for(const r of ["drzi-leva","drzi-prava"])for(const zdroj of ["dotyk","midi"]){
  const a=g(4,r,()=>0),n=a[0],d=n.drzeni,kratka=d.klic==="bass"?n.midi:n.druhaMidi;
  const k=zdroj+":short",l=zdroj+":long",drzene=new Set([k]);
  assert.equal(f(n,kratka,k,drzene),"wait");drzene.add(l);
  assert.equal(f(n,d.midi,l,drzene),"ok");
  const b=g(4,r,()=>0),m=b[0],s=m.drzeni;
  drzene.clear();drzene.add(k);assert.equal(f(m,kratka,k,drzene),"wait");
  drzene.delete(k);drzene.add(l);assert.equal(f(m,s.midi,l,drzene),"wait");
  drzene.add(k);assert.equal(f(m,kratka,k,drzene),"ok");
 }
});
test("Nezávislost: viditelná zpětná vazba i v soustředění",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
 assert.match(css,/independent-hands-mode\.focus \.feedback-row\{display:flex/);
 assert.match(js,/DRŽENÍ PŘERUŠENO/);
});

test("Nezávislost: skutečná klaviatura přijme oba prsty napoprvé, neduplikuje Pointer Events",()=>{
 const g=fn("serieNezavislosti");
 for(const rezim of ["drzi-leva","drzi-prava"])for(const [w,h] of [[375,834],[834,375]])for(const poradi of [0,1]){
  const a=g(20,rezim,()=>0),keys=[],drzene=new Set(),logs=[],hlasy=[];
  const ctx={
   ui:{keyboard:{clientWidth:w,style:{},replaceChildren(){keys.length=0;},append:k=>keys.push(k)}},
   document:{createElement(){return {style:{},dataset:{},handlery:{},classList:{add(){},remove(){}},setAttribute(){},append(){},addEventListener(k,f){this.handlery[k]=f;},setPointerCapture(){throw Error("touch nesmí použít capture");}};}},
   window:{innerWidth:w,innerHeight:h,ontouchstart:null},volba:{clef:"both",mode:"bars",error:"continue"},BILE:new Set([0,2,4,5,7,9,11]),
   jeLekceDvojic:()=>true,jenJednaOktava:()=>false,presnaDotykovaOdpoved:()=>true,nazevNoty:String,jmenoBezOktavy:String,
   uvolniVsechnyZvuky:()=>drzene.clear(),pripravVzorkyKlaviatury(){},dotykDvojiceAktivni:drzene,
   vytvorZvukovyHlas:m=>{hlasy.push(m);return {m};},ukonciDrzenyZvuk(){},casVstupu:()=>0,jeLekceDelek:()=>false,
   spusteno:true,hotovo:false,rucnePozastaveno:false,bezi:true,cekamNaOpravu:false,index:0,cviceni:a,CELKEM:20,midiAktivni:new Set(),
   odpovedNaPar(){throw Error("starý režim");},odpovedNaNezavislost:fn("odpovedNaNezavislost"),sediNota:(a,b)=>a===b,zpetnaVazba:m=>logs.push(m),zmenaStatistik(){},posunNot(){},konciCviceni(){},debugCteni:(...a)=>logs.push(a)
  };
  ctx.odpovez=fn("odpovez",ctx);ctx.obnovDrzeniSouhry=fn("obnovDrzeniSouhry",ctx);
  const postav=fn("vytvorKlaviaturu",ctx);postav();
  const key=m=>keys.find(k=>Number(k.dataset.midi)===m);
  const touch=(typ,m,id)=>{const k=key(m);k.handlery[typ]({type:typ,cancelable:true,preventDefault(){},changedTouches:[{identifier:id,target:k}]});};
  const d=a[0].drzeni,kratka=n=>d.klic==="bass"?n.midi:n.druhaMidi;
  const prvni=poradi?kratka(a[0]):d.midi,druhy=poradi?d.midi:kratka(a[0]),dlouheId=poradi?2:1,kratkeId=poradi?1:2;
  for(const [m,id] of [[prvni,1],[druhy,2]]){
   key(m).handlery.pointerdown({pointerId:100+id,pointerType:"touch"});
   touch("touchstart",m,id);
  }
  assert.equal(ctx.index,1);assert.equal(hlasy.length,2);assert.equal(drzene.size,2);
  const k=key(d.midi);postav();assert.equal(key(d.midi),k);assert.equal(drzene.size,2);
  touch("touchend",kratka(a[0]),kratkeId);
  for(let i=1;i<4;i++){touch("touchstart",kratka(a[i]),kratkeId);assert.equal(ctx.index,i+1);touch("touchend",kratka(a[i]),kratkeId);}
  touch("touchend",d.midi,dlouheId);assert.equal(ctx.index,4);assert.equal(drzene.size,0);
  assert.ok(a.slice(0,4).every(n=>n.stav==="ok"));
  const d2=a[4].drzeni;const k2=d2.klic==="bass"?a[4].midi:a[4].druhaMidi;
  touch("touchstart",d2.midi,1);touch("touchstart",k2,2);assert.equal(ctx.index,5);
  touch("touchcancel",d2.midi,1);assert.equal(ctx.index,4);assert.equal(a[4].stav,null);
  touch("touchend",k2,2);assert.equal(drzene.size,0);
 }
});
