import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");

function funkce(jmeno, kontext = {}) {
  const a = js.indexOf(`function ${jmeno}(`);
  const b = js.indexOf("\n}", a) + 2;
  assert.ok(a >= 0 && b > a, `Chybí ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(a, b)})`, kontext);
}

const zac = js.indexOf("const LEKCE = [");
const konec = js.indexOf("\n];", zac) + 3;
const LEKCE = vm.runInNewContext(`${js.slice(zac, konec)}\nLEKCE`);

test("Lekce 16 navazuje po půlové: celá nota má čtyři doby, dřívější indexy zůstávají", () => {
  assert.equal(LEKCE.length, 37);
  assert.deepEqual(Array.from(LEKCE.slice(12, 16).map((l) => l.krok ?? l.typ)),
    ["pulse", "quarter-only", "half-only", "whole-only"]);
  assert.equal(LEKCE[15].nazev, "Celá nota");
  assert.match(LEKCE[15].rada, /čtyři sekundy/);
  const jeDelka = (cislo) => LEKCE[cislo]?.typ === "duration";
  const jeDrzeni = funkce("jeLekceDrzeni", {
    jeLekceDelek: jeDelka, LEKCE,
  });
  const pocet = funkce("pocetDobDrzeni", {LEKCE});
  assert.equal(jeDrzeni(12), false);
  assert.equal(jeDrzeni(13), true);
  assert.equal(jeDrzeni(14), true);
  assert.equal(jeDrzeni(15), true);
  assert.deepEqual([pocet(13), pocet(14), pocet(15)], [1, 2, 4]);
  assert.match(js, /lekce: \[11, 12, 13, 14, 15, 16, 17, 18/);
});

test("Celá má deset samostatných pokusů na dotyk i MIDI, nepoužije smíšený generátor", () => {
  const vygeneruj = funkce("vygenerujCviceni", {
    jeLekceDrzeni: () => true, pocetDobDrzeni: () => 4, CELKEM_DRZENI: 10,
  });
  const serie = vygeneruj();
  assert.equal(serie.length, 10);
  assert.ok(serie.every((nota, i) => nota.delkaDoby === 4 && nota.zacatekNoty === i && nota.stav === null));
});

test("Celá má správnou prázdnou hlavičku bez nožičky, půlová má opravené napojení", () => {
  function nakresli(doby) {
    const prvky = [];
    const svg = (tag, attrs = {}, text = "") => ({tag, attrs, text, children: [], append(...p) {this.children.push(...p);}});
    const osnova = {getBoundingClientRect: () => ({width: 844, height: 240}),
      setAttribute() {}, replaceChildren() {prvky.length = 0;}, append(prvek) {prvky.push(prvek);}};
    funkce("vykresliOsnovuRytmu", {ui: {svg: osnova}, svg,
      jeLekceDelek: () => true, jeLekceDrzeni: () => true, pocetDobDrzeni: () => doby, index: 0})();
    return prvky.find((p) => p.attrs.class?.startsWith("rhythm-note"));
  }
  const cela = nakresli(4);
  assert.equal(cela.attrs.class, "rhythm-note is-whole");
  assert.equal(cela.children.length, 1, "celá nota nemá nožičku");
  assert.equal(cela.children[0].tag, "ellipse");
  assert.equal(cela.children[0].attrs.rx, 14, "celá nota má stejnou velikost jako půlová");
  assert.equal(cela.children[0].attrs.ry, 8.5);
  assert.match(css, /\.rhythm-note\.is-whole \.rhythm-note-head \{ fill: #0e3541; stroke: #f4fafb;/);
  const pulova = nakresli(2);
  assert.equal(pulova.attrs.class, "rhythm-note is-half");
  assert.equal(pulova.children[0].tag, "line", "nožička musí ležet pod hlavičkou");
  assert.equal(pulova.children[1].tag, "ellipse", "hlavička překryje spoj a zabrání viditelné mezeře");
  assert.equal(pulova.children[1].attrs.rx, cela.children[0].attrs.rx);
  assert.equal(pulova.children[1].attrs.ry, cela.children[0].attrs.ry);
  assert.ok(pulova.children[0].attrs.y1 < pulova.children[1].attrs.cy, "nožička už nevychází ze středu hlavičky");
  assert.ok(pulova.children[0].attrs.x1 > pulova.children[1].attrs.cx + 12, "nožička se připojí na pravém okraji");
  assert.ok(pulova.children[0].attrs.y1 > pulova.children[1].attrs.cy - 5.2, "začátek leží uvnitř obvodu a nepřeruší se při vykreslení");
  const ctvrtova = nakresli(1);
  assert.equal(ctvrtova.children[1].attrs.rx, cela.children[0].attrs.rx);
  assert.equal(ctvrtova.children[1].attrs.ry, cela.children[0].attrs.ry);
});

test("Nožičky houslové i basové noty začínají na okraji hlavičky v obou směrech", () => {
  const vytvor = (tag, attrs = {}) => ({tag, attrs, append() {}});
  for (const mala of [false, true]) {
    for (const [y, nahoru] of [[110, true], [40, false]]) {
      const kresli = funkce("kresliJednuNotu", {
        vyskaNoty: () => y, svg: vytvor,
      });
      const nota = kresli(64, "treble", 40, 17, mala);
      assert.ok(nahoru ? nota.stonek.attrs.x1 > 0 : nota.stonek.attrs.x1 < 0);
      assert.ok(nahoru ? nota.stonek.attrs.y1 < y : nota.stonek.attrs.y1 > y);
      assert.ok(Math.abs(nota.stonek.attrs.y2 - nota.stonek.attrs.y1) >= 34);
    }
  }
});

test("Lekce 16 se odemkne teprve po dvou správných zkouškách z lekce 15", () => {
  const postup = {zkousky: Array.from({length: 16}, (_, i) => i < 14 ? 2 : 0)};
  const odemcena = funkce("lekceOdemcena", {postupAkademie: postup});
  assert.equal(odemcena(15), false);
  postup.zkousky[14] = 1;
  assert.equal(odemcena(15), false);
  postup.zkousky[14] = 2;
  assert.equal(odemcena(15), true);
});

test("Vodítko celé má značky 1, 2, 3 a konec ve čtvrté době", () => {
  const ui = {durationGuide: {classList: {toggle() {}}}, durationGuideMid: {hidden: true},
    durationGuideQuarter1: {hidden: true}, durationGuideQuarter3: {hidden: true},
    durationGuideFill: {style: {width: ""}}, durationGuideLabel: {textContent: ""},
    durationGuideTarget: {textContent: ""}, svg: {querySelector: () => null}};
  const stav = {typ: "run", drzeno: {casStart: 1000}};
  const aktualizuj = funkce("aktualizujVoditkoDelky", {ui, rytmusStav: stav,
    jeLekceDelek: () => true, jeLekceDrzeni: () => true, pocetDobDrzeni: () => 4,
    RYTMUS_TEMPO: 60, toleranceDelky: () => 450,
    aktualizujCislaDobDrzeni: () => {}});
  for (const [cas, procent] of [[1000,"0%"],[2000,"25%"],[3000,"50%"],[4000,"75%"],[5000,"100%"]]) {
    aktualizuj(cas);
    assert.equal(ui.durationGuideFill.style.width, procent);
  }
  assert.equal(ui.durationGuideMid.hidden, false);
  assert.equal(ui.durationGuideQuarter1.hidden, false);
  assert.equal(ui.durationGuideQuarter3.hidden, false);
  assert.match(ui.durationGuideLabel.textContent, /Celá · 4 doby/);
  stav.drzeno = null;
  aktualizuj(5001);
  assert.equal(ui.durationGuideFill.style.width, "0%", "linka se po uvolnění vynuluje");
  for (const id of ["durationGuideQuarter1", "durationGuideMid", "durationGuideQuarter3"]) {
    assert.ok(html.includes(`id="${id}"`));
  }
});

test("Čtyřdobá ukázka klikne právě čtyřikrát po jedné sekundě", () => {
  const kliky = [];
  const oznam = funkce("oznamDobyUkazkyDrzeni", {RYTMUS_TEMPO: 60,
    pocetDobDrzeni: () => 4, zahrajKlikRytmu: (duraz) => kliky.push(duraz),
    zapisDebug: () => {}, formatDebugMs: funkce("formatDebugMs")});
  const stav = {zacatek: 1000};
  oznam(stav, 1001);
  oznam(stav, 1999);
  assert.equal(kliky.length, 1);
  oznam(stav, 2001);
  oznam(stav, 3001);
  oznam(stav, 4001);
  oznam(stav, 5001);
  assert.deepEqual(kliky, [true, false, false, false]);
});

test("Čtyřdobá hodnotí skutečné uvolnění po 4 000 ms a dokončí právě deset not", () => {
  const cviceni = Array.from({length: 10}, (_, i) => ({midi: 64, stav: null, delkaDoby: 4, zacatekNoty: i}));
  let dokonceni = 0;
  let ted = 0;
  const ctx = {cviceni, rytmusStav: {typ: "run"}, index: 0,
    jeLekceDrzeni: () => true, pocetDobDrzeni: () => 4, dobyDrzeniSlovy: () => "čtyři doby",
    bezi: true, rucnePozastaveno: false, hotovo: false,
    lekceRezim: "exam", RYTMUS_TEMPO: 60,
    toleranceDelky: () => 320, performance: {now: () => ted},
    zpetnaVazba: () => {}, zmenaStatistik: () => {}, aktualizujVoditkoDelky: () => {},
    konciCviceni: () => {dokonceni += 1;},
    formatDebugMs: funkce("formatDebugMs"), posledniMereniDrzeni: null};
  const stisk = funkce("odpovezNaDelkuZacatek", ctx);
  const pust = funkce("odpovezNaDelkuKonec", ctx);
  for (let i = 0; i < 10; i += 1) {
    const zacatek = i * 5500 + 1000;
    ted = zacatek;
    stisk("dotyk:1", zacatek);
    ted = zacatek + 4000;
    pust("dotyk:1", ted);
    pust("dotyk:1", ted);
    assert.equal(cviceni[i].stav, "ok");
    assert.equal(ctx.index, i + 1);
  }
  assert.equal(dokonceni, 1);
  assert.equal(ctx.posledniMereniDrzeni.cilMs, 4000);
  assert.equal(ctx.posledniMereniDrzeni.odchylkaMs, 0);
  assert.ok(cviceni.every((nota) => nota.stav === "ok"));
});

test("Nová vysoká linka je na šířku zarovnaná se středem tlačítek a neovlivňuje šestnáctiny", () => {
  // Kontrolujeme vlastní blok mobilního návrhu D2, nikoli pozdější úpravy tabletu.
  const d2 = css.split("/* Návrh D2:")[1]?.split("/* Lekce 12 i 18:")[0];
  assert.ok(d2);
  assert.match(d2, /@media \(orientation: landscape\) and \(min-width: 560px\) and \(max-height: 650px\)/);
  assert.match(d2, /\.app-shell\.focus\.rhythm-mode\.hold-mode \.rhythm-controls-row \.duration-guide \{[\s\S]*?align-self: center;\s*display: block;/);
  assert.match(d2, /\.rhythm-controls-row \.duration-guide-labels \{\s*position: absolute;[\s\S]*?bottom: calc\(100% \+ 48px\);/);
  assert.match(d2, /\.rhythm-controls-row \.duration-beat-numbers \{\s*position: absolute;/);
  assert.match(d2, /\.rhythm-controls-row \.duration-guide-track \{\s*height: 22px;/);
  assert.doesNotMatch(d2, /\.virtual-keyboard|\.piano-key|\.score-card|\.music-sheet/);
});
