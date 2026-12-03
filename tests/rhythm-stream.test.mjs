import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");

function funkce(jmeno, kontext = {}) {
  const zacatek = js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `chybí ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(zacatek, konec)})`, kontext);
}

function uzel(tag, atributy = {}) {
  const tridy = new Set(String(atributy.class || "").split(" ").filter(Boolean));
  return {
    tag, attrs: {...atributy}, children: [],
    dataset: atributy["data-rhythm-note"] === undefined ? {} : {rhythmNote: String(atributy["data-rhythm-note"])},
    append(...nove) {this.children.push(...nove);},
    setAttribute(klic, hodnota) {this.attrs[klic] = String(hodnota);},
    classList: {
      toggle(jmeno, ano) {if (ano) tridy.add(jmeno); else tridy.delete(jmeno);},
      contains(jmeno) {return tridy.has(jmeno);},
    },
  };
}

function vsechny(uzly) {
  return uzly.flatMap((u) => [u, ...vsechny(u.children)]);
}

function pripravProud(sirka = 350) {
  // Pět čtyřdobých taktů; celé i půlové noty mají vyplněné pokračující doby.
  const vzor = [1, 1, 2, 0, 1, 1, 2, 0, 4, 0, 0, 0, 1, 1, 1, 1, 2, 0, 2, 0];
  let posledniZacatek = 0;
  const cviceni = vzor.map((delkaDoby, i) => {
    if (delkaDoby) posledniZacatek = i;
    return {delkaDoby, zacatekNoty: posledniZacatek, stav: null};
  });
  const uzly = [];
  const osnova = {
    dataset: {},
    getBoundingClientRect: () => ({width: sirka, height: 170}),
    setAttribute() {},
    replaceChildren() {uzly.length = 0;},
    append(u) {uzly.push(u);},
    querySelector(vyber) {return vsechny(uzly).find((u) => vyber === ".rhythm-note-stream" && u.attrs.class === "rhythm-note-stream") || null;},
    querySelectorAll(vyber) {return vsechny(uzly).filter((u) => vyber === ".rhythm-note" && String(u.attrs.class || "").split(" ").includes("rhythm-note"));},
  };
  const kruhy = Array.from({length: 4}, (_, i) => ({dataset: {rhythmBeat: String(i)}, classList: uzel("span").classList}));
  const ui = {svg: osnova, rhythmBeats: {children: kruhy}};
  const stav = {typ: "run", zacatek: 1000, posledniTik: -1};
  const nakresli = funkce("vykresliOsnovuRytmu", {
    ui, svg: uzel, cviceni,
    jeLekceDelek: () => true, jeLekceDrzeni: () => false,
    jeLekceOsminova: () => false, jeLekceRytmuBezLinky: () => true,
    RYTMUS_ROZBEH: 0, rytmusStav: stav,
    performance: {now: () => 0},
    aktualizujProudRytmu() {}, zmenZvyraznenouDobu() {},
  });
  nakresli();
  return {ui, stav, cviceni, uzly, kruhy,
    noty: osnova.querySelectorAll(".rhythm-note"),
    proud: osnova.querySelector(".rhythm-note-stream")};
}

test("Lekce 29–30 ukazují proud not s náhledem za hranici aktuálního taktu", () => {
  const t = pripravProud(350);
  assert.ok(t.proud, "existuje jediná plynulá notová řada");
  assert.equal(t.noty.length, 13, "všech pět taktů je vykresleno před začátkem hry");
  assert.deepEqual(t.noty.slice(0, 4).map((n) => n.attrs["data-rhythm-note"]), [0, 1, 2, 4]);
  const prvni = Number(t.noty[0].children[0].attrs.cx);
  const ctvrtyTakt = Number(t.noty[3].children[0].attrs.cx);
  assert.ok(ctvrtyTakt > prvni, "další takt je už napravo");
  assert.ok(ctvrtyTakt < 350 - 8, "na telefonu 350 px je první nota druhého taktu vidět už během odpočtu");
  assert.ok(t.uzly.some((u) => u.attrs.class === "rhythm-read-line"), "pevná tyrkysová čára určuje místo stisku");
  assert.ok(vsechny(t.uzly).some((u) => u.tag === "clipPath"), "minulé noty nemohou překrýt houslový klíč");
  assert.ok(vsechny(t.uzly).some((u) => u.children.includes(t.proud) && u.attrs["clip-path"] === "url(#rhythm-stream-clip)"),
    "ořez musí být na pevném rodiči, nikoli odjíždět spolu s notami");
  assert.equal(t.proud.children.filter((u) => u.attrs.class === "rhythm-barline").length, 4);
});

test("Celá i půlová nota v proudící osnově zachovává správný tvar", () => {
  const t = pripravProud();
  const cela = t.noty.find((n) => n.attrs["data-rhythm-note"] === 8);
  const pulova = t.noty.find((n) => n.attrs["data-rhythm-note"] === 2);
  assert.equal(cela.attrs.class, "rhythm-note is-whole");
  assert.deepEqual(cela.children.map((u) => u.tag), ["ellipse"], "celá nemá nožičku");
  assert.equal(pulova.attrs.class, "rhythm-note is-half");
  assert.deepEqual(pulova.children.map((u) => u.tag), ["ellipse", "line"]);
});

test("Pruh přejede dva rozestupy během 4–3–2–1 a první nota dorazí přesně na TEĎ", () => {
  const t = pripravProud();
  const posun = funkce("aktualizujProudRytmu", {
    ui: t.ui, cviceni: t.cviceni, CELKEM: 20, RYTMUS_TEMPO: 40,
    rytmusStav: t.stav, jeLekceRytmuBezLinky: () => true,
  });
  const krok = Number(t.ui.svg.dataset.rhythmStreamStep);
  posun(-5000);
  assert.equal(t.proud.attrs.transform, `translate(${(2 * krok).toFixed(2)} 0)`, "první nota ještě není na čáře HRAJ");
  posun(-2000);
  assert.equal(t.proud.attrs.transform, `translate(${krok.toFixed(2)} 0)`, "uprostřed odpočtu je nota o rozestup blíž");
  posun(1000);
  assert.equal(t.proud.attrs.transform, "translate(0.00 0)", "přesně na začátku hry je první nota pod čárou");
  posun(1750);
  assert.equal(t.proud.attrs.transform, `translate(${(-krok / 2).toFixed(2)} 0)`);
  posun(7000);
  assert.equal(t.proud.attrs.transform, `translate(${(-krok * 4).toFixed(2)} 0)`, "nový takt přijede plynule na čáru");
  assert.match(js, /aktualizujProudRytmu\(cas\)/, "pruh se aktualizuje během každého snímku");
  assert.match(js, /&& !\(typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky\(\)\)\) vykresliOsnovuRytmu\(\)/,
    "na začátku taktu se celý obrázek nesmí náhle překreslit");
});

test("Hodnocení a počítací kolečka zůstanou navázaná na skutečný takt v proudu", () => {
  const t = pripravProud();
  const zvyrazni = funkce("zmenZvyraznenouDobu", {
    ui: t.ui, cviceni: t.cviceni, rytmusStav: t.stav,
    jeLekceDrzeni: () => false, jeLekceDelek: () => true,
    jeLekceRytmuBezLinky: () => true, RYTMUS_ROZBEH: 0,
  });
  t.stav.posledniTik = 0;
  zvyrazni(0);
  assert.ok(t.noty[0].classList.contains("is-active"));
  t.cviceni[0].stav = "ok";
  t.stav.posledniTik = 4;
  zvyrazni(0);
  assert.equal(t.ui.svg.dataset.rhythmBar, "1");
  assert.ok(t.noty[0].classList.contains("is-correct"), "minulá nota si ponechá výsledek");
  const dalsi = t.noty.find((n) => n.attrs["data-rhythm-note"] === 4);
  assert.ok(dalsi.classList.contains("is-active"));
  assert.ok(t.kruhy[2].classList.contains("is-half-start"), "půlová začíná na třetí době dalšího taktu");
  assert.ok(t.kruhy[3].classList.contains("is-half-tail"));
});

test("Odpočet lekcí 29–30 leží pod notami, na šířku vlevo od herní čáry", () => {
  assert.match(css, /\.app-shell\.rhythm-mode\.duration-mode\.pulse-mode \.play-instruction\.is-countdown,[\s\S]*?top: 69%;/);
  assert.match(css, /\.app-shell\.focus\.rhythm-mode\.duration-mode\.pulse-mode \.play-instruction\.is-countdown,[\s\S]*?left: 58px;/);
  assert.match(js, /Na osnově je TYRKYSOVÁ ČÁRA/);
});

test("Pomocná linka ukazuje délku skutečné noty podle stejného metronomu", () => {
  const t = pripravProud();
  const ui = {rhythmHelpLabel: {textContent: ""}, rhythmHelpFill: {style: {width: ""}}};
  const stav = {typ: "run", zacatek: 1000};
  const ukaz = funkce("aktualizujPomocnouLinkuRytmu", {
    ui, rytmusStav: stav, cviceni: t.cviceni, RYTMUS_TEMPO: 40,
    jeLekceRytmuBezLinky: () => true, akademieVolby: {pomocnaLinkaRytmu: true},
  });
  ukaz(-3500);
  assert.equal(ui.rhythmHelpFill.style.width, "0%", "během odpočtu je linka připravená");
  ukaz(1750);
  assert.equal(ui.rhythmHelpFill.style.width, "50%");
  assert.match(ui.rhythmHelpLabel.textContent, /Čtvrťová/);
  ukaz(4000);
  assert.equal(ui.rhythmHelpFill.style.width, "0%", "půlová začíná s prázdnou linkou");
  ukaz(5500);
  assert.equal(ui.rhythmHelpFill.style.width, "50%", "půlová se plní přes druhou dobu");
  assert.match(ui.rhythmHelpLabel.textContent, /Půlová/);
  ukaz(16000);
  assert.equal(ui.rhythmHelpFill.style.width, "50%", "celá se plní přes čtyři doby");
  assert.match(ui.rhythmHelpLabel.textContent, /Celá/);
});

test("Pomocnou linku lze ukázat a skrýt bez ovlivnění not a hodnocení", () => {
  const atributy = {};
  const ui = {
    rhythmHelpArea: {hidden: true}, rhythmHelp: {hidden: true},
    rhythmHelpToggle: {textContent: "", setAttribute: (j, v) => {atributy[j] = v;}},
  };
  const volby = {pomocnaLinkaRytmu: true};
  const zobraz = funkce("vykresliPomocnouLinkuRytmu", {ui, akademieVolby: volby, jeLekceRytmuBezLinky: () => true});
  zobraz();
  assert.equal(ui.rhythmHelpArea.hidden, false);
  assert.equal(ui.rhythmHelp.hidden, false);
  assert.equal(atributy["aria-pressed"], "true");
  volby.pomocnaLinkaRytmu = false;
  zobraz();
  assert.equal(ui.rhythmHelpArea.hidden, false, "zůstává malé tlačítko Ukázat");
  assert.equal(ui.rhythmHelp.hidden, true, "linka zmizí");
  assert.match(ui.rhythmHelpToggle.textContent, /Ukázat/);
  assert.equal(atributy["aria-pressed"], "false");
  assert.match(css, /\.rhythm-help-area \{ position: absolute;/);
  assert.match(css, /\.rhythm-help-area\[hidden\], \.rhythm-help\[hidden\] \{ display: none; \}/);
  assert.match(js, /aktualizujPomocnouLinkuRytmu\(cas\)/, "animuje se podle skutečného času");
});

test("Každá nota má přesný bod stisku nad středem hlavičky, nikoli nad okrajem",()=>{
  const t=pripravProud();
  const znacky=t.proud.children.filter(u=>u.attrs.class==="rhythm-onset-marker");
  assert.equal(znacky.length,t.noty.length);
  for(const nota of t.noty) {
    const znacka=znacky.find(u=>u.attrs["data-rhythm-onset"]===nota.attrs["data-rhythm-note"]);
    assert.ok(znacka);
    assert.equal(znacka.attrs.cx,nota.children[0].attrs.cx);
  }
  assert.ok(t.uzly.some(u=>u.attrs.class==="rhythm-read-label"));
});
