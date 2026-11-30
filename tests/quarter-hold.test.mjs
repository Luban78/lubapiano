import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");

function funkce(jmeno, kontext = {}) {
  const start = js.indexOf(`function ${jmeno}(`);
  const end = js.indexOf("\n}", start) + 2;
  assert.ok(start >= 0 && end > start, `Chybí funkce ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(start, end)})`, kontext);
}

function priprav(rezim = "practice", pocetDob = 1) {
  const cviceni = Array.from({length: 10}, (_, i) => ({midi: 64, stav: null,
    delkaDoby: pocetDob, zacatekNoty: i, odchylkaDelky: null}));
  const stav = {typ: "run", zacatek: 0, posledniTik: -1};
  let ted = 0;
  let dokonceni = 0;
  const zpravy = [];
  const debug = [];
  const ctx = {
    cviceni, rytmusStav: stav, index: 0, bezi: true, hotovo: false, rucnePozastaveno: false,
    jeLekceDrzeni: () => true, pocetDobDrzeni: () => pocetDob, lekceRezim: rezim,
    RYTMUS_TEMPO: 60, RYTMUS_ROZBEH: 4,
    DELKA_TOLERANCE_MS: 320, DELKA_TOLERANCE_TRENING_MS: 450,
    formatDebugMs: funkce("formatDebugMs"), posledniMereniDrzeni: null,
    zapisDebug: (typ, popis) => debug.push(`${typ}: ${popis}`),
    performance: {now: () => ted}, zpetnaVazba: (zprava) => zpravy.push(zprava),
    zmenaStatistik: () => {}, aktualizujVoditkoDelky: () => {},
    konciCviceni: () => { dokonceni += 1; },
  };
  ctx.toleranceDelky = funkce("toleranceDelky", {lekceRezim: rezim,
    DELKA_TOLERANCE_MS: 320, DELKA_TOLERANCE_TRENING_MS: 450});
  return {ctx, stav, cviceni, zpravy, debug,
    stisk: funkce("odpovezNaDelkuZacatek", ctx),
    pust: funkce("odpovezNaDelkuKonec", ctx),
    nastav: (cas) => {ted = cas;},
    dokonceni: () => dokonceni};
}

test("Zachováme 12 předchozích lekcí a navážeme půlovou notou po čtvrťové", () => {
  const a = js.indexOf("const LEKCE = [");
  const b = js.indexOf("\n];", a) + 3;
  const lekce = vm.runInNewContext(`${js.slice(a, b)}\nLEKCE`);
  assert.equal(lekce.length, 14);
  assert.equal(lekce[11].nazev, "Co je doba?");
  assert.equal(lekce[11].typ, "pulse");
  assert.equal(lekce[12].nazev, "Čtvrťová nota");
  assert.equal(lekce[12].krok, "quarter-only");
  assert.equal(lekce[13].nazev, "Půlová nota");
  assert.equal(lekce[13].krok, "half-only");
  const generator = funkce("vygenerujCviceni", {
    jeLekceDrzeni: () => true, pocetDobDrzeni: () => 1, CELKEM_DRZENI: 10,
  });
  const serie = generator();
  assert.equal(serie.length, 10);
  assert.ok(serie.every((nota) => nota.delkaDoby === 1 && nota.stav === null));
});

test("Lekce 14 vytváří deset dvoudobých půlových not a zachová rytmickou kapitolu", () => {
  const generator = funkce("vygenerujCviceni", {
    jeLekceDrzeni: () => true, pocetDobDrzeni: () => 2, CELKEM_DRZENI: 10,
  });
  const serie = generator();
  assert.equal(serie.length, 10);
  assert.ok(serie.every((nota) => nota.delkaDoby === 2 && nota.stav === null));
  assert.match(js, /lekce: \[11, 12, 13\]/);
  assert.match(css, /\.rhythm-note\.is-half \.rhythm-note-head/);
});

test("Půlová má prázdnou hlavičku a vodítko se značkou jedné ze dvou dob", () => {
  const uzly = [];
  const vytvor = (tag, attrs = {}, text = "") => ({tag, attrs, text, children: [],
    append(...potomci) {this.children.push(...potomci);}});
  const osnova = {getBoundingClientRect: () => ({width: 390, height: 138}),
    setAttribute: () => {}, replaceChildren: () => {uzly.length = 0;}, append: (u) => uzly.push(u)};
  const kresli = funkce("vykresliOsnovuRytmu", {ui: {svg: osnova}, svg: vytvor,
    jeLekceDelek: () => true, jeLekceDrzeni: () => true, pocetDobDrzeni: () => 2, index: 0});
  kresli();
  assert.equal(uzly.filter((u) => u.attrs.class === "rhythm-note is-half").length, 1);
  const tridy = new Set();
  const rytmickeZnacky = new Set();
  const voditko = {hidden: false, classList: {toggle: (trida, ano) => ano ? tridy.add(trida) : tridy.delete(trida)}};
  const ui = {durationGuide: voditko, durationGuideMid: {hidden: true}, durationGuideLabel: {textContent: ""},
    durationGuideClock: {hidden: true, textContent: ""},
    durationGuideBeats: {hidden: true, classList: {toggle: (trida, ano) => ano ? rytmickeZnacky.add(trida) : rytmickeZnacky.delete(trida)}},
    durationGuideFill: {style: {width: ""}}, durationGuideTarget: {textContent: ""},
    svg: {querySelector: () => ({classList: {toggle: () => {}}})}};
  const rytmusStav = {typ: "run", drzeno: {casStart: 5000}};
  const aktualizuj = funkce("aktualizujVoditkoDelky", {ui,
    jeLekceDelek: () => true, jeLekceDrzeni: () => true, pocetDobDrzeni: () => 2,
    rytmusStav, RYTMUS_TEMPO: 60, toleranceDelky: () => 450});
  aktualizuj(6000);
  assert.equal(ui.durationGuideMid.hidden, false);
  assert.equal(ui.durationGuideFill.style.width, "50%");
  assert.equal(ui.durationGuideClock.textContent, "1,00 / 2,00 s");
  assert.equal(ui.durationGuideClock.hidden, false);
  assert.equal(ui.durationGuideBeats.hidden, false);
  assert.ok(!rytmickeZnacky.has("is-quarter"));
  assert.match(ui.durationGuideLabel.textContent, /Půlová · 2 doby/);
  assert.match(ui.durationGuideTarget.textContent, /KONCI/);
  aktualizuj(7000);
  assert.equal(ui.durationGuideFill.style.width, "100%");
  assert.equal(ui.durationGuideClock.textContent, "2,00 / 2,00 s");
  rytmusStav.drzeno = null;
  rytmusStav.vysledekVoditka = {cas: 7000, delkaDrzeni: 2000, spravne: true};
  aktualizuj(7001);
  assert.equal(ui.durationGuideFill.style.width, "0%", "půlová po uvolnění nesmí ukazovat dalších 850 ms jako trvání noty");
  assert.equal(ui.durationGuideClock.textContent, "2,00 / 2,00 s", "naměřený čas zůstane na okamžik čitelný vedle hodnocení");
  assert.equal(ui.durationGuideTarget.textContent, "✓ SPRÁVNĚ", "výsledek je vidět odděleně");
  assert.ok(tridy.has("is-correct"));
  aktualizuj(7851);
  assert.equal(ui.durationGuideClock.textContent, "0,00 / 2,00 s");
  assert.equal(ui.durationGuideTarget.textContent, "STISKNI LIBOVOLNOU KLÁVESU");
  assert.ok(!tridy.has("is-correct"));
  assert.match(css, /\.duration-guide\.is-correct #durationGuideTarget/);
});

test("Také čtvrťová ukončí linku při uvolnění, ale chybné hodnocení zůstane červené", () => {
  const tridy = new Set();
  const ui = {durationGuide: {classList: {toggle: (trida, ano) => ano ? tridy.add(trida) : tridy.delete(trida)}},
    durationGuideMid: {hidden: true}, durationGuideLabel: {textContent: ""},
    durationGuideClock: {hidden: true, textContent: ""},
    durationGuideBeats: {hidden: true, classList: {toggle: () => {}}},
    durationGuideFill: {style: {width: ""}}, durationGuideTarget: {textContent: ""},
    svg: {querySelector: () => null}};
  const rytmusStav = {typ: "run", drzeno: {casStart: 3000}};
  const aktualizuj = funkce("aktualizujVoditkoDelky", {ui,
    jeLekceDelek: () => true, jeLekceDrzeni: () => true, pocetDobDrzeni: () => 1,
    rytmusStav, RYTMUS_TEMPO: 60, toleranceDelky: () => 450});
  aktualizuj(3500);
  assert.equal(ui.durationGuideFill.style.width, "50%");
  assert.equal(ui.durationGuideClock.textContent, "0,50 / 1,00 s");
  rytmusStav.drzeno = null;
  rytmusStav.vysledekVoditka = {cas: 3500, delkaDrzeni: 500, spravne: false};
  aktualizuj(3501);
  assert.equal(ui.durationGuideFill.style.width, "0%");
  assert.equal(ui.durationGuideClock.textContent, "0,50 / 1,00 s");
  assert.equal(ui.durationGuideTarget.textContent, "✕ PŘÍŠTÍ NOTA");
  assert.ok(tridy.has("is-incorrect"));
});

test("Ukázka půlové klikne na první a druhou dobu, ale nevloží třetí do délky noty", () => {
  const kliky = [];
  const udalosti = [];
  const fn = funkce("oznamDobyUkazkyDrzeni", {RYTMUS_TEMPO: 60,
    pocetDobDrzeni: () => 2, zahrajKlikRytmu: (duraz) => kliky.push(duraz),
    zapisDebug: (typ, popis) => udalosti.push(`${typ}: ${popis}`),
    formatDebugMs: funkce("formatDebugMs")});
  const stav = {typ: "demo", zacatek: 10000};
  fn(stav, 10012);
  fn(stav, 10999);
  assert.deepEqual(kliky, [true], "druhý úder nesmí přijít dřív než za jednu sekundu");
  fn(stav, 11008);
  fn(stav, 12010);
  fn(stav, 13000);
  assert.deepEqual(kliky, [true, false], "během dvousekundové půlové zazní přesně dvě značky");
  assert.equal(stav.odehraneDoby, 2);
  assert.equal(udalosti.filter((popis) => popis.startsWith("DOBA:")).length, 2);
});

test("Ukázka čtvrťové označí jedinou dobu a nedělá další úder po sekundě", () => {
  const kliky = [];
  const fn = funkce("oznamDobyUkazkyDrzeni", {RYTMUS_TEMPO: 60,
    pocetDobDrzeni: () => 1, zahrajKlikRytmu: (duraz) => kliky.push(duraz)});
  const stav = {typ: "demo", zacatek: 10000};
  fn(stav, 10012);
  fn(stav, 11012);
  assert.deepEqual(kliky, [true]);
});

test("Živé stopky v ukázce postupují od nuly přes 1 s do 2 s a Debug Hub zaznamená oba milníky", () => {
  const debug = [];
  const ui = {durationGuide: {classList: {toggle: () => {}}},
    durationGuideMid: {hidden: false}, durationGuideLabel: {textContent: ""},
    durationGuideClock: {hidden: true, textContent: ""},
    durationGuideBeats: {hidden: true, classList: {toggle: () => {}}},
    durationGuideFill: {style: {width: ""}}, durationGuideTarget: {textContent: ""},
    svg: {querySelector: () => null}};
  const stav = {typ: "demo", zacatek: 10000};
  const aktualizuj = funkce("aktualizujVoditkoDelky", {ui,
    jeLekceDelek: () => true, jeLekceDrzeni: () => true, pocetDobDrzeni: () => 2,
    rytmusStav: stav, RYTMUS_TEMPO: 60, toleranceDelky: () => 450,
    zapisDebug: (typ, popis) => debug.push(`${typ}: ${popis}`), formatDebugMs: funkce("formatDebugMs")});
  aktualizuj(10000);
  assert.equal(ui.durationGuideClock.textContent, "0,00 / 2,00 s");
  aktualizuj(11004);
  assert.equal(ui.durationGuideFill.style.width, "50%");
  assert.equal(ui.durationGuideClock.textContent, "1,00 / 2,00 s");
  aktualizuj(12008);
  assert.equal(ui.durationGuideFill.style.width, "100%");
  assert.equal(ui.durationGuideClock.textContent, "2,01 / 2,00 s");
  assert.equal(debug.filter((radek) => radek.startsWith("LINKA:")).length, 2);
  assert.match(debug[0], /50 % · po 1004,0 ms/);
  assert.match(debug[1], /100 % · po 2008,0 ms/);
});

test("Debug Hub oddělí pauzu mezi půlovými notami od skutečné délky držení", () => {
  const t = priprav("practice", 2);
  t.nastav(20000); t.stisk("midi:0:64");
  t.nastav(22000); t.pust("midi:0:64");
  t.nastav(23000); t.stisk("midi:0:64");
  assert.ok(t.debug.some((radek) => /STISK: nota 2\/10/.test(radek) && /pauza od předchozí noty 1000,0 ms/.test(radek)),
    "pauza 1 s není součástí měřeného držení 2 s");
});

test("Půlová se pustí až po dvou dobách; začátek i pauza mezi tóny jsou volné", () => {
  const t = priprav("practice", 2);
  t.nastav(21000); t.stisk("midi:0:64");
  t.nastav(22000); t.pust("midi:0:64");
  assert.equal(t.cviceni[0].stav, "bad", "jedna doba je u půlové krátká");
  assert.equal(t.cviceni[0].odchylkaDelky, -1000);
  t.nastav(50000); t.stisk("midi:0:64");
  t.nastav(52000); t.pust("midi:0:64");
  assert.equal(t.cviceni[1].stav, "ok");
  assert.equal(t.cviceni[1].odchylkaDelky, 0);
  t.nastav(60000); t.stisk("midi:0:64");
  t.nastav(62500); t.pust("midi:0:64");
  assert.equal(t.cviceni[2].stav, "bad", "příliš dlouhé držení nesmí projít");
});

test("Deset přesných půlových dokončí zkoušku, žádná se nezapočte dvakrát", () => {
  const t = priprav("exam", 2);
  for (let i = 0; i < 10; i += 1) {
    t.nastav(12000 + i * 9000); t.stisk(`dotyk:${i}`);
    t.nastav(14000 + i * 9000); t.pust(`dotyk:${i}`);
  }
  assert.equal(t.ctx.index, 10);
  assert.equal(t.dokonceni(), 1);
  assert.equal(t.cviceni.filter((nota) => nota.stav === "ok").length, 10);
});

test("Začátek je volný, hodnotí se pouze délka držení čtvrťové", () => {
  const t = priprav();
  t.nastav(17000); // Žák může čekat libovolně dlouho.
  t.stisk("dotyk:1");
  assert.equal(t.cviceni[0].stav, null);
  t.nastav(18000);
  t.pust("dotyk:1");
  assert.equal(t.cviceni[0].stav, "ok");
  assert.equal(t.cviceni[0].odchylkaDelky, 0);
  assert.equal(t.ctx.index, 1);
  t.nastav(48000); // Ani dlouhá pauza mezi notami není chyba.
  t.stisk("dotyk:2");
  t.nastav(49000);
  t.pust("dotyk:2");
  assert.equal(t.cviceni[1].stav, "ok");
  assert.equal(t.ctx.index, 2);
});

test("Trénink přijme 600 ms, zkouška vyžaduje přesnější jednu dobu", () => {
  const trenink = priprav("practice");
  trenink.nastav(3000); trenink.stisk("midi:0:64");
  trenink.nastav(3600); trenink.pust("midi:0:64");
  assert.equal(trenink.cviceni[0].stav, "ok");

  const zkouska = priprav("exam");
  zkouska.nastav(3000); zkouska.stisk("midi:0:64");
  zkouska.nastav(3600); zkouska.pust("midi:0:64");
  assert.equal(zkouska.cviceni[0].stav, "bad");
  assert.match(zkouska.zpravy.at(-1), /krátce/);
  assert.equal(zkouska.cviceni[0].odchylkaDelky, -400);
});

test("Přidržení přes limit je chyba, jeden prst nelze započítat dvakrát", () => {
  const t = priprav();
  t.nastav(100); t.stisk("dotyk:1");
  t.nastav(200); t.stisk("dotyk:2");
  t.nastav(1700); t.pust("dotyk:2");
  assert.equal(t.ctx.index, 0, "cizí prst nesmí ukončit právě drženou notu");
  t.pust("dotyk:1");
  assert.equal(t.ctx.index, 1);
  assert.equal(t.cviceni[0].stav, "bad");
  assert.match(t.zpravy.at(-1), /dlouho/);
  t.pust("dotyk:1");
  assert.equal(t.ctx.index, 1, "dvojité uvolnění není druhá nota");
});

test("Lekce končí po deseti skutečných uvolněních, žádné samovolné chyby", () => {
  const t = priprav("exam");
  for (let i = 0; i < 10; i += 1) {
    t.nastav(10000 + i * 9000);
    t.stisk(`dotyk:${i}`);
    t.nastav(11000 + i * 9000);
    t.pust(`dotyk:${i}`);
  }
  assert.equal(t.dokonceni(), 1);
  assert.equal(t.ctx.index, 10);
  assert.equal(t.cviceni.filter((nota) => nota.stav === "ok").length, 10);
  assert.match(css, /\.app-shell\.hold-mode \.music-sheet/);
  assert.match(css, /\.rhythm-beats\[hidden\] \{ display: none;/);
});

test("Volné držení nestartuje metronom ani automaticky neoznačí zmeškanou notu", () => {
  const t = priprav();
  t.ctx.rytmusToken = 7;
  t.ctx.requestAnimationFrame = () => {};
  t.ctx.aktualizujVoditkoDelky = () => {};
  t.ctx.zahrajKlikRytmu = () => { throw Error("Bez metronomu"); };
  const tik = funkce("aktualizujRytmus", t.ctx);
  tik(42000, 7);
  assert.equal(t.ctx.index, 0);
  assert.equal(t.cviceni.filter((nota) => nota.stav).length, 0);
  assert.equal(t.dokonceni(), 0);
});

test("Po dokončení zůstává vidět barva poslední noty, nikoliv první", () => {
  const tridy = new Set();
  const nota = {classList: {toggle: (trida, ano) => ano ? tridy.add(trida) : tridy.delete(trida)}};
  const cviceni = Array.from({length: 10}, (_, i) => ({stav: i === 0 ? "bad" : "ok"}));
  const zvyrazni = funkce("zmenZvyraznenouDobu", {
    jeLekceDrzeni: () => true, index: 10, cviceni,
    ui: {svg: {querySelector: () => nota}},
  });
  zvyrazni();
  assert.ok(tridy.has("is-correct"));
  assert.ok(!tridy.has("is-incorrect"));
});
