import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");

function nactiFunkci(jmeno, kontext) {
  const zacatek = js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `Chybí funkce ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(zacatek, konec)})`, kontext);
}

test("Domov, Akademie, lekce, Volný trénink a Můj pokrok mají vlastní obrazovky", () => {
  for (const id of ["homePanel", "academyPanel", "lessonPanel", "freePanel", "progressPanel", "practiceArea", "inputCard"]) {
    assert.equal((html.match(new RegExp(`id="${id}"`, "g")) || []).length, 1, `${id} musí být právě jednou`);
  }
  assert.match(html, /id="homeContinue"/);
  assert.match(html, /id="homeAcademy"/);
  assert.match(html, /id="homeFree"/);
  assert.match(html, /id="homeProgress"/);
  assert.match(js, /navratPoHrani = "lesson"/);
  assert.match(js, /navratPoHrani = "free"/);
  assert.match(js, /zobrazObrazovku\(navratPoHrani\)/);
  assert.match(css, /\[hidden\] \{ display: none !important; \}/);
});

test("Nastavení je v jediném modalu, mimo hrací plochu", () => {
  assert.match(html, /id="settingsOverlay" hidden/);
  assert.match(html, /aria-modal="true" aria-labelledby="settingsTitle"/);
  assert.match(html, /id="settingsTrainingHost"/);
  assert.match(html, /id="settingsSoundHost"/);
  assert.match(html, /id="settingsMidiHost"/);
  assert.match(html, /id="settingsClose"/);
  assert.match(js, /ui\.settingsTrainingHost\.append\(ui\.academySettings, ui\.freeSetup\)/);
  assert.match(js, /ui\.settingsMidiHost\.append\(ui\.midiStrip\)/);
  assert.equal((html.match(/id="midiButton"/g) || []).length, 1);
  assert.equal((html.match(/id="soundButton"/g) || []).length, 1);
});

test("Pokračovat z domova respektuje poslední lekci a po dokončení všech zůstane u poslední", () => {
  const kontext = {navigaceAkademie: {posledni: null}, postupAkademie: {zkousky: [2, 2, 2, 2]}, LEKCE: [{}, {}, {}, {}], lekceOdemcena: () => true};
  const pokracovat = nactiFunkci("lekceProPokracovani", kontext);
  assert.equal(pokracovat(), 3);
  kontext.navigaceAkademie.posledni = 1;
  assert.equal(pokracovat(), 1);
  kontext.navigaceAkademie.posledni = null;
  kontext.postupAkademie.zkousky[2] = 0;
  assert.equal(pokracovat(), 2);
});

test("Při navigaci není vidět hra a opuštěný pohyb se zastaví", () => {
  const nazvy = ["home", "academy", "lesson", "free", "play", "progress"];
  const uzel = () => ({hidden: true});
  const ui = {
    homePanel: uzel(), academyPanel: uzel(), lessonPanel: uzel(), freePanel: uzel(),
    progressPanel: uzel(), practiceArea: uzel(), inputCard: uzel(),
    back: uzel(), pageHeading: {hidden: true, textContent: ""},
    rotate: uzel(), focus: uzel(),
    shell: {dataset: {}, classList: {contains: () => false}},
  };
  let zastavenychZvuku = 0;
  const kontext = {
    OBRAZOVKY: nazvy,
    NAZVY_OBRAZOVEK: {home: "", academy: "Akademie", lesson: "Lekce", free: "Volný", play: "Hra", progress: "Pokrok"},
    ui, aktualniObrazovka: "home", bezi: true, spusteno: true,
    uvolniVsechnyZvuky: () => { zastavenychZvuku += 1; },
    vykresliDomov: () => {}, vykresliPokrok: () => {}, aktualizujShrnutiNastaveni: () => {},
    vykresliOsnovu: () => {}, vytvorKlaviaturu: () => {}, prepniOdpoved: () => {},
    requestAnimationFrame: (fn) => fn(), window: {scrollTo: () => {}},
  };
  const zobraz = nactiFunkci("zobrazObrazovku", kontext);
  zobraz("academy");
  assert.equal(ui.academyPanel.hidden, false);
  assert.equal(ui.homePanel.hidden, true);
  assert.equal(ui.practiceArea.hidden, true);
  zobraz("lesson");
  assert.equal(ui.lessonPanel.hidden, false);
  zobraz("play");
  assert.equal(ui.practiceArea.hidden, false);
  assert.equal(ui.inputCard.hidden, false);
  assert.equal(ui.lessonPanel.hidden, true);
  zobraz("lesson");
  assert.equal(kontext.bezi, false);
  assert.equal(kontext.spusteno, false);
  assert.equal(zastavenychZvuku, 1);
  zobraz("home");
  assert.equal(ui.back.hidden, true);
  assert.equal(ui.practiceArea.hidden, true);
});
