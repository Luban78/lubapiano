import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
const zacatek = js.indexOf("const LEKCE = [");
const konec = js.indexOf("\n];", zacatek) + 3;
const LEKCE = vm.runInNewContext(`${js.slice(zacatek, konec)}\nLEKCE`);

function funkce(jmeno, kontext = {}) {
  const a = js.indexOf(`function ${jmeno}(`);
  const b = js.indexOf("\n}", a) + 2;
  assert.ok(a >= 0 && b > a, `Funkce ${jmeno} existuje`);
  return vm.runInNewContext(`(${js.slice(a, b)})`, kontext);
}

test("Lekce 12 je první opravdová rytmická lekce za 11 dokončenými lekcemi", () => {
  assert.equal(LEKCE.length, 37);
  assert.equal(LEKCE[11].nazev, "První pravidelná doba");
  assert.equal(LEKCE[12].nazev, "Co je doba?");
  assert.equal(LEKCE[11].typ, "pulse");
  assert.ok(LEKCE.slice(0, 11).every((lekce) => lekce.typ !== "pulse"));
  const odemcena = funkce("lekceOdemcena", {postupAkademie: {zkousky: Array(12).fill(2)}});
  assert.equal(odemcena(11), true, "po hotové lekci 11 je 12 dostupná");
  assert.match(html, /id="rhythmBeats"/);
  assert.match(html, /id="rhythmListen"/);
  assert.match(html, /id="rhythmTry"/);
  assert.match(css, /\.rhythm-beats span\.is-active/);
});

test("Osnova rytmu kreslí čtyři samostatné čtvrťové noty v přirozeném pořadí", () => {
  const uzly = [];
  const pozadovanaSvetla = [];
  const vytvor = (tag, attrs = {}, text = "") => ({
    tag, attrs, text, children: [], append(...potomci) {this.children.push(...potomci);},
  });
  const osnova = {
    getBoundingClientRect: () => ({width: 360, height: 138}),
    setAttribute: () => {}, replaceChildren: () => {uzly.length = 0;},
    append: (uzel) => uzly.push(uzel),
  };
  const kresli = funkce("vykresliOsnovuRytmu", {
    ui: {svg: osnova}, svg: vytvor,
    rytmusStav: {posledniTik: 5},
    zmenZvyraznenouDobu: (cislo) => pozadovanaSvetla.push(cislo),
  });
  kresli();
  const noty = uzly.filter((uzel) => uzel.attrs.class === "rhythm-note");
  assert.equal(noty.length, 4);
  assert.deepEqual(noty.map((n) => n.attrs["data-rhythm-note"]), [0, 1, 2, 3]);
  assert.ok(noty.every((n) => n.children[0].tag === "ellipse" && n.children[1].tag === "line"));
  const polohy = noty.map((n) => n.children[0].attrs.cx);
  assert.ok(polohy.every((x, i) => x >= 95 && x < 360 && (i === 0 || x > polohy[i - 1])));
  assert.deepEqual(pozadovanaSvetla, [1], "po otočení obrazovky zůstane svítit druhá nota");
});

test("Zvýraznění noty se vždy shoduje s odpovídajícím kolečkem 1–4", () => {
  const prvek = (i, klic) => {
    const tridy = new Set();
    return {
      dataset: {[klic]: String(i)},
      classList: {
        toggle(nazev, aktivni) {if (aktivni) tridy.add(nazev); else tridy.delete(nazev);},
        contains: (nazev) => tridy.has(nazev),
      },
    };
  };
  const kruhy = Array.from({length: 4}, (_, i) => prvek(i, "rhythmBeat"));
  const noty = Array.from({length: 4}, (_, i) => prvek(i, "rhythmNote"));
  const zvyrazni = funkce("zmenZvyraznenouDobu", {
    ui: {rhythmBeats: {children: kruhy}, svg: {querySelectorAll: () => noty}},
  });
  for (let i = 0; i < 4; i += 1) {
    zvyrazni(i);
    assert.deepEqual(kruhy.map((n) => n.classList.contains("is-active")), [0, 1, 2, 3].map((j) => i === j));
    assert.deepEqual(noty.map((n) => n.classList.contains("is-active")), [0, 1, 2, 3].map((j) => i === j));
  }
  zvyrazni();
  assert.ok([...kruhy, ...noty].every((n) => !n.classList.contains("is-active")), "po zastavení oba řádky zhasnou");
});

test("Lekce 12 po čtyřech dobách zhasne staré výsledky a začne barvit další čtveřici", () => {
  const vytvorPrvek = (i, klic) => {
    const tridy = new Set();
    return {dataset: {[klic]: String(i)}, classList: {
      toggle(nazev, zapnuto) {if (zapnuto) tridy.add(nazev); else tridy.delete(nazev);},
      contains: (nazev) => tridy.has(nazev),
    }};
  };
  const kruhy = Array.from({length: 4}, (_, i) => vytvorPrvek(i, "rhythmBeat"));
  const noty = Array.from({length: 4}, (_, i) => vytvorPrvek(i, "rhythmNote"));
  const cviceni = Array.from({length: 20}, (_, i) => ({stav: i < 4 ? "ok" : null}));
  const stav = {typ: "run", posledniTik: 3};
  const svg = {dataset: {rhythmBar: "0"}, querySelectorAll: () => noty};
  const zvyrazni = funkce("zmenZvyraznenouDobu", {
    jeLekceDrzeni: () => false, jeLekceDelek: () => false,
    RYTMUS_ROZBEH: 0, rytmusStav: stav, cviceni,
    ui: {svg, rhythmBeats: {children: kruhy}},
  });
  zvyrazni(3);
  assert.ok(kruhy.every((prvek) => prvek.classList.contains("is-correct")));
  stav.posledniTik = 4;
  zvyrazni(0);
  assert.equal(svg.dataset.rhythmBar, "1");
  assert.ok(kruhy.every((prvek) => !prvek.classList.contains("is-correct")), "nová čtveřice musí zhasnout");
  assert.ok(noty.every((prvek) => !prvek.classList.contains("is-correct")));
  cviceni[4].stav = "ok";
  zvyrazni(0);
  assert.ok(kruhy[0].classList.contains("is-correct"));
  assert.ok(noty[0].classList.contains("is-correct"));
  assert.ok(kruhy.slice(1).every((prvek) => !prvek.classList.contains("is-correct")));
});

test("Rytmická série má 20 skutečně hodnocených dob, ostatní generátory zůstávají", () => {
  const generuj = funkce("vygenerujCviceni", {
    jeRytmickaLekce: () => true,
    CELKEM: 20,
  });
  const noty = generuj();
  assert.equal(noty.length, 20);
  assert.ok(noty.every((n) => n.stav === null && n.odchylkaRytmu === null));
  assert.equal(new Set(noty.map((n) => n.midi)).size, 1, "na výšce tónu v první rytmické lekci nezáleží");
});

test("Časová tolerance je symetrická, předčasný i pozdní úder se hodnotí", () => {
  const hodnot = funkce("vyhodnotDobu", {RYTMUS_TOLERANCE_MS: 320});
  for (const ms of [-320, -100, 0, 120, 320]) assert.equal(hodnot(ms), "ok", `${ms} ms`);
  for (const ms of [-321, -480, 321, 480]) assert.equal(hodnot(ms), "bad", `${ms} ms`);
});

test("Hned první doba po 4–3–2–1 se hodnotí, ale během odpočtu se nehodnotí nic", () => {
  const cviceni = Array.from({length: 20}, () => ({midi: 64, stav: null}));
  const reakce = [];
  const ctx = {
    rytmusStav: {typ: "run", zacatek: 100}, bezi: true, rucnePozastaveno: false,
    hotovo: false, RYTMUS_TEMPO: 60, RYTMUS_ROZBEH: 0, CELKEM: 20,
    cviceni, performance: {now: () => 0},
    vyhodnotDobu: funkce("vyhodnotDobu", {RYTMUS_TOLERANCE_MS: 320}),
    zpetnaVazba: (zprava) => reakce.push(zprava), zmenaStatistik: () => {}, zmenZvyraznenouDobu: () => {},
  };
  const odpovez = funkce("odpovezNaDobu", ctx);
  ctx.performance.now = () => 99;
  odpovez();
  assert.equal(cviceni[0].stav, null, "během odpočtu nesmí vzniknout odpověď");
  ctx.performance.now = () => 100 + 120;
  odpovez();
  assert.equal(cviceni[0].stav, "ok");
  assert.equal(cviceni[0].odchylkaRytmu, 120);
  odpovez();
  assert.equal(cviceni[1].stav, null, "dvojklik nesmí splnit další dobu");
  ctx.performance.now = () => 100 + 1000 - 400;
  odpovez();
  assert.equal(cviceni[1].stav, "bad");
  assert.equal(cviceni[1].odchylkaRytmu, -400);
  assert.ok(reakce.some((s) => /brzy/.test(s)));
});

test("Metronom vynechané údery uzná jako chyby a nespustí falešný výsledek po 4 kliknutích", () => {
  const cviceni = Array.from({length: 20}, () => ({midi: 64, stav: null}));
  const kliky = [];
  let hotovo = 0;
  const ctx = {
    rytmusStav: {typ: "run", zacatek: 100, posledniTik: -1}, rytmusToken: 9,
    hotovo: false, rucnePozastaveno: false, index: 0,
    RYTMUS_TEMPO: 60, RYTMUS_ROZBEH: 0, RYTMUS_TOLERANCE_MS: 320, CELKEM: 20,
    cviceni, requestAnimationFrame: () => {},
    jeLekceDrzeni: () => false,
    ui: {instructions: {textContent: "", classList: {remove: () => {}, add: () => {}}}},
    zahrajKlikRytmu: (duraz) => kliky.push(duraz), zmenZvyraznenouDobu: () => {},
    zpetnaVazba: () => {}, zmenaStatistik: () => {}, konciCviceni: () => { hotovo += 1; },
  };
  const tik = funkce("aktualizujRytmus", ctx);
  tik(100, 9);
  assert.equal(kliky.length, 1, "první klik hned po skončení odpočtu");
  assert.equal(ctx.index, 0);
  assert.equal(hotovo, 0);
  tik(100 + 321, 9);
  assert.equal(cviceni[0].stav, "miss", "neodpovězená první doba se započítá");
  assert.equal(ctx.index, 1);
  tik(100 + 19000 + 321, 9);
  assert.equal(ctx.index, 20);
  assert.equal(cviceni.filter((n) => n.stav === "miss").length, 20);
  assert.equal(hotovo, 1);
});

test("Lekce 12 ukazuje plynulý kruhový odpočet 4, 3, 2, 1 a hned poté TEĎ", () => {
  const kliky = [];
  const zpravy = [];
  const promenne = {};
  const instrukce = {textContent: "", style: {setProperty: (klic, hodnota) => {promenne[klic] = hodnota;}}, classList: {remove: () => {}, add: () => {}}};
  const ctx = {
    rytmusStav: {typ: "run", zacatek: 4000, posledniTik: -1}, rytmusToken: 7,
    hotovo: false, rucnePozastaveno: false, index: 0,
    RYTMUS_TEMPO: 60, RYTMUS_ROZBEH: 0, RYTMUS_TOLERANCE_MS: 320, CELKEM: 20,
    cviceni: Array.from({length: 20}, () => ({stav: null})),
    jeLekceDrzeni: () => false,
    ui: {instructions: instrukce}, requestAnimationFrame: () => {},
    zahrajKlikRytmu: () => kliky.push("tik"), zmenZvyraznenouDobu: () => {},
    zpetnaVazba: (text) => zpravy.push(text), zmenaStatistik: () => {},
    konciCviceni: () => { throw Error("Před startem nesmí skončit cvičení"); },
  };
  const tik = funkce("aktualizujRytmus", ctx);
  tik(100, 7);
  assert.match(instrukce.textContent, /4/);
  assert.equal(promenne["--countdown-progress"], "324deg");
  tik(1100, 7);
  assert.match(instrukce.textContent, /3/);
  tik(2100, 7);
  assert.match(instrukce.textContent, /2/);
  tik(3100, 7);
  assert.match(instrukce.textContent, /1/);
  assert.equal(kliky.length, 4, "každé číslo odpočtu doprovází jeden klik");
  assert.equal(ctx.index, 0, "odpočet se nesmí hodnotit jako chyba");
  tik(4000, 7);
  assert.equal(kliky.length, 5, "první hodnocený úder přijde hned po odpočtu");
  assert.match(instrukce.textContent, /TEĎ/);
});

test("Trenér rytmu počítá brzy, pozdě a vynecháno, nezaměňuje je se slabou notou E4", () => {
  const zaznamyTrenera = {lekce: Array.from({length: 13}, () => ({pocet: 0, posledni: null, noty: {}, rytmus: {brzy: 0, pozde: 0, zmeskane: 0}}))};
  let ulozeni = 0;
  const uloz = funkce("ulozVysledekTrenera", {
    LEKCE, zaznamyTrenera, ulozZaznamyTrenera: () => { ulozeni++; return true; },
  });
  uloz(12, [{stav: "bad", odchylkaRytmu: -390}, {stav: "bad", odchylkaRytmu: 430}, {stav: "miss"}, {stav: "ok"}], "practice", 25);
  assert.equal(ulozeni, 1);
  assert.deepEqual({...zaznamyTrenera.lekce[12].rytmus}, {brzy: 1, pozde: 1, zmeskane: 1});
  assert.equal(zaznamyTrenera.lekce[12].pocet, 1);
  const slabe = funkce("slabeNotyTrenera", {LEKCE, zaznamyTrenera});
  assert.deepEqual(Array.from(slabe(12)), []);
});

test("Pauza neposune následující dobu a po pokračování zůstane stejná série", () => {
  const ui = {rhythmTry: {textContent: ""}};
  const ctx = {
    spusteno: true, hotovo: false, cekamNaOpravu: false,
    rytmusStav: {typ: "run", zacatek: 2000}, rucnePozastaveno: false, bezi: true,
    performance: {now: () => 5500}, jeRytmickaLekce: () => true,
    ui, zpetnaVazba: () => {},
  };
  const pauza = funkce("pauza", ctx);
  pauza();
  assert.equal(ctx.rucnePozastaveno, true);
  assert.equal(ctx.bezi, false);
  assert.equal(ui.rhythmTry.textContent, "▶ Pokračovat");
  ctx.performance.now = () => 8500;
  pauza();
  assert.equal(ctx.bezi, true);
  assert.equal(ctx.rytmusStav.zacatek, 5000, "tři sekundy pauzy posunou začátek o tři sekundy");
  assert.equal(ui.rhythmTry.textContent, "Pozastavit");
});
