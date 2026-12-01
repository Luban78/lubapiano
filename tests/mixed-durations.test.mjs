import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");

function funkce(jmeno, kontext = {}) {
  const zacatek = js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `Chybí funkce ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(zacatek, konec)})`, kontext);
}

const zacatek = js.indexOf("const LEKCE = [");
const konec = js.indexOf("\n];", zacatek) + 3;
const LEKCE = vm.runInNewContext(`${js.slice(zacatek, konec)}\nLEKCE`);

test("Lekce 16 a 17 navazují na celou notu a učí střídání, nikoli pomlky", () => {
  assert.equal(LEKCE.length, 36);
  assert.equal(LEKCE[14].krok, "whole-only");
  assert.equal(LEKCE[15].krok, "mix-quarter-half");
  assert.equal(LEKCE[16].krok, "mix-all");
  assert.match(LEKCE[15].rada, /Čtvrťovou drž jednu dobu a půlovou dvě/);
  assert.match(LEKCE[16].rada, /čtvrťovou.*půlovou.*celou/);
});

test("V tréninku má 16 čitelný vzor 1–2 a 17 postupně 1–2–4 doby", () => {
  const vzory = [[15, [1, 2, 1, 2, 1, 2, 1, 2, 1, 2]],
    [16, [1, 2, 4, 2, 1, 4, 1, 2, 4, 1]]];
  for (const [cislo, doby] of vzory) {
    const generuj = funkce("vygenerujCviceni", {
      jeLekceDrzeni: () => true, CELKEM_DRZENI: 10,
      LEKCE, vybranaLekce: cislo, lekceRezim: "practice",
    });
    const serie = generuj();
    assert.deepEqual(Array.from(serie, (n) => n.delkaDoby), doby);
    assert.ok(serie.every((n, i) => n.zacatekNoty === i && n.stav === null));
  }
});

test("Zkoušky zachovají počet délek, ale pořadí na rozdíl od tréninku promíchají", () => {
  for (const [cislo, cetnosti] of [[15, {1: 5, 2: 5}], [16, {1: 4, 2: 3, 4: 3}]]) {
    const generuj = funkce("vygenerujCviceni", {
      jeLekceDrzeni: () => true, CELKEM_DRZENI: 10,
      LEKCE, vybranaLekce: cislo, lekceRezim: "exam",
    });
    const vzory = new Set();
    for (let serie = 0; serie < 15; serie += 1) {
      const noty = generuj();
      const soucet = Object.fromEntries(Object.keys(cetnosti).map((d) => [d, noty.filter((n) => n.delkaDoby === Number(d)).length]));
      assert.deepEqual(soucet, cetnosti);
      vzory.add(noty.map((n) => n.delkaDoby).join(","));
    }
    assert.ok(vzory.size > 1, "zkouška nesmí být stále stejná");
  }
});

test("Aktuální nota určuje dobu držení, při zpětné vazbě zůstane předchozí", () => {
  const kontext = {
    LEKCE, vybranaLekce: 16,
    cviceni: [1, 2, 4].map((delkaDoby) => ({delkaDoby})),
    index: 0, rytmusStav: {cekamNaDalsi: false},
  };
  const pocet = funkce("pocetDobDrzeni", kontext);
  assert.equal(pocet(), 1);
  kontext.index = 1;
  assert.equal(pocet(), 2);
  kontext.rytmusStav.cekamNaDalsi = true;
  assert.equal(pocet(), 1, "před další notou ještě zůstává správné staré vodítko");
  kontext.rytmusStav.cekamNaDalsi = false;
  assert.equal(pocet(), 2);
  kontext.index = 2;
  assert.equal(pocet(), 4);
});

test("Při smíšené sérii hodnotíme každé uvolnění zvlášť a další notu ukážeme až za 700 ms", () => {
  const cviceni = [1, 2, 4].map((delkaDoby) => ({midi: 64, delkaDoby, stav: null}));
  let ted = 0;
  let prekresleni = 0;
  let dokonceni = 0;
  const ctx = {cviceni, index: 0, rytmusStav: {typ: "run"}, rytmusToken: 2,
    jeLekceDrzeni: () => true, jeSmisenaLekceDelek: () => true,
    pocetDobDrzeni: () => {
      const i = ctx.rytmusStav.cekamNaDalsi ? Math.max(0, ctx.index - 1) : ctx.index;
      return cviceni[Math.min(i, cviceni.length - 1)].delkaDoby;
    },
    dobyDrzeniSlovy: () => "správný počet dob", bezi: true,
    rucnePozastaveno: false, hotovo: false, lekceRezim: "practice", RYTMUS_TEMPO: 60,
    toleranceDelky: () => 450, performance: {now: () => ted},
    zpetnaVazba: () => {}, zmenaStatistik: () => {}, aktualizujVoditkoDelky: () => {},
    vykresliOsnovuRytmu: () => {prekresleni += 1;},
    konciCviceni: () => {dokonceni += 1;},
    formatDebugMs: funkce("formatDebugMs"), posledniMereniDrzeni: null,
    requestAnimationFrame: () => {},
  };
  const stisk = funkce("odpovezNaDelkuZacatek", ctx);
  const pust = funkce("odpovezNaDelkuKonec", ctx);
  const animuj = funkce("aktualizujRytmus", ctx);
  for (let i = 0; i < 3; i += 1) {
    const zacatek = 1000 + i * 6000;
    ted = zacatek;
    stisk("dotyk:1", ted);
    ted += cviceni[i].delkaDoby * 1000;
    pust("dotyk:1", ted);
    pust("dotyk:1", ted);
    assert.equal(cviceni[i].stav, "ok");
    assert.equal(ctx.index, i + 1);
    if (i < 2) {
      assert.equal(ctx.rytmusStav.cekamNaDalsi, true);
      stisk("dotyk:1", ted + 10);
      assert.equal(ctx.rytmusStav.drzeno, null);
      animuj(ted + 699, 2);
      assert.equal(prekresleni, i);
      animuj(ted + 700, 2);
      assert.equal(prekresleni, i + 1);
      assert.equal(ctx.rytmusStav.cekamNaDalsi, false);
    }
  }
  assert.equal(dokonceni, 1);
  assert.equal(ctx.posledniMereniDrzeni.cilMs, 4000);
});

test("Všechny tři hlavní akce mají v landscape stejnou třetinovou šířku a jednotný font", () => {
  const rozlozeni = css.match(/\.app-shell\[data-screen="lesson"\] \.lesson-actions-row \{([^}]+)\}/)?.[1];
  assert.ok(rozlozeni);
  assert.match(rozlozeni, /grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  const tlacitka = css.match(/\.app-shell\[data-screen="lesson"\] \.academy-start button \{([^}]+)\}/)?.[1];
  const nastaveni = css.match(/\.app-shell\[data-screen="lesson"\] \.lesson-settings-link \{([^}]+)\}/)?.[1];
  assert.match(tlacitka, /font-size: clamp\(15px, 1\.75vw, 19px\)/);
  assert.match(nastaveni, /font-size: clamp\(15px, 1\.75vw, 19px\)/);
});
