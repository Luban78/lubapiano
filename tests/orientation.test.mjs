import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const zdroj = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
function funkce(jmeno, context = {}) {
  const podpis = jmeno === "nastavOrientaci" ? `async function ${jmeno}(` : `function ${jmeno}(`;
  const zacatek = zdroj.indexOf(podpis);
  const konec = zdroj.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `${jmeno} nenalezena`);
  return vm.runInNewContext(`(${zdroj.slice(zacatek, konec)})`, context);
}

test("tlačítko nabídne otočení podle aktuální orientace telefonu", () => {
  const cilOtoceni = funkce("cilOtoceni");
  assert.equal(cilOtoceni(390, 840), "landscape");
  assert.equal(cilOtoceni(840, 390), "portrait");
});

test("Fullscreen při prvním dotyku se připraví jen pro mobilní PWA nebo lokální náhled", () => {
  const rezimy = new Set(["(pointer: coarse)", "(display-mode: standalone)"]);
  const window = {innerWidth: 390, innerHeight: 840, matchMedia: (q) => ({matches: rezimy.has(q)})};
  const jePwa = funkce("jeMobilniPwaNeboNahled", {window, navigator: {}, location: {hostname: "piano.example"}});
  assert.equal(jePwa(), true);
  rezimy.delete("(display-mode: standalone)");
  assert.equal(jePwa(), false, "na běžném webu se fullscreen nevynucuje");
  const jeNahled = funkce("jeMobilniPwaNeboNahled", {window, navigator: {}, location: {hostname: "localhost"}});
  assert.equal(jeNahled(), true, "SPCK náhled v telefonu dostane stejnou opravu");
  window.innerWidth = 840;
  window.innerHeight = 390;
  assert.equal(jeNahled(), false, "běžný landscape není důvod žádat fullscreen");
});

test("Starší standalone PWA požádá o fullscreen při prvním dotyku, nikoli na pozadí", () => {
  let spusteno = 0;
  const udalosti = [];
  const document = {
    fullscreenElement: null,
    documentElement: {requestFullscreen: () => {spusteno += 1; return Promise.resolve();}},
    addEventListener: (jmeno, handler, volby) => udalosti.push({jmeno, handler, volby}),
  };
  const priprav = funkce("pripravFullscreenPwa", {
    document, jeMobilniPwaNeboNahled: () => true,
    window: {matchMedia: () => ({matches: false})},
  });
  assert.equal(priprav(), true);
  assert.equal(spusteno, 0, "při loadu se Fullscreen API nesmí volat bez gestu");
  assert.equal(udalosti[0].jmeno, "pointerdown");
  assert.equal(udalosti[0].volby.once, true);
  udalosti[0].handler({target: {closest: () => false}});
  assert.equal(spusteno, 1);
});

test("automatické soustředění funguje i na širokém telefonu", () => {
  const kompaktni = funkce("jeKompaktniDisplej");
  assert.equal(kompaktni(390, 840), true);
  assert.equal(kompaktni(900, 400), true);
  assert.equal(kompaktni(1200, 800), false);
});

test("landscape má osnovu nad klaviaturou přes celou šířku", () => {
  assert.match(css, /\(orientation: landscape\) and \(max-height: 650px\)/);
  assert.match(css, /\.app-shell\.focus main \{ display: flex; flex-direction: column; align-items: stretch; gap: 4px;/);
  assert.match(css, /\.app-shell\.focus \.practice-area \{ position: relative; display: flex; flex: 1 1 auto; flex-direction: column; align-self: stretch; width: 100%;/);
  assert.match(css, /\.app-shell\.focus \.input-card \{ width: 100%; flex: 0 0 auto;/);
  assert.match(css, /\.app-shell\.focus \.virtual-keyboard \{ width: 100%;/);
  assert.match(css, /\.app-shell\.focus \.topbar \{ display: none; position: absolute;/);
  assert.match(css, /\.app-shell\.focus\.controls-open \.topbar \{ display: flex; \}/);
  assert.match(css, /\.app-shell\.focus \.feedback-row \{ display: none; \}/);
  assert.match(css, /\.app-shell\.focus \.virtual-keyboard \{ width: 100%; height: clamp\(110px, 37dvh, 240px\); \}/);
  assert.match(css, /\.app-shell\.focus \.score-controls-button \{ display: block;/);
  assert.doesNotMatch(css, /\.app-shell\.focus \.practice-area \{ display: contents; \}/);
  assert.match(css, /\.app-shell\.focus \.update-notice \{ display: none; \}/);
});

test("připojené MIDI uvolní místo osnově a zavření výsledku opustí soustředění", () => {
  assert.match(css, /\.app-shell\.midi-ready \.input-card \{ display: none; \}/);
  assert.match(zdroj, /ui\.shell\.classList\.add\("midi-ready"\)/);
  assert.match(zdroj, /ui\.shell\.classList\.remove\("midi-ready"\)/);
  assert.match(zdroj, /ui\.resultClose\.addEventListener\("click", \(\) => \{[\s\S]*?if \(ui\.shell\.classList\.contains\("focus"\)\) nastavSoustredeni\(false\)/);
});

test("tempo i ovládání se na šířku přesune nahoru, po návratu zpět", () => {
  const tempo = {parentElement: null};
  const play = {parentElement: null};
  const topActions = {prepend: (node) => { node.parentElement = topActions; }};
  const headingRight = {append: (node) => { node.parentElement = headingRight; }};
  const practiceArea = {append: (node) => { node.parentElement = practiceArea; }};
  tempo.parentElement = headingRight;
  play.parentElement = practiceArea;
  const window = {innerWidth: 900, innerHeight: 400};
  const preloz = funkce("prelozTempo", {
    ui: {quickTempo: tempo, playActions: play, topActions, practiceHeadingRight: headingRight, practiceArea, shell: {classList: {contains: () => true}}},
    window,
    jeLandscapeSoustredeni: () => window.innerWidth >= 560 && window.innerWidth > window.innerHeight && window.innerHeight <= 650,
  });
  preloz();
  assert.equal(tempo.parentElement, topActions);
  assert.equal(play.parentElement, topActions);
  window.innerWidth = 390;
  window.innerHeight = 820;
  preloz();
  assert.equal(tempo.parentElement, headingRight);
  assert.equal(play.parentElement, practiceArea);
});

test("klepnutí do osnovy otevře ovládání a bezpečně pozastaví pohyb", () => {
  const tridy = new Set(["focus"]);
  const atributy = {};
  const context = {
    ui: {
      shell: {classList: {
        contains: (jmeno) => tridy.has(jmeno),
        toggle: (jmeno, zapnout) => { if (zapnout) tridy.add(jmeno); else tridy.delete(jmeno); },
      }},
      scoreControlsButton: {setAttribute: (jmeno, hodnota) => { atributy[jmeno] = hodnota; }},
      start: {dataset: {}},
      pause: {dataset: {}, textContent: "Pokračovat"},
    },
    volba: {mode: "moving"}, lekceRezim: "practice",
    jeLandscapeSoustredeni: () => true,
    bezi: true, rucnePozastaveno: false, spusteno: true,
    hotovo: false, cekamNaOpravu: false, panelPozastavilHru: false,
  };
  context.pauza = () => {
    context.rucnePozastaveno = !context.rucnePozastaveno;
    context.bezi = !context.rucnePozastaveno;
  };
  const panel = funkce("nastavPanelSoustredeni", context);
  panel(true);
  assert.equal(tridy.has("controls-open"), true);
  assert.equal(context.bezi, false);
  assert.equal(atributy["aria-expanded"], "true");
  assert.equal(context.ui.pause.dataset.panelText, "▶ Pokračovat");
  panel(false);
  assert.equal(tridy.has("controls-open"), false);
  assert.equal(context.bezi, true);
  assert.equal(atributy["aria-expanded"], "false");
});

test("ručně pozastavené cvičení se při zavření panelu nerozběhne samo", () => {
  const context = {
    ui: {shell: {classList: {contains: () => false, toggle: () => {}}}, scoreControlsButton: {setAttribute: () => {}}, start: {dataset: {}}, pause: {dataset: {}, textContent: "Pokračovat"}},
    volba: {mode: "moving"}, lekceRezim: "practice", jeLandscapeSoustredeni: () => true,
    bezi: false, rucnePozastaveno: true, spusteno: true,
    hotovo: false, cekamNaOpravu: false, panelPozastavilHru: false,
    pauza: () => { throw Error("Ruční pauza se nesmí automaticky zrušit"); },
  };
  const panel = funkce("nastavPanelSoustredeni", context);
  panel(true);
  panel(false);
  assert.equal(context.bezi, false);
});

test("Návrh C sjednotí panel rytmu i not: otočení, zavření a stejně vysoká tlačítka", () => {
  assert.match(html, /id="focusPanelClose"[^>]*aria-label="Zavřít ovládací panel/);
  assert.match(zdroj, /ui\.focusPanelClose\.addEventListener\("click", \(\) => nastavPanelSoustredeni\(false\)\)/);
  const panel = css.split("/* Návrh C:")[1]?.split("/* Návrh D1:")[0];
  assert.ok(panel, "Návrh C musí mít samostatná pravidla");
  assert.match(panel, /@media \(orientation: landscape\) and \(min-width: 560px\) and \(max-height: 650px\)/);
  assert.match(panel, /\.app-shell\.focus\.controls-open \.topbar \{[\s\S]*?background: #0b303e;/);
  assert.match(panel, /\.app-shell\.focus\.controls-open \.top-actions #rotateButton \{\s*order: 0;[\s\S]*?display: block;[\s\S]*?min-height: 44px;/);
  assert.match(panel, /\.app-shell\.focus\.controls-open \.top-actions \.play-actions \{\s*order: 1;/);
  assert.match(panel, /\.app-shell\.focus\.controls-open \.topbar \.quick-tempo \{\s*order: 2;/);
  assert.match(panel, /\.app-shell\.focus\.controls-open \.top-actions \.focus-panel-close \{\s*order: 3;\s*display: block;[\s\S]*?min-height: 44px;/);
  assert.match(panel, /\.app-shell\.focus\.controls-open \.feedback-row \{\s*display: none;/);
  assert.doesNotMatch(css, /\.app-shell\.focus\.controls-open \.feedback-row \{ display: flex;/);
  assert.doesNotMatch(panel, /:not\(\.rhythm-mode\)/, "Stejný panel se použije pro rytmus i čtení not");
  assert.match(panel, /\.play-actions button::after \{\s*content: attr\(data-panel-text\);/);
  assert.match(panel, /\.play-actions button:disabled \{\s*display: none;/);
  assert.doesNotMatch(panel, /\.virtual-keyboard|\.piano-key|\.music-sheet|\.rhythm-beats/);
});

test("Návrh D1 skryje jen noty, nikoliv osnovu a klíče, bez další hlášky", () => {
  const zakryti = css.split("/* Návrh D1:")[1]?.split("/* Návrh D2:")[0];
  assert.ok(zakryti, "D1 musí být samostatná úprava panelu");
  assert.match(zakryti, /@media \(orientation: landscape\) and \(min-width: 560px\) and \(max-height: 650px\)/);
  assert.match(zakryti, /\.app-shell\.focus\.controls-open \.topbar \{\s*border: 2px solid #7ce5ed;/);
  assert.match(zdroj, /const skupinaNot = svg\("g", \{class: "score-notes"\}\);/);
  assert.match(zakryti, /\.app-shell\.focus\.controls-open \.music-sheet \.score-notes,\s*\.app-shell\.focus\.controls-open \.music-sheet \.rhythm-note \{\s*display: none !important;/);
  assert.doesNotMatch(zakryti, /visibility: hidden|\.sheet-holder|\.score-card::after|Noty jsou skryté/);
  const vykresli = zdroj.split("function vykresliOsnovu() {")[1].split("\n}")[0];
  assert.match(vykresli, /ui\.svg\.append\(podklad\);\s*const skupinaNot = svg/,
    "Osnovy a klíče zůstávají samostatně vykreslené před notami");
  assert.doesNotMatch(zakryti, /\.virtual-keyboard|\.piano-key|\.input-card|\.rhythm-controls-row|\.duration-guide/);
});

test("otočení vyžádá fullscreen v náhledu, ale ne v již fullscreen PWA", async () => {
  const volani = [];
  const rezimy = new Set();
  const window = {matchMedia: (dotaz) => ({matches: rezimy.has(dotaz)})};
  const document = {
    fullscreenElement: null,
    documentElement: {requestFullscreen: async () => {
      volani.push("fullscreen");
      document.fullscreenElement = {};
    }},
  };
  const stav = {orientation: "auto"};
  const nastav = funkce("nastavOrientaci", {
    screen: {orientation: {lock: async (orientace) => volani.push(`lock:${orientace}`), unlock: () => {}}},
    document,
    window,
    volba: stav,
    bezi: false,
    fullscreenKvuliOtoceni: false,
    vyberTlacitko: () => {},
    zpetnaVazba: () => {},
    aktualizujTlacitkoOtoceni: () => {},
    requestAnimationFrame: (fn) => fn(),
    vykresliOsnovu: () => {},
    vytvorKlaviaturu: () => {},
    prepniOdpoved: () => {},
    ui: {shell: {classList: {contains: () => false}}},
  });
  await nastav("landscape", true);
  assert.deepEqual(volani, ["fullscreen", "lock:landscape"]);
  assert.equal(stav.orientation, "landscape");

  rezimy.add("(display-mode: fullscreen)");
  document.fullscreenElement = null;
  volani.length = 0;
  await nastav("portrait", true);
  assert.deepEqual(volani, ["lock:portrait"], "nainstalovaná fullscreen PWA nesmí znovu spouštět systémové upozornění");
  assert.equal(stav.orientation, "portrait");
});

test("zamítnuté otočení vrátí aplikaci z fullscreen a neschová chybu", async () => {
  let zprava = "";
  let ukonceno = false;
  const document = {
    fullscreenElement: null,
    documentElement: {requestFullscreen: async () => { document.fullscreenElement = {}; }},
    exitFullscreen: async () => { ukonceno = true; document.fullscreenElement = null; },
  };
  const stav = {orientation: "auto"};
  const nastav = funkce("nastavOrientaci", {
    screen: {orientation: {lock: async () => { throw new Error("denied"); }, unlock: () => {}}},
    document,
    window: {matchMedia: () => ({matches: false})},
    volba: stav,
    bezi: false,
    fullscreenKvuliOtoceni: false,
    vyberTlacitko: () => {},
    zpetnaVazba: (text) => { zprava = text; },
    aktualizujTlacitkoOtoceni: () => {},
    requestAnimationFrame: (fn) => fn(),
    vykresliOsnovu: () => {},
    vytvorKlaviaturu: () => {},
    prepniOdpoved: () => {},
    ui: {shell: {classList: {contains: () => false}}},
  });
  await nastav("landscape", true);
  assert.equal(ukonceno, true);
  assert.match(zprava, /nepovolil/i);
  assert.equal(stav.orientation, "auto");
});

test("Společné tlačítko Zavřít ve stupnicích nezasahuje do stavu běžného cvičení",()=>{
 let zavreno=0;
 const panel=funkce("nastavPanelSoustredeni",{
  aktualniObrazovka:"scales",
  ui:{scalesPanel:{firstElementChild:{zavriMenuStupnic(){zavreno++;}}}}
 });
 panel(false,false);assert.equal(zavreno,0,"resize obsluhuje studovna");
 panel(false);assert.equal(zavreno,1);
 panel(true);assert.equal(zavreno,1);
});
