import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
const zacatekLekci = js.indexOf("const LEKCE = [");
const konecLekci = js.indexOf("\n];", zacatekLekci) + 3;
const LEKCE = vm.runInNewContext(`${js.slice(zacatekLekci, konecLekci)}\nLEKCE`);

function kodFunkce(nazev) {
  const zacatek = js.indexOf(`function ${nazev}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `${nazev} musí existovat`);
  return js.slice(zacatek, konec);
}

function funkce(nazev, kontext) {
  return vm.runInNewContext(`(${kodFunkce(nazev)})`, kontext);
}

function prazdnyTrener() {
  return {lekce: Array.from(LEKCE, (lekce) => ({
    pocet: 0, posledni: null,
    noty: Object.fromEntries(lekce.noty.map((midi) => [midi, {spravne: 0, chyby: 0, zmeskane: 0, serie: 0}])),
  }))};
}

test("Trenér je vidět v Akademii a lekce lze v budoucnu rolovat", () => {
  assert.match(html, /id="trainerAdvice"/);
  assert.match(html, /id="trainerFocus"/);
  assert.match(html, /id="trainerSessions"/);
  assert.match(css, /\.academy-lessons \{[^}]*overflow-y: auto/);
  assert.match(html, /Zkoušky zůstávají náhodné/);
});

test("Neplatná uložená data trenéra se bezpečně opraví a postup Akademie zůstává oddělený", () => {
  const ulozene = {lekce: [{pocet: 99, noty: {64: {spravne: 3, chyby: 1, zmeskane: 2, serie: 999}, 65: {spravne: "oops", chyby: -10}}}]};
  const kontext = {
    TRENER_KLIC: "trener-test", LEKCE,
    localStorage: {getItem: () => JSON.stringify(ulozene)},
    bezpecnyPocet: funkce("bezpecnyPocet"),
  };
  const nacti = funkce("nactiZaznamyTrenera", kontext);
  const stav = nacti();
  assert.equal(stav.lekce.length, LEKCE.length);
  assert.equal(stav.lekce[0].noty[64].serie, 3);
  assert.equal(stav.lekce[0].noty[65].chyby, 0);
  assert.equal(stav.lekce[1].pocet, 0);
  kontext.localStorage.getItem = () => "{broken";
  assert.equal(nacti().lekce[0].pocet, 0);
  assert.equal(nacti().lekce[0].noty[64].spravne, 0);
});

test("Chyba i zmeškaná nota se uloží podle prvního pokusu a tři správné pokusy obnoví jistotu", () => {
  const zaznamyTrenera = prazdnyTrener();
  const zapisy = [];
  const kontext = {
    zaznamyTrenera, ulozZaznamyTrenera: () => { zapisy.push(JSON.stringify(zaznamyTrenera)); return true; },
  };
  const uloz = funkce("ulozVysledekTrenera", kontext);
  uloz(0, [{midi: 64, stav: "bad"}, {midi: 65, stav: "miss"}, {midi: 67, stav: "ok"}], "practice", 33);
  assert.equal(zaznamyTrenera.lekce[0].noty[64].chyby, 1);
  assert.equal(zaznamyTrenera.lekce[0].noty[65].zmeskane, 1);
  assert.equal(zaznamyTrenera.lekce[0].noty[67].serie, 1);
  assert.equal(zaznamyTrenera.lekce[1].pocet, 0, "jiná lekce si ponechá vlastní statistiky");

  const vaha = funkce("vahaNotyTrenera");
  assert.ok(vaha(zaznamyTrenera.lekce[0].noty[64]) > vaha(zaznamyTrenera.lekce[0].noty[67]));
  for (let i = 0; i < 3; i++) uloz(0, [{midi: 64, stav: "ok"}], "practice", 100);
  assert.equal(zaznamyTrenera.lekce[0].noty[64].serie, 3);
  assert.equal(vaha(zaznamyTrenera.lekce[0].noty[64]), 1);
  assert.equal(zapisy.length, 4);
  assert.equal(zaznamyTrenera.lekce[0].posledni.presnost, 100);
});

test("Rozehrané cvičení nemá tlačítko Nové noty, zůstává Začít a Pauza", () => {
  assert.doesNotMatch(html, /id="newButton"/);
  assert.doesNotMatch(js, /ui\.next|document\.getElementById\("newButton"\)/);
  assert.match(html, /id="startButton"/);
  assert.match(html, /id="pauseButton"/);
});

test("Při předčasném odchodu trenér uchová chyby, ale nedokončenou zkoušku nezapočítá", () => {
  const zaznamyTrenera = prazdnyTrener();
  let ulozeno = 0;
  const kontext = {
    akademieAktivni: true, spusteno: true, hotovo: false,
    vybranaLekce: 0, zaznamyTrenera,
    cviceni: [
      {midi: 64, stav: "bad"}, {midi: 65, stav: "miss"},
      {midi: 67, stav: "ok"}, {midi: 64, stav: null},
    ],
    ulozZaznamyTrenera: () => { ulozeno += 1; return true; },
  };
  const uloz = funkce("ulozChybyPrerusenehoCviceni", kontext);
  assert.equal(uloz(), true);
  assert.equal(ulozeno, 1);
  assert.equal(zaznamyTrenera.lekce[0].noty[64].chyby, 1);
  assert.equal(zaznamyTrenera.lekce[0].noty[65].zmeskane, 1);
  assert.equal(zaznamyTrenera.lekce[0].noty[67].spravne, 0, "jen dokončená série eviduje správné noty");
  assert.equal(zaznamyTrenera.lekce[0].pocet, 0);
  assert.equal(zaznamyTrenera.lekce[0].posledni, null);
  kontext.hotovo = true;
  assert.equal(uloz(), false, "dokončená série už byla uložena");
  kontext.hotovo = false;
  kontext.akademieAktivni = false;
  assert.equal(uloz(), false, "Volný trénink nemění statistiku Akademie");
  assert.equal(ulozeno, 1);
});

test("Cílené procvičování zvýhodňuje slabou notu, zkouška ale nepoužívá váhy", () => {
  const data = prazdnyTrener();
  data.lekce[0].noty[65].chyby = 3;
  const vaha = funkce("vahaNotyTrenera");
  const nahodna = funkce("nahodnaTrenerskaNota", {vahaNotyTrenera: vaha, Math: {random: () => .38}});
  assert.equal(nahodna([64, 65, 67], data.lekce[0]), 65);

  for (const rezim of ["practice", "exam"]) {
    let pocetVolaniTrenera = 0;
    const generuj = funkce("vygenerujCviceni", {
      CELKEM: 20, LEKCE, vybranaLekce: 0,
      akademieAktivni: true, lekceRezim: rezim,
      notyLekceProKlic: funkce("notyLekceProKlic", {LEKCE}),
      zaznamyTrenera: data,
      volba: {clef: "treble"}, window: {innerWidth: 380, innerHeight: 800},
      nahodnaTrenerskaNota: () => { pocetVolaniTrenera++; return 65; },
    });
    const vysledek = generuj();
    assert.equal(vysledek.length, 20);
    assert.equal(pocetVolaniTrenera > 0, rezim === "practice", "zkouška musí používat pouze náhodný výběr");
    assert.ok(vysledek.every((n) => LEKCE[0].noty.includes(n.midi)));
  }
});

test("Trenér po neúplném cvičení doporučí zopakování, po 100 % teprve zkoušku", () => {
  const ui = {resultTitle: {}, resultSummary: {}, resultAgain: {}, resultRecord: {}, academyCoach: {}};
  let dalsiKrok = "practice";
  const kontext = {
    akademieAktivni: true, lekceRezim: "practice", volba: {mode: "still"},
    vybranaLekce: 0, postupAkademie: {zkousky: [0, 0, 0, 0]}, LEKCE,
    cviceni: [{midi: 65, stav: "bad"}], CELKEM: 20, ui,
    nazevNoty: () => "F4", jmenoBezOktavy: () => "F",
    slabeNotyTrenera: () => [65], ulozVysledekTrenera: () => true,
    vykresliAkademii: () => {},
    get dalsiKrokAkademie() { return dalsiKrok; },
    set dalsiKrokAkademie(hodnota) { dalsiKrok = hodnota; },
  };
  const vyhodnot = funkce("vyhodnotLekci", kontext);
  vyhodnot(19, 95);
  assert.equal(dalsiKrok, "practice");
  assert.match(ui.resultAgain.textContent, /Procvičit znovu/);
  assert.match(ui.resultSummary.textContent, /F4/);
  vyhodnot(20, 100);
  assert.equal(dalsiKrok, "exam");
  assert.match(ui.resultAgain.textContent, /zkoušku/);
});
