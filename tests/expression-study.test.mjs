import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
function fn(n,ctx={}){
 const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;assert.ok(a>=0&&b>a);return vm.runInNewContext("("+js.slice(a,b)+")",ctx);
}
test("Dynamika: šest relativních hlasitostí a dvě opačné změny",()=>{
 const a=fn("modelDynamiky")();assert.deepEqual(Array.from(a,x=>x.id),["pp","p","mp","mf","f","ff","cresc","dim"]);
 for(let i=0;i<6;i++){assert.ok(a[i].sily.every(x=>x===a[i].sily[0]&&x>0&&x<=1));if(i)assert.ok(a[i].sily[0]>a[i-1].sily[0]);}
 assert.ok(a[6].sily.every((x,i,l)=>!i||x>l[i-1]));assert.ok(a[7].sily.every((x,i,l)=>!i||x<l[i-1]));
 assert.deepEqual(Array.from(a[6].sily),Array.from(a[7].sily).reverse());
});
test("Dynamika: vizuální studovna bez zkoušky a se samostatným scrollem",()=>{
 const s=fn("vytvorVyukuVyrazu").toString();assert.match(s,/noty=\[64,65,67,65\]/);
 assert.match(s,/vytvorZvukovyHlas\(zvukoveNoty\[index\],true,tema==="orientace"\?\.55:volba.sily\[i\],syntetika\)/);
 assert.match(s,/box.ukonciStudovnu/);assert.match(s,/ukonciDrzenyZvuk/);assert.doesNotMatch(s,/ulozPostupAkademie|zkousky/);
 assert.match(css,/\.expression-copy\{[^}]*overflow-y:auto/);
 assert.match(js,/\{id:"vyraz",nazev:"Hudební výraz"[^}]*studovna:true/);
 assert.match(js,/if\(k\.studovna\)\{zobrazObrazovku\("scales",k\.id\);return;\}/);
});
test("Dynamika: běžná hlasitost vzorku se nemění, ukázka má vlastní amplitudu",()=>{
 const vrcholy=[];
 const ctx={currentTime:1,destination:{},createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(v){vrcholy.push(v)}},connect(){},disconnect(){}}},createBufferSource(){return {connect(){},start(){},stop(){},disconnect(){}}}};
 const f=fn("vytvorKlavirniHlas",{drzeneZvuky:new Set()});
 f(64,true,ctx,{duration:4});f(64,true,ctx,{duration:4},.25);
 assert.equal(vrcholy[0],.62);assert.equal(vrcholy[1],.62*.25);
});
test("Dynamika: volba mění značku, výklad i zvuk; stop a odchod ruší čekající tón",async()=>{
 const uzel=()=>({children:[],attrs:{},textContent:"",append(...d){this.children.push(...d)},replaceChildren(...d){this.children=d},setAttribute(k,v){this.attrs[k]=v}});
 const hrane=[];let stop=0;let id=0;const casovace=new Map();
 const ctx={document:{createElement:uzel,hidden:false,addEventListener(){}},svg:()=>uzel(),kresliJednuNotu:()=>({skupina:uzel(),hlavicka:uzel(),stonek:uzel()}),modelDynamiky:fn("modelDynamiky"),modelArtikulace:fn("modelArtikulace"),modelTempa:fn("modelTempa"),modelOrientace:fn("modelOrientace"),modelPedalu:fn("modelPedalu"),modelDalsichZnacek:fn("modelDalsichZnacek"),podrzPedalovyHlas:fn("podrzPedalovyHlas"),casTempa:fn("casTempa"),zvukZapnuty:true,ziskejZvukovyKontext:()=>({state:"running"}),nactiKlavirniVzorek:()=>null,klavirniVzorky:new Map(),setTimeout:(f,ms)=>{if(ms!==1200)casovace.set(++id,f);return id;},clearTimeout(i){casovace.delete(i)},vytvorZvukovyHlas:(...a)=>{hrane.push(a);return {}},ukonciDrzenyZvuk:()=>stop++};
 const box=fn("vytvorVyukuVyrazu",ctx)(),[temata,volby,demo,vyklad]=box.children[0].children;
 const [nadpis,osnova,stav,poslech]=demo.children;
 assert.match(nadpis.textContent,/Piano/);assert.equal(volby.children.length,8);
 volby.children[4].onclick();assert.match(nadpis.textContent,/Forte/);assert.equal(volby.children[4].attrs["aria-pressed"],"true");
 await poslech.onclick();assert.deepEqual(hrane[0],[64,true,.77,true]);
 box.ukonciStudovnu();assert.equal(stop,1);assert.equal(poslech.textContent,"▶ Poslechnout");assert.equal(casovace.size,0);
 volby.children[0].onclick();await poslech.onclick();assert.deepEqual(hrane[1],[64,true,.13,true]);
 await poslech.onclick();assert.equal(stop,2);assert.equal(casovace.size,0);
 volby.children[6].onclick();await poslech.onclick();
 while(casovace.size){const [i,f]=casovace.entries().next().value;casovace.delete(i);f();}
 assert.deepEqual(hrane.slice(2).map(a=>a[0]),[64,65,67,65]);
 assert.deepEqual(hrane.slice(2).map(a=>a[2]),[.24,.40,.58,.77]);
 assert.equal(stav.textContent,"");assert.equal(poslech.textContent,"▶ Poslechnout");
});

test("Artikulace: pět variant, stejná doba nástupu a různé délky nebo důraz",()=>{
 const a=fn("modelArtikulace")();assert.deepEqual(Array.from(a,x=>x.id),["legato","staccato","tenuto","accent","portato"]);
 const [l,s,t,k,p]=a;assert.ok(l.drzeni===600&&t.drzeni+t.dozvuk*1000===600);
 assert.ok(s.drzeni<p.drzeni&&p.drzeni<t.drzeni);
 for(const x of a){assert.ok(x.drzeni>0&&x.drzeni<=600);assert.equal(x.sily.length,4);}
 assert.ok(k.sily[0]>k.sily[1]&&k.sily[2]>k.sily[3]);
 for(const x of [l,s,t,p])assert.ok(x.sily.every(y=>y===.55));
});
test("Artikulace: změna tématu, značky, skutečné délky ukázky a zastavení",async()=>{
 const uzel=(tag,attrs={})=>({tag,children:[],attrs,textContent:"",append(...d){this.children.push(...d)},replaceChildren(...d){this.children=d},setAttribute(k,v){this.attrs[k]=v}});
 const played=[],released=[],timers=new Map();let id=0,now=0;
 const ctx={document:{createElement:uzel,hidden:false,addEventListener(){}},svg:(t,a)=>uzel(t,a),kresliJednuNotu:()=>({skupina:uzel(),hlavicka:uzel(),stonek:uzel()}),modelDynamiky:fn("modelDynamiky"),modelArtikulace:fn("modelArtikulace"),modelTempa:fn("modelTempa"),modelOrientace:fn("modelOrientace"),modelPedalu:fn("modelPedalu"),modelDalsichZnacek:fn("modelDalsichZnacek"),podrzPedalovyHlas:fn("podrzPedalovyHlas"),casTempa:fn("casTempa"),zvukZapnuty:true,ziskejZvukovyKontext:()=>({state:"running"}),nactiKlavirniVzorek:()=>null,klavirniVzorky:new Map(),setTimeout:(f,ms)=>{if(ms!==1200)timers.set(++id,{f,at:now+ms});return id;},clearTimeout(i){timers.delete(i)},vytvorZvukovyHlas:(...a)=>{played.push([now,...a]);return {}},ukonciDrzenyZvuk:(_,r)=>released.push([now,r])};
 const box=fn("vytvorVyukuVyrazu",ctx)(),[temata,volby,demo,vyklad]=box.children[0].children,[dyn,art]=temata.children[1].children[1].children,[nadpis,osnova,stav,poslech]=demo.children;
 const marks=()=>osnova.children.map(x=>x.attrs["data-articulation"]).filter(Boolean);
 art.onclick();assert.equal(volby.children.length,5);assert.match(nadpis.textContent,/Legato/);assert.deepEqual(marks(),["slur"]);
 for(const [index,expected] of [[1,["dot","dot","dot","dot"]],[2,["tenuto","tenuto","tenuto","tenuto"]],[3,["accent","accent"]],[4,["slur","dot","dot","dot","dot"]]]){volby.children[index].onclick();assert.deepEqual(marks(),expected);}
 for(const [index,hold] of [[0,600],[1,230],[2,565],[3,480],[4,420]]){
   now=0;played.length=0;released.length=0;volby.children[index].onclick();await poslech.onclick();
   while(timers.size){const [i,t]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];timers.delete(i);now=t.at;t.f();}
   assert.deepEqual(played.map(a=>a[0]),[0,600,1200,1800]);
   assert.deepEqual(played.map(a=>a[1]),[64,65,67,65]);
   assert.deepEqual(released.map(a=>a[0]),[hold,hold+600,hold+1200,hold+1800]);assert.equal(stav.textContent,"");assert.equal(poslech.textContent,"▶ Poslechnout");
 }
 volby.children[1].onclick();await poslech.onclick();dyn.onclick();assert.equal(timers.size,0);assert.equal(volby.children.length,8);assert.match(nadpis.textContent,/Piano/);
 art.onclick();assert.match(nadpis.textContent,/Staccato/);await poslech.onclick();box.ukonciStudovnu();assert.equal(timers.size,0);
});

test("Tempo: osm značek, zrychlení, zpomalení a koruna",()=>{
 const a=fn("modelTempa")(),cas=fn("casTempa");
 assert.deepEqual(Array.from(a,x=>x.id),["adagio","andante","moderato","allegro","presto","rit","accel","fermata"]);
 for(let i=0;i<5;i++){assert.ok(a[i].bpm.every(x=>x===a[i].bpm[0]));if(i)assert.ok(a[i].bpm[0]>a[i-1].bpm[0]);}
 for(const m of a)for(let i=0;i<4;i++){const c=cas(m,i);assert.ok(c.drzeni<c.doba&&c.drzeni>0);assert.ok(m.sily.every(x=>x===.55));}
 assert.ok(a[5].bpm.every((v,i,b)=>!i||v<b[i-1]));assert.ok(a[6].bpm.every((v,i,b)=>!i||v>b[i-1]));
 assert.equal(cas(a[7],3).doba,1200);assert.equal(cas(a[7],0).doba,600);
});
test("Tempo: skutečné časy nástupů, koruna, značky a návrat k dynamice",async()=>{
 const uzel=(tag,attrs={})=>({tag,children:[],attrs,textContent:"",append(...d){this.children.push(...d)},replaceChildren(...d){this.children=d},setAttribute(k,v){this.attrs[k]=v}});
 const played=[],released=[],timers=new Map();let id=0,now=0;
 const ctx={document:{createElement:uzel,hidden:false,addEventListener(){}},svg:(t,a)=>uzel(t,a),kresliJednuNotu:()=>({skupina:uzel(),hlavicka:uzel(),stonek:uzel()}),modelDynamiky:fn("modelDynamiky"),modelArtikulace:fn("modelArtikulace"),modelTempa:fn("modelTempa"),modelOrientace:fn("modelOrientace"),modelPedalu:fn("modelPedalu"),modelDalsichZnacek:fn("modelDalsichZnacek"),podrzPedalovyHlas:fn("podrzPedalovyHlas"),casTempa:fn("casTempa"),zvukZapnuty:true,ziskejZvukovyKontext:()=>({state:"running"}),nactiKlavirniVzorek:()=>null,klavirniVzorky:new Map(),setTimeout:(f,ms)=>{if(ms!==1200)timers.set(++id,{f,at:now+ms});return id;},clearTimeout(i){timers.delete(i)},vytvorZvukovyHlas:(...a)=>{played.push([now,...a]);return {}},ukonciDrzenyZvuk:(_,r)=>released.push([now,r])};
 const box=fn("vytvorVyukuVyrazu",ctx)(),[temata,volby,demo]=box.children[0].children,[dyn,art,tempo]=temata.children[1].children[1].children,[nadpis,osnova,stav,poslech]=demo.children;
 tempo.onclick();assert.equal(volby.children.length,8);assert.match(nadpis.textContent,/Moderato/);
 const m=fn("modelTempa")(),cas=fn("casTempa");
 for(let index=0;index<m.length;index++){
   now=0;played.length=0;released.length=0;volby.children[index].onclick();
   assert.ok(osnova.children.some(x=>x.attrs["data-tempo"]===m[index].id));
   await poslech.onclick();let guard=0;
   while(timers.size&&guard++<20){const [i,t]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];timers.delete(i);now=t.at;t.f();}
   const starts=[0];for(let i=0;i<3;i++)starts.push(starts[i]+cas(m[index],i).doba);
   assert.deepEqual(played.map(a=>a[0]),starts);assert.deepEqual(played.map(a=>a[1]),[64,65,67,65]);assert.ok(played.every(a=>a[3]===.55));
   assert.deepEqual(released.map(a=>a[0]),starts.map((start,i)=>start+cas(m[index],i).drzeni));
   assert.equal(stav.textContent,"");assert.equal(poslech.textContent,"▶ Poslechnout");
 }
 await poslech.onclick();dyn.onclick();assert.equal(timers.size,0);assert.equal(volby.children.length,8);assert.match(nadpis.textContent,/Piano/);
 tempo.onclick();assert.match(nadpis.textContent,/Fermata/);assert.equal(stav.textContent,"");await poslech.onclick();box.ukonciStudovnu();assert.equal(timers.size,0);
});

test("Orientace: správné pořadí taktů pro šest značek",()=>{
 const a=fn("modelOrientace")();
 assert.deepEqual(Array.from(a,x=>x.id),["repeat","endings","dc","ds","fine","coda"]);
 assert.deepEqual(Array.from(a,x=>Array.from(x.poradi)),[[1,2,1,2,3,4],[1,2,1,3,4],[1,2,3,4,1,2,3,4],[1,2,3,4,2,3,4],[1,2,3,4,1,2],[1,2,3,1,2,4]]);
 assert.match(css,/\.expression-tabs\{display:flex;flex-wrap:nowrap;overflow-x:auto/);
 assert.match(css,/\.expression-status:empty\{display:none/);
 assert.doesNotMatch(fn("vytvorVyukuVyrazu").toString(),/Poslech dokončen/);
});
test("Orientace: značky, skutečné přeskoky při poslechu a zrušení při přepnutí",async()=>{
 const uzel=(tag,attrs={})=>({tag,children:[],attrs,textContent:"",append(...d){this.children.push(...d)},replaceChildren(...d){this.children=d},setAttribute(k,v){this.attrs[k]=v}});
 const played=[],timers=new Map();let id=0,now=0,osnova;
 const ctx={document:{createElement:uzel,hidden:false,addEventListener(){}},svg:(t,a)=>uzel(t,a),kresliJednuNotu:()=>({skupina:uzel(),hlavicka:uzel(),stonek:uzel()}),modelDynamiky:fn("modelDynamiky"),modelArtikulace:fn("modelArtikulace"),modelTempa:fn("modelTempa"),modelOrientace:fn("modelOrientace"),modelPedalu:fn("modelPedalu"),modelDalsichZnacek:fn("modelDalsichZnacek"),podrzPedalovyHlas:fn("podrzPedalovyHlas"),casTempa:fn("casTempa"),zvukZapnuty:true,ziskejZvukovyKontext:()=>({state:"running"}),nactiKlavirniVzorek:()=>null,klavirniVzorky:new Map(),setTimeout:(f,ms)=>{if(ms!==1200)timers.set(++id,{f,at:now+ms});return id;},clearTimeout(i){timers.delete(i)},vytvorZvukovyHlas:(m)=>{played.push([now,m,Number(osnova.children.find(x=>x.attrs["data-bar-bg"]&&x.attrs.fill==="#65deeb22")?.attrs["data-bar-bg"])]);return {}},ukonciDrzenyZvuk(){}};
 const box=fn("vytvorVyukuVyrazu",ctx)(),[temata,volby,demo,vyklad]=box.children[0].children,[dyn,art,tempo,orient]=temata.children[1].children[1].children;
 const [nadpis,score,stav,poslech]=demo.children;osnova=score;
 orient.onclick();assert.equal(volby.children.length,6);
 const marks=()=>osnova.children.map(x=>x.attrs["data-nav"]).filter(Boolean);
 const m=fn("modelOrientace")();
 for(let index=0;index<m.length;index++){
  now=0;played.length=0;volby.children[index].onclick();
  assert.ok(marks().length>0);assert.equal(osnova.children.filter(x=>x.attrs["data-bar-number"]).length,4);
  assert.match(vyklad.children[2].textContent,/Pořadí hraných taktů/);
  await poslech.onclick();let guard=0;
  while(timers.size&&guard++<30){const [i,t]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];timers.delete(i);now=t.at;t.f();}
  assert.deepEqual(played.map(a=>a[2]),Array.from(m[index].poradi));
  assert.deepEqual(played.map(a=>a[1]),Array.from(m[index].poradi,b=>[64,65,67,64][b-1]));
  assert.deepEqual(played.map(a=>a[0]),Array.from(m[index].poradi,(_,i)=>i*1200));
  assert.equal(stav.textContent,"");assert.equal(poslech.textContent,"▶ Poslechnout");
 }
 await poslech.onclick();dyn.onclick();assert.equal(timers.size,0);assert.equal(volby.children.length,8);
 orient.onclick();assert.match(nadpis.textContent,/Coda/);await poslech.onclick();box.ukonciStudovnu();assert.equal(timers.size,0);
});

test("Pedál: po uvolnění klávesy zůstává zvuk do vypnutí, pouze volný trénink",()=>{
 const released=[],button={setAttribute(){},hidden:false};
 const ctx={volnyPedal:false,volnyPedalHlasy:new Set(),aktualniObrazovka:"play",akademieAktivni:false,volba:{answer:"keyboard"},zvukZapnuty:true,document:{getElementById:()=>button},ukonciDrzenyZvuk:(h,d)=>{released.push([h,d]);h.hotovo=true;}};
 for(const n of ["lzeVolnyPedal","aktualizujVolnyPedal","nastavVolnyPedal","podrzPedalovyHlas","pustDotykSPedalem"])ctx[n]=fn(n,ctx);
 const a={vzorek:true},b={vzorek:true};
 ctx.nastavVolnyPedal(true);ctx.pustDotykSPedalem(a,false,"pointerup");assert.equal(released.length,0);assert.equal(ctx.volnyPedalHlasy.size,1);
 ctx.pustDotykSPedalem(b,false,"pointercancel");assert.equal(released.length,1);
 ctx.nastavVolnyPedal(false);assert.equal(released.length,2);assert.equal(ctx.volnyPedalHlasy.size,0);
 ctx.akademieAktivni=true;ctx.nastavVolnyPedal(true);assert.equal(ctx.volnyPedal,false);assert.equal(button.hidden,true);
});
test("Pedál: názorný poslech se stejnými tóny, uvolnění všech hlasů na konci nebo stop",async()=>{
 const uzel=(tag,attrs={})=>({tag,children:[],attrs,textContent:"",append(...d){this.children.push(...d)},replaceChildren(...d){this.children=d},setAttribute(k,v){this.attrs[k]=v}});
 const played=[],released=[],timers=new Map();let id=0,now=0;
 const ctx={document:{createElement:uzel,hidden:false,addEventListener(){}},svg:(t,a)=>uzel(t,a),kresliJednuNotu:()=>({skupina:uzel(),hlavicka:uzel(),stonek:uzel()}),modelDynamiky:fn("modelDynamiky"),modelArtikulace:fn("modelArtikulace"),modelTempa:fn("modelTempa"),modelOrientace:fn("modelOrientace"),modelPedalu:fn("modelPedalu"),modelDalsichZnacek:fn("modelDalsichZnacek"),podrzPedalovyHlas:fn("podrzPedalovyHlas"),casTempa:fn("casTempa"),zvukZapnuty:true,ziskejZvukovyKontext:()=>({state:"running"}),nactiKlavirniVzorek:()=>null,klavirniVzorky:new Map(),setTimeout:(f,ms)=>{if(ms!==1200)timers.set(++id,{f,at:now+ms});return id;},clearTimeout(i){timers.delete(i)},vytvorZvukovyHlas:(m)=>{played.push([now,m]);return {m,vzorek:true}},ukonciDrzenyZvuk:(h)=>{released.push([now,h.m]);h.hotovo=true}};
 const box=fn("vytvorVyukuVyrazu",ctx)(),[temata,volby,demo]=box.children[0].children,[,,,,znacky]=temata.children[1].children[1].children,[nadpis,osnova,stav,poslech]=demo.children;
 znacky.onclick();assert.equal(volby.children.length,8);
 for(let v=0;v<2;v++){
  now=0;played.length=0;released.length=0;volby.children[v].onclick();
  assert.equal(osnova.children.filter(x=>x.attrs["data-pedal"]).length,v?2:0);
  await poslech.onclick();let guard=0;
  while(timers.size&&guard++<20){const [i,t]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];timers.delete(i);now=t.at;t.f();}
  assert.deepEqual(played,[[0,60],[600,64],[1200,67],[1800,72]]);
  assert.deepEqual(released.map(a=>a[0]),v?[2400,2400,2400,2400]:[280,880,1480,2080]);
 }
 await poslech.onclick();box.ukonciStudovnu();assert.equal(timers.size,0);
});

test("Další značky: oktávy, předtakt i ozdoby mají přesné tóny a zachovávají doby",()=>{
 const a=fn("modelDalsichZnacek")();
 assert.deepEqual(Array.from(a,x=>x.id),["8va","8vb","pickup","trill","mordent","grace"]);
 assert.deepEqual(Array.from(a[0].udalosti,u=>u[0]),[76,77,79,77]);
 assert.deepEqual(Array.from(a[1].udalosti,u=>u[0]),[52,53,55,53]);
 assert.deepEqual(Array.from(a[2].udalosti,u=>u[0]),[67,64,65,67,65,64]);
 for(const x of a.slice(3))assert.equal(x.udalosti.filter(u=>u[1]===2).reduce((s,u)=>s+u[2],0),600);
 assert.deepEqual(Array.from(a[3].udalosti.filter(u=>u[1]===2),u=>u[0]),[67,69,67,69,67,69]);
 assert.deepEqual(Array.from(a[4].udalosti.filter(u=>u[1]===2),u=>u[0]),[67,65,67]);
 assert.deepEqual(Array.from(a[5].udalosti.filter(u=>u[1]===2),u=>u[0]),[69,67]);
});
test("Další značky: každá ukázka vykreslí značku a přehraje správné tóny v čase",async()=>{
 const uzel=(tag,attrs={})=>({tag,children:[],attrs,textContent:"",append(...d){this.children.push(...d)},replaceChildren(...d){this.children=d},setAttribute(k,v){this.attrs[k]=v}});
 const played=[],timers=new Map();let id=0,now=0;
 const ctx={document:{createElement:uzel,hidden:false,addEventListener(){}},svg:(t,a)=>uzel(t,a),kresliJednuNotu:()=>({skupina:uzel(),hlavicka:uzel(),stonek:uzel()}),modelDynamiky:fn("modelDynamiky"),modelArtikulace:fn("modelArtikulace"),modelTempa:fn("modelTempa"),modelOrientace:fn("modelOrientace"),modelPedalu:fn("modelPedalu"),modelDalsichZnacek:fn("modelDalsichZnacek"),podrzPedalovyHlas:fn("podrzPedalovyHlas"),casTempa:fn("casTempa"),zvukZapnuty:true,ziskejZvukovyKontext:()=>({state:"running"}),nactiKlavirniVzorek:()=>null,klavirniVzorky:new Map(),setTimeout:(f,ms)=>{if(ms!==1200)timers.set(++id,{f,at:now+ms});return id;},clearTimeout(i){timers.delete(i)},vytvorZvukovyHlas:(m)=>{played.push([Math.round(now),m]);return {vzorek:true}},ukonciDrzenyZvuk(){}};
 const box=fn("vytvorVyukuVyrazu",ctx)(),[temata,volby,demo,vyklad]=box.children[0].children,[dyn,,,,znacky]=temata.children[1].children[1].children,[nadpis,osnova,stav,poslech]=demo.children;
 znacky.onclick();assert.equal(volby.children.length,8);
 const model=fn("modelDalsichZnacek")();
 for(let v=0;v<model.length;v++){
  now=0;played.length=0;volby.children[v+2].onclick();const m=model[v];
  assert.ok(osnova.children.some(x=>x.attrs["data-extra"]===m.id));assert.equal(vyklad.children[0].textContent,m.nazev);
  await poslech.onclick();let guard=0;
  while(timers.size&&guard++<50){const [i,t]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];timers.delete(i);now=t.at;t.f();}
  let start=0;assert.deepEqual(played,Array.from(m.udalosti,u=>{const e=[start,u[0]];start+=u[2];return e;}));
  assert.equal(Math.round(now),start);assert.equal(poslech.textContent,"▶ Poslechnout");assert.equal(stav.textContent,"");
 }
 await poslech.onclick();dyn.onclick();assert.equal(timers.size,0);
});
