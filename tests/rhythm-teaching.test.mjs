import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
const zac = js.indexOf("const LEKCE = [");
const kon = js.indexOf("\n];", zac) + 3;
const LEKCE = vm.runInNewContext(js.slice(zac, kon) + "\nLEKCE");

function funkce(jmeno, prostredi = {}) {
  const zacatek = js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `${jmeno} nenalezena`);
  return vm.runInNewContext(`(${js.slice(zacatek, konec)})`, prostredi);
}

function voditko(pocetDob, tempo) {
  const vytvorPrvek = () => {
    const tridy = new Set();
    return {textContent: "", children: [], classList: {
      toggle(jmeno, zapni) {if (zapni) tridy.add(jmeno); else tridy.delete(jmeno);},
      contains: (jmeno) => tridy.has(jmeno),
    }, append(...deti) {this.children.push(...deti);}};
  };
  const cisla = {hidden: true, dataset: {}, children: [], replaceChildren(...prvky) {this.children = prvky;}};
  const ui = {
    durationGuide: {classList: {toggle() {}}}, durationGuideMid: {hidden: true},
    durationGuideQuarter1: {hidden: true}, durationGuideQuarter3: {hidden: true},
    durationGuideFill: {style: {width: ""}}, durationGuideLabel: {textContent: ""},
    durationGuideTarget: {textContent: ""}, durationBeatNumbers: cisla,
    svg: {querySelector: () => null},
  };
  const stav = {typ: "run", drzeno: {casStart: 1000}};
  const aktualizujCislaDobDrzeni = funkce("aktualizujCislaDobDrzeni", {
    ui, RYTMUS_TEMPO: tempo, document: {createElement: vytvorPrvek},
  });
  const aktualizuj = funkce("aktualizujVoditkoDelky", {
    ui, rytmusStav: stav, jeLekceDelek: () => true, jeLekceDrzeni: () => true,
    pocetDobDrzeni: () => pocetDob, RYTMUS_TEMPO: tempo,
    aktualizujCislaDobDrzeni,
    toleranceDelky: () => 450,
  });
  return {aktualizuj, ui, cisla, stav};
}

test("Osminová má pevné RAZ a A; její linka se za půl doby dokončí", () => {
  const {aktualizuj, ui, cisla} = voditko(0.5, 40);
  aktualizuj(1000);
  assert.equal(ui.durationGuideFill.style.width, "0%");
  assert.equal(cisla.hidden, false);
  assert.deepEqual(cisla.children.map((p) => p.children[0].textContent), ["RAZ", "A"]);
  assert.equal(cisla.children[0].classList.contains("is-active"), true);
  aktualizuj(1375);
  assert.equal(ui.durationGuideFill.style.width, "50%");
  aktualizuj(1750);
  assert.equal(ui.durationGuideFill.style.width, "100%");
  assert.equal(cisla.children[1].classList.contains("is-active"), true);
});

test("Půlová ukazuje dvě pevná velká čísla, aktivuje druhé bez přesunu", () => {
  const {aktualizuj, ui, cisla, stav} = voditko(2, 40);
  aktualizuj(2490);
  assert.deepEqual(cisla.children.map((p) => p.children[0].textContent), ["1", "2"]);
  assert.equal(cisla.children[0].classList.contains("is-active"), true);
  const puvodniPrvky = [...cisla.children];
  aktualizuj(2510);
  assert.equal(cisla.children[1].classList.contains("is-active"), true);
  assert.equal(cisla.children[0].classList.contains("is-done"), true);
  assert.equal(cisla.children[0], puvodniPrvky[0], "rozsvícení nevytváří znovu čísla");
  aktualizuj(4000);
  assert.equal(ui.durationGuideFill.style.width, "100%");
  stav.drzeno = null;
  aktualizuj(4001);
  assert.equal(cisla.hidden, false, "čísla zůstávají na místě i po uvolnění");
  assert.equal(cisla.children[1].classList.contains("is-active"), false);
});

test("Celá má čtyři pevná čísla a poslední se rozsvítí ve čtvrté době", () => {
  const {aktualizuj, cisla} = voditko(4, 60);
  aktualizuj(1000);
  assert.deepEqual(cisla.children.map((p) => p.children[0].textContent), ["1", "2", "3", "4"]);
  aktualizuj(4100);
  assert.equal(cisla.children[3].classList.contains("is-active"), true);
});

test("V původních rytmických lekcích a zkouškách platí společné tempo, úvod má pevné tempo 60", () => {
  assert.match(js, /RYTMUS_TEMPO = tempoRytmuProLekci\(\);/);
  const tempo = funkce("tempoRytmuProLekci", {jeRytmickaLekce: () => true, jeUvodniDoba: () => false, akademieVolby: {rytmusTempo: 60}});
  assert.equal(tempo(), 60);
  const uvod = funkce("tempoRytmuProLekci", {jeRytmickaLekce: () => true, jeUvodniDoba: () => true, akademieVolby: {rytmusTempo: 60}});
  assert.equal(uvod(), 60);
  assert.match(html, /id="lessonRhythmTempo" hidden/);
  for (const tempo of [20, 30, 40, 50, 60]) assert.match(html, new RegExp(`data-rhythm-tempo="${tempo}"`));
  assert.match(html, /id="durationBeatNumbers"/);
  assert.doesNotMatch(html, /id="durationBeatPulse"/);
  assert.match(css, /\.duration-beat-numbers\[hidden\] \{ display: none; \}/);
  assert.equal(LEKCE[18].krok, "eighth-hold", "nejprve přijde klidná lekce 19");
  assert.equal(LEKCE[21].krok, "eighth-only", "rytmus se zkouší teprve v lekci 22");
});

test("Opakování splněné délkové lekce nikdy nesníží počet hotových zkoušek", () => {
  const postupAkademie = {zkousky: LEKCE.map((_, i) => i <= 19 ? 2 : 0)};
  const ulozeni = [];
  const ui = {
    resultTitle: {textContent: ""}, resultSummary: {textContent: ""},
    resultAgain: {textContent: ""}, resultRecord: {hidden: false},
    academyCoach: {textContent: ""},
  };
  let rezim = "practice";
  const kontext = {
    akademieAktivni: true, get lekceRezim() {return rezim;},
    vybranaLekce: 14, postupAkademie, LEKCE, ui, CELKEM: 20,
    cviceni: Array.from({length: 10}, () => ({midi: 64, stav: "ok", odchylkaDelky: 0})),
    jmenoBezOktavy: () => "E", nazevNoty: () => "E4",
    slabeNotyTrenera: () => [], ulozVysledekTrenera: () => true,
    ulozPostupAkademie: () => {ulozeni.push(true); return true;},
    vykresliAkademii: () => {}, jeLekceDelek: () => true,
    jeLekceDrzeni: () => true, jeLekceOsminova: () => false,
    jeSmisenaLekceDelek: () => false, pocetDobDrzeni: () => 2,
    toleranceDelky: () => 450,
  };
  const vyhodnot = funkce("vyhodnotLekci", kontext);
  vyhodnot(10, 100);
  assert.equal(postupAkademie.zkousky[14], 2);
  assert.equal(kontext.dalsiKrokAkademie, "practice");
  assert.match(ui.resultAgain.textContent, /Procvičit znovu/);
  rezim = "exam";
  vyhodnot(10, 100);
  assert.equal(postupAkademie.zkousky[14], 2);
  assert.equal(ulozeni.length, 0, "opakování nesmí přepisovat postup Akademie");
  assert.match(ui.resultSummary.textContent, /Opakovací|opakovací/);
  assert.match(ui.resultAgain.textContent, /Procvičit znovu/);
});
