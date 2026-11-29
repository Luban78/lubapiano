import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
const zacatek = js.indexOf("const LEKCE = [");
const konec = js.indexOf("\n];", zacatek) + 3;
const LEKCE = vm.runInNewContext(`${js.slice(zacatek, konec)}\nLEKCE`);

function funkce(jmeno, context = {}) {
  const zac = js.indexOf(`function ${jmeno}(`);
  const kon = js.indexOf("\n}", zac) + 2;
  assert.ok(zac >= 0 && kon > zac, `Chybí ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(zac, kon)})`, context);
}

test("Akademie zachovává čtyři houslové a má čtyři navazující basové lekce", () => {
  assert.equal(LEKCE.length, 8);
  assert.deepEqual(Array.from(LEKCE[0].noty), [64, 65, 67]);
  assert.ok(LEKCE[1].noty.length > LEKCE[0].noty.length);
  assert.equal(LEKCE[4].klic, "bass");
  assert.deepEqual(Array.from(LEKCE[4].noty), [43, 45, 47]);
  assert.deepEqual(Array.from(LEKCE[5].noty), [43, 45, 47, 48, 50]);
  assert.deepEqual(Array.from(LEKCE[6].noty), [43, 45, 47, 48, 50, 52, 53, 55, 57]);
  assert.deepEqual(Array.from(LEKCE[7].noty), [36, 38, 40, 41, 43, 45, 47, 48, 50]);
  assert.equal(LEKCE.slice(4).every((lekce) => lekce.klic === "bass"), true);
  assert.match(html, /id="homeAcademy"/);
  assert.match(html, /id="homeFree"/);
  assert.match(html, /id="academyPanel"/);
  assert.match(html, /id="lessonPanel"/);
  assert.match(html, /id="lessonPractice"/);
  assert.match(html, /id="lessonExam"/);
  assert.match(css, /\.app-shell\.focus \.learning-switch, \.app-shell\.focus \.academy-panel \{ display: none;/);
  assert.match(js, /prepniVyuku\("academy"\);/);
});

test("Postup Akademie ignoruje poškozená data a drží se nejvýše dvou zkoušek", () => {
  const ulozene = {zkousky: [2, 99, -4, "2"]};
  const nacti = funkce("nactiPostupAkademie", {
    localStorage: {getItem: () => JSON.stringify(ulozene)},
    AKADEMIE_KLIC: "test", LEKCE,
  });
  assert.deepEqual(Array.from(nacti().zkousky), [2, 2, 0, 0, 0, 0, 0, 0]);
  const chyba = funkce("nactiPostupAkademie", {
    localStorage: {getItem: () => "{bad json"},
    AKADEMIE_KLIC: "test", LEKCE,
  });
  assert.deepEqual(Array.from(chyba().zkousky), [0, 0, 0, 0, 0, 0, 0, 0]);
});

test("Basová lekce automaticky přepne osnovu i klaviaturu do správného klíče", () => {
  const klicLekce = funkce("klicLekce", {LEKCE});
  assert.equal(klicLekce(0), "treble");
  assert.equal(klicLekce(3), "treble");
  assert.equal(klicLekce(4), "bass");
  assert.equal(klicLekce(5), "bass");
  assert.equal(klicLekce(6), "bass");
  assert.equal(klicLekce(7), "bass");
  const volba = {clef: "treble"};
  const zmeny = [];
  const nastav = funkce("nastavKlicAktualniLekce", {
    vybranaLekce: 4, volba, klicLekce,
    vyberTlacitko: (typ, klic) => zmeny.push(`${typ}:${klic}`),
    vytvorKlaviaturu: () => zmeny.push("klaviatura"),
  });
  nastav();
  assert.equal(volba.clef, "bass");
  assert.deepEqual(zmeny, ["clef:bass", "klaviatura"]);
  nastav();
  assert.equal(zmeny.length, 2, "opakované otevření stejné lekce nemá přestavovat klaviaturu");
  assert.match(js, /volba\.clef = klicLekce\(vybranaLekce\);/);
  assert.match(js, /dalsiKrokAkademie === "next"[\s\S]*?nastavKlicAktualniLekce\(\);/);
});

test("Po aktualizaci zůstane pět hotových lekcí uložených a odemkne se jen šestá", () => {
  const nacti = funkce("nactiPostupAkademie", {
    localStorage: {getItem: () => JSON.stringify({zkousky: [2, 2, 2, 2, 2]})},
    AKADEMIE_KLIC: "test", LEKCE,
  });
  const postup = nacti();
  assert.deepEqual(Array.from(postup.zkousky), [2, 2, 2, 2, 2, 0, 0, 0]);
  const odemcena = funkce("lekceOdemcena", {postupAkademie: postup});
  assert.equal(odemcena(4), true);
  assert.equal(odemcena(5), true);
  assert.equal(odemcena(6), false);
  assert.equal(odemcena(7), false);
  const staraData = {lekce: Array.from({length: 5}, () => ({pocet: 3, noty: {}}))};
  const trener = funkce("nactiZaznamyTrenera", {
    localStorage: {getItem: () => JSON.stringify(staraData)}, TRENER_KLIC: "test",
    LEKCE, bezpecnyPocet: funkce("bezpecnyPocet"),
  })();
  assert.equal(trener.lekce.length, 8);
  assert.equal(trener.lekce[0].pocet, 3);
  assert.equal(trener.lekce[4].pocet, 3);
  assert.deepEqual(Object.keys(trener.lekce[4].noty), ["43", "45", "47"]);
  assert.deepEqual(Object.keys(trener.lekce[7].noty), ["36", "38", "40", "41", "43", "45", "47", "48", "50"]);
});

test("První basová zkouška používá jen G2, A2 a H2 v basovém klíči", () => {
  const generuj = funkce("vygenerujCviceni", {
    volba: {clef: "bass"}, vybranaLekce: 4, akademieAktivni: true,
    lekceRezim: "exam", LEKCE, CELKEM: 20,
    window: {innerWidth: 390, innerHeight: 820}, Math,
  });
  const cviceni = generuj();
  assert.equal(cviceni.length, 20);
  for (const nota of cviceni) {
    assert.equal(nota.klic, "bass");
    assert.ok([43, 45, 47].includes(nota.midi));
  }
  const vyska = funkce("vyskaNoty", {
    NAZVY: ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "B", "H"],
    PRIROZENE: ["C", "D", "E", "F", "G", "A", "H"], HORE: 64, VYSKA_LINKY: 17,
  });
  assert.equal(vyska(43, "bass"), 64 + 4 * 17, "G2 na spodní lince");
  assert.equal(vyska(45, "bass"), 64 + 3.5 * 17, "A2 v první mezeře");
  assert.equal(vyska(47, "bass"), 64 + 3 * 17, "H2 na druhé lince");
});

test("Zkoušky lekcí 6–8 používají pouze předepsané basové noty", () => {
  for (let cislo = 5; cislo <= 7; cislo += 1) {
    const generuj = funkce("vygenerujCviceni", {
      volba: {clef: "bass"}, vybranaLekce: cislo, akademieAktivni: true,
      lekceRezim: "exam", LEKCE, CELKEM: 20,
      window: {innerWidth: 760, innerHeight: 340}, Math,
    });
    const cviceni = generuj();
    assert.equal(cviceni.length, 20);
    assert.ok(cviceni.every((nota) => nota.klic === "bass"));
    assert.ok(cviceni.every((nota) => LEKCE[cislo].noty.includes(nota.midi)));
    assert.ok(LEKCE[cislo].noty.every((midi) => midi >= 36 && midi <= 59),
      "Všechny tóny musí být na dvouoktávové dotykové klaviatuře C2–H3");
  }
});

test("Horní linka a pomocné linky basového klíče kreslí správné polohy", () => {
  const vyska = funkce("vyskaNoty", {
    NAZVY: ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "B", "H"],
    PRIROZENE: ["C", "D", "E", "F", "G", "A", "H"], HORE: 64, VYSKA_LINKY: 17,
  });
  assert.equal(vyska(57, "bass"), 64, "A3 na horní lince");
  assert.equal(vyska(53, "bass"), 64 + 17, "F3 na čtvrté lince mezi tečkami");
  assert.equal(vyska(41, "bass"), 64 + 4.5 * 17, "F2 těsně pod osnovou");
  assert.equal(vyska(40, "bass"), 64 + 5 * 17, "E2 na první pomocné lince");
  assert.equal(vyska(38, "bass"), 64 + 5.5 * 17, "D2 mezi pomocnými linkami");
  assert.equal(vyska(36, "bass"), 64 + 6 * 17, "C2 na druhé pomocné lince");
});

test("Další lekce se odemkne až po dvou bezchybných zkouškách", () => {
  const postupAkademie = {zkousky: [0, 0, 0, 0]};
  const lekceOdemcena = funkce("lekceOdemcena", {postupAkademie});
  assert.equal(lekceOdemcena(0), true);
  assert.equal(lekceOdemcena(1), false);
  postupAkademie.zkousky[0] = 1;
  assert.equal(lekceOdemcena(1), false);
  postupAkademie.zkousky[0] = 2;
  assert.equal(lekceOdemcena(1), true);
  assert.equal(lekceOdemcena(2), false);
});

test("Cvičení a neúplná zkouška neodemknou lekci; dvě 100% zkoušky ano", () => {
  const postupAkademie = {zkousky: [0, 0, 0, 0]};
  const ulozeni = [];
  const ui = {
    resultTitle: {textContent: ""}, resultSummary: {textContent: ""},
    resultAgain: {textContent: ""}, resultRecord: {hidden: false},
    academyCoach: {textContent: ""},
  };
  let rezim = "practice";
  const kontext = {
    akademieAktivni: true, get lekceRezim() { return rezim; },
    volba: {mode: "still"},
    vybranaLekce: 0, postupAkademie, LEKCE, CELKEM: 20, ui,
    cviceni: Array.from({length: 20}, (_, i) => ({midi: i === 0 ? 65 : 64, stav: i === 0 ? "bad" : "ok"})),
    jmenoBezOktavy: (n) => n === 65 ? "F" : "E",
    nazevNoty: (n) => n === 65 ? "F4" : "E4",
    slabeNotyTrenera: () => [],
    ulozVysledekTrenera: () => true,
    ulozPostupAkademie: () => { ulozeni.push([...postupAkademie.zkousky]); return true; },
    vykresliAkademii: () => {},
  };
  const vyhodnot = funkce("vyhodnotLekci", kontext);
  vyhodnot(19, 95);
  assert.equal(postupAkademie.zkousky[0], 0);
  assert.equal(ulozeni.length, 0);
  rezim = "exam";
  vyhodnot(19, 95);
  assert.equal(postupAkademie.zkousky[0], 0);
  assert.match(ui.resultSummary.textContent, /F/);
  kontext.cviceni[0].stav = "ok";
  vyhodnot(20, 100);
  assert.equal(postupAkademie.zkousky[0], 1);
  assert.match(ui.resultSummary.textContent, /Ještě druhá/);
  vyhodnot(20, 100);
  assert.equal(postupAkademie.zkousky[0], 2);
  assert.match(ui.resultAgain.textContent, /Další lekce/);
  vyhodnot(20, 100);
  assert.equal(postupAkademie.zkousky[0], 2);
  assert.equal(ulozeni.length, 2);
});
