import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");

function konstanta(jmeno) {
  const zacatek = js.indexOf(`const ${jmeno} = [`);
  const konec = js.indexOf("\n];", zacatek) + 3;
  assert.ok(zacatek >= 0 && konec > zacatek, `Chybí ${jmeno}`);
  return vm.runInNewContext(`${js.slice(zacatek, konec)}\n${jmeno}`);
}

function funkce(jmeno, kontext = {}) {
  const zacatek = js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `Chybí ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(zacatek, konec)})`, kontext);
}

const LEKCE = konstanta("LEKCE");
const KAPITOLY = konstanta("KAPITOLY");

test("Kapitoly se dají rozšiřovat bez posunu původních čtyř lekcí", () => {
  assert.deepEqual(Array.from(KAPITOLY[0].lekce), [0, 1, 2, 3]);
  assert.equal(KAPITOLY.length, 6);
  assert.equal(KAPITOLY.slice(1).every((kapitola) => kapitola.lekce.length === 0), true);
  assert.equal(LEKCE.length, 4, "nepřidávat do kurzu falešně hratelné lekce");
  assert.match(html, /id="academyLessons"/);
  assert.match(html, /id="lessonSearch"/);
  assert.match(html, /id="lessonRecent"/);
  assert.match(html, /data-lesson-filter="favorites"/);
  assert.match(html, /data-lesson-filter="weak"/);
  assert.match(css, /\.academy-chapter-content\[hidden\] \{ display: none;/);
  assert.match(js, /aria-expanded/);
});

test("Vyhledávání funguje bez diakritiky a podle čísla lekce", () => {
  const normalizujHledani = funkce("normalizujHledani");
  const odpovida = funkce("odpovidaFiltruLekce", {normalizujHledani, LEKCE});
  assert.equal(odpovida(1, KAPITOLY[0], "LEKCE 2", "all", [], []), true);
  assert.equal(odpovida(1, KAPITOLY[0], "houslovy", "all", [], []), true);
  assert.equal(odpovida(3, KAPITOLY[0], "noty pod osnovou", "all", [], []), true);
  assert.equal(odpovida(1, KAPITOLY[0], "Lekce 4", "all", [], []), false);
  assert.equal(odpovida(1, KAPITOLY[0], "O DVE VYS", "all", [], []), true);
});

test("Uložené a slabiny se filtrují samostatně, všechny zachovají vyhledávání", () => {
  const normalizujHledani = funkce("normalizujHledani");
  const odpovida = funkce("odpovidaFiltruLekce", {normalizujHledani, LEKCE});
  const kapitola = KAPITOLY[0];
  assert.equal(odpovida(2, kapitola, "", "favorites", [2], [1]), true);
  assert.equal(odpovida(1, kapitola, "", "favorites", [2], [1]), false);
  assert.equal(odpovida(1, kapitola, "", "weak", [2], [1]), true);
  assert.equal(odpovida(2, kapitola, "", "weak", [2], [1]), false);
  assert.equal(odpovida(2, kapitola, "neexistuje", "favorites", [2], [1]), false);
});

test("Záložky a poslední lekce se načtou bezpečně, vadná data nic nerozbijí", () => {
  let ulozena = JSON.stringify({oblibene: [3, 1, 1, -1, 20, "2", 0], posledni: 2});
  const kontext = {LEKCE, AKADEMIE_NAVIGACE_KLIC: "navigace-test", localStorage: {getItem: () => ulozena}};
  const nacti = funkce("nactiNavigaciAkademie", kontext);
  let vysledek = nacti();
  assert.deepEqual(Array.from(vysledek.oblibene), [3, 1, 0]);
  assert.equal(vysledek.posledni, 2);
  ulozena = "{invalid";
  vysledek = nacti();
  assert.equal(vysledek.oblibene.length, 0);
  assert.equal(vysledek.posledni, null);
  ulozena = JSON.stringify({oblibene: "není pole", posledni: 400});
  vysledek = nacti();
  assert.equal(vysledek.oblibene.length, 0);
  assert.equal(vysledek.posledni, null);
  assert.match(js, /navigaceAkademie\.posledni = cislo/);
  assert.match(js, /ulozNavigaciAkademie\(\)/);
});
