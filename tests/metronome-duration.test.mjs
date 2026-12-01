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
  assert.ok(zacatek >= 0 && konec > zacatek, `${jmeno} musí existovat`);
  return vm.runInNewContext(`(${js.slice(zacatek, konec)})`, kontext);
}

function metronom(tempo = 60) {
  const kliky = [];
  const akademieVolby = {metronomDelek: true};
  const kontext = {RYTMUS_TEMPO: tempo, akademieVolby,
    zahrajKlikRytmu: (duraz) => kliky.push(duraz)};
  return {aktualizuj: funkce("aktualizujMetronomDrzeni", kontext), kliky, akademieVolby};
}

test("Půlová: klik se stiskem, druhý po jedné době a závěrečný po dvou", () => {
  const {aktualizuj, kliky} = metronom(60);
  const nota = {casStart: 1000};
  aktualizuj(nota, 1000, 2);
  assert.deepEqual(kliky, [true], "RAZ zazní ve chvíli stisku");
  aktualizuj(nota, 1999, 2);
  assert.equal(kliky.length, 1, "žádný předčasný DVA");
  aktualizuj(nota, 2000, 2);
  aktualizuj(nota, 2001, 2);
  assert.deepEqual(kliky, [true, false], "DVA zazní jen jednou");
  aktualizuj(nota, 3000, 2);
  aktualizuj(nota, 4000, 2);
  assert.deepEqual(kliky, [true, false, false], "závěrečný TŘI zazní jednou, pak ticho");
});

test("Osminová při 40 dob/min má A přesně po 750 ms; čtvrťová po 1500 ms", () => {
  const {aktualizuj, kliky} = metronom(40);
  const osmina = {casStart: 1000};
  aktualizuj(osmina, 1000, 0.5);
  aktualizuj(osmina, 1749, 0.5);
  assert.equal(kliky.length, 1);
  aktualizuj(osmina, 1750, 0.5);
  assert.deepEqual(kliky, [true, false]);
  aktualizuj(osmina, 2500, 0.5);
  assert.equal(kliky.length, 2, "osminová nemá další dobu");
  const ctvrtova = {casStart: 3000};
  aktualizuj(ctvrtova, 3000, 1);
  aktualizuj(ctvrtova, 4499, 1);
  assert.equal(kliky.length, 3);
  aktualizuj(ctvrtova, 4500, 1);
  assert.deepEqual(kliky, [true, false, true, false]);
});

test("Celá v tempu 50 zazní na RAZ–DVA–TŘI–ČTYŘI a konečný další RAZ", () => {
  const {aktualizuj, kliky} = metronom(50);
  const nota = {casStart: 100};
  for (let i = 0; i <= 4; i += 1) aktualizuj(nota, 100 + 1200 * i, 4);
  assert.deepEqual(kliky, [true, false, false, false, false]);
});

test("Vypnutí uprostřed držení zastaví další zvuk a zapnutí nepřehraje zmeškané tiky", () => {
  const {aktualizuj, kliky, akademieVolby} = metronom(60);
  const nota = {casStart: 1000};
  aktualizuj(nota, 1000, 4);
  akademieVolby.metronomDelek = false;
  aktualizuj(nota, 2000, 4);
  aktualizuj(nota, 2800, 4);
  assert.deepEqual(kliky, [true]);
  akademieVolby.metronomDelek = true;
  aktualizuj(nota, 2801, 4);
  assert.deepEqual(kliky, [true], "žádné dohánění kliků při zapnutí");
  aktualizuj(nota, 3000, 4);
  assert.deepEqual(kliky, [true, false], "další doba navazuje na původní stisk");
});

test("Zvuk je navázán na průběh skutečného držení a po uvolnění se zastaví", () => {
  const zaznamy = [];
  const stav = {typ: "run", drzeno: {casStart: 1000}};
  const ui = {durationGuide: {classList: {toggle() {}}},
    durationGuideMid: {hidden: true}, durationGuideQuarter1: {hidden: true},
    durationGuideQuarter3: {hidden: true}, durationGuideFill: {style: {width: ""}},
    durationGuideLabel: {textContent: ""}, durationGuideTarget: {textContent: ""},
    svg: {querySelector: () => null}};
  const obnov = funkce("aktualizujVoditkoDelky", {
    ui, rytmusStav: stav, jeLekceDelek: () => true, jeLekceDrzeni: () => true,
    pocetDobDrzeni: () => 1, RYTMUS_TEMPO: 60, toleranceDelky: () => 450,
    aktualizujCislaDobDrzeni: () => {},
    aktualizujMetronomDrzeni: (drzeno, cas, pocet) => zaznamy.push({drzeno, cas, pocet}),
  });
  obnov(1000);
  obnov(1700);
  assert.equal(zaznamy.length, 2);
  assert.equal(zaznamy[0].cas, 1000);
  assert.equal(zaznamy[0].pocet, 1);
  stav.drzeno = null;
  obnov(2000);
  assert.equal(zaznamy.length, 2, "po uvolnění už metronom nepokračuje");
});

test("Vypínač je malý a samostatný; neposouvá linku ani noty", () => {
  assert.match(html, /id="durationMetronomeToggle"[^>]*aria-pressed="true"[^>]*hidden/);
  assert.match(css, /\.duration-metronome-toggle \{ position: absolute;/);
  assert.match(css, /\.duration-metronome-toggle\[hidden\] \{ display: none; \}/);
  const tlacitko = {hidden: true, textContent: "", attrs: {}, setAttribute(klic, hodnota) {this.attrs[klic] = hodnota;}};
  const akademieVolby = {metronomDelek: true};
  let jeDrzeni = true;
  const vykresli = funkce("vykresliMetronomDelek", {
    ui: {durationMetronomeToggle: tlacitko}, akademieVolby,
    jeLekceDrzeni: () => jeDrzeni,
  });
  vykresli();
  assert.equal(tlacitko.hidden, false);
  assert.equal(tlacitko.textContent, "🔊");
  akademieVolby.metronomDelek = false;
  vykresli();
  assert.equal(tlacitko.textContent, "🔇");
  assert.equal(tlacitko.attrs["aria-pressed"], "false");
  jeDrzeni = false;
  vykresli();
  assert.equal(tlacitko.hidden, true, "v lekci s rytmickými kolečky tlačítko nepřekáží");
});

test("Vypnutý metronom při ukázce umlčí kliky, neukončí ale časování", () => {
  const kliky = [];
  const akademieVolby = {metronomDelek: false};
  const oznam = funkce("oznamDobyUkazkyDrzeni", {RYTMUS_TEMPO: 60,
    pocetDobDrzeni: () => 2, akademieVolby,
    zahrajKlikRytmu: (duraz) => kliky.push(duraz),
  });
  const stav = {zacatek: 1000};
  oznam(stav, 1000);
  oznam(stav, 2000);
  assert.equal(stav.odehraneDoby, 2);
  assert.deepEqual(kliky, []);
});
