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

test("Dotyk klávesy spustí krátký tón, přitom nezpívá notu z MIDI", () => {
  assert.match(kodFunkce("vytvorKlaviaturu"), /zahrajZvukNoty\(midi\)/);
  assert.match(kodFunkce("vytvorNazvy"), /zahrajZvukNoty\(midi\)/);
  assert.doesNotMatch(kodFunkce("prijmiMidi"), /zahrajZvukNoty/);
  assert.match(html, /id="soundButton"/);
  assert.match(css, /\.app-shell\.focus \.input-header, \.app-shell\.focus \.input-hint/);
});

test("Web Audio přehraje harmonické, ukončí uzly a při vypnutí zůstane zticha", () => {
  const oscilatory = [];
  const obalky = [];
  let contexts = 0;
  class FakeAudioContext {
    constructor() { this.state = "running"; this.currentTime = 42; this.destination = {}; contexts += 1; }
    createGain() {
      const uzel = {
        gain: {value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}},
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
  const context = {window: {AudioContext: FakeAudioContext}, zvukZapnuty: true, zvukovyKontext: null};
  vm.runInNewContext(`${kodFunkce("frekvenceNoty")}\n${kodFunkce("zahrajZvukNoty")}\nthis.zahraj = zahrajZvukNoty`, context);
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

test("Zapnuto a vypnuto se ukládá lokálně; bez úložiště zvuk stále funguje", () => {
  const zaznam = [];
  const tlacitko = {disabled: false, textContent: "", setAttribute(nazev, hodnota) { zaznam.push([nazev, hodnota]); }};
  const context = {
    ZVUK_KLIC: "test-zvuk",
    zvukZapnuty: true,
    ui: {sound: tlacitko},
    window: {AudioContext: class {}},
    localStorage: {getItem: () => "off", setItem: (...data) => zaznam.push(data)},
  };
  vm.runInNewContext(["nactiZvuk", "aktualizujTlacitkoZvuku", "nastavZvuk"].map(kodFunkce).join("\n") + "\nthis.zvuk = {nactiZvuk, nastavZvuk}", context);
  assert.equal(context.zvuk.nactiZvuk(), false);
  context.zvuk.nastavZvuk(false);
  assert.equal(tlacitko.textContent, "🔇 Ticho");
  assert.ok(zaznam.some((z) => z[0] === "test-zvuk" && z[1] === "off"));
  context.zvuk.nastavZvuk(true);
  assert.equal(tlacitko.textContent, "🔊 Zvuk");
  context.localStorage.setItem = () => { throw new Error("ukládání zakázáno"); };
  assert.doesNotThrow(() => context.zvuk.nastavZvuk(false));
});
