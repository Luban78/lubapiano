import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";

const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../dist/sw.js", import.meta.url), "utf8");
const nazvy = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"];

function funkce(jmeno) {
  const asyncZacatek = js.indexOf(`async function ${jmeno}(`);
  const zacatek = asyncZacatek >= 0 ? asyncZacatek : js.indexOf(`function ${jmeno}(`);
  const konec = js.indexOf("\n}", zacatek) + 2;
  assert.ok(zacatek >= 0 && konec > zacatek, `${jmeno} nenalezeno`);
  return js.slice(zacatek, konec);
}

test("Samplované tóny přesně odpovídají klaviatuře C2–H5", () => {
  const kontext = {ZVUK_VZOREK_OD: 36, ZVUK_VZOREK_DO: 83, ZVUK_VZOREK_NOTY: nazvy};
  vm.runInNewContext(funkce("cestaKlavirnihoVzorku") + "\nthis.cesta = cestaKlavirnihoVzorku", kontext);
  assert.equal(kontext.cesta(36), "./sounds/piano/INSPiano_Vel03_C2_01.ogg");
  assert.equal(kontext.cesta(60), "./sounds/piano/INSPiano_Vel03_C4_01.ogg");
  assert.equal(kontext.cesta(61), "./sounds/piano/INSPiano_Vel03_Cs4_01.ogg");
  assert.equal(kontext.cesta(69), "./sounds/piano/INSPiano_Vel03_A4_01.ogg");
  assert.equal(kontext.cesta(83), "./sounds/piano/INSPiano_Vel03_B5_01.ogg");
  assert.equal(kontext.cesta(35), null);
  assert.equal(kontext.cesta(84), null);
  assert.match(worker, /length: 48/);
  assert.match(worker, /PREFETCH_PIANO/);
});

test("Skutečné piano používá AudioBuffer a při uvolnění přirozeně doznívá", () => {
  const zdroje = [];
  const upravy = [];
  class FakeCtx {
    constructor() { this.state = "running"; this.currentTime = 5; this.destination = {}; }
    createGain() {
      return {gain: {value: .62, setValueAtTime(...args) { upravy.push(["set", ...args]); },
        exponentialRampToValueAtTime(...args) { upravy.push(["fade", ...args]); },
        cancelScheduledValues() {}}, connect() {}, disconnect() {}};
    }
    createBufferSource() {
      const zdroj = {connect() {}, disconnect() {}, start() { this.spusteno = true; }, stop(cas) { this.zastaveni = cas; }};
      zdroje.push(zdroj);
      return zdroj;
    }
  }
  const buffer = {duration: 7.5};
  const kontext = {
    window: {AudioContext: FakeCtx}, zvukZapnuty: true, zvukovyKontext: null,
    drzeneZvuky: new Set(), klavirniVzorky: new Map([[60, buffer]]),
    cestaKlavirnihoVzorku: () => "./sounds/piano/C4.ogg",
    nactiKlavirniVzorek: () => Promise.resolve(null),
  };
  vm.runInNewContext(["ziskejZvukovyKontext", "vytvorKlavirniHlas", "vytvorZvukovyHlas", "ukonciDrzenyZvuk"].map(funkce).join("\n")
    + "\nthis.zahraj = vytvorZvukovyHlas; this.uvolni = ukonciDrzenyZvuk", kontext);
  const hlas = kontext.zahraj(60, true);
  assert.ok(hlas.vzorek);
  assert.equal(zdroje.length, 1);
  assert.equal(zdroje[0].buffer, buffer);
  assert.equal(zdroje[0].spusteno, true);
  assert.equal(kontext.drzeneZvuky.size, 1);
  kontext.zvukovyKontext.currentTime = 7;
  kontext.uvolni(hlas);
  assert.ok(Math.abs(zdroje[0].zastaveni - 7.82) < .001);
  assert.ok(upravy.some(([typ, hodnota, cas]) => typ === "fade" && hodnota === 0.0001 && cas === 7.8));
  assert.equal(kontext.drzeneZvuky.size, 0);
  kontext.zahraj(60, false);
  assert.equal(zdroje.length, 2, "další tón může znít současně s předchozím");
});

test("Poškozený či offline vzorek nikdy nezablokuje syntetickou zálohu", async () => {
  const kontext = {
    ZVUK_VZOREK_OD: 36, ZVUK_VZOREK_DO: 83, ZVUK_VZOREK_NOTY: nazvy,
    spatneVzorky: new Set(), klavirniVzorky: new Map(), rozpracovaneVzorky: new Map(),
    fetch: async () => { throw new Error("offline"); },
    ziskejZvukovyKontext: () => ({decodeAudioData: async () => ({})}),
  };
  vm.runInNewContext(["cestaKlavirnihoVzorku", "nactiKlavirniVzorek"].map(funkce).join("\n") + "\nthis.nacti = nactiKlavirniVzorek", kontext);
  assert.equal(await kontext.nacti(60), null);
  assert.equal(kontext.spatneVzorky.has(60), true);
  assert.equal(kontext.rozpracovaneVzorky.size, 0);
});
