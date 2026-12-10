import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const kod=readFileSync(new URL("../dist/prstoklad.js",import.meta.url),"utf8");
const ctx=vm.createContext({});vm.runInContext(kod,ctx);
const P=ctx.LubaPrstoklad;
const n=(midi,klic)=>({midi,klic});
test("Prstoklad lekce 10: pravá E–H a levá G–D, bez posunu",()=>{
 const a=P.plan(9,[n(64,"treble"),n(43,"bass"),n(65,"treble"),n(45,"bass"),n(67,"treble"),n(47,"bass"),n(69,"treble"),n(48,"bass"),n(71,"treble"),n(50,"bass")]);
 assert.equal(a.map(x=>x.prst).join(","),"1,5,2,4,3,3,4,2,5,1");
 assert.ok(a.every(x=>!x.posun));
});
test("Prstoklad: větší rozsah mění polohu stejné ruky, překryv ji drží",()=>{
 const a=P.plan(10,[{...n(64,"treble"),polohaPrstu:0},{...n(57,"bass"),polohaPrstu:1},{...n(77,"treble"),polohaPrstu:1},{...n(71,"treble"),polohaPrstu:1},{...n(43,"bass"),polohaPrstu:0},{...n(64,"treble"),polohaPrstu:0}]);
 assert.equal(a.map(x=>x.prst).join(","),"1,1,5,1,5,1");
 assert.equal(a.map(x=>Number(x.posun)).join(","),"0,1,1,0,1,1");
});
test("Prstoklad: všechny noty lekcí 1–11 mají doporučený prst",()=>{
 const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
 const start=app.indexOf("const LEKCE = ["),end=app.indexOf("\n];",start);
 const lekce=vm.runInNewContext(app.slice(start+"const LEKCE = ".length,end+2));
 for(let i=0;i<11;i++){
  const l=lekce[i],k=l.klic||"treble";
  for(const [kl,noty] of Object.entries(l.notyKlice||{[k]:l.noty})){
   const a=P.plan(i,noty.map(m=>n(m,kl)));assert.ok(a.every(x=>x&&x.prst>=1&&x.prst<=5));
  }
 }
});
test("Prstoklad: pouze MIDI Akademie 1–11, přepínač se ukládá",()=>{
 let txt=null;const store={getItem:()=>txt,setItem:(k,v)=>txt=v};
 assert.equal(P.zapnuto(store),true);assert.equal(P.aktivni(true,true,9,true),true);
 assert.equal(P.aktivni(false,true,9,true),false);assert.equal(P.aktivni(true,false,9,true),false);
 assert.equal(P.aktivni(true,true,11,true),false);
 P.uloz(store,false);assert.equal(P.zapnuto(store),false);assert.equal(P.aktivni(true,true,9,false),false);
});
test("Prstoklad: součást skupiny not, offline a nastavení",()=>{
 const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8"),html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8"),sw=readFileSync(new URL("../dist/sw.js",import.meta.url),"utf8");
 assert.ok(app.includes('class:"score-fingering"'));assert.ok(app.includes("prstoklady?.[i]"));
 assert.ok(html.includes('id="midiFingering"'));const prstokladPozice=html.search(/src="\.\/prstoklad\.js\?v=[^"]+"/),aplikacePozice=html.search(/src="\.\/app\.js\?v=[^"]+"/);assert.ok(prstokladPozice>=0&&aplikacePozice>prstokladPozice);assert.ok(sw.includes('"./prstoklad.js"'));
});

test("Prstoklad: samostatné polohy a řízené bloky, ne náhodné skoky",()=>{
 const rozsahy={treble:[64,65,67,69,71,72,74,76,77],bass:[43,45,47,48,50,52,53,55,57]};
 for(let k=0;k<4;k++){
  const a=P.serie(10,k,20,rozsahy,()=>.31),b=P.plan(10,a);
  assert.equal(a.length,20);assert.ok(b.every(x=>x&&x.prst>=1&&x.prst<=5));
  for(const kl of ["treble","bass"]){
   const pol=a.filter(n=>n.klic===kl).map(n=>n.polohaPrstu);
   assert.equal(pol.join(","),k===0?"0,0,0,0,0,0,0,0,0,0":k===1?"1,1,1,1,1,1,1,1,1,1":"0,0,0,0,0,1,1,1,1,1");
  }
 }
});
test("Prstoklad: fáze uložena zvlášť, nelze přeskočit krok",()=>{
 const m=new Map(),store={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
 assert.equal(P.krok(store,10),0);assert.equal(P.posunKroku(store,10,1),false);
 assert.equal(P.posunKroku(store,10,0),true);assert.equal(P.krok(store,10),1);
 assert.equal(P.krok(store,2),0);assert.equal(P.posunKroku(store,9,0),false);
});
test("Prstoklad: pevný řádek mimo prostor stonků, i na krátkém displeji",()=>{
 for(const v of [125,170,215,266,400,800]){
  const r=P.rozlozeni(true,v);
  assert.ok(r.trebleY-r.trebleTop-4*r.dualRoztec>=30);
  assert.ok(r.bassTop-r.trebleY>=28);
  assert.ok(r.vyska-r.bassY>=10);
  assert.ok(r.trebleTop>=15);
  assert.ok(P.rozlozeni(false,v).singleY>=200);
 }
});

test("Čtecí čára: posun o sedm procent šířky, zachované tempo/nástup",()=>{
 const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
 const i=app.indexOf("function rozvrhOsnovy("),end=app.indexOf("\n}",i)+2;
 const rozvrh=vm.runInNewContext("("+app.slice(i,end)+")");
 for(const sirka of [280,320,375,600,834,1200]){
  for(const preview of [1,2,3,4]){
   const r=rozvrh(sirka,preview),puvodni=Math.max(104,Math.min(152,sirka*.31));
   assert.equal(r.caraX,Math.min(sirka-5-4*39,puvodni+sirka*.07));
   assert.ok(r.caraX>puvodni);
   assert.ok(r.caraX+preview*r.rozestup<=sirka-5+1e-8);
   assert.ok(r.rozestup>=39);
   assert.equal(r.nastup,preview+1);
   assert.ok(r.caraX<sirka*.45);
   assert.ok(r.caraX+r.nastup*r.rozestup>=sirka+21.999);
  }
 }
});
test("Čtecí čára: pevné řádky prstokladu mimo čáru i její podbarvení",()=>{
 const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
 const i=app.indexOf("function usekyCteciCary("),end=app.indexOf("\n}",i)+2;
 const useky=vm.runInNewContext("("+app.slice(i,end)+")");
 for(const vyska of [125,170,215,266,400,800]){
  const r=P.rozlozeni(true,vyska),osnovy=[{top:r.trebleTop,roztec:r.dualRoztec},{top:r.bassTop,roztec:r.dualRoztec}];
  const a=useky(osnovy,true,r.vyska,true);
  assert.equal(a.length,2);
  for(const y of [r.trebleY,r.bassY]){
   // Rezerva i pro horní hranu 13px textu, dolní okraj a zaoblené konce čáry.
   assert.ok(a.every(([od,doY])=>y-15>doY+1.4||y+4<od-1.4));
  }
  assert.equal(useky(osnovy,true,r.vyska,false).length,1);
  const single=P.rozlozeni(false,vyska);
  const b=useky([{top:64,roztec:17}],false,single.vyska,true);
  assert.ok(single.singleY-17>b[0][1]+1.4);
 }
 assert.ok(app.includes('for(const [od,doY] of useky)podklad.append'));
 assert.ok(app.includes('class:"score-read-line"'));
});
