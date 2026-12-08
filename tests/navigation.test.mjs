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

test("Domů na šířku používá schválené rozložení bez uvítacího sloganu", () => {
  assert.doesNotMatch(html, /Každý den o notu dál|Co si dnes spolu zahrajeme\?/);
  assert.match(html, /id="homeRecentAdvice"/);
  assert.match(html, /id="homeRecentMeta"/);
  assert.match(js, /ui\.homeRecentAdvice\.textContent = zvolena\.rada/);
  assert.match(css, /grid-template-areas:\s*"choices continue"\s*"progress continue";/);
  assert.match(css, /grid-template-rows: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.app-shell\[data-screen="home"\] \.home-choice-caption \{ display: none; \}/);
});

test("Domov ukazuje skutečnou radu a stav poslední lekce", () => {
  const ui = {
    homeRecentTitle: {textContent: ""}, homeRecentAdvice: {textContent: ""},
    homeRecentMeta: {textContent: ""}, homeAcademyProgress: {textContent: ""},
  };
  const vyberLekce = nactiFunkci("vykresliDomov", {
    ui, lekceProPokracovani: () => 3,
    LEKCE: [{}, {}, {}, {nazev: "Noty pod osnovou", rada: "Poznáš C4 na pomocné lince."}],
    postupAkademie: {zkousky: [2, 2, 2, 2]},
  });
  vyberLekce();
  assert.equal(ui.homeRecentTitle.textContent, "Lekce 4: Noty pod osnovou");
  assert.equal(ui.homeRecentAdvice.textContent, "Poznáš C4 na pomocné lince.");
  assert.equal(ui.homeRecentMeta.textContent, "✓ Zvládnuto");
  assert.equal(ui.homeAcademyProgress.textContent, "4 / 4 lekcí");
  const sNepovinnou = nactiFunkci("vykresliDomov", {
    ui, lekceProPokracovani: () => 3,
    LEKCE: [{}, {nepovinna:true}, {}, {nazev:"Noty pod osnovou", rada:"Poznáš C4 na pomocné lince."}],
    postupAkademie: {zkousky:[2,0,2,2]},
  });
  sNepovinnou();
  assert.equal(ui.homeAcademyProgress.textContent, "3 / 3 hlavních");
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

test("Nastavení A na šířku drží stabilní čtyři sekce a jediný pravý panel", () => {
  for (const id of ["settingsExercise", "settingsSound", "settingsMidi", "settingsDisplay"]) {
    assert.equal((html.match(new RegExp(`id="${id}"`, "g")) || []).length, 1);
  }
  assert.match(css, /\.settings-sections \{[\s\S]*?grid-template-columns: var\(--settings-nav\) minmax\(0, 1fr\);/);
  assert.match(css, /\.settings-sections > \.settings-group > \.settings-group-content \{[\s\S]*?position: absolute;[\s\S]*?overflow-y: auto;/);
  assert.match(css, /\.settings-panel-title, \.settings-tempo-steps, \.settings-panel-academy \{ display: none; \}/, "portrait ponechá původní accordion");
  assert.match(js, /if \(!jeLandscapeNastaveni\(\)\) return;\s*event\.preventDefault\(\);/);

  const krajni = nactiFunkci("jeLandscapeNastaveni", {window: {innerWidth: 768, innerHeight: 345}});
  assert.equal(krajni(), true);
  const vyska = nactiFunkci("jeLandscapeNastaveni", {window: {innerWidth: 390, innerHeight: 844}});
  assert.equal(vyska(), false);

  const sekce = ["settingsExercise", "settingsSound", "settingsMidi", "settingsDisplay"].map((id) => ({id, open: false}));
  const vyber = nactiFunkci("vyberSekciNastaveni", {ui: {settingsOverlay: {querySelectorAll: () => sekce}}});
  vyber(sekce[0]);
  assert.deepEqual(sekce.filter((x) => x.open).map((x) => x.id), ["settingsExercise"]);
  vyber(sekce[2]);
  vyber(sekce[2]);
  assert.deepEqual(sekce.filter((x) => x.open).map((x) => x.id), ["settingsMidi"], "opětovná volba aktivní sekce ji nesbalí");
});

test("Cvičení Akademie na šířku má tři krátké řádky bez zmenšení ovládání", () => {
  assert.match(html, /class="academy-short-label">Režim<\/span>/);
  assert.match(html, /class="academy-short-label">Tempo<\/span>/);
  assert.match(html, /class="academy-short-label">Odpověď<\/span>/);
  assert.match(html, /class="academy-long-label">Jak se noty pohybují:<\/span>/);
  assert.match(html, /class="academy-long-label">Na mobilu odpovídat:<\/span>/);
  assert.match(html, /data-academy-mode="still"/);
  assert.match(html, /data-academy-mode="moving"/);
  assert.match(html, /data-academy-answer="keyboard"/);
  assert.match(html, /data-academy-answer="names"/);
  const compact = css.split("/* Akademie: tři kompaktní vodorovné řádky")[1];
  assert.ok(compact, "Schválené kompaktní řádky Akademie jsou přítomné");
  assert.match(compact, /\.settings-overlay\.settings-academy #academySettings > \.academy-motion,[\s\S]*?grid-template-columns: minmax\(90px, \.27fr\) minmax\(0, \.73fr\);/);
  assert.match(compact, /\.settings-overlay\.settings-academy #academySettings \.academy-mode-detail \{ display: none; \}/);
  assert.match(compact, /\.settings-overlay\.settings-academy #academySettings \.segment \{ min-height: 44px;/);
  assert.match(css, /\.academy-short-label \{ display: none; \}/, "portrait zachovává původní plné popisky");
});

test("Bez spodní hlášky, Akademie vyplňuje obrazovku a otočení je dostupné i na Domů", () => {
  assert.doesNotMatch(html, /<footer\b/i);
  assert.match(css, /\.app-shell\[data-screen="academy"\] \{ height: 100dvh;/);
  assert.match(css, /\.app-shell\[data-screen="academy"\] \.academy-lessons \{ flex: 1; max-height: none;/);
  assert.ok(html.indexOf('id="rotateButton"') < html.indexOf('id="settingsButton"'));
  assert.doesNotMatch(html.match(/<button id="rotateButton"[^>]+>/)?.[0] || "", /\shidden\b/);
  assert.match(js, /ui\.rotate\.hidden = false/);
});

test("Bez velkých obalů, ale s kartami u kapitol a rozbalovacích voleb", () => {
  assert.match(css, /\.app-shell\[data-screen="academy"\] #academyPanel,[\s\S]*?border: 0; border-radius: 0; background: transparent;/);
  assert.match(css, /\.academy-chapter \{ border: 1px solid #306675; border-radius: 13px; background: #0b3441; \}/);
  assert.match(css, /\.free-summary > \.free-setting \{[^}]*border: 1px solid #376e7a; border-radius: 13px; background: #0a2e3a;/);
  assert.match(css, /\.free-setting-toggle\[aria-expanded="true"\] \{ background: #154453; \}/);
  assert.match(css, /\.settings-dialog \{ border: 0; border-radius: 0; padding: 0; background: transparent; box-shadow: none; \}/);
  assert.match(css, /\.settings-group \{ border: 1px solid #326b79;/);
  assert.match(css, /\.home-choice \{ border-radius: 18px; border-color: var\(--line\);/);
});

test("Na šířku jsou běžné obrazovky kompaktní, herní soustředění zůstává oddělené", () => {
  const rozlozeni = css.split("/* 0.1.8.3: menu na šířku")[1];
  assert.ok(rozlozeni, "Chybí samostatná pravidla landscape");
  assert.match(rozlozeni, /@media \(orientation: landscape\) and \(min-width: 600px\) and \(max-height: 650px\)/);
  assert.match(rozlozeni, /\.app-shell\[data-screen="home"\] \.home-panel \{[\s\S]*?grid-template-areas:/);
  assert.match(rozlozeni, /\.app-shell\[data-screen="home"\] \.home-continue \.primary-button \{[\s\S]*?width: 100%;/);
  assert.match(rozlozeni, /\.app-shell\[data-screen="academy"\] \.academy-lessons \{[\s\S]*?grid-column: 1;[\s\S]*?display: flex;[\s\S]*?overflow-y: auto;/);
  assert.match(rozlozeni, /\.app-shell\[data-screen="free"\] \.free-summary \{[\s\S]*?grid-template-columns: minmax\(210px, \.37fr\) minmax\(0, \.63fr\);/);
  assert.match(rozlozeni, /\.app-shell\[data-screen="free"\] \.free-setting-options \{\s*position: static;[\s\S]*?grid-column: 2;[\s\S]*?overflow-y: auto;/);
  assert.match(rozlozeni, /\.app-shell\[data-screen="free"\] \.free-setting\[data-free-setting="answer"\] > \.free-setting-toggle \{ grid-column: 1; grid-row: 3; \}/);
  assert.match(rozlozeni, /\.app-shell\[data-screen="free"\] \.free-start \{[\s\S]*?justify-self: end;/);
  assert.match(rozlozeni, /\.app-shell\[data-screen="lesson"\] #lessonPanel \{[\s\S]*?grid-template-columns: minmax\(0, 1\.5fr\) minmax\(0, 1fr\);/);
  assert.match(rozlozeni, /\.app-shell\[data-screen="progress"\] #progressPanel \{[\s\S]*?grid-template-columns: minmax\(215px, \.37fr\) minmax\(0, \.63fr\);/);
  assert.match(rozlozeni, /\.app-shell\[data-screen="progress"\] \.progress-overview \{[\s\S]*?grid-row: 1 \/ 3;[\s\S]*?overflow-y: auto;/);
  assert.match(rozlozeni, /\.app-shell\[data-screen="progress"\] \.progress-lessons \{[\s\S]*?overflow-y: auto;/);
  // Další, samostatná sekce smí doplňovat jen rytmické lekce ve focus.
  const bezOpravyRytmu = rozlozeni.split("/* Rytmus používá již schválenou pevnou hrací plochu")[0];
  assert.doesNotMatch(bezOpravyRytmu, /\.app-shell\.focus/, "Původní herní soustředění neměníme");
});

test("Schválený návrh A detailu lekce využije šířku a ponechá funkční tlačítka", () => {
  assert.match(html, /id="lessonLandscapeTitle"/);
  assert.match(html, /id="lessonMasteryCompact"/);
  assert.match(html, /id="lessonTrainerRuns"/);
  assert.match(html, /id="lessonTrainerAccuracy"/);
  assert.match(html, /class="lesson-actions-row"[\s\S]*?id="lessonPractice"[\s\S]*?id="lessonExam"[\s\S]*?id="lessonSettingsButton"/);
  assert.match(css, /\.lesson-landscape-title, \.lesson-status-chip, \.lesson-trainer-metrics \{ display: none; \}/, "na výšku zůstává původní rozložení");
  assert.match(css, /\.app-shell\[data-screen="lesson"\] \.lesson-landscape-title \{[\s\S]*?display: block;/);
  assert.match(css, /\.app-shell\[data-screen="lesson"\] \.lesson-actions-row \{[\s\S]*?grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/);
  assert.match(css, /\.app-shell\[data-screen="lesson"\] \.academy-guide > p:not\(\.eyebrow\) \{[\s\S]*?font-size: clamp\(16px, 2\.1vw, 23px\)/);
});

test("Detail lekce ukazuje skutečný výsledek trenéra, nepředstírá 100 %", () => {
  const prvek = () => ({textContent: "", dataset: {}});
  const ui = {
    trainerSessions: prvek(), lessonTrainerRuns: prvek(), lessonTrainerAccuracy: prvek(),
    trainerAdvice: prvek(), trainerFocus: prvek(),
  };
  const data = {pocet: 4, posledni: {presnost: 75}};
  const vykresli = nactiFunkci("vykresliTrenera", {
    ui, zaznamyTrenera: {lekce: [data]}, vybranaLekce: 0, slabeNotyTrenera: () => [],
  });
  vykresli();
  assert.equal(ui.lessonTrainerRuns.textContent, "4");
  assert.equal(ui.lessonTrainerAccuracy.textContent, "75 %");
  assert.equal(ui.trainerSessions.textContent, "4 série");
  assert.equal(ui.trainerFocus.dataset.focusKind, "general");
  data.pocet = 0;
  data.posledni = null;
  vykresli();
  assert.equal(ui.lessonTrainerRuns.textContent, "0");
  assert.equal(ui.lessonTrainerAccuracy.textContent, "—");
});

test("Volný trénink zachová accordion na výšku, na šířku pevný pravý editor", () => {
  const prvky = new Map();
  for (const zaklad of ["freeClef", "freeMode", "freeAnswer"]) {
    prvky.set(`${zaklad}Options`, {hidden: true});
    prvky.set(`${zaklad}Toggle`, {values: {}, setAttribute(k, v) { this.values[k] = v; }});
  }
  const kontext = {
    VOLNA_POLE: {clef: "freeClef", mode: "freeMode", answer: "freeAnswer"},
    document: {getElementById: (id) => prvky.get(id)},
    window: {innerWidth: 375, innerHeight: 834},
    jeLandscapeVolnyTrenink: null,
  };
  kontext.jeLandscapeVolnyTrenink = nactiFunkci("jeLandscapeVolnyTrenink", kontext);
  const otevri = nactiFunkci("prepnoutVolnePole", kontext);
  const zavri = nactiFunkci("zavriVolnaPole", kontext);
  otevri("clef");
  assert.equal(prvky.get("freeClefOptions").hidden, false);
  assert.equal(prvky.get("freeModeOptions").hidden, true);
  otevri("answer");
  assert.equal(prvky.get("freeClefOptions").hidden, true);
  assert.equal(prvky.get("freeAnswerOptions").hidden, false);
  otevri("answer");
  assert.equal(prvky.get("freeAnswerOptions").hidden, true);
  otevri("mode");
  zavri();
  assert.equal(prvky.get("freeModeOptions").hidden, true);
  assert.equal(prvky.get("freeModeToggle").values["aria-expanded"], "false");
  kontext.window.innerWidth = 800;
  kontext.window.innerHeight = 360;
  assert.equal(kontext.jeLandscapeVolnyTrenink(), true);
  const vychozi = nactiFunkci("zajistiVolnePole", {...kontext, prepnoutVolnePole: otevri});
  vychozi();
  assert.equal(prvky.get("freeClefOptions").hidden, false, "na šířku se otevře výchozí nabídka");
  otevri("clef");
  assert.equal(prvky.get("freeClefOptions").hidden, false, "stejné tlačítko pravý editor nezavře");
  otevri("mode");
  vychozi();
  assert.equal(prvky.get("freeModeOptions").hidden, false, "přepnutí a změna orientace nesmějí resetovat výběr");
  assert.equal(prvky.get("freeClefOptions").hidden, true);
  for (const jmeno of ["freeClefToggle", "freeModeToggle", "freeAnswerToggle"]) assert.match(html, new RegExp(`id="${jmeno}"`));
  assert.match(html, /id="freeTempoMinus"/);
  assert.match(html, /id="freeTempoPlus"/);
  assert.match(html, /id="freeModeOptions" hidden>[\s\S]*?Režim a tempo/);
  assert.match(css, /\.free-option-title, \.free-choice-placeholder \{ display: none; \}/);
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

test("Hudební cesta zobrazuje skutečné dokončení, rekord a dostupnost lekcí", () => {
  const uzel = (tag) => ({
    tag, textContent: "", className: "", dataset: {}, disabled: false, children: [],
    attrs: {}, events: {},
    style: {values: {}, setProperty(k, v) { this.values[k] = v; }},
    append(...prvky) { this.children.push(...prvky); },
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(k, fn) { this.events[k] = fn; },
  });
  const kontejner = () => ({
    children: [], replaceChildren() { this.children = []; },
    append(prvek) { this.children.push(prvek); },
  });
  const ui = {progressOverview: kontejner(), progressLessons: kontejner()};
  const LEKCE = [
    {nazev: "První tři noty"}, {nazev: "O dvě výš"},
    {nazev: "Horní část osnovy"}, {nazev: "Noty pod osnovou"},
  ];
  const postupAkademie = {zkousky: [2, 0, 0, 2]};
  const otevrene = [];
  const kontext = {
    ui, LEKCE, postupAkademie, KAPITOLY: [{lekce: [0, 1, 2, 3]}],
    zaznamyTrenera: {lekce: [{pocet: 7}]},
    localStorage: {getItem: () => '{"best":88}'},
    document: {createElement: uzel},
    lekceOdemcena: (i) => i !== 2,
    prepniVyuku: (nazev) => otevrene.push(nazev),
    vyberLekci: (i) => otevrene.push(i),
  };
  const vykresli = nactiFunkci("vykresliPokrok", kontext);
  vykresli();
  const [kruh, serie, rekord] = ui.progressOverview.children;
  assert.equal(kruh.style.values["--progress-percent"], "50%");
  assert.equal(kruh.className, "progress-completion");
  assert.equal(kruh.children.at(-1).textContent, "Houslový klíč");
  assert.equal(serie.children[0].textContent, "7");
  assert.equal(rekord.children[0].textContent, "88 %");
  assert.deepEqual(ui.progressLessons.children.map((x) => x.dataset.progressState), ["done", "active", "locked", "done"]);
  assert.equal(ui.progressLessons.children[2].disabled, true);
  ui.progressLessons.children[0].events.click();
  assert.deepEqual(otevrene, ["academy", 0]);
  // Po přidání další kapitoly kruh vychází ze všech skutečně vydaných lekcí.
  LEKCE.push({nazev: "Pátá lekce"});
  postupAkademie.zkousky.push(0);
  vykresli();
  assert.equal(ui.progressOverview.children[0].style.values["--progress-percent"], "40%");
  assert.equal(ui.progressOverview.children[0].children.at(-1).textContent, "Akademie");
  LEKCE[1].nepovinna=true;postupAkademie.zkousky[1]=2;
  vykresli();
  assert.equal(ui.progressOverview.children[0].style.values["--progress-percent"],"50%");
  const radky=ui.progressLessons.children;
  assert.equal(radky[0].textContent,"Hlavní výuka");
  assert.equal(radky[5].textContent,"Bonusové výzvy · 1/1");
  assert.match(radky[6].children[0].textContent,/Lekce 2:/);
  assert.equal(radky[6].dataset.progressState,"done");
});

test("Při navigaci není vidět hra a opuštěný pohyb se zastaví", () => {
  const nazvy = ["home", "academy", "lesson", "free", "play", "progress", "scales"];
  const uzel = () => ({hidden: true});
  const ui = {
    homePanel: uzel(), academyPanel: uzel(), lessonPanel: uzel(), freePanel: uzel(),
    progressPanel: uzel(), practiceArea: uzel(), inputCard: uzel(), scalesPanel: {hidden:true, firstElementChild:null, append(x){this.firstElementChild=x;},replaceChildren(x){this.firstElementChild=x;},setAttribute(k,v){this[k]=v;}},
    back: uzel(), pageHeading: {hidden: true, textContent: ""},
    rotate: uzel(), focus: uzel(),
    shell: {dataset: {}, classList: {contains: () => false}},
  };
  let zastavenychZvuku = 0;
  let ulozenychPreruseni = 0;
  let zrusenyCasovac = null;
  const kontext = {
    OBRAZOVKY: nazvy,
    NAZVY_OBRAZOVEK: {home: "", academy: "Akademie", lesson: "Lekce", free: "Volný", play: "Hra", progress: "Pokrok", scales:"Stupnice"},
    ui, aktualniObrazovka: "home", bezi: true, spusteno: true,
    casovacVysledku: null,
    clearTimeout: (id) => { zrusenyCasovac = id; },
    akademieAktivni: false, hotovo: false,
    ulozChybyPrerusenehoCviceni: () => { ulozenychPreruseni += 1; },
    uvolniVsechnyZvuky: () => { zastavenychZvuku += 1; },
    vykresliDomov: () => {}, vykresliPokrok: () => {}, aktualizujShrnutiNastaveni: () => {},
    zavriVolnaPole: () => {}, zajistiVolnePole: () => {},
    vytvorVyukuStupnic: (akordy) => ({akordy,ukonciStudovnu(){this.ukonceno=true;}}),
    vytvorVyukuVyrazu: () => ({vyraz:true,ukonciStudovnu(){this.ukonceno=true;}}),
    vykresliOsnovu: () => {}, vytvorKlaviaturu: () => {}, prepniOdpoved: () => {},
    requestAnimationFrame: (fn) => fn(), window: {scrollTo: () => {}},
  };
  const zobraz = nactiFunkci("zobrazObrazovku", kontext);
  zobraz("academy");
  assert.equal(ui.academyPanel.hidden, false);
  assert.equal(ui.homePanel.hidden, true);
  assert.equal(ui.practiceArea.hidden, true);
  zobraz("scales");
  assert.equal(ui.scalesPanel.hidden,false);
  assert.equal(ui.academyPanel.hidden,true);
  const studovna=ui.scalesPanel.firstElementChild;
  assert.ok(studovna);
  zobraz("academy");
  assert.equal(studovna.ukonceno,true);
  assert.equal(ui.scalesPanel.hidden,true);
  zobraz("scales");
  assert.equal(ui.scalesPanel.firstElementChild,studovna);
  zobraz("scales","akordy");
  const akordy=ui.scalesPanel.firstElementChild;
  assert.notEqual(akordy,studovna);assert.equal(akordy.akordy,true);assert.match(ui.pageHeading.textContent,/Akordy/);
  zobraz("academy");assert.equal(akordy.ukonceno,true);
  zobraz("scales");assert.equal(ui.scalesPanel.firstElementChild,studovna);
  zobraz("scales","akordy");assert.equal(ui.scalesPanel.firstElementChild,akordy);
  zobraz("scales","vyraz");const vyraz=ui.scalesPanel.firstElementChild;
  assert.equal(vyraz.vyraz,true);assert.equal(akordy.ukonceno,true);assert.match(ui.pageHeading.textContent,/výraz/);
  zobraz("academy");assert.equal(vyraz.ukonceno,true);
  zobraz("scales","vyraz");assert.equal(ui.scalesPanel.firstElementChild,vyraz);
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
  assert.equal(ulozenychPreruseni, 0, "Volný trénink neukládá chyby do Akademie");
  zobraz("play");
  kontext.akademieAktivni = true;
  kontext.spusteno = true;
  zobraz("lesson");
  assert.equal(ulozenychPreruseni, 1, "předčasný odchod z Akademie uchová chyby");
  zobraz("play");
  kontext.spusteno = true;
  kontext.hotovo = true;
  kontext.casovacVysledku = 42;
  zobraz("lesson");
  assert.equal(ulozenychPreruseni, 1, "hotový výsledek se nesmí znovu ukládat");
  assert.equal(zrusenyCasovac, 42, "odchod před výsledkem zruší čekající otevření modalu");
  assert.equal(kontext.casovacVysledku, null);
  zobraz("home");
  assert.equal(ui.back.hidden, true);
  assert.equal(ui.practiceArea.hidden, true);
});

test("Systémové Zpět v PWA neukončí aplikaci bez potvrzení a respektuje dialogy", () => {
  assert.match(html, /id="exitOverlay"/);
  assert.match(html, /id="exitStay"/);
  assert.match(html, /id="exitConfirm"/);
  assert.match(html, /Ukončit LubaPiano\?/);
  const akce = [];
  const ui = {
    exitOverlay: {hidden: true}, resultOverlay: {hidden: true}, settingsOverlay: {hidden: true},
    resultClose: {click: () => akce.push("vysledek")},
  };
  const kontext = {
    ui, aktualniObrazovka: "home",
    otevriPotvrzeniUkonceni: () => akce.push("potvrzeni"),
    zavriPotvrzeniUkonceni: () => akce.push("zustat"),
    zavriNastaveni: () => akce.push("nastaveni"),
    jdiZpet: () => akce.push("obrazovka"),
  };
  const proved = nactiFunkci("zpracujSystemoveZpet", kontext);
  ui.settingsOverlay.hidden = false;
  proved();
  ui.settingsOverlay.hidden = true;
  ui.resultOverlay.hidden = false;
  proved();
  ui.resultOverlay.hidden = true;
  kontext.aktualniObrazovka = "academy";
  proved();
  kontext.aktualniObrazovka = "home";
  proved();
  ui.exitOverlay.hidden = false;
  proved();
  assert.deepEqual(akce, ["nastaveni", "vysledek", "obrazovka", "potvrzeni", "zustat"]);
});

test("Ochrana historie se při návratu obnovuje, při potvrzeném ukončení už ne", () => {
  let popstate;
  let vlozeno = 0;
  let zpet = 0;
  let zavreno = 0;
  let udalosti = 0;
  const historie = {
    state: null,
    pushState(stav) { vlozeno += 1; this.state = stav; },
    back() { zpet += 1; },
  };
  const kontext = {
    window: {
      history: historie,
      addEventListener: (jmeno, handler) => { if (jmeno === "popstate") popstate = handler; },
      close: () => { zavreno += 1; },
    },
    potvrdilUkonceni: false,
    zpracujSystemoveZpet: () => { udalosti += 1; },
  };
  const registruj = nactiFunkci("zachytSystemoveZpet", kontext);
  registruj();
  assert.equal(vlozeno, 1);
  assert.equal(historie.state.lubapianoSystemBack, true);
  popstate();
  assert.equal(vlozeno, 2, "po systémovém Zpět zůstává PWA chráněná");
  assert.equal(udalosti, 1);
  kontext.potvrdilUkonceni = true;
  popstate();
  assert.equal(vlozeno, 2, "po potvrzení se nový ochranný záznam nevytvoří");
  assert.equal(zpet, 1);
  assert.equal(zavreno, 1);
  assert.equal(udalosti, 1);
});

test("Ukončit vyžaduje výslovné potvrzení a spustí odchod teprve po něm", () => {
  let zpet = 0;
  let zavreniDialogu = 0;
  const kontext = {
    potvrdilUkonceni: false,
    zavriPotvrzeniUkonceni: () => { zavreniDialogu += 1; },
    window: {history: {back: () => { zpet += 1; }}},
  };
  const potvrdit = nactiFunkci("potvrditUkonceni", kontext);
  assert.equal(kontext.potvrdilUkonceni, false);
  assert.equal(zpet, 0);
  potvrdit();
  assert.equal(kontext.potvrdilUkonceni, true);
  assert.equal(zavreniDialogu, 1);
  assert.equal(zpet, 1);
});

test("Zpět ze Stupnic vrací do Akademie, nikoli Domů",()=>{
 const akce=[];
 nactiFunkci("jdiZpet",{ui:{settingsOverlay:{hidden:true}},aktualniObrazovka:"scales",zobrazObrazovku:x=>akce.push(x)})();
 assert.deepEqual(akce,["academy"]);
 assert.match(html,/id="scalesPanel"/);
 assert.match(css,/\.app-shell\[data-screen="scales"\] main\{[^}]*overflow-y:auto/);
});
