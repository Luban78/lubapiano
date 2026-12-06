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

function funkce(jmeno, context = {}) {
  const zac = js.indexOf(`function ${jmeno}(`);
  const kon = js.indexOf("\n}", zac) + 2;
  assert.ok(zac >= 0 && kon > zac, `Chybí ${jmeno}`);
  return vm.runInNewContext(`(${js.slice(zac, kon)})`, context);
}

test("Akademie má 11 základních lekcí čtení not a navazující pokročilou výuku", () => {
  assert.ok(LEKCE.length>=39);
  assert.deepEqual(Array.from(LEKCE[0].noty), [64, 65, 67]);
  assert.ok(LEKCE[1].noty.length > LEKCE[0].noty.length);
  assert.equal(LEKCE[4].klic, "bass");
  assert.deepEqual(Array.from(LEKCE[4].noty), [43, 45, 47]);
  assert.deepEqual(Array.from(LEKCE[5].noty), [43, 45, 47, 48, 50]);
  assert.deepEqual(Array.from(LEKCE[6].noty), [43, 45, 47, 48, 50, 52, 53, 55, 57]);
  assert.deepEqual(Array.from(LEKCE[7].noty), [36, 38, 40, 41, 43, 45, 47, 48, 50]);
  assert.equal(LEKCE.slice(4, 8).every((lekce) => lekce.klic === "bass"), true);
  assert.equal(LEKCE.slice(8, 11).every((lekce) => lekce.klic === "both"), true);
  const predchoziHouslove = new Set([64, 65, 67, 69, 71, 72, 74, 76, 77]);
  const predchoziBasove = new Set([43, 45, 47, 48, 50, 52, 53, 55, 57]);
  for (const lekce of LEKCE.slice(8, 11)) {
    assert.ok(lekce.notyKlice.treble.every((nota) => predchoziHouslove.has(nota)));
    assert.ok(lekce.notyKlice.bass.every((nota) => predchoziBasove.has(nota)));
    assert.deepEqual([...lekce.noty].sort((a, b) => a - b),
      [...new Set([...lekce.notyKlice.treble, ...lekce.notyKlice.bass])].sort((a, b) => a - b));
  }
  assert.match(html, /id="homeAcademy"/);
  assert.match(html, /id="homeFree"/);
  assert.match(html, /id="academyPanel"/);
  assert.match(html, /id="lessonPanel"/);
  assert.match(html, /id="lessonPractice"/);
  assert.match(html, /id="lessonExam"/);
  assert.match(css, /\.app-shell\.focus \.learning-switch, \.app-shell\.focus \.academy-panel \{ display: none;/);
  assert.match(js, /prepniVyuku\("academy"\);/);
});

test("Postup Akademie ignoruje poškozená data a drží se nejvýše dvou zkoušek", () => {
  const ulozene = {zkousky: [2, 99, -4, "2"]};
  const nacti = funkce("nactiPostupAkademie", {
    localStorage: {getItem: () => JSON.stringify(ulozene)},
    AKADEMIE_KLIC: "test", LEKCE,
  });
  assert.deepEqual(Array.from(nacti().zkousky), [2, 2, ...Array(LEKCE.length-2).fill(0)]);
  const chyba = funkce("nactiPostupAkademie", {
    localStorage: {getItem: () => "{bad json"},
    AKADEMIE_KLIC: "test", LEKCE,
  });
  assert.deepEqual(Array.from(chyba().zkousky), Array(LEKCE.length).fill(0));
});

test("Basová lekce automaticky přepne osnovu i klaviaturu do správného klíče", () => {
  const klicLekce = funkce("klicLekce", {LEKCE});
  assert.equal(klicLekce(0), "treble");
  assert.equal(klicLekce(3), "treble");
  assert.equal(klicLekce(4), "bass");
  assert.equal(klicLekce(5), "bass");
  assert.equal(klicLekce(6), "bass");
  assert.equal(klicLekce(7), "bass");
  assert.equal(klicLekce(8), "both");
  assert.equal(klicLekce(9), "both");
  assert.equal(klicLekce(10), "both");
  const volba = {clef: "treble"};
  const zmeny = [];
  const nastav = funkce("nastavKlicAktualniLekce", {
    vybranaLekce: 4, volba, klicLekce,
    vyberTlacitko: (typ, klic) => zmeny.push(`${typ}:${klic}`),
    vytvorKlaviaturu: () => zmeny.push("klaviatura"),
  });
  nastav();
  assert.equal(volba.clef, "bass");
  assert.deepEqual(zmeny, ["clef:bass", "klaviatura"]);
  nastav();
  assert.equal(zmeny.length, 2, "opakované otevření stejné lekce nemá přestavovat klaviaturu");
  const volbaOba = {clef: "bass"};
  const prepniOba = funkce("nastavKlicAktualniLekce", {
    vybranaLekce: 8, volba: volbaOba, klicLekce,
    vyberTlacitko: () => {}, vytvorKlaviaturu: () => {},
  });
  prepniOba();
  assert.equal(volbaOba.clef, "both", "Nová lekce musí vykreslit dvě osnovy");
  assert.match(js, /volba\.clef = klicLekce\(vybranaLekce\);/);
  assert.match(js, /dalsiKrokAkademie === "next"[\s\S]*?nastavKlicAktualniLekce\(\);/);
});

test("Po aktualizaci zůstane osm hotových lekcí uložených a odemkne se jen devátá", () => {
  const nacti = funkce("nactiPostupAkademie", {
    localStorage: {getItem: () => JSON.stringify({zkousky: [2, 2, 2, 2, 2, 2, 2, 2]})},
    AKADEMIE_KLIC: "test", LEKCE,
  });
  const postup = nacti();
  assert.deepEqual(Array.from(postup.zkousky), [...Array(8).fill(2), ...Array(LEKCE.length-8).fill(0)]);
  const odemcena = funkce("lekceOdemcena", {postupAkademie: postup});
  assert.equal(odemcena(4), true);
  assert.equal(odemcena(5), true);
  assert.equal(odemcena(8), true);
  assert.equal(odemcena(9), false);
  assert.equal(odemcena(10), false);
  const staraData = {lekce: Array.from({length: 8}, () => ({pocet: 3, noty: {}}))};
  const trener = funkce("nactiZaznamyTrenera", {
    localStorage: {getItem: () => JSON.stringify(staraData)}, TRENER_KLIC: "test",
    LEKCE, bezpecnyPocet: funkce("bezpecnyPocet"),
  })();
  assert.equal(trener.lekce.length, LEKCE.length);
  assert.equal(trener.lekce[0].pocet, 3);
  assert.equal(trener.lekce[4].pocet, 3);
  assert.equal(trener.lekce[7].pocet, 3);
  assert.deepEqual(Object.keys(trener.lekce[4].noty), ["43", "45", "47"]);
  assert.deepEqual(Object.keys(trener.lekce[7].noty), ["36", "38", "40", "41", "43", "45", "47", "48", "50"]);
  assert.deepEqual(Object.keys(trener.lekce[8].noty), ["43", "45", "47", "64", "65", "67"]);
});

test("První basová zkouška používá jen G2, A2 a H2 v basovém klíči", () => {
  const notyLekceProKlic = funkce("notyLekceProKlic", {LEKCE});
  const generuj = funkce("vygenerujCviceni", {
    volba: {clef: "bass"}, vybranaLekce: 4, akademieAktivni: true,
    lekceRezim: "exam", LEKCE, CELKEM: 20, notyLekceProKlic,
    window: {innerWidth: 390, innerHeight: 820}, Math,
  });
  const cviceni = generuj();
  assert.equal(cviceni.length, 20);
  for (const nota of cviceni) {
    assert.equal(nota.klic, "bass");
    assert.ok([43, 45, 47].includes(nota.midi));
  }
  const vyska = funkce("vyskaNoty", {
    NAZVY: ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "B", "H"],
    PRIROZENE: ["C", "D", "E", "F", "G", "A", "H"], HORE: 64, VYSKA_LINKY: 17,
  });
  assert.equal(vyska(43, "bass"), 64 + 4 * 17, "G2 na spodní lince");
  assert.equal(vyska(45, "bass"), 64 + 3.5 * 17, "A2 v první mezeře");
  assert.equal(vyska(47, "bass"), 64 + 3 * 17, "H2 na druhé lince");
});

test("Zkoušky lekcí 6–8 používají pouze předepsané basové noty", () => {
  const notyLekceProKlic = funkce("notyLekceProKlic", {LEKCE});
  for (let cislo = 5; cislo <= 7; cislo += 1) {
    const generuj = funkce("vygenerujCviceni", {
      volba: {clef: "bass"}, vybranaLekce: cislo, akademieAktivni: true,
      lekceRezim: "exam", LEKCE, CELKEM: 20, notyLekceProKlic,
      window: {innerWidth: 760, innerHeight: 340}, Math,
    });
    const cviceni = generuj();
    assert.equal(cviceni.length, 20);
    assert.ok(cviceni.every((nota) => nota.klic === "bass"));
    assert.ok(cviceni.every((nota) => LEKCE[cislo].noty.includes(nota.midi)));
    assert.ok(LEKCE[cislo].noty.every((midi) => midi >= 36 && midi <= 59),
      "Všechny tóny musí být na dvouoktávové dotykové klaviatuře C2–H3");
  }
});

test("Lekce 9–11 střídají přesně po deseti notách obou klíčů ve vlastních rozsazích", () => {
  const notyLekceProKlic = funkce("notyLekceProKlic", {LEKCE});
  for (let cislo = 8; cislo <= 10; cislo += 1) {
    const generuj = funkce("vygenerujCviceni", {
      volba: {clef: "both"}, vybranaLekce: cislo, akademieAktivni: true,
      lekceRezim: "exam", LEKCE, CELKEM: 20, notyLekceProKlic,
      window: {innerWidth: 760, innerHeight: 340}, Math,
    });
    const cviceni = generuj();
    assert.equal(cviceni.length, 20);
    assert.equal(cviceni.filter((nota) => nota.klic === "treble").length, 10);
    assert.equal(cviceni.filter((nota) => nota.klic === "bass").length, 10);
    for (let i = 0; i < cviceni.length; i += 1) {
      const nota = cviceni[i];
      assert.ok(LEKCE[cislo].notyKlice[nota.klic].includes(nota.midi),
        `Lekce ${cislo + 1}: MIDI ${nota.midi} nesmí být v klíči ${nota.klic}`);
    }
  }
});

test("Smíšené lekce používají noty uvnitř obou osnov i v nízkém landscape", () => {
  const vyska = funkce("vyskaNoty", {
    NAZVY: ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "B", "H"],
    PRIROZENE: ["C", "D", "E", "F", "G", "A", "H"], HORE: 64, VYSKA_LINKY: 17,
  });
  for (const lekce of LEKCE.slice(8, 11)) {
    for (const klic of ["treble", "bass"]) {
      for (const midi of lekce.notyKlice[klic]) {
        const y = vyska(midi, klic);
        assert.ok(y >= 64 && y <= 64 + 4 * 17,
          `${lekce.nazev}: nota ${midi} musí být uvnitř ${klic} osnovy`);
      }
    }
  }
});

test("Horní linka a pomocné linky basového klíče kreslí správné polohy", () => {
  const vyska = funkce("vyskaNoty", {
    NAZVY: ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "B", "H"],
    PRIROZENE: ["C", "D", "E", "F", "G", "A", "H"], HORE: 64, VYSKA_LINKY: 17,
  });
  assert.equal(vyska(57, "bass"), 64, "A3 na horní lince");
  assert.equal(vyska(53, "bass"), 64 + 17, "F3 na čtvrté lince mezi tečkami");
  assert.equal(vyska(41, "bass"), 64 + 4.5 * 17, "F2 těsně pod osnovou");
  assert.equal(vyska(40, "bass"), 64 + 5 * 17, "E2 na první pomocné lince");
  assert.equal(vyska(38, "bass"), 64 + 5.5 * 17, "D2 mezi pomocnými linkami");
  assert.equal(vyska(36, "bass"), 64 + 6 * 17, "C2 na druhé pomocné lince");
});

test("Další lekce se odemkne až po dvou bezchybných zkouškách", () => {
  const postupAkademie = {zkousky: [0, 0, 0, 0]};
  const lekceOdemcena = funkce("lekceOdemcena", {postupAkademie});
  assert.equal(lekceOdemcena(0), true);
  assert.equal(lekceOdemcena(1), false);
  postupAkademie.zkousky[0] = 1;
  assert.equal(lekceOdemcena(1), false);
  postupAkademie.zkousky[0] = 2;
  assert.equal(lekceOdemcena(1), true);
  assert.equal(lekceOdemcena(2), false);
});

test("Cvičení a neúplná zkouška neodemknou lekci; dvě 100% zkoušky ano", () => {
  const postupAkademie = {zkousky: [0, 0, 0, 0]};
  const ulozeni = [];
  const ui = {
    resultTitle: {textContent: ""}, resultSummary: {textContent: ""},
    resultAgain: {textContent: ""}, resultRecord: {hidden: false},
    academyCoach: {textContent: ""},
  };
  let rezim = "practice";
  const kontext = {
    akademieAktivni: true, get lekceRezim() { return rezim; },
    volba: {mode: "still"},
    vybranaLekce: 0, postupAkademie, LEKCE, CELKEM: 20, ui,
    cviceni: Array.from({length: 20}, (_, i) => ({midi: i === 0 ? 65 : 64, stav: i === 0 ? "bad" : "ok"})),
    jmenoBezOktavy: (n) => n === 65 ? "F" : "E",
    nazevNoty: (n) => n === 65 ? "F4" : "E4",
    slabeNotyTrenera: () => [],
    ulozVysledekTrenera: () => true,
    ulozPostupAkademie: () => { ulozeni.push([...postupAkademie.zkousky]); return true; },
    vykresliAkademii: () => {},
  };
  const vyhodnot = funkce("vyhodnotLekci", kontext);
  vyhodnot(19, 95);
  assert.equal(postupAkademie.zkousky[0], 0);
  assert.equal(ulozeni.length, 0);
  rezim = "exam";
  vyhodnot(19, 95);
  assert.equal(postupAkademie.zkousky[0], 0);
  assert.match(ui.resultSummary.textContent, /F/);
  kontext.cviceni[0].stav = "ok";
  vyhodnot(20, 100);
  assert.equal(postupAkademie.zkousky[0], 1);
  assert.match(ui.resultSummary.textContent, /Ještě druhá/);
  vyhodnot(20, 100);
  assert.equal(postupAkademie.zkousky[0], 2);
  assert.match(ui.resultAgain.textContent, /Další lekce/);
  vyhodnot(20, 100);
  assert.equal(postupAkademie.zkousky[0], 2);
  assert.equal(ulozeni.length, 2);
});

test("Lekce 39: všech pět křížků má správnou klávesu i přirozenou polohu",()=>{
 const f=funkce("zapisKrizku");
 for(const [m,z,n] of [[61,60,"Cis"],[63,62,"Dis"],[66,65,"Fis"],[68,67,"Gis"],[70,69,"Ais"]]){
  const p=f(m);assert.equal(p.zaklad,z);assert.equal(p.znak,"♯");assert.equal(p.nazev,n);
 }
 assert.equal(f(64),null);
 const ctx={zapisKrizku:f},g=funkce("serieKrizku",ctx);
 for(const exam of [false,true]){
  const a=g(20,exam,()=>.4);assert.equal(a.length,20);
  assert.equal(new Set(a.filter(x=>x.zapis).map(x=>x.midi)).size,5);
  assert.ok(a.every(x=>x.midi>=60&&x.midi<=71));
 }
 const postupAkademie={zkousky:Array(LEKCE.length).fill(0)};
 const odemkni=funkce("lekceOdemcena",{LEKCE,postupAkademie});
 assert.equal(odemkni(38),false);postupAkademie.zkousky[36]=2;assert.equal(odemkni(38),true);assert.equal(postupAkademie.zkousky[37],0);
});
test("Křížek se kreslí před hlavičkou ve výšce základní noty",()=>{
 const svg=(tag,attrs={},txt)=>({tag,attrs,txt,children:[],append(...x){this.children.push(...x)}});
 const f=funkce("kresliJednuNotu",{svg,vyskaNoty:(m)=>m===65?100:10});
 const n=f(66,"treble",30,17,false,{zaklad:65,znak:"♯"});
 assert.equal(n.hlavicka.attrs.cy,100);
 const znak=n.skupina.children.find(x=>x.attrs.class==="score-accidental");
 assert.equal(znak.txt,"♯");assert.ok(znak.attrs.x<0);
});

test("Lekce 40: všech pět béček používá správný zvuk, polohu a český název",()=>{
 const f=funkce("zapisBecka"),sharp=funkce("zapisKrizku");
 for(const [m,z,n] of [[61,62,"Des"],[63,64,"Es"],[66,67,"Ges"],[68,69,"As"],[70,71,"B"]]){
  const p=f(m);assert.equal(p.zaklad,z);assert.equal(p.znak,"♭");assert.equal(p.nazev,n);
  assert.notEqual(p.zaklad,sharp(m).zaklad);
 }
 assert.equal(f(64),null);
 const gen=funkce("serieBecek",{zapisBecka:f});
 for(const exam of [false,true]){
  const a=gen(20,exam,()=>.4);
  assert.equal(a.length,20);assert.equal(new Set(a.filter(x=>x.zapis).map(x=>x.midi)).size,5);
  assert.ok(a.every(x=>x.midi>=60&&x.midi<=71&&x.klic==="treble"&&x.stav===null));
  assert.ok(a.every((x,i)=>i===0||x.midi!==a[i-1].midi));
 }
 assert.deepEqual(Array.from(gen(10),x=>x.midi),[62,61,64,63,67,66,69,68,71,70]);
 const p={zkousky:Array(LEKCE.length).fill(0)},unlock=funkce("lekceOdemcena",{LEKCE,postupAkademie:p});
 assert.equal(LEKCE[39].krok,"flat-reading");assert.equal(unlock(39),false);
 p.zkousky[38]=1;assert.equal(unlock(39),false);p.zkousky[38]=2;assert.equal(unlock(39),true);
});
test("Béčko se vykreslí před hlavičkou ve výšce nesnížené noty",()=>{
 const svg=(tag,attrs={},txt)=>({tag,attrs,txt,children:[],append(...x){this.children.push(...x)}});
 const f=funkce("kresliJednuNotu",{svg,vyskaNoty:m=>m===64?100:10});
 const n=f(63,"treble",30,17,false,{zaklad:64,znak:"♭"});
 assert.equal(n.hlavicka.attrs.cy,100);
 const znak=n.skupina.children.find(x=>x.attrs.class==="score-accidental");
 assert.equal(znak.txt,"♭");assert.ok(znak.attrs.x<0);
});

test("Lekce 41–43: dvacet tónů, správná platnost posuvky a předznamenání",()=>{
 const gen=funkce("serieKontextovehoCteni");
 for(const exam of [false,true]){
  const n=gen("natural-reading",exam,()=>.4);
  assert.equal(n.length,20);
  for(let i=0;i<n.length;i+=2){assert.ok(["♯","♭"].includes(n[i].zapis.znak));assert.equal(n[i+1].zapis.znak,"♮");assert.equal(n[i].zapis.zaklad,n[i+1].midi);assert.equal(n[i].zapis.zaklad,n[i+1].zapis.zaklad);}
  assert.ok(n.some(x=>x.zapis.nazev==="Eis"&&x.midi===65));assert.ok(n.some(x=>x.zapis.nazev==="Fes"&&x.midi===64));
  const b=gen("bar-accidentals",exam,()=>.4);assert.equal(b.length,20);
  for(let i=0;i<b.length;i+=4){assert.equal(b[i].takt,2);assert.equal(b[i].midi,b[i+1].midi);assert.equal(b[i+1].zapis.znak,null);assert.equal(b[i+2].midi,b[i].zapis.zaklad);assert.equal(b[i+2].zapis.znak,null);assert.equal(b[i+3].midi,b[i+2].midi);}
  const k=gen("key-signature-reading",exam,()=>.4);assert.equal(k.length,20);
  assert.equal(new Set(k.map(x=>x.tonina)).size,4);
  const map={"G dur":{65:66},"F dur":{71:70},"D dur":{60:61,65:66},"B dur":{64:63,71:70}};
  for(const p of k){assert.equal(p.midi,map[p.tonina][p.zapis.zaklad]??p.zapis.zaklad);assert.equal(p.zapis.znak,null);assert.ok(p.predznamenani.length>=1);}
 }
 const p={zkousky:Array(LEKCE.length).fill(0)},unlock=funkce("lekceOdemcena",{LEKCE,postupAkademie:p});
 for(let i=40;i<=42;i++){assert.equal(unlock(i),false);p.zkousky[i-1]=2;assert.equal(unlock(i),true);}
});
test("Kontextové čtení: čtyři noty a pevné hranice při různých šířkách",()=>{
 const f=funkce("rozlozeniKontextovehoCteni");
 for(const w of [260,320,720,1280]){const p=f(w,180);assert.equal(p.x.length,4);assert.ok(p.x[0]>p.leva&&p.x[3]<p.prava);assert.ok(p.x.every((x,i)=>i===0||x>p.x[i-1]));}
 assert.match(js,/if\(noty\[0\]\.takt===2\)/);assert.match(js,/class:"score-key-signature"/);
});

test("Kontextové čtení: předznamenání a všechny čtyři noty zůstávají na místě",()=>{
 const svg=(tag,attrs={},txt)=>({tag,attrs,txt,children:[],append(...x){this.children.push(...x)},setAttribute(k,v){this.attrs[k]=v},replaceChildren(){this.children=[]},getBoundingClientRect(){return {width:320,height:180}}});
 const root=svg("svg"),gen=funkce("serieKontextovehoCteni"),ctx={ui:{svg:root},svg,rozlozeniKontextovehoCteni:funkce("rozlozeniKontextovehoCteni"),cviceni:gen("key-signature-reading",false,()=>.4),index:0,animaceKlidu:null,stavSvg:null,lekceRezim:"practice",vyskaNoty:(m,k,h,r)=>h+4*r-(m-64)*r/3,barvaNoty:funkce("barvaNoty")};
 ctx.kresliJednuNotu=funkce("kresliJednuNotu",ctx);const draw=funkce("vykresliKontextoveCteni",ctx);
 const pozice=()=>root.children.filter(n=>n.tag==="g").map(n=>n.attrs.transform);
 draw();const prvni=pozice();assert.equal(prvni.length,4);assert.equal(root.children.filter(n=>n.attrs.class==="score-key-signature").length,1);
 ctx.index=2;draw();assert.deepEqual(pozice(),prvni);assert.equal(root.children.filter(n=>n.attrs.class==="score-key-signature").length,1);
 ctx.index=8;ctx.lekceRezim="exam";draw();assert.equal(root.children.filter(n=>n.attrs.class==="score-key-signature").length,2);assert.ok(!root.children.some(n=>n.txt?.includes("D dur")));
 ctx.cviceni=gen("bar-accidentals");ctx.index=0;draw();assert.equal(root.children.filter(n=>n.tag==="line").length,7);
});

test("Harmonický kvíz: správný počet stupňů a půltónů, všechny odpovědi a 20 otázek",()=>{
 const moznosti=funkce("moznostiHarmonickehoKvizu"),g=funkce("serieHarmonickehoKvizu",{moznostiHarmonickehoKvizu:moznosti});
 const bile=[60,62,64,65,67,69,71,72,74,76,77,79,81,83,84];
 for(const krok of ["interval-number-quiz","interval-quality-quiz","triad-quality-quiz"])for(const exam of [false,true])for(const rnd of [()=>0,()=>.4,()=>.999]){
  const a=g(krok,exam,rnd);assert.equal(a.length,20);
  assert.equal(new Set(a.map(x=>x.harmonie.cil)).size,moznosti(krok).length);
  if(krok==="interval-quality-quiz")assert.equal(new Set(a.map(x=>x.harmonie.napoveda)).size,12);
  for(const x of a){
   const q=x.harmonie,n=q.noty;assert.equal(x.stav,null);
   assert.ok(n.every(x=>Math.abs(x.midi-x.zapis.zaklad)<=1));
   if(krok==="interval-number-quiz")assert.equal(q.cil,moznosti(krok)[bile.indexOf(n[1].zapis.zaklad)-bile.indexOf(n[0].zapis.zaklad)]);
   if(krok==="interval-quality-quiz"){const p=n[1].midi-n[0].midi;assert.equal(q.cil,[0,5,7,12].includes(p)?"Čistý":[1,3,8,10].includes(p)?"Malý":"Velký");}
   if(krok==="triad-quality-quiz"){assert.equal(n.length,3);assert.equal(n[2].midi-n[0].midi,7);assert.equal(n[1].midi-n[0].midi,q.cil==="Dur"?4:3);assert.equal(bile.indexOf(n[1].zapis.zaklad)-bile.indexOf(n[0].zapis.zaklad),2);}
  }
 }
 const p={zkousky:Array(LEKCE.length).fill(0)},unlock=funkce("lekceOdemcena",{LEKCE,postupAkademie:p});
 for(let i=43;i<=45;i++){assert.equal(unlock(i),true);assert.equal(p.zkousky[i],0);assert.ok(LEKCE[i].nepovinna);}
});
test("Harmonický kvíz: první chyba se nezapomene, pauza a MIDI nepřeskakují otázky",()=>{
 const q={stav:null,harmonie:{cil:"Dur",vysvetleni:"4 + 3"}},n={stav:null,harmonie:{cil:"Moll",vysvetleni:"3 + 4"}};
 const ctx={jeHarmonickyKviz:()=>true,spusteno:true,hotovo:false,bezi:true,rucnePozastaveno:false,cviceni:[q,n],index:0,LEKCE:[{krok:"triad-quality-quiz"}],vybranaLekce:0,moznostiHarmonickehoKvizu:()=>["Dur","Moll"],zpetnaVazba(){},zmenaStatistik(){},vykresliHarmonickyKviz(){},konciCviceni(){ctx.hotovo=true}};
 const f=funkce("odpovezHarmonickyKviz",ctx);
 ctx.rucnePozastaveno=true;f("Dur");assert.equal(q.stav,null);ctx.rucnePozastaveno=false;
 f("Moll");assert.equal(q.stav,"bad");assert.equal(ctx.index,0);
 f("Dur");assert.equal(q.stav,"bad");assert.equal(ctx.index,1);
 f("Moll");assert.equal(n.stav,"ok");assert.equal(ctx.hotovo,true);
 assert.match(js,/function odpovez\([^\n]*\{\n  if\(typeof jeHarmonickyKviz/);
});

test("Harmonický kvíz: osnova s trojzvukem a skrytá nápověda ve zkoušce",()=>{
 const svg=(tag,attrs={},txt)=>({tag,attrs,txt,children:[],append(...x){this.children.push(...x)},setAttribute(k,v){this.attrs[k]=v},replaceChildren(){this.children=[]},getBoundingClientRect(){return {width:320,height:180}},querySelector(sel){return this.children.find(x=>"."+x.attrs.class===sel)}});
 const root=svg("svg"),g=funkce("serieHarmonickehoKvizu",{moznostiHarmonickehoKvizu:funkce("moznostiHarmonickehoKvizu")});
 const ctx={ui:{svg:root},svg,cviceni:g("triad-quality-quiz",false,()=>.4),index:0,animaceKlidu:null,stavSvg:null,lekceRezim:"practice",vyskaNoty:(m,k,h,r)=>h+4*r-(m-64)*r/3,barvaNoty:funkce("barvaNoty")};
 ctx.kresliJednuNotu=funkce("kresliJednuNotu",ctx);const draw=funkce("vykresliHarmonickyKviz",ctx);draw();
 const noty=root.children.filter(x=>x.tag==="g");assert.equal(noty.length,3);assert.equal(new Set(noty.map(x=>x.attrs.transform)).size,1);assert.equal(root.children.filter(x=>x.tag==="line").length,6);
 assert.ok(root.children.some(x=>x.txt?.includes("půltónů")));
 ctx.lekceRezim="exam";draw();assert.ok(!root.children.some(x=>x.txt?.includes("půltónů")));
 ctx.cviceni=g("interval-number-quiz",true,()=>.4);draw();assert.equal(root.children.filter(x=>x.tag==="g").length,2);
});
test("Harmonický kvíz: tlačítka se nepletou do běžného výběru not",()=>{
 const el=()=>({children:[],append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},addEventListener(k,v){this[k]=v}});
 const cls=new Set(),ui={shell:{classList:{contains:k=>cls.has(k),toggle(k,v){v?cls.add(k):cls.delete(k)}}},keyboard:el(),names:el(),inputTitle:el(),inputHint:el()};
 let aktivni=true,odpoved=null,obnoveno=0;
 const ctx={ui,jeHarmonickyKviz:()=>aktivni,LEKCE:[{krok:"triad-quality-quiz"}],vybranaLekce:0,moznostiHarmonickehoKvizu:funkce("moznostiHarmonickehoKvizu"),document:{createElement:el},odpovezHarmonickyKviz:x=>{odpoved=x},vytvorNazvy(){obnoveno++},volba:{answer:"keyboard",clef:"treble"},window:{innerWidth:375,innerHeight:800},presnaDotykovaOdpoved:()=>true};
 const f=funkce("prepniOdpoved",ctx);f();assert.equal(ui.keyboard.hidden,true);assert.equal(ui.names.hidden,false);assert.equal(ui.names.children.length,2);ui.names.children[0].click();assert.equal(odpoved,"Dur");assert.ok(cls.has("harmony-quiz-mode"));
 aktivni=false;f();assert.equal(obnoveno,1);assert.equal(ui.keyboard.hidden,false);assert.equal(ui.names.hidden,true);assert.ok(!cls.has("harmony-quiz-mode"));
});
