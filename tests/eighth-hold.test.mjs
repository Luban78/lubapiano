import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const zac = js.indexOf("const LEKCE = [");
const kon = js.indexOf("\n];", zac) + 3;
const LEKCE = vm.runInNewContext(js.slice(zac, kon) + "\nLEKCE");

function funkce(jmeno, prostredi = {}) {
  const start = js.indexOf("function " + jmeno + "(");
  const end = js.indexOf("\n}", start) + 2;
  assert.ok(start >= 0 && end > start);
  return vm.runInNewContext("(" + js.slice(start, end) + ")", prostredi);
}

test("Osminové jsou nejprve v klidu a až jako lekce 21 v rytmu", () => {
  assert.equal(LEKCE.length, 36);
  assert.equal(LEKCE[17].krok, "eighth-hold");
  assert.equal(LEKCE[18].krok, "mix-eighth-quarter");
  assert.equal(LEKCE[19].krok, "mix-four");
  assert.equal(LEKCE[20].krok, "eighth-only");
  assert.equal(LEKCE[29].krok, "rests-basic");
  assert.ok(!LEKCE[29].pripravujeme);
  assert.ok(LEKCE.slice(30).every((lekce) => lekce.pripravujeme === true));
  assert.ok(LEKCE.slice(17, 20).every((lekce) => lekce.typ === "duration"));
  assert.equal(LEKCE[20].typ, "pulse");
});

test("Učitel výslovně vysvětluje počítání všech známých délek", () => {
  for (const index of [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]) {
    assert.match(LEKCE[index].rada, /raz/i, "chybí nahlas vysvětlené počítání u lekce " + (index + 1));
  }
  assert.match(LEKCE[17].rada, /500|0,5/);
  assert.match(LEKCE[18].rada, /praporku/i);
});

test("Osminová trvá půl doby, učí se bez metronomu a nezdědí příliš velkou toleranci", () => {
  const drzeni = funkce("jeLekceDrzeni", {jeLekceDelek: () => true, LEKCE});
  assert.equal(drzeni(17), true);
  assert.equal(drzeni(18), true);
  assert.equal(drzeni(19), true);
  assert.equal(drzeni(20), false, "metronomová výzva netestuje délku držení");
  const pocet = funkce("pocetDobDrzeni", {
    LEKCE, vybranaLekce: 17, jeSmisenaLekceDelek: () => false,
  });
  assert.equal(pocet(), 0.5);
  const slovy = funkce("dobyDrzeniSlovy", {pocetDobDrzeni: () => 0.5});
  assert.equal(slovy(17), "půl doby");
  const tolerance = (doby, rezim) => funkce("toleranceDelky", {
    jeLekceDrzeni: () => true, pocetDobDrzeni: () => doby,
    lekceRezim: rezim, DELKA_TOLERANCE_MS: 320, DELKA_TOLERANCE_TRENING_MS: 450,
  })();
  assert.equal(tolerance(0.5, "practice"), 200);
  assert.equal(tolerance(0.5, "exam"), 160);
  assert.equal(tolerance(1, "practice"), 450);
});

test("Nové lekce generují deset skutečných délek; zkouška míchá pořadí", () => {
  function vytvor(krok, rezim) {
    const cislo = LEKCE.findIndex((lekce) => lekce.krok === krok);
    const generuj = funkce("vygenerujCviceni", {
      jeLekceOsminova: () => false, jeLekceDrzeni: () => true,
      LEKCE, vybranaLekce: cislo, lekceRezim: rezim,
      CELKEM_DRZENI: 10, pocetDobDrzeni: () => 0.5,
    });
    return Array.from(generuj(), (nota) => nota.delkaDoby);
  }
  assert.deepEqual(vytvor("eighth-hold", "practice"), Array(10).fill(0.5));
  assert.deepEqual(vytvor("mix-eighth-quarter", "practice"), [0.5, 1, 0.5, 1, 0.5, 1, 0.5, 1, 0.5, 1]);
  assert.deepEqual(vytvor("mix-four", "practice"), [0.5, 1, 2, 4, 0.5, 2, 1, 4, 0.5, 1]);
  assert.deepEqual(vytvor("mix-four", "exam").sort((a, b) => a - b),
    [0.5, 1, 2, 4, 0.5, 2, 1, 4, 0.5, 1].sort((a, b) => a - b));
});

test("Samostatná osminová má v osnově jeden praporek a plnou hlavičku", () => {
  const uzly = [];
  const svg = (tag, attrs = {}) => ({tag, attrs, children: [], append(...prvky) {this.children.push(...prvky);}});
  const osnova = {dataset: {}, getBoundingClientRect: () => ({width: 350, height: 170}),
    setAttribute() {}, replaceChildren() {uzly.length = 0;}, append(uzel) {uzly.push(uzel);}};
  const kresli = funkce("vykresliOsnovuRytmu", {
    ui: {svg: osnova}, svg,
    jeLekceDelek: () => true, jeLekceDrzeni: () => true,
    jeLekceOsminova: () => false, pocetDobDrzeni: () => 0.5, index: 0,
  });
  kresli();
  const nota = uzly.find((uzel) => uzel.attrs.class === "rhythm-note is-eighth");
  assert.ok(nota);
  assert.deepEqual(nota.children.map((uzel) => uzel.tag), ["line", "path", "ellipse"]);
  assert.match(nota.children[1].attrs.d, /^M /);
});

test("Starý postup se při přesunu lekcí přiřadí správným cvičením", () => {
  const ulozene = Array(18).fill(2);
  const nacti = funkce("nactiPostupAkademie", {
    localStorage: {getItem: () => JSON.stringify({zkousky: ulozene})},
    AKADEMIE_KLIC: "test", LEKCE,
  });
  const postup = nacti();
  assert.deepEqual(Array.from(postup.zkousky.slice(0, 17)), Array(17).fill(2));
  assert.deepEqual(Array.from(postup.zkousky.slice(17, 21)), [0, 0, 0, 2],
    "původní hotová 18 je nyní rytmická výzva 21, klidné osminové se musí naučit před ní");
  assert.equal(postup.zkousky.length, 36);
  assert.ok(postup.zkousky.slice(21).every((pocet) => pocet === 0));
  assert.equal(postup.poradiOsmin, 2);
  const nactiZnovu = funkce("nactiPostupAkademie", {
    localStorage: {getItem: () => JSON.stringify(postup)}, AKADEMIE_KLIC: "test", LEKCE,
  });
  assert.deepEqual(Array.from(nactiZnovu().zkousky), Array.from(postup.zkousky),
    "přesunuté výsledky se při opětovném otevření nesmějí zamíchat podruhé");
  const odemcena = funkce("lekceOdemcena", {LEKCE, postupAkademie: {zkousky: Array(36).fill(2)}});
  assert.equal(odemcena(18), true);
  assert.equal(odemcena(20), true);
  assert.equal(odemcena(21), true, "nová lekce 22 navazuje na osminovou v rytmu");
  assert.equal(odemcena(24), true, "lekce 25 už učí dvaatřicetinovou");
  assert.equal(odemcena(29), true, "lekce 30 navazuje na dokončenou 29");
  assert.equal(odemcena(30), false, "lekce 31 zůstává připravovaná");
});

test("Odemykání jde přes klidné osminy a jejich míchání teprve k rytmické zkoušce", () => {
  const postupAkademie = {zkousky: Array(36).fill(0)};
  postupAkademie.zkousky.fill(2, 0, 17);
  const odemcena = funkce("lekceOdemcena", {LEKCE, postupAkademie});
  assert.equal(odemcena(17), true, "18 je dostupná po dokončení 17");
  assert.equal(odemcena(18), false, "19 ještě není odemčená");
  for (const index of [17, 18, 19]) {
    postupAkademie.zkousky[index] = 2;
    assert.equal(odemcena(index + 1), true, `po lekci ${index + 1} pokračuje ${index + 2}`);
  }
  assert.equal(LEKCE[20].krok, "eighth-only", "až na konci se zkouší rytmus");
  postupAkademie.zkousky[20] = 2;
  assert.equal(odemcena(21), true, "šestnáctiny se po osminách odemknou");
  assert.equal(odemcena(22), false, "míchání šestnáctin čeká na dvě zkoušky z lekce 22");
});

test("Starý výběr lekcí a oblíbené položky následují přesunuté cvičení", () => {
  const KAPITOLY = [{id: "rytmus", lekce: [17, 18, 19, 20]}];
  const nacti = funkce("nactiNavigaciAkademie", {
    localStorage: {getItem: () => JSON.stringify({posledni: 17, oblibene: [17, 18, 19, 20], otevrenaKapitola: "rytmus"})},
    AKADEMIE_NAVIGACE_KLIC: "test", LEKCE, KAPITOLY,
    postupAkademie: {prechodZPoradiV1: true},
  });
  const navigace = nacti();
  assert.equal(navigace.posledni, 20, "dřívější rytmická 18 je nyní 21");
  assert.deepEqual(Array.from(navigace.oblibene), [20, 17, 18, 19]);
});

test("Trenér nepřipíše staré chyby z rytmu nové klidné osmnáctce", () => {
  const ulozene = Array.from({length: 21}, (_, i) => ({pocet: i + 1, posledni: {presnost: i, typ: "practice"}}));
  const nacti = funkce("nactiZaznamyTrenera", {
    localStorage: {getItem: () => JSON.stringify({lekce: ulozene})},
    TRENER_KLIC: "test", LEKCE,
    bezpecnyPocet: (n) => Number.isSafeInteger(n) ? Math.max(0, n) : 0,
  });
  const trener = nacti();
  assert.deepEqual(Array.from(trener.lekce.slice(17, 21), (z) => z.pocet), [19, 20, 21, 18]);
  const znovu = funkce("nactiZaznamyTrenera", {
    localStorage: {getItem: () => JSON.stringify(trener)},
    TRENER_KLIC: "test", LEKCE,
    bezpecnyPocet: (n) => Number.isSafeInteger(n) ? Math.max(0, n) : 0,
  });
  assert.deepEqual(Array.from(znovu().lekce.slice(17, 21), (z) => z.pocet), [19, 20, 21, 18]);
});
