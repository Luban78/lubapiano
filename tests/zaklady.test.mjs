import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const code=readFileSync(new URL("../dist/zaklady.js",import.meta.url),"utf8");
const ctx=vm.createContext({});vm.runInContext(code,ctx);
const Z=ctx.LubaZaklady;
test("Lekce 0 má nejprve klaviaturu, potom osnovu, klíč a samostatnou kontrolu",()=>{
  assert.equal(Z.STUPNE.length,12);
  assert.ok(Z.STUPNE[0].otazky.every(q=>q.typ==="key"&&q.navod));
  assert.equal(Z.STUPNE.at(-1).test,true);
  assert.ok(Z.STUPNE.at(-1).otazky.every(q=>q.typ==="note"&&!q.navod));
});
test("Lekce 0: každý úkol má správnou odpověď, bez ní nepostoupí",()=>{
  let p=Z.prazdny(),pocet=0;
  while(!p.hotovo&&pocet++<200){
    const q=Z.STUPNE[p.stupen].otazky[p.otazka];
    const spatne=Z.odpovez(p,-999);
    assert.equal(spatne.spravne,false);assert.equal(spatne.stav.stupen,p.stupen);assert.equal(spatne.stav.otazka,p.otazka);
    p=Z.odpovez(p,q.cil).stav;
  }
  assert.equal(p.hotovo,true);
});
test("Lekce 0: závěrečná chyba vyžaduje nový samostatný blok",()=>{
  let p={stupen:11,otazka:0,chyba:false,hotovo:false};
  p=Z.odpovez(p,-1).stav;
  for(const q of Z.STUPNE[11].otazky)p=Z.odpovez(p,q.cil).stav;
  assert.equal(p.hotovo,false);assert.equal(p.otazka,0);assert.equal(p.chyba,false);
  for(const q of Z.STUPNE[11].otazky)p=Z.odpovez(p,q.cil).stav;
  assert.equal(p.hotovo,true);
});
test("Lekce 0: rozpracovaný stav přežije restart, neplatná data bezpečně začnou od začátku",()=>{
  let data="";const store={getItem:()=>data,setItem:(k,v)=>{data=v;}};
  const p={stupen:4,otazka:3,chyba:true,hotovo:false};
  assert.equal(Z.uloz(store,p),true);
  assert.equal(Z.nacti(store).otazka,3);
  data='{"stupen":999}';assert.equal(Z.nacti(store).stupen,0);
});
test("Lekce 0: noty jsou bílé klávesy v zobrazeném rozsahu, linky a mezery mají správné tóny",()=>{
  for(const k of Z.STUPNE)for(const q of k.otazky)if(q.typ==="key"||q.typ==="note"){
    assert.ok(q.cil>=60&&q.cil<=83);assert.ok([0,2,4,5,7,9,11].includes(q.cil%12));
  }
  assert.equal(Z.STUPNE[7].memo.n.join(""),"EGHDF");
  assert.equal(Z.STUPNE[8].memo.n.join(""),"FACE");
});
test("Lekce 0: offline modul, samostatný panel a reset bez přečíslování Akademie",()=>{
  const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
  const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
  const sw=readFileSync(new URL("../dist/sw.js",import.meta.url),"utf8");
  const u=readFileSync(new URL("../dist/ucitel.js",import.meta.url),"utf8");
  assert.ok(html.indexOf('src="./zaklady.js"')<html.indexOf('src="./app.js"'));
  assert.ok(html.includes('id="introPanel"'));
  assert.ok(sw.includes('"./zaklady.js"'));
  assert.ok(u.includes('"lubapiano-lekce0-dotyk-01"'));
  assert.ok(app.includes('!postupAkademie.zkousky.some(n=>n>0)'));
  assert.ok(app.includes('if(typeof zakladyPovinne==="function"&&zakladyPovinne())'));
});
