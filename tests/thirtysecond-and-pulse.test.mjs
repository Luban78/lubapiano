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

test("Lekce 26–35 jsou hratelné; 36–37 zatím zůstává uzamčeno", () => {
  assert.equal(LEKCE.length, 37);
  assert.deepEqual(Array.from(LEKCE.slice(25, 30), (l) => l.krok), [
    "thirtysecond-hold", "mix-short-three", "mix-six", "pulse-basic", "pulse-extended",
  ]);
  assert.ok(LEKCE.slice(25, 30).every((l) => l.typ === "duration" && !l.pripravujeme));
  assert.equal(LEKCE[30].krok, "rests-basic");
  assert.equal(LEKCE[30].typ, "duration");
  assert.ok(!LEKCE[30].pripravujeme);
  assert.equal(LEKCE[31].krok, "dotted-hold");
  assert.equal(LEKCE[31].typ, "duration");
  assert.ok(!LEKCE[31].pripravujeme);
  assert.ok(LEKCE.slice(35).every((l) => l.pripravujeme === true));
  const drzeni = funkce("jeLekceDrzeni", {LEKCE, jeLekceDelek: () => true});
  for (const i of [25, 26, 27]) assert.equal(drzeni(i), true);
  for (const i of [28, 29]) assert.equal(drzeni(i), false, "v rytmu bez linky se nečeká na volný stisk");
  const puls = funkce("jeLekceRytmuBezLinky", {LEKCE, jeLekceDelek: () => true});
  assert.equal(puls(28), true);
  assert.equal(puls(29), true);
  assert.equal(puls(30), true);
  assert.equal(drzeni(30), false);
  assert.equal(puls(31), false,"noty s tečkou nemají souvislý proud");
  assert.equal(drzeni(31), true,"noty s tečkou se drží ve vlastním tempu");
  assert.equal(puls(27), false);
});

test("Dvaatřicetinová trvá osminu doby a dvě smíšené lekce využívají šest různých hodnot", () => {
  const ctx = {LEKCE, vybranaLekce: 25, index: 0, cviceni: [{delkaDoby: 0.125}, {delkaDoby: 4}], rytmusStav: {cekamNaDalsi: false}};
  const pocet = funkce("pocetDobDrzeni", ctx);
  assert.equal(pocet(), 0.125);
  ctx.vybranaLekce = 27;
  assert.equal(pocet(), 0.125);
  ctx.index = 1;
  assert.equal(pocet(), 4);
  const slovy = funkce("dobyDrzeniSlovy", {pocetDobDrzeni: () => 0.125});
  assert.equal(slovy(25), "osminu doby");
  const vzory = [
    [25, Array(10).fill(0.125)],
    [26, [0.5, 0.25, 0.125, 0.5, 0.25, 0.125, 0.5, 0.25, 0.125, 0.5]],
    [27, [0.125, 0.25, 0.5, 1, 2, 4, 0.125, 0.25, 0.5, 1]],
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

test("Jedno tempo 20/30/40/50/60 platí pro původní rytmické lekce", () => {
  const tlacitka = [20, 30, 40, 50, 60].map((tempo) => ({
    dataset: {rhythmTempo: String(tempo)}, firstChild: {textContent: `${tempo} `},
    attrs: {}, querySelector: () => ({set textContent(v) {}}),
    setAttribute(j, v) {this.attrs[j] = v;},
  }));
  const popisek = {textContent: ""};
  const ui = {lessonRhythmTempo: {hidden: true, querySelector: () => popisek}};
  const akademieVolby = {rytmusTempo: 60};
  const kresli = funkce("vykresliTempoVyukyDelek", {ui, akademieVolby,
    jeRytmickaLekce: () => true, TEMPA_RYTMU_AKADEMIE: [20, 30, 40, 50, 60],
    document: {querySelectorAll: () => tlacitka},
  });
  kresli();
  assert.deepEqual(tlacitka.map((b) => b.dataset.rhythmTempo), ["20", "30", "40", "50", "60"]);
  assert.equal(tlacitka[4].attrs["aria-pressed"], "true");
  assert.match(popisek.textContent, /tréninku i zkoušce · 60 dob\/min/);
  akademieVolby.rytmusTempo = 20;
  kresli();
  assert.equal(tlacitka[0].attrs["aria-pressed"], "true");
  assert.match(popisek.textContent, /tréninku i zkoušce · 20 dob\/min/);
});

test("Trénink, zkouška, čtvrťové, dvaatřicetinové i puls sdílejí tempo", () => {
  let rytmicka = true;
  const kontext = {
    jeRytmickaLekce: () => rytmicka,
    akademieVolby: {rytmusTempo: 20},
    lekceRezim: "practice",
  };
  const tempo = funkce("tempoRytmuProLekci", kontext);
  assert.equal(tempo(), 20);
  kontext.lekceRezim = "exam";
  assert.equal(tempo(), 20, "zkouška nesmí bez upozornění přejít z 20 na 40 dob/min");
  kontext.akademieVolby.rytmusTempo = 40;
  assert.equal(tempo(), 40);
  kontext.akademieVolby.rytmusTempo = 50;
  assert.equal(tempo(), 50, "pulsové lekce mají také nastavených 50");
  rytmicka = false;
  assert.equal(tempo(), 60, "mimo rytmické lekce se tento metronom nepoužívá");
  assert.match(js, /RYTMUS_TEMPO = tempoRytmuProLekci\(\)/);
  assert.match(js, /Pravidelná doba · \$\{tempoRytmuProLekci\(\)\}/);
});

test("Praporky tvoří barevně s hlavičkou a nožičkou jeden celek", () => {
  for (const [stav, barva] of [["is-active", "#61dce9"], ["is-correct", "#79e5b2"], ["is-incorrect", "#ffabab"]]) {
    const pravidlo = new RegExp(`\\.rhythm-note\\.${stav} \\.rhythm-note-stem,\\s*\\.rhythm-note\\.${stav} \\.rhythm-eighth-flag \\{ stroke: ${barva};`);
    assert.match(css, pravidlo, `${stav}: všechny praporky musí změnit barvu spolu s nožičkou`);
  }
});

test("Odpočet 4–3–2–1 při 40 dob/min trvá přesně čtyři doby po 1,5 s", () => {
  const kliky = [];
  const zmeny = [];
  const pokyny = {textContent: "", progress: "", style: {setProperty(_, hodnota) {this.progress = hodnota; pokyny.progress = hodnota;}},
    classList: {add() {}, remove() {}}};
  const ctx = {
    rytmusStav: {typ: "run", zacatek: 6000, posledniTik: -1}, rytmusToken: 4,
    hotovo: false, rucnePozastaveno: false, index: 0,
    RYTMUS_TEMPO: 40, RYTMUS_ROZBEH: 0, RYTMUS_TOLERANCE_MS: 320, CELKEM: 20,
    cviceni: Array.from({length: 20}, () => ({stav: null})),
    jeLekceDrzeni: () => false, jeLekceDelek: () => false,
    ui: {instructions: pokyny}, requestAnimationFrame: () => {},
    zahrajKlikRytmu: (duraz) => kliky.push(duraz), zmenZvyraznenouDobu: () => {},
    zpetnaVazba: () => {}, zmenaStatistik: () => {}, konciCviceni: () => {},
  };
  const tik = funkce("aktualizujRytmus", ctx);
  for (const [ms, cislo] of [[0, "4"], [1500, "3"], [3000, "2"], [4500, "1"]]) {
    tik(ms, 4);
    assert.equal(pokyny.textContent, cislo);
    assert.equal(pokyny.progress, "360deg");
    tik(ms + 750, 4);
    assert.equal(pokyny.progress, "180deg", "kruh za polovinu doby ubude napůl");
    zmeny.push(cislo);
  }
  tik(6000, 4);
  assert.deepEqual(zmeny, ["4", "3", "2", "1"]);
  assert.deepEqual(kliky, [false, false, false, false, true], "první herní úder navazuje na stejný rytmus");
  assert.equal(pokyny.textContent, "TEĎ!");
  assert.match(js, /RYTMUS_POCET_ODPOCTOVYCH_DOB \* 60000 \/ RYTMUS_TEMPO/);
});

test("Osminová v rytmu má také odpočet podle společného metronomu", () => {
  const kliky = [];
  const pokyny = {textContent: "", progress: "", style: {setProperty(_, hodnota) {pokyny.progress = hodnota;}},
    classList: {add() {}, remove() {}}};
  const ctx = {
    rytmusStav: {typ: "run", zacatek: 6000, posledniTik: -1}, rytmusToken: 5,
    hotovo: false, RYTMUS_TEMPO: 40, OSMINA_UVODNI_DOBY: 0,
    index: 0, cviceni: Array.from({length: 16}, () => ({stav: null})),
    ui: {instructions: pokyny}, requestAnimationFrame: () => {},
    zahrajKlikRytmu: (duraz) => kliky.push(duraz), zpetnaVazba: () => {},
    vykresliOsnovuRytmu: () => {}, zmenaStatistik: () => {},
    aktualizujZvyrazneniOsmin: () => {}, konciCviceni: () => {}, toleranceOsminy: () => 230,
  };
  const tik = funkce("aktualizujOsminy", ctx);
  tik(0, 5);
  assert.equal(pokyny.textContent, "4");
  tik(750, 5);
  assert.equal(pokyny.progress, "180deg");
  tik(1500, 5);
  assert.equal(pokyny.textContent, "3");
  tik(3000, 5);
  assert.equal(pokyny.textContent, "2");
  tik(4500, 5);
  assert.equal(pokyny.textContent, "1");
  tik(6000, 5);
  assert.deepEqual(kliky, [false, false, false, false, true]);
  assert.equal(pokyny.textContent, "TEĎ!");
});

test("Bez progressbaru I používá čtvrťové a půlové, II přidá celou na čtyři doby", () => {
  function vytvor(vybranaLekce) {
    const generuj = funkce("vygenerujDelkyNot", {LEKCE, vybranaLekce,
      jeLekceRytmuBezLinky: () => true, CELKEM: 20, lekceRezim: "exam",
      Math: {floor: Math.floor, random: () => 0.7},
    });
    return Array.from(generuj(), (n) => n.delkaDoby);
  }
  const zaklad = vytvor(28);
  assert.equal(zaklad.length, 20);
  assert.ok(zaklad.filter((d) => d > 0).every((d) => d === 1 || d === 2));
  const dalsi = vytvor(29);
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

test("Lekce 31 a 32 se odemknou až po dvou zkouškách předchozí lekce", () => {
  const postupAkademie = {zkousky: Array(37).fill(0)};
  postupAkademie.zkousky.fill(2, 0, 29);
  const odemcena = funkce("lekceOdemcena", {LEKCE, postupAkademie});
  assert.equal(odemcena(29), true);
  assert.equal(odemcena(30), false);
  postupAkademie.zkousky[29] = 1;
  assert.equal(odemcena(30), false);
  postupAkademie.zkousky[29] = 2;
  assert.equal(odemcena(30), true);
  assert.equal(odemcena(31), false);
  postupAkademie.zkousky[30] = 1;
  assert.equal(odemcena(31), false);
  postupAkademie.zkousky[30] = 2;
  assert.equal(odemcena(31), true);
  assert.deepEqual(postupAkademie.zkousky.slice(0,31), Array(31).fill(2));
  assert.equal(odemcena(32), false);
  postupAkademie.zkousky[31] = 2;
  assert.equal(odemcena(32), true);assert.equal(odemcena(33),false);postupAkademie.zkousky[32]=2;assert.equal(odemcena(33),true);assert.equal(odemcena(34),false);
});

test("Nastavení pomlk a hlasitosti metronomu se zobrazí pouze v příslušných lekcích", () => {
  const tlacitko=(k,v)=>({dataset:{[k]:String(v)},attrs:{},setAttribute(j,h){this.attrs[j]=h;}});
  const kroky=[0,1,2,3].map(v=>tlacitko("restStep",v));
  const hlasy=[1,2,3].map(v=>tlacitko("metronomeVolume",v));
  const ui={lessonRhythmTempo:{querySelector:()=>({})},lessonRestStep:{querySelectorAll:()=>kroky},lessonMetronomeVolume:{querySelectorAll:()=>hlasy}};
  let pomlky=true,rytmus=true;
  const kresli=funkce("vykresliTempoVyukyDelek",{ui,akademieVolby:{rytmusTempo:60,metronomHlasitost:3},pomlkyKrok:2,
    jeLekcePomlk:()=>pomlky,jeRytmickaLekce:()=>rytmus,TEMPA_RYTMU_AKADEMIE:[20,30,40,50,60],document:{querySelectorAll:()=>[]}});
  kresli();assert.equal(ui.lessonRestStep.hidden,false);assert.equal(ui.lessonMetronomeVolume.hidden,false);
  assert.equal(kroky[2].attrs["aria-pressed"],"true");assert.equal(hlasy[2].attrs["aria-pressed"],"true");
  pomlky=false;kresli();assert.equal(ui.lessonRestStep.hidden,true);assert.equal(ui.lessonMetronomeVolume.hidden,false);
  rytmus=false;kresli();assert.equal(ui.lessonMetronomeVolume.hidden,true);
});
