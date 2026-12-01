import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
const zac = js.indexOf("const LEKCE = [");
const kon = js.indexOf("\n];", zac) + 3;
const LEKCE = vm.runInNewContext(`${js.slice(zac, kon)}\nLEKCE`);

function funkce(jmeno, kontext = {}) {
  const zacatek = js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `chybí ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(zacatek, konec)})`, kontext);
}

test("Pět následujících lekcí 25–29 je hratelných; 30–36 zatím zůstává uzamčeno", () => {
  assert.equal(LEKCE.length, 36);
  assert.deepEqual(Array.from(LEKCE.slice(24, 29), (l) => l.krok), [
    "thirtysecond-hold", "mix-short-three", "mix-six", "pulse-basic", "pulse-extended",
  ]);
  assert.ok(LEKCE.slice(24, 29).every((l) => l.typ === "duration" && !l.pripravujeme));
  assert.ok(LEKCE.slice(29).every((l) => l.pripravujeme === true));
  const drzeni = funkce("jeLekceDrzeni", {LEKCE, jeLekceDelek: () => true});
  for (const i of [24, 25, 26]) assert.equal(drzeni(i), true);
  for (const i of [27, 28]) assert.equal(drzeni(i), false, "v rytmu bez linky se nečeká na volný stisk");
  const puls = funkce("jeLekceRytmuBezLinky", {LEKCE, jeLekceDelek: () => true});
  assert.equal(puls(27), true);
  assert.equal(puls(28), true);
  assert.equal(puls(26), false);
});

test("Dvaatřicetinová trvá osminu doby a dvě smíšené lekce využívají šest různých hodnot", () => {
  const ctx = {LEKCE, vybranaLekce: 24, index: 0, cviceni: [{delkaDoby: 0.125}, {delkaDoby: 4}], rytmusStav: {cekamNaDalsi: false}};
  const pocet = funkce("pocetDobDrzeni", ctx);
  assert.equal(pocet(), 0.125);
  ctx.vybranaLekce = 26;
  assert.equal(pocet(), 0.125);
  ctx.index = 1;
  assert.equal(pocet(), 4);
  const slovy = funkce("dobyDrzeniSlovy", {pocetDobDrzeni: () => 0.125});
  assert.equal(slovy(24), "osminu doby");
  const vzory = [
    [24, Array(10).fill(0.125)],
    [25, [0.5, 0.25, 0.125, 0.5, 0.25, 0.125, 0.5, 0.25, 0.125, 0.5]],
    [26, [0.125, 0.25, 0.5, 1, 2, 4, 0.125, 0.25, 0.5, 1]],
  ];
  for (const [vybranaLekce, vzor] of vzory) {
    const kontext = {LEKCE, vybranaLekce, jeLekceDrzeni: () => true,
      jeLekceOsminova: () => false, lekceRezim: "practice", CELKEM_DRZENI: 10,
      pocetDobDrzeni: () => 0.125};
    const generuj = funkce("vygenerujCviceni", kontext);
    assert.deepEqual(Array.from(generuj(), (n) => n.delkaDoby), vzor);
    kontext.lekceRezim = "exam";
    assert.deepEqual(Array.from(generuj(), (n) => n.delkaDoby).sort((a, b) => a - b),
      [...vzor].sort((a, b) => a - b));
  }
});

test("Dvaatřicetinová dostane tři rozlišitelné praporky a pozná se podle délky", () => {
  const uzly = [];
  const svg = (tag, attrs = {}) => ({tag, attrs, children: [], append(...p) {this.children.push(...p);}});
  const osnova = {dataset: {}, getBoundingClientRect: () => ({width: 350, height: 170}),
    setAttribute() {}, replaceChildren() {uzly.length = 0;}, append(u) {uzly.push(u);}};
  funkce("vykresliOsnovuRytmu", {ui: {svg: osnova}, svg,
    jeLekceDelek: () => true, jeLekceDrzeni: () => true,
    jeLekceOsminova: () => false, pocetDobDrzeni: () => 0.125, index: 0})();
  const nota = uzly.find((n) => n.attrs.class === "rhythm-note is-thirtysecond");
  assert.ok(nota);
  assert.deepEqual(Array.from(nota.children, (n) => n.tag), ["line", "path", "path", "path", "ellipse"]);
  const tolerance = (rezim) => funkce("toleranceDelky", {
    jeLekceDrzeni: () => true, pocetDobDrzeni: () => 0.125,
    lekceRezim: rezim, DELKA_TOLERANCE_MS: 320, DELKA_TOLERANCE_TRENING_MS: 450,
  })();
  assert.equal(tolerance("practice"), 105);
  assert.equal(tolerance("exam"), 70);
});

test("Osminka doby má pevné značky RAZ a ⅛ a tik přesně při konci", () => {
  const cisla = {dataset: {}, children: [], replaceChildren(...d) {this.children = d;}};
  const prvky = () => ({textContent: "", children: [], classList: {toggle() {}}, append(...d) {this.children.push(...d);}});
  const kresli = funkce("aktualizujCislaDobDrzeni", {
    ui: {durationBeatNumbers: cisla}, RYTMUS_TEMPO: 20, document: {createElement: prvky},
  });
  kresli(0.125, 375, true);
  assert.deepEqual(Array.from(cisla.children, (p) => p.children[0].textContent), ["RAZ", "⅛"]);
  const kliky = [];
  const tik = funkce("aktualizujMetronomDrzeni", {RYTMUS_TEMPO: 20,
    akademieVolby: {metronomDelek: true}, zahrajKlikRytmu: (a) => kliky.push(a)});
  const nota = {casStart: 1000};
  tik(nota, 1000, 0.125);
  tik(nota, 1374, 0.125);
  assert.deepEqual(kliky, [true]);
  tik(nota, 1375, 0.125);
  assert.deepEqual(kliky, [true, false]);
});

test("Speciální 20/30/40 zůstává jen u krátkých not, ostatní mají původní 40/50/60", () => {
  const tlacitka = [40, 50, 60].map((tempo) => ({
    dataset: {rhythmTempo: String(tempo)}, firstChild: {textContent: `${tempo} `},
    attrs: {}, querySelector: () => ({set textContent(v) {}}),
    setAttribute(j, v) {this.attrs[j] = v;},
  }));
  const popisek = {textContent: ""};
  const ui = {lessonRhythmTempo: {hidden: true, querySelector: () => popisek}};
  let kratke = true;
  const akademieVolby = {tempoKratkych: 20, rytmusTempo: 60};
  const kresli = funkce("vykresliTempoVyukyDelek", {ui, akademieVolby,
    jeLekceDrzeni: () => true, jeLekceKratkychDelek: () => kratke,
    TEMPA_VYUKY_KRATKYCH: [20, 30, 40], TEMPA_VYUKY_DELEK: [40, 50, 60], TEMPO_ZKOUSKY_KRATKYCH: 40,
    document: {querySelectorAll: () => tlacitka},
  });
  kresli();
  assert.deepEqual(tlacitka.map((b) => b.dataset.rhythmTempo), ["20", "30", "40"]);
  assert.equal(tlacitka[0].attrs["aria-pressed"], "true");
  assert.match(popisek.textContent, /zkouška 40/);
  kratke = false;
  kresli();
  assert.deepEqual(tlacitka.map((b) => b.dataset.rhythmTempo), ["40", "50", "60"]);
  assert.equal(tlacitka[2].attrs["aria-pressed"], "true");
  assert.match(popisek.textContent, /zkouška 60/);
});

test("Bez progressbaru I používá čtvrťové a půlové, II přidá celou na čtyři doby", () => {
  function vytvor(vybranaLekce) {
    const generuj = funkce("vygenerujDelkyNot", {LEKCE, vybranaLekce,
      jeLekceRytmuBezLinky: () => true, CELKEM: 20, lekceRezim: "exam",
      Math: {floor: Math.floor, random: () => 0.7},
    });
    return Array.from(generuj(), (n) => n.delkaDoby);
  }
  const zaklad = vytvor(27);
  assert.equal(zaklad.length, 20);
  assert.ok(zaklad.filter((d) => d > 0).every((d) => d === 1 || d === 2));
  const dalsi = vytvor(28);
  assert.equal(dalsi.length, 20);
  assert.deepEqual(dalsi.filter((d) => d > 0), [4, 4, 4, 4, 4]);
  assert.match(js, /ui\.durationGuide\.hidden = !drzeni;/, "linka je skrytá při obou rytmických lekcích");
  assert.match(css, /\.rhythm-note\.is-whole \.rhythm-note-head/);
});

test("Celá nota v rytmu bez linky se kreslí prázdnou hlavičkou bez nožičky", () => {
  const uzly = [];
  const svg = (tag, attrs = {}) => ({tag, attrs, children: [], append(...p) {this.children.push(...p);}});
  const osnova = {dataset: {}, getBoundingClientRect: () => ({width: 350, height: 170}),
    setAttribute() {}, replaceChildren() {uzly.length = 0;}, append(u) {uzly.push(u);}};
  const rytmusBeats = {children: Array.from({length: 4}, () => ({classList: {toggle() {}}}))};
  const cviceni = [4, 0, 0, 0].map((delkaDoby) => ({delkaDoby}));
  const kresli = funkce("vykresliOsnovuRytmu", {
    ui: {svg: osnova, rhythmBeats: rytmusBeats}, svg,
    jeLekceDelek: () => true, jeLekceDrzeni: () => false,
    jeLekceOsminova: () => false, cviceni, RYTMUS_ROZBEH: 0,
    rytmusStav: {posledniTik: 0}, zmenZvyraznenouDobu() {},
  });
  kresli();
  const noty = uzly.filter((n) => n.attrs.class?.startsWith("rhythm-note"));
  assert.equal(noty.length, 1, "celá zabírá čtyři doby, není čtyřikrát kreslená");
  assert.equal(noty[0].attrs.class, "rhythm-note is-whole");
  assert.deepEqual(Array.from(noty[0].children, (n) => n.tag), ["ellipse"]);
});

test("Po splnění 29 se plánovaná 30 sama neodemkne a staré výsledky zůstávají", () => {
  const postupAkademie = {zkousky: Array(36).fill(2)};
  const odemcena = funkce("lekceOdemcena", {LEKCE, postupAkademie});
  assert.equal(odemcena(28), true);
  assert.equal(odemcena(29), false);
});
