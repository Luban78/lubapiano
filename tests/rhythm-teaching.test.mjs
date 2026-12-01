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
  const nastaveni = {};
  const puls = {hidden: true, style: {left: "", setProperty(klic, hodnota) {nastaveni[klic] = hodnota;}}, setAttribute(klic, hodnota) {this[klic] = hodnota;}};
  const ui = {
    durationGuide: {classList: {toggle() {}}}, durationGuideMid: {hidden: true},
    durationGuideQuarter1: {hidden: true}, durationGuideQuarter3: {hidden: true},
    durationGuideFill: {style: {width: ""}}, durationGuideLabel: {textContent: ""},
    durationGuideTarget: {textContent: ""}, durationBeatPulse: puls,
    durationBeatNumber: {textContent: ""}, svg: {querySelector: () => null},
  };
  const stav = {typ: "run", drzeno: {casStart: 1000}};
  const aktualizuj = funkce("aktualizujVoditkoDelky", {
    ui, rytmusStav: stav, jeLekceDelek: () => true, jeLekceDrzeni: () => true,
    pocetDobDrzeni: () => pocetDob, RYTMUS_TEMPO: tempo,
    toleranceDelky: () => 450,
  });
  return {aktualizuj, ui, puls, nastaveni, stav};
}

test("Ve cvičení osminová zaplní kruh jen do poloviny celé doby", () => {
  const {aktualizuj, ui, puls, nastaveni} = voditko(0.5, 40);
  aktualizuj(1000);
  assert.equal(ui.durationGuideFill.style.width, "0%");
  assert.equal(puls.hidden, false);
  aktualizuj(1375);
  assert.equal(ui.durationGuideFill.style.width, "50%");
  assert.equal(nastaveni["--beat-progress"], "25%", "při osmině má kruh přibývat podle celé doby");
  aktualizuj(1750);
  assert.equal(ui.durationGuideFill.style.width, "100%");
  assert.equal(nastaveni["--beat-progress"], "50%", "osminová nezaplní celý kruh");
  assert.equal(ui.durationBeatNumber.textContent, "1");
});

test("Půlová má dvě pravidelné doby; kruh se po první vynuluje", () => {
  const {aktualizuj, ui, puls, nastaveni, stav} = voditko(2, 40);
  aktualizuj(2490);
  assert.equal(ui.durationBeatNumber.textContent, "1");
  assert.equal(nastaveni["--beat-progress"], "99%");
  aktualizuj(2510);
  assert.equal(ui.durationBeatNumber.textContent, "2");
  assert.equal(nastaveni["--beat-progress"], "1%");
  aktualizuj(4000);
  assert.equal(ui.durationGuideFill.style.width, "100%");
  assert.equal(ui.durationBeatNumber.textContent, "2");
  assert.equal(nastaveni["--beat-progress"], "100%");
  stav.drzeno = null;
  aktualizuj(4001);
  assert.equal(puls.hidden, true, "po uvolnění kruh zmizí a neposouvá osnovu");
});

test("Tempo 40/50/60 platí pro procvičování délek, ne pro již hotové rytmické zkoušky", () => {
  assert.match(js, /RYTMUS_TEMPO = drzeni && lekceRezim === "practice" \? akademieVolby\.rytmusTempo : 60/);
  assert.match(html, /id="lessonRhythmTempo" hidden/);
  for (const tempo of [40, 50, 60]) assert.match(html, new RegExp(`data-rhythm-tempo="${tempo}"`));
  assert.match(html, /id="durationBeatPulse"/);
  assert.match(css, /\.duration-beat-pulse\[hidden\] \{ display: none; \}/);
  assert.equal(LEKCE[17].krok, "eighth-only", "hotová lekce 18 zůstává na místě");
});

test("Opakování splněné délkové lekce nikdy nesníží počet hotových zkoušek", () => {
  const postupAkademie = {zkousky: LEKCE.map((_, i) => i <= 18 ? 2 : 0)};
  const ulozeni = [];
  const ui = {
    resultTitle: {textContent: ""}, resultSummary: {textContent: ""},
    resultAgain: {textContent: ""}, resultRecord: {hidden: false},
    academyCoach: {textContent: ""},
  };
  let rezim = "practice";
  const kontext = {
    akademieAktivni: true, get lekceRezim() {return rezim;},
    vybranaLekce: 13, postupAkademie, LEKCE, ui, CELKEM: 20,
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
  assert.equal(postupAkademie.zkousky[13], 2);
  assert.equal(kontext.dalsiKrokAkademie, "practice");
  assert.match(ui.resultAgain.textContent, /Procvičit znovu/);
  rezim = "exam";
  vyhodnot(10, 100);
  assert.equal(postupAkademie.zkousky[13], 2);
  assert.equal(ulozeni.length, 0, "opakování nesmí přepisovat postup Akademie");
  assert.match(ui.resultSummary.textContent, /Opakovací|opakovací/);
  assert.match(ui.resultAgain.textContent, /Procvičit znovu/);
});
