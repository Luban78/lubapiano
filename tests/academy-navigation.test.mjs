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

test("Po kliknutí na basovou kapitolu se zobrazí všechny čtyři lekce a odemkne jen navazující", () => {
  const prvek = () => ({
    children: [], events: {}, attrs: {}, hidden: false, className: "",
    classList: {add() {}},
    append(...deti) { this.children.push(...deti); },
    replaceChildren() { this.children.length = 0; },
    addEventListener(nazev, posluchac) { this.events[nazev] = posluchac; },
    setAttribute(nazev, hodnota) { this.attrs[nazev] = hodnota; },
    querySelector() { return null; },
  });
  const ui = {
    academyLessons: prvek(), academyExpanded: prvek(), academyPreview: {hidden: false},
    academyPreviewTitle: prvek(), academyPreviewAdvice: prvek(), lessonRecent: prvek(),
  };
  const otevrene = [];
  const ulozeno = [];
  const postupAkademie = {zkousky: [2, 2, 2, 2, 2, 0, 0, 0]};
  const prostredi = {
    ui, LEKCE, KAPITOLY,
    postupAkademie,
    vybranaLekce: 5,
    navigaceAkademie: {oblibene: [], posledni: 5},
    filtrLekci: "all", otevrenaKapitola: null,
    slabeNotyTrenera: () => [], odpovidaFiltruLekce: () => true,
    lekceOdemcena: funkce("lekceOdemcena", {postupAkademie}), lekceProPokracovani: () => 5,
    vyberLekci: (cislo) => otevrene.push(cislo),
    ulozNavigaciAkademie: () => ulozeno.push(prostredi.navigaceAkademie.otevrenaKapitola),
    document: {createElement: prvek, querySelectorAll: () => []},
    IKONY_KAPITOL: {houslovy: "𝄞", basovy: "𝄢", oba: "𝄞𝄢", rytmus: "♫", tempo: "♩", skladby: "≡♪"},
  };
  prostredi.vytvorObsahKapitoly = funkce("vytvorObsahKapitoly", prostredi);
  prostredi.vykresliSeznamLekci = funkce("vykresliSeznamLekci", prostredi);
  prostredi.vykresliSeznamLekci();

  const stupnice=ui.academyLessons.children[8];
  assert.equal(stupnice.children.length,1,"Stupnice nemají rozbalovací obsah");
  assert.equal(stupnice.children[0].attrs["aria-expanded"],undefined);
  prostredi.zobrazObrazovku=(obrazovka,studovna)=>otevrene.push(studovna?[obrazovka,studovna]:obrazovka);
  stupnice.children[0].events.click();
  assert.deepEqual(otevrene,["scales"]);
  ui.academyLessons.children[9].children[0].events.click();
  assert.deepEqual(otevrene,["scales",["scales","akordy"]]);
  ui.academyLessons.children[10].children[0].events.click();
  assert.deepEqual(otevrene,["scales",["scales","akordy"],["scales","vyraz"]]);
  otevrene.length=0;
  assert.equal(prostredi.otevrenaKapitola,null);
  assert.deepEqual(ulozeno,[]);
  const rytmus=ui.academyLessons.children[3].children[0];
  assert.equal(rytmus.children[2].textContent,"0/18 ✓");
  const bonusy=ui.academyLessons.children[6].children[0];
  assert.match(bonusy.children[1].children[0].textContent,/Bonusové výzvy/);
  assert.equal(bonusy.children[2].textContent,"0/9 ✓");
  let basovy = ui.academyLessons.children[1];
  assert.equal(basovy.children[0].attrs["aria-expanded"], "false");
  assert.equal(basovy.children[1].hidden, true);
  basovy.children[0].events.click();

  basovy = ui.academyLessons.children[1];
  assert.match(basovy.className, /is-open/);
  assert.equal(basovy.children[0].attrs["aria-expanded"], "true");
  assert.equal(basovy.children[1].hidden, false, "Otevřená kapitola nesmí skrývat karty lekcí");
  assert.equal(prostredi.navigaceAkademie.otevrenaKapitola, "basovy");
  assert.deepEqual(ulozeno, ["basovy"]);
  const karty = basovy.children[1].children[0].children;
  assert.equal(karty.length, 4);
  assert.equal(karty[0].children[0].disabled, false);
  assert.equal(karty[1].children[0].disabled, false, "Po dokončení Lekce 5 je Lekce 6 dostupná");
  assert.equal(karty[2].children[0].disabled, true, "Lekci 7 nelze přeskočit");
  assert.equal(karty[3].children[0].disabled, true, "Lekci 8 nelze přeskočit");
  karty[1].children[0].events.click();
  assert.deepEqual(otevrene, [5]);

  ui.academyLessons.children[1].children[0].events.click();
  assert.equal(ui.academyLessons.children[1].children[1].hidden, true, "Druhé klepnutí kapitolu opět sbalí");
  assert.equal(prostredi.navigaceAkademie.otevrenaKapitola, null);
  assert.deepEqual(ulozeno, ["basovy", null]);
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

test("Všechny čtyři zvládnuté lekce zůstávají otevřitelné i po dokončení Akademie", () => {
  const prvek = () => ({
    children: [], events: {}, attrs: {}, classList: {add() {}},
    append(...deti) { this.children.push(...deti); },
    replaceChildren() { this.children.length = 0; },
    addEventListener(nazev, posluchac) { this.events[nazev] = posluchac; },
    setAttribute(nazev, hodnota) { this.attrs[nazev] = hodnota; },
  });
  const ui = {academyLessons: prvek(), lessonRecent: prvek()};
  const otevrene = [];
  const postupAkademie = {zkousky: [2, 2, 2, 2]};
  const prostredi = {
    ui, LEKCE, KAPITOLY, postupAkademie, vybranaLekce: 3,
    navigaceAkademie: {oblibene: [], posledni: 3},
    filtrLekci: "all", otevrenaKapitola: "houslovy",
    slabeNotyTrenera: () => [], odpovidaFiltruLekce: () => true,
    lekceOdemcena: funkce("lekceOdemcena", {postupAkademie}),
    vyberLekci: (cislo) => otevrene.push(cislo),
    document: {createElement: prvek, querySelectorAll: () => []},
    IKONY_KAPITOL: {houslovy: "𝄞", basovy: "𝄢", oba: "𝄞𝄢", rytmus: "♫", tempo: "♩", skladby: "≡♪"},
  };
  prostredi.vytvorObsahKapitoly = funkce("vytvorObsahKapitoly", prostredi);
  const vykresli = funkce("vykresliSeznamLekci", prostredi);
  vykresli();
  const houslovy = ui.academyLessons.children[0];
  assert.match(houslovy.className, /is-open/, "První kapitola má otevřený stav");
  const karticky = houslovy.children[1].children[0].children;
  assert.equal(karticky.length, 4);
  karticky.forEach((karticka, i) => {
    const tlacitko = karticka.children[0];
    assert.equal(tlacitko.disabled, false, `Hotová lekce ${i + 1} nesmí být zamčená`);
    tlacitko.events.click();
  });
  assert.deepEqual(otevrene, [0, 1, 2, 3]);
  const landscape = css.split("/* 0.1.8.3: menu na šířku")[1];
  assert.match(landscape, /\.academy-workspace \{[\s\S]*?grid-template-columns: minmax\(230px, \.37fr\) minmax\(0, \.63fr\)/);
  assert.match(landscape, /\.academy-lessons \.academy-chapter-content \{ display: none !important; \}/);
  assert.match(landscape, /\.academy-expanded \.academy-chapter-content \{ display: block;/);
  assert.match(landscape, /\.academy-chapter-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
});

test("Rozbalená kapitola má čtyři funkční lekce v pravém panelu, sbalená ukáže pokračování", () => {
  const prvek = () => ({
    children: [], events: {}, attrs: {}, classList: {add() {}},
    append(...deti) { this.children.push(...deti); },
    replaceChildren() { this.children.length = 0; },
    addEventListener(nazev, fn) { this.events[nazev] = fn; },
    setAttribute(k, v) { this.attrs[k] = v; },
  });
  const ui = {
    academyLessons: prvek(), academyExpanded: prvek(), academyPreview: {hidden: true},
    academyPreviewTitle: {textContent: ""}, academyPreviewAdvice: {textContent: ""},
    lessonRecent: prvek(),
  };
  const vybrane = [];
  const env = {
    ui, LEKCE, KAPITOLY, postupAkademie: {zkousky: [2, 2, 2, 2]}, vybranaLekce: 3,
    navigaceAkademie: {oblibene: [], posledni: 3}, filtrLekci: "all", otevrenaKapitola: "houslovy",
    slabeNotyTrenera: () => [], odpovidaFiltruLekce: () => true,
    lekceOdemcena: () => true, lekceProPokracovani: () => 3,
    vyberLekci: (i) => vybrane.push(i),
    document: {createElement: prvek, querySelectorAll: () => []},
    IKONY_KAPITOL: {houslovy: "𝄞", basovy: "𝄢", oba: "𝄞𝄢", rytmus: "♫", tempo: "♩", skladby: "≡♪"},
  };
  env.vytvorObsahKapitoly = funkce("vytvorObsahKapitoly", env);
  const vykresli = funkce("vykresliSeznamLekci", env);
  vykresli();
  assert.equal(ui.academyPreview.hidden, true);
  assert.equal(ui.academyExpanded.hidden, false);
  const karty = ui.academyExpanded.children[0].children[0].children;
  assert.equal(karty.length, 4);
  karty[3].children[0].events.click();
  assert.deepEqual(vybrane, [3]);
  env.otevrenaKapitola = null;
  vykresli();
  assert.equal(ui.academyExpanded.children.length, 0);
  assert.equal(ui.academyPreview.hidden, false);
  assert.equal(ui.academyPreviewTitle.textContent, "Lekce 4: Noty pod osnovou");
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
