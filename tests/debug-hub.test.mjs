import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");

function funkce(jmeno, kontext = {}) {
  const zacatek = js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `Existuje ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(zacatek, konec)})`, kontext);
}

test("Skutečný čas vstupu má přednost před opožděným zpracováním dotyku", () => {
  const cas = funkce("casVstupu", {performance: {now: () => 5000}});
  assert.equal(cas({timeStamp: 4917.25}), 4917.25);
  assert.equal(cas({timeStamp: 2100}), 2100, "pozdní obsluha o 2,9 s nemění délku stisku");
  assert.equal(cas({timeStamp: 1760000000000}), 5000, "starý formát časového razítka bezpečně přepne na performance.now");
  assert.equal(cas({}), 5000);
});

test("Debug Hub se otevře právě po třech rychlých klepnutích na název", () => {
  let otevreno = 0;
  const tri = funkce("vytvorTrojiKlepnuti")(() => {otevreno += 1;});
  assert.equal(tri(1000), false);
  assert.equal(tri(1200), false);
  assert.equal(tri(1500), true);
  assert.equal(otevreno, 1);
  tri(3000); tri(3500); tri(4300);
  assert.equal(otevreno, 1, "pomalý třetí klep není otevření");
  tri(4400); tri(4500);
  assert.equal(otevreno, 2);
  assert.match(js, /\.brand"\), ui\.pageHeading/);
});

test("Výpis půlové ukazuje 2 000 ms, skutečný čas, odchylku i způsob vstupu", () => {
  const cviceni = [{midi: 64, stav: null, delkaDoby: 2, odchylkaDelky: null}];
  const zapis = [];
  const zpravy = [];
  const stav = {typ: "run", posledniTik: -1};
  let ted = 1400;
  let dokonceno = 0;
  const ctx = {
    cviceni, rytmusStav: stav, index: 0, bezi: true, rucnePozastaveno: false, hotovo: false,
    jeLekceDrzeni: () => true, pocetDobDrzeni: () => 2, lekceRezim: "exam",
    dobyDrzeniSlovy: () => "dvě doby",
    RYTMUS_TEMPO: 60, toleranceDelky: () => 320,
    performance: {now: () => ted}, zpetnaVazba: (zprava) => zpravy.push(zprava),
    zapisDebug: (druh, popis) => zapis.push(`${druh}: ${popis}`),
    formatDebugMs: funkce("formatDebugMs"),
    zmenaStatistik: () => {}, aktualizujVoditkoDelky: () => {},
    konciCviceni: () => {dokonceno += 1;}, posledniMereniDrzeni: null,
  };
  const stisk = funkce("odpovezNaDelkuZacatek", ctx);
  const pust = funkce("odpovezNaDelkuKonec", ctx);
  stisk("dotyk:7", 1000, "pointerdown");
  ted = 4200; // JavaScript se k pointerup dostal až za 2 800 ms!
  pust("dotyk:7", 3000, "pointerup"); // Skutečný stisk ale trval přesně 2 s.
  assert.equal(cviceni[0].stav, "ok");
  assert.equal(cviceni[0].odchylkaDelky, 0);
  assert.equal(dokonceno, 1);
  assert.equal(ctx.posledniMereniDrzeni.cilMs, 2000);
  assert.equal(ctx.posledniMereniDrzeni.drzeneMs, 2000);
  assert.equal(ctx.posledniMereniDrzeni.zdroj, "dotyk");
  assert.equal(ctx.posledniMereniDrzeni.odchylkaMs, 0);
  const detail = zapis.find((radek) => radek.startsWith("DÉLKA:"));
  assert.ok(detail, "Debug Hub musí zachovat podrobné měření");
  assert.match(detail, /cíl 2000,0 ms · skutečně 2000,0 ms · odchylka \+0,0 ms/);
  assert.match(zapis.find((radek) => radek.startsWith("STISK:")), /dotyk/);
  assert.equal(zpravy.at(-1), "Správně! · 2,000 / 2,000 s");
});

test("Debug Hub je skrytý modal, lze zkopírovat výpis a systémové Zpět jej zavře jako první", () => {
  for (const id of ["debugOverlay", "debugClose", "debugCopy", "debugClear", "debugTarget", "debugMeasured", "debugDelta", "debugLog"]) {
    assert.ok(html.includes(`id="${id}"`), `HTML obsahuje ${id}`);
  }
  assert.match(css, /\.debug-overlay \{/);
  assert.match(js, /navigator\.clipboard\.writeText\(obsahDebugVypisu\(\)\)/);
  let zavreno = 0;
  const zpet = funkce("zpracujSystemoveZpet", {ui: {debugOverlay: {hidden: false}},
    zavriDebugHub: () => {zavreno += 1;}, jdiZpet: () => {throw Error("Debug musí mít přednost");}});
  zpet();
  assert.equal(zavreno, 1);
});

test("Debug odemčení je samostatné místní nastavení a lze ho vypnout",()=>{
 const data=new Map(),store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const load=funkce("nactiDebugOdemceni"),save=funkce("ulozDebugOdemceni");
 assert.equal(load(store),false);assert.equal(save(store,true),true);assert.equal(load(store),true);
 assert.equal(save(store,false),true);assert.equal(load(store),false);
 assert.deepEqual([...data.keys()],["lubapiano-debug-odemceni-01"]);
 assert.equal(load({getItem(){throw Error("storage");}}),false);
 assert.equal(save({setItem(){throw Error("storage");}},true),false);
 assert.match(html,/id="debugUnlockAll"[^>]*hidden/);
});
test("Debug přepínač překreslí Akademii a při chybě zápisu stav nezmění",()=>{
 const ui={debugOverlay:{hidden:false},debugStatus:{hidden:true},debugUnlockAll:{setAttribute(k,v){this[k]=v;}}};
 let refresh=0,chyba=false;
 const ctx={ui,aktualniObrazovka:"academy",debugVsechnyLekce:false,localStorage:{},ulozDebugOdemceni:()=>!chyba,vykresliAkademii:()=>refresh++};
 ctx.vykresliDebugOdemceni=funkce("vykresliDebugOdemceni",ctx);
 const f=funkce("prepniDebugOdemceni",ctx);
 f();assert.equal(ctx.debugVsechnyLekce,true);assert.equal(refresh,1);assert.equal(ui.debugUnlockAll.textContent,"Obnovit postupné odemykání");
 chyba=true;f();assert.equal(ctx.debugVsechnyLekce,true);assert.equal(refresh,1);
 chyba=false;f();assert.equal(ctx.debugVsechnyLekce,false);assert.equal(refresh,2);
 ctx.aktualniObrazovka="play";ctx.vykresliDebugOdemceni();assert.equal(ui.debugUnlockAll.hidden,true);f();assert.equal(refresh,2);
});

test("MIDI zápisník: zachová akord, délky, kanál a velocity; nulová velocity je note-off",()=>{
 const z={bpm:60,konec:2200,events:[{t:0,data:[144,60,90]},{t:4,data:[145,64,80]},{t:500,data:[176,64,127]},{t:1000,data:[144,60,0]},{t:1004,data:[129,64,0]},{t:2000,data:[144,67,70]}]};
 const f=funkce("midiZapisnikNoty"),n=f(z);
 assert.equal(n.length,3);assert.equal(n[0].konec,1000);assert.equal(n[1].kanal,1);assert.equal(n[1].velocity,80);assert.equal(n[2].konec,2200);
 const q=funkce("midiZapisnikPrepis",{midiZapisnikNoty:f})(z);
 assert.equal(q[0].delka,4);assert.equal(q[1].pozice,0);assert.equal(q[2].pozice,8);
 const bytes=Array.from(funkce("midiZapisnikSoubor")(z));
 assert.equal(String.fromCharCode(...bytes.slice(0,4)),"MThd");assert.equal(String.fromCharCode(...bytes.slice(14,18)),"MTrk");
 assert.equal((bytes[18]*16777216+bytes[19]*65536+bytes[20]*256+bytes[21]),bytes.length-22);
 assert.ok(bytes.some((x,i)=>x===176&&bytes[i+1]===64&&bytes[i+2]===127));
 assert.deepEqual(bytes.slice(-3),[255,47,0]);
});
test("MIDI zápisník: data mají samostatný klíč a odolají selhání úložiště",()=>{
 const m=new Map(),store={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)},save=funkce("ulozMidiZapisnik"),load=funkce("nactiMidiZapisnik");
 assert.equal(load(store).length,0);const a=[{bpm:60,events:[{t:0,data:[144,60,90]}]}];
 assert.equal(save(store,a),true);assert.equal(JSON.stringify(load(store)),JSON.stringify(a));assert.deepEqual([...m.keys()],["lubapiano-midi-zapisnik-01"]);
 assert.equal(save({setItem(){throw Error("quota");}},a),false);
 assert.match(html,/id="midiZapisnik"[^>]*hidden/);
 // Diagnostika smí zprávu započítat, zápisník ji ale musí převzít před hodnocením.
 assert.match(js,/function prijmiMidi\(event\) \{[\s\S]*?if\(typeof midiZapisnikPrijmi==="function"&&midiZapisnikPrijmi\(event\)\)return;\n  const zprava = event\.data;/);
});

test("MIDI zápisník: průběžně ukládá i pedál a izoluje vstup od hodnocení lekce",()=>{
 const z={events:[],konec:0},ulozene=[],ctx={midiZapisnikOtevren:()=>true,midiZapisnikAktivni:z,midiZapisnikStart:100,casVstupu:e=>e.timeStamp,midiZapisnikUloz(){ulozene.push(z.events.length);return true;},midiZapisnikStav(){}};
 const f=funkce("midiZapisnikPrijmi",ctx);
 assert.equal(f({data:[144,60,90],timeStamp:150}),true);
 assert.equal(f({data:[176,64,127],timeStamp:210}),true);
 assert.equal(f({data:[128,60,0],timeStamp:450}),true);
 assert.deepEqual(ulozene,[1,2,3]);assert.equal(z.konec,350);assert.equal(z.events[1].data[1],64);
 const midiCtx={midiPocetZprav:0,midiPosledniZprava:null,midiZapisnikPrijmi:f,odpovez(){throw Error("nesmí hodnotit lekci");}};
 const midi=funkce("prijmiMidi",midiCtx);
 midi({data:[144,67,80],timeStamp:500});assert.equal(z.events.length,4);
 assert.equal(midiCtx.midiPocetZprav,1);assert.ok(Number.isFinite(midiCtx.midiPosledniZprava));
 ctx.midiZapisnikOtevren=()=>false;
 assert.equal(f({data:[144,60,80],timeStamp:600}),false);assert.equal(z.events.length,4);
});
