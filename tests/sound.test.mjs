import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");

function kodFunkce(jmeno) {
  const zacatek = js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `${jmeno} chybí`);
  return js.slice(zacatek, konec);
}

test("Tóny mají odpovídající ladění včetně různých oktáv", () => {
  const frekvence = vm.runInNewContext(`(${kodFunkce("frekvenceNoty")})`);
  assert.equal(frekvence(69), 440);
  assert.ok(Math.abs(frekvence(60) - 261.626) < .01);
  assert.ok(Math.abs(frekvence(48) - 130.813) < .01);
  assert.equal(frekvence(72) / frekvence(60), 2);
});

test("Dotyk klávesy používá pointerdown/pointerup, MIDI zvuk nedvojí", () => {
  assert.match(kodFunkce("vytvorKlaviaturu"), /pointerdown/);
  assert.match(kodFunkce("vytvorKlaviaturu"), /pointerup/);
  assert.match(kodFunkce("vytvorKlaviaturu"), /vytvorZvukovyHlas\(midi, true\)/);
  assert.match(kodFunkce("vytvorNazvy"), /zahrajZvukNoty\(midi\)/);
  assert.doesNotMatch(kodFunkce("prijmiMidi"), /zahrajZvukNoty/);
  assert.match(html, /id="soundButton"/);
  assert.match(css, /\.app-shell\.focus \.input-header, \.app-shell\.focus \.input-hint/);
});

test("Klaviatura má vyhrazené dotyky a prohlížeč nesmí převzít akord jako gesto", () => {
  assert.match(css, /\.virtual-keyboard \{[^}]*touch-action: none/);
  assert.match(css, /\.piano-key \{[^}]*touch-action: none/);
  assert.match(css, /button \{[^}]*touch-action: manipulation/, "běžná tlačítka fungují dál");
});

test("Web Audio přehraje harmonické, ukončí uzly a při vypnutí zůstane zticha", () => {
  const oscilatory = [];
  const obalky = [];
  let contexts = 0;
  class FakeAudioContext {
    constructor() { this.state = "running"; this.currentTime = 42; this.destination = {}; contexts += 1; }
    createGain() {
      const uzel = {
        gain: {value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}},
        connect() {}, disconnect() { this.odpojen = true; },
      };
      obalky.push(uzel);
      return uzel;
    }
    createOscillator() {
      const uzel = {
        frequency: {setValueAtTime(value) { uzel.hz = value; }},
        connect() {}, start(time) { this.startTime = time; }, stop(time) { this.stopTime = time; },
        disconnect() { this.odpojen = true; },
      };
      oscilatory.push(uzel);
      return uzel;
    }
  }
  const context = {window: {AudioContext: FakeAudioContext}, zvukZapnuty: true, zvukovyKontext: null, drzeneZvuky: new Set(), klavirniVzorky: new Map(), cestaKlavirnihoVzorku: () => null};
  vm.runInNewContext(["frekvenceNoty", "ziskejZvukovyKontext", "vytvorZvukovyHlas", "ukonciDrzenyZvuk", "uvolniVsechnyZvuky", "zahrajZvukNoty"].map(kodFunkce).join("\n") + "\nthis.zahraj = zahrajZvukNoty; this.drzeny = vytvorZvukovyHlas; this.uvolni = ukonciDrzenyZvuk; this.uvolniVse = uvolniVsechnyZvuky", context);
  assert.equal(context.zahraj(69), true);
  assert.equal(context.zahraj(60), true);
  assert.equal(contexts, 1, "zvukový kontext se mezi notami sdílí");
  assert.equal(oscilatory.length, 6);
  assert.equal(oscilatory[0].hz, 440);
  assert.equal(oscilatory[1].hz, 440 * 2.005);
  assert.equal(oscilatory[0].stopTime - oscilatory[0].startTime, 1);
  for (const oscilator of oscilatory) oscilator.onended();
  assert.ok(oscilatory.every((o) => o.odpojen));
  assert.ok(obalky.every((o) => o.odpojen));
  context.zvukZapnuty = false;
  assert.equal(context.zahraj(69), false);
  assert.equal(context.zahraj(-10), false);
  assert.equal(oscilatory.length, 6);
});

test("Držený tón nepřestane po sekundě; končí teprve při uvolnění", () => {
  const oscilatory = [];
  const obalky = [];
  class FakeAudioContext {
    constructor() { this.state = "running"; this.currentTime = 12; this.destination = {}; }
    createGain() {
      const uzel = {
        gain: {value: 0.075, setValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() { uzel.uvolneno = true; }},
        connect() {}, disconnect() {},
      };
      obalky.push(uzel);
      return uzel;
    }
    createOscillator() {
      const osc = {
        frequency: {setValueAtTime() {}}, connect() {}, disconnect() {}, start() {},
        stop(cas) { this.stopTime = cas; },
      };
      oscilatory.push(osc);
      return osc;
    }
  }
  const kontext = {window: {AudioContext: FakeAudioContext}, zvukZapnuty: true, zvukovyKontext: null, drzeneZvuky: new Set(), klavirniVzorky: new Map(), cestaKlavirnihoVzorku: () => null};
  vm.runInNewContext(["frekvenceNoty", "ziskejZvukovyKontext", "vytvorZvukovyHlas", "ukonciDrzenyZvuk", "uvolniVsechnyZvuky"].map(kodFunkce).join("\n") + "\nthis.vytvor = vytvorZvukovyHlas; this.uvolni = ukonciDrzenyZvuk; this.uvolniVse = uvolniVsechnyZvuky", kontext);
  const hlas = kontext.vytvor(60, true);
  assert.ok(hlas);
  assert.equal(oscilatory[0].stopTime, 42, "při stisku zní déle než sekundu");
  hlas.ctx.currentTime = 14.5;
  kontext.uvolni(hlas);
  assert.ok(Math.abs(oscilatory[0].stopTime - 14.66) < .001);
  assert.ok(obalky[0].uvolneno, "při uvolnění se tlumí hlasitost");
  assert.equal(kontext.drzeneZvuky.size, 0);
  kontext.uvolni(hlas);
  assert.ok(Math.abs(oscilatory[0].stopTime - 14.66) < .001, "druhé uvolnění je bezpečné");
  kontext.vytvor(64, true);
  kontext.uvolniVse();
  assert.equal(kontext.drzeneZvuky.size, 0, "při opuštění obrazovky se zvuky vypnou");
});

test("Výuka délek ukončí zvuk rychle, ale běžné piano zachová 0,8 s dozvuk", () => {
  const uvolni = vm.runInNewContext(`(${kodFunkce("ukonciDrzenyZvuk")})`, {drzeneZvuky: new Set()});
  const hlas = () => {
    const zdroj = {stop(cas) {this.konec = cas;}};
    const objekt = {hotovo: false, vzorek: true, ctx: {currentTime: 10},
      obalka: {gain: {value: 0.4, cancelScheduledValues() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {}}},
      oscilatory: [zdroj]};
    return {objekt, zdroj};
  };
  const bezne = hlas();
  uvolni(bezne.objekt);
  assert.ok(Math.abs(bezne.zdroj.konec - 10.82) < .001);
  const rytmus = hlas();
  uvolni(rytmus.objekt, true);
  assert.ok(Math.abs(rytmus.zdroj.konec - 10.12) < .001, "půlová nesmí po dvou sekundách ještě dlouho znít");
});

test("Dotyk se započítá už při stisku, uvolnění a následný click jej nezapočítají podruhé", () => {
  const klavesy = [];
  const odpovedi = [];
  const zapnute = [];
  const vypnute = [];
  const klaviatura = {clientWidth: 390, style: {}, replaceChildren: () => { klavesy.length = 0; }, append: (el) => klavesy.push(el)};
  const doc = {createElement: () => ({
    dataset: {}, style: {}, handlery: {},
    classList: {add() {}, remove() {}},
    setAttribute() {}, append() {}, setPointerCapture() {},
    addEventListener(nazev, fn) { this.handlery[nazev] = fn; },
  })};
  const kontext = {
    ui: {keyboard: klaviatura}, document: doc,
    volba: {clef: "treble"}, window: {innerWidth: 390, innerHeight: 850},
    BILE: new Set([0, 2, 4, 5, 7, 9, 11]),
    jenJednaOktava: () => true, presnaDotykovaOdpoved: () => false,
    nazevNoty: () => "C4", jmenoBezOktavy: () => "C",
    uvolniVsechnyZvuky: () => {}, pripravVzorkyKlaviatury: () => {},
    vytvorZvukovyHlas: (midi, drzet) => { const hlas = {midi, drzet}; zapnute.push(hlas); return hlas; },
    ukonciDrzenyZvuk: (hlas) => { if (hlas) vypnute.push(hlas); },
    zahrajZvukNoty: (midi) => { zapnute.push({midi, drzet: false}); },
    odpovez: (...data) => odpovedi.push(data),
    casVstupu: () => 1234,
    jeLekceDrzeni: () => false,
  };
  vm.runInNewContext(`(${kodFunkce("vytvorKlaviaturu")})`, kontext)();
  const c4 = klavesy.find((k) => k.dataset.midi === "60");
  assert.ok(c4);
  c4.handlery.pointerdown({pointerId: 10, pointerType: "touch", button: 0});
  assert.deepEqual(odpovedi, [[60, true, "dotyk:10", 1234, "pointerdown"]]);
  assert.equal(zapnute.length, 1);
  assert.equal(zapnute[0].drzet, true);
  c4.handlery.pointerup({pointerId: 10});
  assert.equal(vypnute.length, 1);
  c4.handlery.click({detail: 0}); // Některé WebView hlásí detail 0 i po dotyku.
  assert.equal(odpovedi.length, 1, "syntetický click po pointerup není další odpověď");
  assert.equal(zapnute.length, 1, "po uvolnění nepřehraje znovu krátký tón");
  c4.handlery.click({detail: 0});
  assert.equal(odpovedi.length, 2, "aktivace tlačítka klávesnicí stále funguje");
  assert.equal(zapnute.length, 2);
  assert.equal(zapnute[1].drzet, false);
});

test("Na široké dotykové klaviatuře při akordu svítí všechny tři klávesy nezávisle", () => {
  const klavesy = [];
  const odpovedi = [];
  const doc = {createElement: () => {
    const tridy = new Set();
    return {
      dataset: {}, style: {}, handlery: {},
      classList: {add: (trida) => tridy.add(trida), remove: (trida) => tridy.delete(trida), contains: (trida) => tridy.has(trida)},
      setAttribute() {}, append() {}, setPointerCapture() {},
      addEventListener(nazev, fn) { this.handlery[nazev] = fn; },
    };
  }};
  const kontext = {
    ui: {keyboard: {clientWidth: 880, style: {}, replaceChildren() { klavesy.length = 0; }, append: (k) => klavesy.push(k)}},
    document: doc, volba: {clef: "treble"}, window: {innerWidth: 880, innerHeight: 390},
    BILE: new Set([0, 2, 4, 5, 7, 9, 11]),
    jenJednaOktava: () => false, presnaDotykovaOdpoved: () => true,
    nazevNoty: () => "C4", jmenoBezOktavy: () => "C",
    uvolniVsechnyZvuky() {}, pripravVzorkyKlaviatury() {},
    vytvorZvukovyHlas: (midi) => ({midi}), ukonciDrzenyZvuk() {},
    odpovez: (midi) => odpovedi.push(midi),
    casVstupu: () => 1234,
    jeLekceDrzeni: () => false,
  };
  vm.runInNewContext(`(${kodFunkce("vytvorKlaviaturu")})`, kontext)();
  const akord = [60, 64, 67].map((midi) => klavesy.find((k) => Number(k.dataset.midi) === midi));
  akord.forEach((k, i) => k.handlery.pointerdown({pointerId: i + 1, pointerType: "touch", button: 0}));
  assert.ok(akord.every((k) => k.classList.contains("active")), "všechny prsty mají vlastní zvýraznění");
  assert.deepEqual(odpovedi, [60, 64, 67], "každá nota je zahraná právě jednou");
  akord[1].handlery.pointerup({pointerId: 2});
  assert.equal(akord[1].classList.contains("active"), false);
  assert.ok(akord[0].classList.contains("active") && akord[2].classList.contains("active"));
  akord[0].handlery.pointerup({pointerId: 1});
  akord[2].handlery.pointercancel({pointerId: 3});
  assert.ok(akord.every((k) => !k.classList.contains("active")), "klávesy po uvolnění nezůstanou svítit");
});

test("Zapnuto a vypnuto se ukládá lokálně; bez úložiště zvuk stále funguje", () => {
  const zaznam = [];
  const tlacitko = {disabled: false, textContent: "", setAttribute(nazev, hodnota) { zaznam.push([nazev, hodnota]); }};
  const context = {
    ZVUK_KLIC: "test-zvuk",
    zvukZapnuty: true,
    ui: {sound: tlacitko},
    window: {AudioContext: class {}},
    uvolniVsechnyZvuky: () => {},
    localStorage: {getItem: () => "off", setItem: (...data) => zaznam.push(data)},
  };
  vm.runInNewContext(["nactiZvuk", "aktualizujTlacitkoZvuku", "nastavZvuk"].map(kodFunkce).join("\n") + "\nthis.zvuk = {nactiZvuk, nastavZvuk}", context);
  assert.equal(context.zvuk.nactiZvuk(), false);
  context.zvuk.nastavZvuk(false);
  assert.equal(tlacitko.textContent, "🔇 Ticho");
  assert.ok(zaznam.some((z) => z[0] === "test-zvuk" && z[1] === "off"));
  context.zvuk.nastavZvuk(true);
  assert.equal(tlacitko.textContent, "🎹 Piano");
  context.localStorage.setItem = () => { throw new Error("ukládání zakázáno"); };
  assert.doesNotThrow(() => context.zvuk.nastavZvuk(false));
});

test("Krátký dozvuk patří pouze do aktivního hodnocení délek",()=>{
 const ctx={jeLekceDelek:()=>true,spusteno:false,bezi:false,hotovo:false,rucnePozastaveno:false,rytmusStav:null,jeMelodieCteni:()=>false,jeMelodieJenStisky:()=>false,jeLekceDrzeni:()=>true,pocetDobDrzeni:()=>2,RYTMUS_TEMPO:60};
 ctx.dozvukRytmu=vm.runInNewContext("("+kodFunkce("dozvukRytmu")+")",{rezervaUvolneni:vm.runInNewContext("("+kodFunkce("rezervaUvolneni")+")")});
 const f=vm.runInNewContext("("+kodFunkce("dozvukDotykoveKlavesy")+")",ctx);
 assert.equal(f(),false,"před startem");ctx.spusteno=true;ctx.bezi=true;ctx.rytmusStav={typ:"run"};
 assert.equal(f(),.035,"aktivní délka");
 ctx.pocetDobDrzeni=()=>.125;assert.equal(f(),.009375,"krátká nota při 60 BPM");
 ctx.rucnePozastaveno=true;assert.equal(f(),false,"pauza");ctx.rucnePozastaveno=false;
 ctx.jeMelodieCteni=()=>true;assert.equal(f(),false);ctx.jeMelodieCteni=()=>false;
 ctx.jeMelodieJenStisky=()=>true;assert.equal(f(),false);ctx.jeMelodieJenStisky=()=>false;
 ctx.hotovo=true;assert.equal(f(),false,"po dokončení");ctx.hotovo=false;
 ctx.rytmusStav={typ:"demo"};assert.equal(f(),false,"poslech");
 ctx.rytmusStav={typ:"run"};ctx.jeLekceDelek=()=>false;assert.equal(f(),false,"volný trénink");
});
test("Dozvuk poslední noty je zachycen před vyhodnocením a dokončením série",()=>{
 const kod=kodFunkce("vytvorKlaviaturu");
 const release=kod.slice(kod.indexOf("const uvolniKlavesu ="),kod.indexOf('klavesa.addEventListener("pointerup"'));
 assert.ok(release.indexOf("dozvukDotykoveKlavesy()")<release.indexOf("odpovezNaDelkuKonec("));
 assert.match(release,/ukonciDrzenyZvuk\(drzeneKlavesy.get\(event.pointerId\), dozvuk\)/);
});
