import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
function fn(n,ctx={}){const i=js.indexOf("function "+n+"(");return vm.runInNewContext("("+js.slice(i,js.indexOf("\n}",i)+2)+")",ctx);}
test("Vizuální trioly: výklad i trénink pouze po lekci 33",()=>{
 const LEKCE=Array.from({length:37},()=>({pripravujeme:true})),postupAkademie={zkousky:Array(37).fill(0)};
 LEKCE[33]={krok:"triplet-only"};
 const ctx={LEKCE,postupAkademie},f=fn("lzeOtevritVizualniTrioly",ctx);
 assert.equal(f(33),false);postupAkademie.zkousky[32]=2;assert.equal(f(33),true);assert.equal(f(34),false);
 assert.equal(fn("lekceOdemcena",ctx)(33),true);
 assert.match(html,/id="visualRhythmTeacher"[^>]*hidden/);
});
test("Vizuální trioly: 2 a 3 tóny na dobu se stejnou celkovou délkou",()=>{
 const f=fn("vizualniRytmusPlan");
 for(const bpm of [20,30,40,50,60])for(const d of [2,3]){
  const p=f(d,bpm),doba=60000/bpm;
  assert.equal(p.length,d*4);assert.equal(p.filter(x=>x.hlavni).length,4);
  for(let i=0;i<p.length;i++){assert.ok(Math.abs(p[i].cas-i*doba/d)<1e-8);assert.equal(p[i].index,i%d);}
  assert.ok(Math.abs(p.at(-1).cas+p.at(-1).delka-4*doba)<1e-8);
 }
});
test("Vizuální trioly: správný počet hlaviček, trámec a číslo 3",()=>{
 const svg=(tag,attrs={},text)=>({tag,attrs,text,children:[],append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v}});
 const f=fn("vykresliVizualniRytmus",{svg});
 for(const d of [2,3]){const root=svg("svg");f(root,d);
 const notes=root.children.filter(n=>n.attrs.class==="visual-rhythm-note");assert.equal(notes.length,d);
 assert.ok(notes.every(n=>n.children.some(x=>x.tag==="ellipse"&&x.attrs.rx===11&&x.attrs.ry===7)));
 assert.equal(root.children.filter(n=>n.text==="3").length,d===3?1:0);
 }
});
test("Vizuální trioly: poslech přepne zvýraznění, zastavení ruší časovače i tón",()=>{
 let id=0;const casovace=new Map(),klik=[],hlasy=[],konce=[],oznaceni=[];
 const b={textContent:"Poslechnout",setAttribute(){}},panel={querySelector:()=>b},status={textContent:""};
 const ctx={vizualniTrioly:true,vizualniPoslech:null,akademieVolby:{rytmusTempo:60},zvukZapnuty:true,document:{getElementById:()=>status},
 setTimeout:(f,ms)=>{casovace.set(++id,{f,ms});return id},clearTimeout:i=>casovace.delete(i),
 oznacVizualniRytmus:(p,i)=>oznaceni.push(i),zahrajKlikRytmu:x=>klik.push(x),vytvorZvukovyHlas:()=>{const h={};hlasy.push(h);return h;},ukonciDrzenyZvuk:h=>konce.push(h)};
 ctx.vizualniRytmusPlan=fn("vizualniRytmusPlan",ctx);ctx.zastavVizualniPoslech=fn("zastavVizualniPoslech",ctx);
 const start=fn("spustVizualniPoslech",ctx);start(panel,3);assert.equal(oznaceni[0],0);assert.equal(klik.length,1);assert.equal(hlasy.length,1);
 const druhy=[...casovace.values()].find(x=>Math.abs(x.ms-1000/3)<.001);druhy.f();assert.equal(oznaceni.at(-1),1);assert.equal(hlasy.length,2);
 start(panel,3);assert.equal(ctx.vizualniPoslech,null);assert.equal(casovace.size,0);assert.equal(oznaceni.at(-1),-1);assert.equal(b.textContent,"Poslechnout");assert.ok(konce.includes(hlasy[1]));
});

test("Vizuální trioly: celý výklad má vlastní svislý scroll a karty se nesmršťují",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
 assert.match(css,/#lessonPanel\.visual-teacher-preview #visualRhythmTeacher\s*\{[^}]*flex:1 1 0;[^}]*min-height:0;[^}]*overflow-y:auto;[^}]*touch-action:pan-y;/);
 assert.match(css,/\.visual-teacher-preview #visualRhythmTeacher > \*\s*\{\s*flex-shrink:0;/);
 assert.match(css,/#lessonPanel\.visual-teacher-preview\s*\{\s*grid-template-rows:auto minmax\(0,1fr\) auto;/);
});
test("Vizuální trioly: místo pod klíčem a hlavičky E4 na spodní lince",()=>{
 const svg=(tag,attrs={},text)=>({tag,attrs,text,children:[],append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v}});
 const root=svg("svg");fn("vykresliVizualniRytmus",{svg})(root,3);
 assert.equal(root.attrs.viewBox,"0 0 320 118");
 const klic=root.children.find(x=>x.text==="𝄞");
 assert.ok(118-klic.attrs.y>=39);
 const linky=root.children.filter(x=>x.tag==="line"&&x.attrs.x1===12);
 const spodni=linky.at(-1).attrs.y1;
 assert.ok(root.children.filter(x=>x.attrs.class==="visual-rhythm-note").every(g=>g.children.find(x=>x.tag==="ellipse").attrs.cy===spodni));
});

test("Vizuální trioly: výklad jen poprvé, dostupný ručně, nezapisuje zkoušky",()=>{
 const data=new Map(),ctx={vizualniVykladViden:new Set(),localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},lzeOtevritVizualniTrioly:i=>i===33};
 const f=fn("maZobrazitVizualniVyklad",ctx);
 assert.equal(f(33),true);assert.equal(f(32),false);fn("oznacVizualniVyklad",ctx)(33);assert.equal(f(33),false);
 ctx.vizualniVykladViden=new Set();assert.equal(f(33),false);assert.equal(ctx.lzeOtevritVizualniTrioly(33),true);
 assert.match(html,/id="lessonVisualOpen"/);assert.match(html,/id="lessonVisualContinue"/);
});
test("Trioly: čtyři trojice, tolerance nepřekrývá sousední nástupy",()=>{
 const ctx={jeLekceOsminova:()=>true,jeLekceTriol:()=>true,lekceRezim:"practice",RYTMUS_TEMPO:20};
 const n=fn("vygenerujCviceni",ctx)();assert.equal(n.length,12);
 const f=fn("toleranceOsminy",ctx);
 for(const bpm of [20,30,40,50,60]){ctx.RYTMUS_TEMPO=bpm;assert.ok(f()<60000/bpm/6);assert.ok(f()>0);ctx.lekceRezim="exam";assert.ok(f()<60000/bpm/6);ctx.lekceRezim="practice";}
});
test("Trioly: dvanáct nástupů včetně malých odchylek funguje ve všech tempech",()=>{
 for(const tempo of [20,30,40,50,60])for(const rezim of ["practice","exam"]){
 const cviceni=Array.from({length:12},()=>({stav:null}));
 const ctx={jeLekceTriol:()=>true,lekceRezim:rezim,RYTMUS_TEMPO:tempo,rytmusStav:{typ:"run",zacatek:1000},bezi:true,rucnePozastaveno:false,hotovo:false,OSMINA_UVODNI_DOBY:0,cviceni,zpetnaVazba(){},zmenaStatistik(){},aktualizujZvyrazneniOsmin(){}};
 ctx.toleranceOsminy=fn("toleranceOsminy",ctx);const f=fn("odpovezNaOsminu",ctx);
 for(let i=0;i<12;i++)f(1000+i*60000/tempo/3+(i%2?40:-40),"dotyk:1");
 assert.ok(cviceni.every(n=>n.stav==="ok"));
 }
});
