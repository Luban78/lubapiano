import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");

function konstanta(jmeno) {
  const zacatek = js.indexOf(`const ${jmeno} = [`);
  const konec = js.indexOf("\n];", zacatek) + 3;
  assert.ok(zacatek >= 0 && konec > zacatek, `Chybí ${jmeno}`);
  return vm.runInNewContext(`${js.slice(zacatek, konec)}\n${jmeno}`);
}

function funkce(jmeno, kontext = {}) {
  const zacatek = js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `Chybí ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(zacatek, konec)})`, kontext);
}

const LEKCE = konstanta("LEKCE");
const KAPITOLY = konstanta("KAPITOLY");

test("Kapitoly přidávají střídání obou klíčů až po osmi původních lekcích", () => {
  assert.deepEqual(Array.from(KAPITOLY[0].lekce), [0, 1, 2, 3]);
  assert.equal(KAPITOLY.length, 11);
  assert.equal(KAPITOLY[10].id,"vyraz");assert.equal(KAPITOLY[10].studovna,true);assert.equal(KAPITOLY[10].lekce.length,0);
  assert.deepEqual(Array.from(KAPITOLY[1].lekce), [4, 5, 6, 7]);
  assert.deepEqual(Array.from(KAPITOLY[2].lekce), [8, 9, 10]);
  assert.deepEqual(Array.from(KAPITOLY[3].lekce), [11,12,13,14,15,16,17,18,19,20,21,22,30,31,32,34,35,36]);
  assert.deepEqual(Array.from(KAPITOLY[6].lekce),[23,24,25,26,27,28,29,33,37]);
  assert.equal(KAPITOLY[6].id,"bonusy");
  // Dobrovolná souhra patří do pokročilého čtení, nikoli do povinné cesty.
  assert.ok(KAPITOLY.slice(0,6).every(k=>k.lekce.every(i=>!LEKCE[i].nepovinna||(k.id==="tempo"&&LEKCE[i].krok==="two-hands-pair"&&LEKCE[i].volnePristupna))));
  assert.ok(KAPITOLY[4].lekce.includes(46));
  assert.equal(LEKCE[46].nepovinna,true);
  assert.equal(LEKCE[46].volnePristupna,true);
  assert.equal(LEKCE[46].nazev,"Souhra obou rukou");
  assert.ok(KAPITOLY[6].lekce.every(i=>LEKCE[i].nepovinna));
  assert.equal(KAPITOLY[4].lekce[0],38,"pokročilé čtení začíná lekcí 39");
  assert.ok(KAPITOLY[4].lekce.every(i=>i>37),"krátké pomlky i závěr patří do rytmu");
  assert.deepEqual(Array.from(KAPITOLY.flatMap(k=>k.lekce)).sort((a,b)=>a-b),Array.from({length:LEKCE.length},(_,i)=>i),"každá lekce je právě jednou v Akademii");
  assert.equal(LEKCE[36].typ,"theory");assert.equal(LEKCE[37].krok,"rhythm-final");
  assert.ok(KAPITOLY[5].lekce.every(i=>i>38));
  assert.ok(LEKCE.length>=39,"základní a první pokročilá lekce nesmějí zmizet");
  assert.equal(LEKCE[30].krok, "rests-basic");
  assert.equal(LEKCE[30].typ, "duration");
  assert.ok(!LEKCE[30].pripravujeme);
  assert.equal(LEKCE[31].krok, "dotted-hold");
  assert.ok(!LEKCE[31].pripravujeme);
  assert.equal(LEKCE[36].typ,"theory");assert.equal(LEKCE[37].krok,"rhythm-final");
  assert.match(html, /id="academyLessons"/);
  assert.doesNotMatch(html, /id="lessonSearch"/, "Akademie zůstane bez hledacího políčka");
  assert.match(html, /id="lessonRecent"/);
  assert.match(html, /data-lesson-filter="favorites"/);
  assert.match(html, /data-lesson-filter="weak"/);
  assert.match(css, /\.academy-chapter-content\[hidden\] \{ display: none;/);
  assert.match(js, /aria-expanded/);
});

test("Otevřená kapitola v portrait má vlastní výšku a dostupný svislý scroll", () => {
  const portrait = css.split("/* 0.1.8.13 – na výšku používá Akademie svislý flex seznam.")[1];
  assert.ok(portrait, "Chybí oprava Akademie pro zobrazení na výšku");
  assert.match(portrait, /@media \(orientation: portrait\) \{/);
  assert.match(portrait, /#academyLessons \{\s*display: flex;[\s\S]*?flex-direction: column;[\s\S]*?overflow-y: auto;/);
  assert.match(portrait, /#academyLessons \.academy-chapter \{\s*display: block;\s*flex: 0 0 auto;\s*height: auto;/);
  assert.match(portrait, /\.academy-chapter\.is-open > \.academy-chapter-content:not\(\[hidden\]\) \{\s*display: block !important;/);
  assert.match(js, /obsah\.hidden = !rozbalena;/);
});

test("Výběr první lekce obou klíčů uloží správně rozbalenou třetí kapitolu", () => {
  const navigaceAkademie = {oblibene: [], posledni: 7, otevrenaKapitola: "basovy"};
  const zaznam = [];
  const ui = {academyCoach: {textContent: ""}};
  const prostredi = {
    LEKCE, KAPITOLY, ui, vybranaLekce: 7, otevrenaKapitola: "basovy",
    lekceOdemcena: () => true, nastavKlicAktualniLekce: () => {},
    navigaceAkademie, kapitolaProLekci: funkce("kapitolaProLekci", {KAPITOLY}),
    ulozNavigaciAkademie: () => zaznam.push({...navigaceAkademie}),
    vykresliAkademii: () => {}, pripravCviceni: () => {},
    zobrazObrazovku: (jmeno) => zaznam.push(jmeno),
  };
  funkce("vyberLekci", prostredi)(8);
  assert.equal(navigaceAkademie.posledni, 8);
  assert.equal(navigaceAkademie.otevrenaKapitola, "oba");
  assert.equal(prostredi.otevrenaKapitola, "oba");
  assert.equal(zaznam[1], "lesson");
  assert.match(ui.academyCoach.textContent, /houslovém|basovém/);
});

test("Uložené a slabiny se filtrují samostatně; všechny lekce zůstávají v přehledu", () => {
  const odpovida = funkce("odpovidaFiltruLekce");
  assert.equal(odpovida(2, "favorites", [2], [1]), true);
  assert.equal(odpovida(1, "favorites", [2], [1]), false);
  assert.equal(odpovida(1, "weak", [2], [1]), true);
  assert.equal(odpovida(2, "weak", [2], [1]), false);
  assert.equal(odpovida(2, "all", [], []), true);
});

test("Akademie si pamatuje otevřenou kapitolu a migruje poslední lekci ze starších verzí", () => {
  let ulozena = JSON.stringify({oblibene: [3, 1, 1, -1, 99, "2", 0], posledni: 2});
  const kontext = {
    LEKCE, KAPITOLY, kapitolaProLekci: funkce("kapitolaProLekci", {KAPITOLY}),
    AKADEMIE_NAVIGACE_KLIC: "navigace-test", localStorage: {getItem: () => ulozena},
  };
  const nacti = funkce("nactiNavigaciAkademie", kontext);
  let vysledek = nacti();
  assert.deepEqual(Array.from(vysledek.oblibene), [3, 1, 0]);
  assert.equal(vysledek.posledni, 2);
  assert.equal(vysledek.otevrenaKapitola, "houslovy");
  ulozena = JSON.stringify({oblibene: [], posledni: 7});
  assert.equal(nacti().otevrenaKapitola, "basovy", "Starší postup zvolí basový klíč podle Lekce 8");
  ulozena = JSON.stringify({oblibene: [], posledni: 8, otevrenaKapitola: "oba"});
  assert.equal(nacti().otevrenaKapitola, "oba");
  ulozena = JSON.stringify({oblibene: [], posledni: 8, otevrenaKapitola: null});
  assert.equal(nacti().otevrenaKapitola, null, "Uživatel může mít všechny kapitoly sbalené");
  ulozena = JSON.stringify({oblibene: [], posledni: 8, otevrenaKapitola: "neexistuje"});
  assert.equal(nacti().otevrenaKapitola, "oba", "Poškozený název kapitoly se opraví podle lekce");
  ulozena = "{invalid";
  vysledek = nacti();
  assert.equal(vysledek.oblibene.length, 0);
  assert.equal(vysledek.posledni, null);
  assert.equal(vysledek.otevrenaKapitola, "houslovy");
  ulozena = JSON.stringify({oblibene: "není pole", posledni: 400});
  vysledek = nacti();
  assert.equal(vysledek.oblibene.length, 0);
  assert.equal(vysledek.posledni, null);
  assert.match(js, /navigaceAkademie\.posledni = cislo/);
  assert.match(js, /ulozNavigaciAkademie\(\)/);
});

test("Bonusy: hlavní cesta se odemyká bez zkoušek dobrovolných lekcí",()=>{
 const p={zkousky:Array.from(LEKCE,()=>0)},ctx={LEKCE,postupAkademie:p};
 const f=funkce("lekceOdemcena",ctx),next=funkce("dalsiHlavniLekce");
 const cesta=Array.from(LEKCE,(_,i)=>i).filter(i=>!LEKCE[i].nepovinna&&!LEKCE[i].pripravujeme);
 for(let j=0;j<cesta.length;j++){
  const i=cesta[j];assert.equal(f(i),true);
  assert.equal(next(i,LEKCE),cesta[j+1]??-1);
  if(j+1<cesta.length){assert.equal(f(cesta[j+1]),false);p.zkousky[i]=1;assert.equal(f(cesta[j+1]),false);}
  p.zkousky[i]=2;
 }
 for(const i of KAPITOLY[6].lekce){assert.equal(f(i),true);assert.equal(p.zkousky[i],0);assert.equal(next(i,LEKCE),-1);}
 assert.equal(funkce("dostupnaVyukaHotova",ctx)(),true);
 assert.doesNotMatch(html,/id="debugComplete38"/);
});

test("Vývojové odemčení zpřístupní hlavní i bonusové lekce bez změny výsledků",()=>{
 const p={zkousky:Array.from(LEKCE,()=>0)},pred=Array.from(p.zkousky);
 const lekce=[...LEKCE,{pripravujeme:true},{nazev:"Budoucí hotová lekce"}];
 const ctx={LEKCE:lekce,postupAkademie:p,debugVsechnyLekce:false};
 const f=funkce("lekceOdemcena",ctx);
 assert.equal(f(1),false);ctx.debugVsechnyLekce=true;
 for(let i=0;i<LEKCE.length;i++)assert.equal(f(i),true);
 assert.equal(f(LEKCE.length),false);assert.equal(f(LEKCE.length+1),true);
 assert.equal(f(lekce.length),false);assert.equal(f(-1),false);assert.equal(f(1.5),false);
 assert.deepEqual(p.zkousky,pred);
 assert.equal(funkce("dostupnaVyukaHotova",{LEKCE,postupAkademie:p})(),false);
 ctx.debugVsechnyLekce=false;assert.equal(f(1),false);
});
test("Vývojové odemčení dovolí prostudovat teorii mimo pořadí, nikoli označit ostatní lekce",()=>{
 const p={zkousky:Array.from(LEKCE,()=>0)},ctx={debugVsechnyLekce:false};
 const f=funkce("dokonceniTeorie",ctx);
 assert.equal(f(34,LEKCE,p,()=>true),false);
 ctx.debugVsechnyLekce=true;assert.equal(f(34,LEKCE,p,()=>true),true);
 assert.equal(p.zkousky[34],2);assert.equal(p.zkousky.filter(x=>x!==0).length,1);
});

test("Nová Akademie: všechny existující lekce právě jednou, samostatné číslování a skutečná klasifikace",()=>{
 const model=funkce("modelAkademie")(),p=funkce("polozkyAkademie"),ctx={modelAkademie:()=>model,polozkyAkademie:p};
 const zak=p(model[0]),roz=p(model[1]);
 assert.equal(zak.length,35);assert.equal(zak[0].cislo,0);assert.equal(roz.length,20);
 assert.deepEqual(Array.from(zak.filter(x=>Number.isInteger(x.id)),x=>x.cislo),Array.from({length:34},(_,i)=>i+1));
 assert.deepEqual(Array.from(roz.filter(x=>Number.isInteger(x.id)),x=>x.cislo),Array.from({length:17},(_,i)=>i+1));
 assert.equal(roz[0].id,"stupnice");assert.equal(roz[2].id,46);
 const ids=[...zak,...roz].filter(x=>Number.isInteger(x.id)).map(x=>x.id);
 assert.deepEqual(ids.sort((a,b)=>a-b),Array.from({length:LEKCE.length},(_,i)=>i));
 assert.ok(zak.filter(x=>Number.isInteger(x.id)).every(x=>!LEKCE[x.id].nepovinna));
 assert.ok(roz.filter(x=>Number.isInteger(x.id)).every(x=>LEKCE[x.id].nepovinna));
 assert.equal(funkce("cisloAkademie",ctx)(38),30);assert.equal(funkce("cisloAkademie",ctx)(46),1);
 assert.equal(model[2].kapitoly.length,0);
});
test("Nová Akademie: fáze nevytvářejí zkoušku pro vizuální výklad",()=>{
 const f=funkce("fazeKartyAkademie");
 assert.deepEqual(Array.from(f(34,LEKCE[34],false,true),x=>x.nazev),["Výklad"]);
 assert.deepEqual(Array.from(f(0,LEKCE[0],false,true,{stupen:1,rezim:"practice"},3),x=>x.stav),["done","done","active","available"]);
 assert.ok(f(0,LEKCE[0],false,false,{stupen:0},0).every(x=>x.stav==="locked"));
});
test("Nová Akademie: skutečný renderer odděluje větve, uložené a slabiny a otevírá lekce",()=>{
 const prvek=(tag="")=>({tag,children:[],events:{},attrs:{},hidden:false,className:"",scrollTop:0,
 append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v},querySelector(){return null}});
 const ui={academyLessons:prvek(),academyCards:prvek()},otevrene=[];
 const env={ui,LEKCE,postupAkademie:{zkousky:LEKCE.map((_,i)=>i<5?2:0)},vetevAkademie:"basic",filtrLekci:"all",otevrenaKapitola:"houslovy",vybranaLekce:0,navigaceAkademie:{oblibene:[46]},slabinaLekce:i=>i===14?{text:"Rytmus / délky · 90 %"}:null,lekceOdemcena:()=>true,odpovidaFiltruLekce:funkce("odpovidaFiltruLekce"),document:{createElement:prvek,querySelectorAll:()=>[]},nahledAkademie:()=>prvek("svg"),ulozNavigaciAkademie(){},vyberLekci:i=>otevrene.push(i),zobrazObrazovku:(...a)=>otevrene.push(a),otevriZaklady:()=>otevrene.push("intro")};
 for(const n of ["modelAkademie","polozkyAkademie","cisloAkademie","prvekAkademie","fazeKartyAkademie","vytvorObsahKapitoly","vykresliSeznamLekci"])env[n]=funkce(n,env);
 env.vykresliSeznamLekci();assert.equal(ui.academyLessons.children.length,9);assert.equal(ui.academyCards.hidden,true);
 const hous=ui.academyLessons.children[2];assert.match(hous.className,/is-open/);
 const cards=hous.children[1].children[0].children;assert.equal(cards.length,4);cards[0].children[0].events.click();assert.deepEqual(otevrene,[0]);
 env.window={matchMedia:()=>({matches:true})};env.vykresliSeznamLekci();
 assert.equal(ui.academyCards.hidden,false);
 assert.equal(ui.academyLessons.children[2].children.length,1);
 assert.equal(ui.academyCards.children[1].children[0].children.length,4);
 ui.academyCards.children[1].children[0].children[0].children[0].events.click();
 assert.deepEqual(otevrene,[0,0]);otevrene.pop();
 ui.academyCards.scrollTop=45;
 ui.academyLessons.children[3].children[0].events.click();
 assert.equal(env.otevrenaKapitola,"basovy");assert.equal(ui.academyCards.scrollTop,0);
 assert.equal(ui.academyCards.children[1].children[0].children.length,4);
 env.window={matchMedia:()=>({matches:false})};env.vykresliSeznamLekci();
 assert.equal(ui.academyCards.hidden,true);
 assert.equal(ui.academyLessons.children[3].children[1].children[0].children.length,4);
 env.vetevAkademie="extra";env.vykresliSeznamLekci();assert.equal(ui.academyLessons.children.length,7);
 ui.academyLessons.children[1].children[0].events.click();assert.deepEqual(otevrene,[0,["scales","stupnice"]]);
 ui.academyLessons.children[2].children[0].events.click();assert.deepEqual(otevrene.at(-1),["scales","akordy"]);
 ui.academyLessons.children[4].children[0].events.click();assert.deepEqual(otevrene.at(-1),["scales","vyraz"]);
 env.filtrLekci="favorites";env.vykresliSeznamLekci();assert.equal(ui.academyLessons.children.length,2);
 const uloz=ui.academyLessons.children[1].children[0].children;assert.equal(uloz.length,1);uloz[0].children[0].events.click();assert.equal(otevrene.at(-1),46);
 env.filtrLekci="weak";env.vykresliSeznamLekci();assert.equal(ui.academyLessons.children[1].children[0].children.length,1);
 env.filtrLekci="all";env.vetevAkademie="songs";env.midiVstup=null;env.mobilniRepertoar=funkce("mobilniRepertoar");env.vykresliSeznamLekci();assert.equal(ui.academyLessons.children.length,6);assert.equal(ui.academyLessons.children[4].children[2].textContent,"Lehká");assert.match(ui.academyLessons.children[1].children[1].children[0].textContent,/Petzold/);ui.academyLessons.children[1].events.click();assert.deepEqual(otevrene.at(-1),["scales","mobile-minuet"]);env.midiVstup={state:"connected"};env.vykresliSeznamLekci();assert.match(ui.academyLessons.children[1].children[1].children[0].textContent,/Bach/);ui.academyLessons.children[1].events.click();assert.deepEqual(otevrene.at(-1),["scales","bach-prelude"]);assert.match(ui.academyLessons.children[2].children[1].children[0].textContent,/Beethoven/);ui.academyLessons.children[2].events.click();assert.deepEqual(otevrene.at(-1),["scales","moonlight"]);
});
test("Nová Akademie: čtyři spodní volby bez duplicit, kompaktní karty a pevná lišta",()=>{
 const panel=html.slice(html.indexOf('id="academyPanel"'),html.indexOf('id="scalesPanel"'));
 assert.equal((panel.match(/data-lesson-filter=/g)||[]).length,3);
 assert.equal((panel.match(/data-academy-branch=/g)||[]).length,3);
 assert.ok(panel.indexOf("academy-footer")>panel.indexOf('id="academyLessons"'));
 assert.match(panel,/id="academyFooterSettings"/);
 assert.match(css,/#academyPanel\.academy-redesign \.academy-path-entry\{height:94px/);
 assert.match(css,/\.academy-footer\{\s*display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
});
