import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const zac = js.indexOf("const LEKCE = [");
const konec = js.indexOf("\n];", zac) + 3;
const LEKCE = vm.runInNewContext(`${js.slice(zac, konec)}\nLEKCE`);

function funkce(jmeno, kontext = {}) {
  const zacatek = js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `Chybí funkce ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(zacatek, konec)})`, kontext);
}

test("Lekce 22 je rytmická výzva po třech pomalých lekcích a měří nástup, ne držení", () => {
  assert.equal(LEKCE.length, 38);
  assert.equal(LEKCE[21].nazev, "Osminová v rytmu");
  assert.equal(LEKCE[21].krok, "eighth-only");
  assert.equal(LEKCE[21].typ, "pulse");
  assert.match(LEKCE[21].rada, /‚RAZ‘.*metronomu.*‚A‘.*půlce/);
  assert.match(js, /const OSMINA_TOLERANCE_MS = 200;/);
  assert.match(js, /const OSMINA_TOLERANCE_TRENING_MS = 230;/);
  assert.match(js, /const OSMINA_UVODNI_DOBY = 0;/);
});

test("Cvičení osmin obsahuje 16 tónů do dvou čtyřdobých taktů", () => {
  const generuj = funkce("vygenerujCviceni", {jeLekceOsminova: () => true, CELKEM_OSMIN: 16});
  const noty = generuj();
  assert.equal(noty.length, 16);
  assert.ok(noty.every((n) => n.midi === 64 && n.stav === null && n.odchylkaRytmu === null));
});

test("Dvě osminové padají na začátek a polovinu doby; tolerance zkoušky je 200 ms", () => {
  const cviceni = Array.from({length: 16}, () => ({stav: null, odchylkaRytmu: null}));
  const zpravy = [];
  const hra = funkce("odpovezNaOsminu", {
    rytmusStav: {typ: "run", zacatek: 1000}, bezi: true, rucnePozastaveno: false, hotovo: false,
    RYTMUS_TEMPO: 60, OSMINA_UVODNI_DOBY: 0, cviceni, toleranceOsminy: () => 200,
    zpetnaVazba: (zprava) => zpravy.push(zprava), zmenaStatistik: () => {},
    aktualizujZvyrazneniOsmin: () => {},
  });
  hra(780); // Příliš brzy před koncem odpočtu; první nota zazní v čase 1000 ms.
  assert.ok(cviceni.every((n) => n.stav === null));
  hra(1000); // První osminová ihned po skončení odpočtu 3, 2, 1.
  hra(1500); // Druhá osminová do stejné doby.
  hra(2120); // Druhá doba +120 ms, stále správně.
  hra(2720); // Další osminová o 220 ms pozdě, chyba.
  assert.deepEqual(Array.from(cviceni.slice(0, 4), (n) => n.stav), ["ok", "ok", "ok", "bad"]);
  assert.equal(cviceni[3].odchylkaRytmu, 220);
  assert.equal(zpravy.length, 5);
});

test("Povolené časové okno nepřesáhne polovinu intervalu osmin a diagnostika ukáže odchylku", () => {
  const cviceni = Array.from({length: 16}, () => ({stav: null, odchylkaRytmu: null}));
  const zaznamy = [];
  const hra = funkce("odpovezNaOsminu", {
    rytmusStav: {typ: "run", zacatek: 1000}, bezi: true, rucnePozastaveno: false, hotovo: false,
    RYTMUS_TEMPO: 60, OSMINA_UVODNI_DOBY: 0, cviceni, toleranceOsminy: () => 230,
    zpetnaVazba: () => {}, zmenaStatistik: () => {}, aktualizujZvyrazneniOsmin: () => {},
    zapisDebug: (_, zaznam) => zaznamy.push(zaznam), formatDebugMs: (ms) => `${ms} ms`,
    performance: {now: () => 1000},
  });
  hra(1230, "dotyk:1", "pointerdown"); // +230 ms — ještě správně.
  hra(1731, "midi:0:64", "MIDI note-on"); // +231 ms — už mimo.
  assert.equal(cviceni[0].stav, "ok");
  assert.equal(cviceni[1].stav, "bad");
  assert.match(zaznamy[0], /dotyk.*odchylka 230 ms.*OK/);
  assert.match(zaznamy[1], /MIDI.*odchylka 231 ms.*MIMO/);
  assert.ok(230 < 60000 / 60 / 4, "okna sousedních osmin se nikdy nepřekrývají");
});

test("Osminová osnova má osm hlaviček se čtyřmi dvojicemi spojenými trámcem", () => {
  const uzly = [];
  const vytvor = (tag, attrs = {}, text = "") => ({tag, attrs, text, children: [], append(...potomci) {this.children.push(...potomci);}});
  const osnova = {dataset: {}, getBoundingClientRect: () => ({width: 350, height: 150}),
    setAttribute: () => {}, replaceChildren: () => {uzly.length = 0;}, append: (uzel) => uzly.push(uzel)};
  const kresli = funkce("vykresliOsnovuRytmu", {
    ui: {svg: osnova}, svg: vytvor, jeLekceDelek: () => false, jeLekceDrzeni: () => false,
    jeLekceOsminova: () => true, rytmusStav: null, performance: {now: () => 0},
    RYTMUS_TEMPO: 60, OSMINA_UVODNI_DOBY: 0,
    aktualizujZvyrazneniOsmin: () => {},
  });
  kresli();
  const noty = uzly.filter((n) => n.attrs.class === "rhythm-note is-eighth");
  const tramce = uzly.filter((n) => n.attrs.class === "rhythm-eighth-beam");
  assert.equal(noty.length, 8);
  assert.equal(tramce.length, 4);
  assert.ok(noty.every((n) => n.children[0].tag === "line" && n.children[1].tag === "ellipse"));
  assert.deepEqual(Array.from(noty, (n) => n.attrs["data-rhythm-note"]), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.ok(noty.every((n, i) => i === 0 || n.children[1].attrs.cx > noty[i - 1].children[1].attrs.cx));
});

test("Při osminách se hodnotí šestnáct stisků a vynechaný meziúder se skutečně zapíše", () => {
  const cviceni = Array.from({length: 16}, () => ({stav: null}));
  const zpravy = [];
  let index = 0;
  const animuj = funkce("aktualizujOsminy", {
    rytmusStav: {typ: "run", zacatek: 0, posledniTik: -1}, rytmusToken: 1,
    hotovo: false, RYTMUS_TEMPO: 60, OSMINA_UVODNI_DOBY: 0, cviceni,
    get index() {return index;}, set index(value) {index = value;},
    ui: {instructions: {classList: {add() {}, remove() {}}, textContent: ""}},
    toleranceOsminy: () => 230, zpetnaVazba: (zprava) => zpravy.push(zprava),
    zahrajKlikRytmu: () => {}, vykresliOsnovuRytmu: () => {},
    zmenaStatistik: () => {}, aktualizujZvyrazneniOsmin: () => {},
    requestAnimationFrame: () => {}, konciCviceni: () => {},
  });
  animuj(729, 1);
  assert.equal(index, 1, "první doba už prošla, druhá osminová ještě může přijít");
  animuj(731, 1);
  assert.equal(index, 2, "po toleranci se započítá zmeškaná druhá osminová");
  assert.equal(cviceni[0].stav, "miss");
  assert.equal(cviceni[1].stav, "miss");
  assert.ok(cviceni.slice(2).every((n) => n.stav === null));
  assert.ok(zpravy.some((z) => z.includes("osminová chyběla")));
});

test("Kruhový odpočet 4, 3, 2, 1 ubývá plynule, přesně na konci ukáže TEĎ a hned se hraje", () => {
  const cviceni = Array.from({length: 16}, () => ({stav: null}));
  const kliky = [];
  const tridy = new Set(["is-countdown"]);
  const pokyny = {textContent: "", progress: "", style: {setProperty(_, hodnota) {pokyny.progress = hodnota;}},
    classList: {add(trida) {tridy.add(trida);}, remove(trida) {tridy.delete(trida);}}};
  const animuj = funkce("aktualizujOsminy", {
    rytmusStav: {typ: "run", zacatek: 0, posledniTik: -1}, rytmusToken: 1,
    hotovo: false, RYTMUS_TEMPO: 60, OSMINA_UVODNI_DOBY: 0, cviceni, index: 0,
    ui: {instructions: pokyny}, toleranceOsminy: () => 230,
    zpetnaVazba: () => {}, zahrajKlikRytmu: (duraz) => kliky.push(duraz),
    vykresliOsnovuRytmu: () => {}, zmenaStatistik: () => {},
    aktualizujZvyrazneniOsmin: () => {}, requestAnimationFrame: () => {}, konciCviceni: () => {},
  });
  for (const [cas, cislo] of [[-4000, "4"], [-3000, "3"], [-2000, "2"], [-1000, "1"]]) {
    animuj(cas, 1);
    assert.equal(pokyny.textContent, cislo);
    assert.equal(pokyny.progress, "360deg");
    animuj(cas + 500, 1);
    assert.equal(pokyny.progress, "180deg", "kruh je po půl sekundě napůl vyprázdněný");
  }
  animuj(0, 1);
  assert.deepEqual(kliky, [false, false, false, false, true], "čtyři odpočtové kliky a zdůrazněný první herní úder");
  assert.equal(pokyny.textContent, "TEĎ!");
  assert.ok(tridy.has("is-go") && !tridy.has("is-countdown"));
  assert.equal(cviceni[0].stav, null, "první nota se nehodnotí jako zmeškaná před vlastním úderem");
  animuj(500, 1);
  assert.ok(!tridy.has("is-go"), "výzva TEĎ po půl sekundě uvolní výhled na noty");
  assert.match(pokyny.textContent, /Dvě osminové na každou dobu/);
});

test("Kruhový odpočet se zobrazuje v rytmických lekcích i na šířku", () => {
  const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
  assert.match(js, /ui\.shell\.classList\.toggle\("eighth-mode", osminy\)/);
  assert.match(js, /ui\.shell\.classList\.toggle\("pulse-mode", rytmus && !osminy && !drzeni\)/);
  assert.match(css, /\.app-shell\.rhythm-mode\.eighth-mode \.play-instruction\.is-countdown/);
  assert.match(css, /\.app-shell\.rhythm-mode\.pulse-mode \.play-instruction\.is-countdown/);
  assert.match(css, /conic-gradient\(from -90deg/);
  assert.match(css, /--countdown-progress/);
  assert.match(css, /\.play-instruction\.is-go/);
});

test("Na šířku jsou osminy seskupené do maximálně 420 px, na výšku se vejdou celé", () => {
  const polohy = (sirka) => {
    const uzly = [];
    const svg = (tag, attrs = {}) => ({tag, attrs, children: [], append(...items) {this.children.push(...items);}});
    const osnova = {dataset: {}, getBoundingClientRect: () => ({width: sirka, height: 150}),
      setAttribute: () => {}, replaceChildren: () => {uzly.length = 0;}, append: (n) => uzly.push(n)};
    const kresli = funkce("vykresliOsnovuRytmu", {
      ui: {svg: osnova}, svg, jeLekceDelek: () => false, jeLekceDrzeni: () => false,
      jeLekceOsminova: () => true, rytmusStav: null, performance: {now: () => 0},
      RYTMUS_TEMPO: 60, OSMINA_UVODNI_DOBY: 0, aktualizujZvyrazneniOsmin: () => {},
    });
    kresli();
    return uzly.filter((n) => n.attrs.class === "rhythm-note is-eighth")
      .map((n) => n.children[1].attrs.cx);
  };
  const portrait = polohy(350);
  const landscape = polohy(1420);
  assert.ok(portrait[0] >= 90 && portrait.at(-1) <= 324);
  assert.ok(landscape.at(-1) - landscape[0] <= 420);
  assert.ok(landscape[0] > 400 && landscape.at(-1) < 1050, "noty jsou uprostřed, nikoli od kraje ke kraji");
});
