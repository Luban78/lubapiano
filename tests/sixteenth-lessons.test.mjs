import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
const zac = js.indexOf("const LEKCE = [");
const kon = js.indexOf("\n];", zac) + 3;
const LEKCE = vm.runInNewContext(`${js.slice(zac, kon)}\nLEKCE`);

function funkce(jmeno, kontext = {}) {
  const zacatek = js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `chybí ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(zacatek, konec)})`, kontext);
}

test("Lekce 23–25 jsou skutečné délkové lekce a navazují na ně další", () => {
  assert.equal(LEKCE.length, 38);
  assert.deepEqual(Array.from(LEKCE.slice(22, 25), (l) => l.krok), ["sixteenth-hold", "mix-eighth-sixteenth", "mix-five"]);
  assert.ok(LEKCE.slice(22, 25).every((l) => l.typ === "duration" && !l.pripravujeme));
  assert.equal(LEKCE[30].krok, "rests-basic");
  assert.ok(!LEKCE[30].pripravujeme);
  assert.equal(LEKCE[31].krok, "dotted-hold");
  assert.equal(LEKCE[31].typ, "duration");
  assert.ok(!LEKCE[31].pripravujeme);
  assert.equal(LEKCE[36].typ,"theory");assert.equal(LEKCE[37].krok,"rhythm-final");
  const jeDrzeni = funkce("jeLekceDrzeni", {jeLekceDelek: () => true, LEKCE});
  assert.ok([22, 23, 24].every((i) => jeDrzeni(i)));
  assert.equal(jeDrzeni(25), true, "26 rozšiřuje klidné délky o dvaatřicetinovou");
  const jeSmes = funkce("jeSmisenaLekceDelek", {LEKCE});
  assert.equal(jeSmes(22), false);
  assert.equal(jeSmes(23), true);
  assert.equal(jeSmes(24), true);
});

test("Další šestnáctinové se odemknou až po dvou zkouškách předchozí lekce", () => {
  const postupAkademie = {zkousky: Array(37).fill(0)};
  postupAkademie.zkousky.fill(2, 0, 22);
  const odemcena = funkce("lekceOdemcena", {LEKCE, postupAkademie});
  assert.equal(odemcena(22), true);
  assert.equal(odemcena(23), false);
  postupAkademie.zkousky[22] = 1;
  assert.equal(odemcena(23), false);
  postupAkademie.zkousky[22] = 2;
  assert.equal(odemcena(23), true);
  postupAkademie.zkousky[23] = 2;
  assert.equal(odemcena(24), true);
  postupAkademie.zkousky[24] = 2;
  assert.equal(odemcena(25), true, "dvaatřicetinová už navazuje na šest délek");
  assert.equal(odemcena(26), false, "lekce 27 počká na dvě zkoušky z lekce 26");
});

test("Šestnáctinová je opravdu čtvrt doby; smíšená nota mění délku s aktuálním krokem", () => {
  const ctx = {LEKCE, vybranaLekce: 22, index: 0, cviceni: [{delkaDoby: 0.25}, {delkaDoby: 0.5}], rytmusStav: {cekamNaDalsi: false}};
  const pocet = funkce("pocetDobDrzeni", ctx);
  assert.equal(pocet(), 0.25);
  ctx.vybranaLekce = 23;
  assert.equal(pocet(), 0.25);
  ctx.index = 1;
  assert.equal(pocet(), 0.5);
  ctx.rytmusStav.cekamNaDalsi = true;
  assert.equal(pocet(), 0.25, "dokud je vidět minulá nota, zůstává správné vodítko");
  const slovy = funkce("dobyDrzeniSlovy", {pocetDobDrzeni: () => 0.25});
  assert.equal(slovy(22), "čtvrtinu doby");
});

test("Trénink učí pravidelný vzor a zkouška míchá stejné délky", () => {
  const vzory = [
    [22, Array(10).fill(0.25)],
    [23, [0.5, 0.25, 0.5, 0.25, 0.5, 0.25, 0.5, 0.25, 0.5, 0.25]],
    [24, [0.25, 0.5, 1, 2, 4, 0.25, 1, 0.5, 4, 2]],
  ];
  for (const [vybranaLekce, vzor] of vzory) {
    const ctx = {jeLekceOsminova: () => false, jeLekceDrzeni: () => true,
      LEKCE, vybranaLekce, lekceRezim: "practice", CELKEM_DRZENI: 10,
      pocetDobDrzeni: () => 0.25};
    const generuj = funkce("vygenerujCviceni", ctx);
    assert.deepEqual(Array.from(generuj(), (n) => n.delkaDoby), vzor);
    ctx.lekceRezim = "exam";
    const serie = generuj();
    assert.deepEqual(Array.from(serie, (n) => n.delkaDoby).sort((a, b) => a - b),
      [...vzor].sort((a, b) => a - b));
    assert.ok(serie.every((n, i) => n.zacatekNoty === i && n.stav === null));
  }
});

test("Rychlá šestnáctinová má vlastní laskavou, ale omezenou toleranci", () => {
  const ctx = {jeLekceDrzeni: () => true, pocetDobDrzeni: () => 0.25,
    lekceRezim: "practice", DELKA_TOLERANCE_MS: 320, DELKA_TOLERANCE_TRENING_MS: 450};
  const tolerance = funkce("toleranceDelky", ctx);
  assert.equal(tolerance(), 130);
  ctx.lekceRezim = "exam";
  assert.equal(tolerance(), 100);
  ctx.pocetDobDrzeni = () => 0.5;
  assert.equal(tolerance(), 160, "původní osminové zůstávají beze změny");
});

test("Šestnáctinová má na osnově dva praporky; osmina dál právě jeden", () => {
  function nakresli(doby) {
    const uzly = [];
    const svg = (tag, attrs = {}) => ({tag, attrs, children: [], append(...prvky) {this.children.push(...prvky);}});
    const osnova = {dataset: {}, getBoundingClientRect: () => ({width: 350, height: 170}),
      setAttribute() {}, replaceChildren() {uzly.length = 0;}, append(uzel) {uzly.push(uzel);}};
    const kresli = funkce("vykresliOsnovuRytmu", {
      ui: {svg: osnova}, svg, jeLekceDelek: () => true, jeLekceDrzeni: () => true,
      jeLekceOsminova: () => false, pocetDobDrzeni: () => doby, index: 0,
    });
    kresli();
    return uzly.find((n) => n.attrs.class?.startsWith("rhythm-note"));
  }
  assert.deepEqual(Array.from(nakresli(0.25).children, (n) => n.tag), ["line", "path", "path", "ellipse"]);
  assert.deepEqual(Array.from(nakresli(0.5).children, (n) => n.tag), ["line", "path", "ellipse"]);
});

test("Šestnáctinová má pevné RAZ a ¼; metronom označí přesně oba okraje", () => {
  const cisla = {dataset: {}, children: [], replaceChildren(...d) {this.children = d;}};
  const ui = {durationBeatNumbers: cisla};
  const createElement = () => ({textContent: "", children: [], classList: {toggle() {}}, append(...d) {this.children.push(...d);}});
  const aktualizujCisla = funkce("aktualizujCislaDobDrzeni", {ui, RYTMUS_TEMPO: 40, document: {createElement}});
  aktualizujCisla(0.25, 375, true);
  assert.deepEqual(Array.from(cisla.children, (n) => n.children[0].textContent), ["RAZ", "¼"]);
  const kliky = [];
  const metronom = funkce("aktualizujMetronomDrzeni", {RYTMUS_TEMPO: 40,
    akademieVolby: {metronomDelek: true}, zahrajKlikRytmu: (duraz) => kliky.push(duraz)});
  const nota = {casStart: 1000};
  metronom(nota, 1000, 0.25);
  metronom(nota, 1374, 0.25);
  assert.deepEqual(kliky, [true]);
  metronom(nota, 1375, 0.25);
  metronom(nota, 1500, 0.25);
  assert.deepEqual(kliky, [true, false]);
});

test("Volba tempa už není v učiteli: je v nastavení a text s tlačítky nescrolluje stránkou", () => {
  const ucitel = html.slice(html.indexOf('class="academy-guide"'), html.indexOf('class="trainer-panel"'));
  assert.doesNotMatch(ucitel, /lessonRhythmTempo|data-rhythm-tempo/);
  const nastaveni = html.slice(html.indexOf('id="academySettings"'), html.indexOf('id="setupCard"'));
  assert.match(nastaveni, /id="lessonRhythmTempo"/);
  for (const t of [40, 50, 60]) assert.match(nastaveni, new RegExp(`data-rhythm-tempo="${t}"`));
  assert.match(css, /\.app-shell\[data-screen="lesson"\] #lessonPanel \{[\s\S]*?grid-template-rows: auto minmax\(0, 1fr\) auto auto;/);
  assert.match(css, /\.app-shell\[data-screen="lesson"\] #academyCoach \{[^}]*overflow-y: auto;/);
  assert.match(css, /\.app-shell\[data-screen="lesson"\] \.footer \{ display: none; \}/);
});
