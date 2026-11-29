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

function priprav(rezim = "practice") {
  const cviceni = Array.from({length: 10}, (_, i) => ({midi: 64, stav: null,
    delkaDoby: 1, zacatekNoty: i, odchylkaDelky: null}));
  const stav = {typ: "run", zacatek: 0, posledniTik: -1};
  let ted = 0;
  let dokonceni = 0;
  const zpravy = [];
  const ctx = {
    cviceni, rytmusStav: stav, index: 0, bezi: true, hotovo: false, rucnePozastaveno: false,
    jeLekceDrzeni: () => true, RYTMUS_TEMPO: 60, RYTMUS_ROZBEH: 4,
    DELKA_TOLERANCE_MS: 320, DELKA_TOLERANCE_TRENING_MS: 450,
    performance: {now: () => ted}, zpetnaVazba: (zprava) => zpravy.push(zprava),
    zmenaStatistik: () => {}, aktualizujVoditkoDelky: () => {},
    konciCviceni: () => { dokonceni += 1; },
  };
  ctx.toleranceDelky = funkce("toleranceDelky", {lekceRezim: rezim,
    DELKA_TOLERANCE_MS: 320, DELKA_TOLERANCE_TRENING_MS: 450});
  return {ctx, stav, cviceni, zpravy,
    stisk: funkce("odpovezNaDelkuZacatek", ctx),
    pust: funkce("odpovezNaDelkuKonec", ctx),
    nastav: (cas) => {ted = cas;},
    dokonceni: () => dokonceni};
}

test("Zachováme jedenáct hotových čtenářských lekcí i lekci 12, učíme jednu čtvrťovou", () => {
  const a = js.indexOf("const LEKCE = [");
  const b = js.indexOf("\n];", a) + 3;
  const lekce = vm.runInNewContext(`${js.slice(a, b)}\nLEKCE`);
  assert.equal(lekce.length, 13);
  assert.equal(lekce[11].nazev, "Co je doba?");
  assert.equal(lekce[11].typ, "pulse");
  assert.equal(lekce[12].nazev, "Čtvrťová nota");
  assert.equal(lekce[12].krok, "quarter-only");
  const generator = funkce("vygenerujCviceni", {
    jeLekceDrzeni: () => true, CELKEM_DRZENI: 10,
  });
  const serie = generator();
  assert.equal(serie.length, 10);
  assert.ok(serie.every((nota) => nota.delkaDoby === 1 && nota.stav === null));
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
