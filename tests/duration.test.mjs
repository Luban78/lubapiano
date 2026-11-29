import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");

function funkce(jmeno, kontext = {}) {
  const a = js.indexOf(`function ${jmeno}(`);
  const b = js.indexOf("\n}", a) + 2;
  assert.ok(a >= 0 && b > a, `Chybí ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(a, b)})`, kontext);
}

function ukazkoveCviceni() {
  return funkce("vygenerujDelkyNot", {CELKEM: 20, lekceRezim: "practice", Math})();
}

test("Lekce 13 navazuje na zvládnutou dvanáctou a používá její schválené prvky", () => {
  const a = js.indexOf("const LEKCE = [");
  const b = js.indexOf("\n];", a) + 3;
  const lekce = vm.runInNewContext(`${js.slice(a, b)}\nLEKCE`);
  assert.equal(lekce.length, 13);
  assert.equal(lekce[11].typ, "pulse");
  assert.equal(lekce[12].typ, "duration");
  assert.equal(lekce[12].nazev, "Čtvrťová a půlová nota");
  assert.match(css, /\.rhythm-beats span\.is-half-start/);
  assert.match(css, /\.rhythm-note\.is-half \.rhythm-note-head/);
  assert.match(js, /ui\.rhythmTry\.textContent = "🎹 Zkusit"/);
});

test("Pět taktů obsahuje vždy čtyři doby, první je názorné 1+1+2", () => {
  const cviceni = ukazkoveCviceni();
  assert.equal(cviceni.length, 20);
  assert.deepEqual(Array.from(cviceni.slice(0, 4).map((p) => p.delkaDoby)), [1, 1, 2, 0]);
  for (let takt = 0; takt < 5; takt += 1) {
    const cast = cviceni.slice(takt * 4, (takt + 1) * 4);
    assert.equal(cast.reduce((s, p) => s + p.delkaDoby, 0), 4);
    for (const [i, p] of cast.entries()) {
      assert.ok([0, 1, 2].includes(p.delkaDoby));
      assert.ok(p.zacatekNoty >= takt * 4 && p.zacatekNoty <= takt * 4 + i);
    }
  }
  const dalsi = funkce("vygenerujDelkyNot", {
    CELKEM: 20, lekceRezim: "exam", Math: {random: () => .99, floor: Math.floor},
  })();
  assert.deepEqual(Array.from(dalsi.slice(0, 4).map((p) => p.delkaDoby)), [2, 0, 2, 0]);
});

function trvaniKontext() {
  const cviceni = ukazkoveCviceni();
  const stav = {typ: "run", zacatek: 100, posledniTik: 4};
  let cas = 0;
  const zpravy = [];
  let aktualizace = 0;
  const kontext = {
    rytmusStav: stav, cviceni, bezi: true, rucnePozastaveno: false, hotovo: false,
    CELKEM: 20, RYTMUS_TEMPO: 60, RYTMUS_ROZBEH: 4,
    RYTMUS_TOLERANCE_MS: 320, DELKA_TOLERANCE_MS: 320,
    performance: {now: () => cas},
    zpetnaVazba: (zprava) => zpravy.push(zprava),
    zmenaStatistik: () => {aktualizace++;},
  };
  kontext.oznacDelkuNoty = funkce("oznacDelkuNoty", kontext);
  const stisk = funkce("odpovezNaDelkuZacatek", kontext);
  const pust = funkce("odpovezNaDelkuKonec", kontext);
  return {cviceni, stav, zpravy, stisk, pust, nastavCas: (ms) => {cas = ms;}, aktualizace: () => aktualizace, kontext};
}

test("Dotyk drží dvě čtvrťové po jedné době a jednu půlovou přes dvě doby", () => {
  const t = trvaniKontext();
  for (const [cislo, delka] of [[0, 1], [1, 1], [2, 2]]) {
    t.nastavCas(100 + (4 + cislo) * 1000);
    t.stisk(`dotyk:${cislo}`);
    assert.equal(t.cviceni[cislo].stav, null, "samotný stisk se ještě nesmí hodnotit jako úspěšný");
    if (delka === 2) {
      t.nastavCas(100 + (4 + cislo + 1) * 1000);
      assert.equal(t.cviceni[3].stav, null, "půlovou nelze splnit po první době");
    }
    t.nastavCas(100 + (4 + cislo + delka) * 1000);
    t.pust(`dotyk:${cislo}`);
  }
  assert.deepEqual(Array.from(t.cviceni.slice(0, 4).map((p) => p.stav)), ["ok", "ok", "ok", "ok"]);
  assert.equal(t.aktualizace(), 3, "tři zahrané noty splní čtyři doby");
});

test("Příliš krátká, dlouhá i časně začatá nota se nesmí započítat", () => {
  const t = trvaniKontext();
  t.nastavCas(4100);
  t.stisk("midi:0:64");
  t.nastavCas(4500); // čtvrťová trvala jen 400 ms
  t.pust("midi:0:64");
  assert.equal(t.cviceni[0].stav, "bad");
  assert.equal(t.cviceni[0].odchylkaDelky, -600);
  t.nastavCas(4100);
  t.stisk("midi:0:64");
  assert.equal(t.cviceni[0].stav, "bad", "nelze nahradit chybný pokus dalším stiskem");
  t.nastavCas(5100);
  t.stisk("midi:0:65");
  t.nastavCas(6700);
  t.pust("midi:0:65");
  assert.equal(t.cviceni[1].stav, "bad");
  assert.equal(t.cviceni[1].odchylkaDelky, 600);
  t.nastavCas(5700); // na třetí dobu o 400 ms dříve
  t.stisk("midi:0:67");
  t.nastavCas(7700);
  t.pust("midi:0:67");
  assert.equal(t.cviceni[2].stav, "bad");
  assert.equal(t.cviceni[3].stav, "bad");
  assert.equal(t.cviceni[2].odchylkaRytmu, -400);
});

test("Bez uvolnění není nota dokončena a po limitu se hodnotí chyba", () => {
  const t = trvaniKontext();
  t.nastavCas(4100);
  t.stisk("dotyk:4");
  assert.equal(t.cviceni[0].stav, null);
  const kontext = {
    ...t.kontext, rytmusToken: 3, index: 0,
    requestAnimationFrame: () => {}, jeLekceDelek: () => true,
    zahrajKlikRytmu: () => {}, zmenZvyraznenouDobu: () => {}, vykresliOsnovuRytmu: () => {},
    ui: {instructions: {textContent: "", classList: {remove: () => {}}}},
    konciCviceni: () => {throw new Error("Ještě neukončovat");},
  };
  const tik = funkce("aktualizujRytmus", kontext);
  tik(100 + 5000 + 321, 3);
  assert.equal(t.cviceni[0].stav, "bad", "držený tón se nesmí započíst bez uvolnění");
  assert.equal(kontext.index, 1);
  assert.equal(t.stav.drzeno, null);
});

test("MIDI Note On a Note Off předají délce stejný identifikátor", () => {
  const akty = new Set();
  const stisky = [], konce = [];
  const midi = funkce("prijmiMidi", {
    midiAktivni: akty, obarviMidiKlavesu: () => {},
    jeLekceDelek: () => true,
    odpovez: (...args) => stisky.push(args),
    odpovezNaDelkuKonec: (id) => konce.push(id),
  });
  midi({data: [0x92, 64, 80]});
  midi({data: [0x92, 64, 80]});
  midi({data: [0x82, 64, 0]});
  assert.deepEqual(stisky, [[64, false, "midi:2:64"]]);
  assert.deepEqual(konce, ["midi:2:64"]);
});
