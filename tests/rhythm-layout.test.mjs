import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const js = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../dist/style.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

test('Rytmické lekce použijí pevné soustředění už při otevření na mobilu', () => {
  const spusteni = js.split('function spustLekci(rezim) {')[1].split('\n}')[0];
  assert.match(spusteni, /zobrazObrazovku\("play"\);\s*\/\/[^\n]*\n\s*\/\/[^\n]*\n\s*if \(jeRytmickaLekce\(\) && jeKompaktniDisplej\(window\.innerWidth, window\.innerHeight\)\) nastavSoustredeni\(true\)/);
  const priprava = js.split('function pripravCviceni() {')[1].split('\n}')[0];
  assert.doesNotMatch(priprava, /if \(rytmus && ui\.shell\.classList\.contains\("focus"\)\) nastavSoustredeni\(false\)/);
});

test('Klaviatura se v rytmu řídí stejným focus rozložením jako v lekcích not', () => {
  assert.match(css, /\.app-shell\.focus \{ height: 100dvh;[^}]*overflow: hidden;/);
  assert.match(css, /\.app-shell\.focus \.virtual-keyboard \{ height: clamp\(96px, 19dvh, 150px\); \}/);
  assert.match(css, /\.app-shell\.focus \.virtual-keyboard \{ width: 100%; height: clamp\(110px, 37dvh, 240px\); \}/);
  const opravaRytmu = css.split('/* Rytmus používá již schválenou pevnou hrací plochu')[1];
  assert.ok(opravaRytmu);
  // Studovna stupnic a dotykové skladby mají oddělené klaviatury.
  // Běžné lekce nadále nesmějí měnit klaviaturu mimo schválené focus rozložení.
  const klavesoveSelektory = [...opravaRytmu.matchAll(/(?:^|[{}])[ \t\r\n]*([^{}\n]+?)\s*(?=\{)/gm)]
    .flatMap(m => m[1].split(",").map(x => x.trim()))
    .filter(x => /\.virtual-keyboard|\.piano-key/.test(x));
  assert.ok(klavesoveSelektory.length > 0, "Studovna má oddělené styly klaviatury");
  const dotykove = ["#scalesPanel .song-touch .song-touch-keyboard .piano-key.white", "#scalesPanel .song-touch .song-touch-keyboard .piano-key.black"];
  for (const selector of klavesoveSelektory) {
    if (dotykove.includes(selector)) continue;
    assert.match(selector, /^\.scale-training\s+\.(?:virtual-keyboard|piano-key)(?:[.\s:]|$)/, "Změna klaviatury mimo studovnu: " + selector);
  }
  for (const selector of dotykove) assert.ok(klavesoveSelektory.includes(selector), "Chybí izolovaný styl: " + selector);
  assert.match(css, /\.app-shell\.rhythm-mode \.input-hint \{ display: none; \}/);
});

test('Odpočet zůstává viditelný bez posouvání, otočení nepřepíše hodnocení', () => {
  assert.match(css, /\.app-shell\.focus\.rhythm-mode \.play-instruction\.is-countdown \{[^}]*position: absolute;/);
  assert.doesNotMatch(js, /zpetnaVazba\(orientace === "auto" \? "Automatická orientace je zapnutá\." : `Zobrazení přepnuto/);
});

test('Návrh A přesune původní tlačítka jen ve focus landscape a vrátí je na výšku', () => {
  const source = js.split('function rozmistniRytmickaTlacitka() {')[1]?.split('\n}')[0];
  assert.ok(source);
  const presun = new Function('ui', 'window', 'jeRytmickaLekce', source);
  const vytvor = () => {
    const practiceArea = {append(prvek) { prvek.parentElement = this; }};
    const rhythmControlsRow = {append(prvek) { prvek.parentElement = this; }};
    const rhythmActions = {parentElement: practiceArea};
    const ui = {practiceArea, rhythmControlsRow, rhythmActions, shell: {classList: {contains: () => true}}};
    return ui;
  };
  const ui = vytvor();
  const window = {innerWidth: 844, innerHeight: 390};
  presun(ui, window, () => true);
  assert.equal(ui.rhythmActions.parentElement, ui.rhythmControlsRow);
  window.innerWidth = 390;
  window.innerHeight = 844;
  presun(ui, window, () => true);
  assert.equal(ui.rhythmActions.parentElement, ui.practiceArea);
  window.innerWidth = 844;
  window.innerHeight = 390;
  presun(ui, window, () => false);
  assert.equal(ui.rhythmActions.parentElement, ui.practiceArea);
  ui.shell.classList.contains = () => false;
  presun(ui, window, () => true);
  assert.equal(ui.rhythmActions.parentElement, ui.practiceArea);
  assert.match(js, /ui\.rhythmActions\.hidden = !rytmus;\s*ui\.durationGuide\.hidden = !drzeni;\s*vykresliPomocnouLinkuRytmu\(\);\s*vykresliMetronomDelek\(\);\s*rozmistniRytmickaTlacitka\(\)/);
  assert.match(js, /prelozTempo\(\);\s*rozmistniRytmickaTlacitka\(\);/);
});

test('Návrh A drží čtyři doby uprostřed a kliknutelná tlačítka po stranách bez změny klaviatury', () => {
  assert.match(html, /<div class="rhythm-controls-row" id="rhythmControlsRow">\s*<div class="rhythm-beats" id="rhythmBeats"/);
  assert.match(css, /\.rhythm-controls-row \{ display: contents; \}/);
  // Návrh A končí před návrhem C; pozdější nezávislé režimy sem nepatří.
  const design = css.split('/* Návrh A:')[1]?.split('/* Návrh C:')[0];
  assert.ok(design);
  assert.match(design, /grid-template-columns: minmax\(0, 1fr\) minmax\(160px, 220px\) minmax\(0, 1fr\);/);
  assert.match(design, /\.rhythm-controls-row #rhythmListen \{\s*grid-column: 1;/);
  assert.match(design, /\.rhythm-controls-row #rhythmTry \{\s*grid-column: 3;/);
  assert.match(design, /z-index: 4;/);
  assert.doesNotMatch(design, /\.virtual-keyboard|\.piano-key|\.input-card/);
});

test('Návrh D2 sdílí řádek tlačítek s délkovou linkou, na výšku zachová původní tok', () => {
  const radek = html.split('<div class="rhythm-controls-row" id="rhythmControlsRow">')[1]
    ?.split('<p class="play-instruction"')[0];
  assert.ok(radek);
  assert.match(radek, /<div class="rhythm-beats" id="rhythmBeats"[\s\S]*?<div class="duration-guide" id="durationGuide"/);
  assert.match(radek, /<span class="duration-guide-end"[^>]*><\/span>\s*<\/div>\s*<\/div>\s*<\/div>\s*$/);
  assert.match(css, /\.rhythm-controls-row \{ display: contents; \}/);
  assert.match(js, /const cil = vRadku \? ui\.rhythmControlsRow : ui\.practiceArea;/);
});

test('Návrh D2 dává kompaktní časovou linku doprostřed mezi obě tlačítka', () => {
  // Kontrolujeme jen návrh D2, nikoli pozdější nezávislé úpravy tabletu.
  const d2 = css.split('/* Návrh D2:')[1]?.split('/* Lekce 12 i 18:')[0];
  assert.ok(d2);
  assert.match(d2, /@media \(orientation: landscape\) and \(min-width: 560px\) and \(max-height: 650px\)/);
  assert.match(d2, /\.app-shell\.focus\.rhythm-mode\.hold-mode \.rhythm-controls-row \{\s*grid-template-columns: minmax\(0, 1fr\) minmax\(185px, 300px\) minmax\(0, 1fr\);/);
  assert.match(d2, /\.rhythm-controls-row \.duration-guide \{\s*grid-column: 2;\s*grid-row: 1;/);
  assert.match(d2, /\.rhythm-controls-row #rhythmTry \{\s*grid-column: 3;/);
  assert.match(d2, /\.rhythm-controls-row \.duration-guide-track \{\s*height: 22px;/);
  assert.match(d2, /\.rhythm-controls-row \.duration-guide \{[\s\S]*?align-self: center;[\s\S]*?display: block;/);
  assert.match(d2, /\.rhythm-controls-row \.duration-guide-labels \{\s*position: absolute;[\s\S]*?bottom: calc\(100% \+ 48px\);/);
  assert.match(d2, /\.rhythm-controls-row \.duration-beat-numbers \{\s*position: absolute;/);
  assert.doesNotMatch(d2, /\.virtual-keyboard|\.piano-key|\.music-sheet|\.sheet-holder/);
});

test('Rozšíření osnovy na tabletu je oddělené od mobilního návrhu D2 a podmíněné MIDI', () => {
  const tablet = css.split('/* 0.1.8.99 – Volný trénink')[1];
  assert.ok(tablet);
  const block = tablet.split('@media (orientation: landscape) and (min-height:651px) {')[1]?.split('\n}')[0];
  assert.ok(block);
  const selectors = [...block.matchAll(/^\s*([^{}]+?)\s*\{/gm)].map(m=>m[1].trim());
  assert.ok(selectors.length >= 7);
  for (const selector of selectors) for (const s of selector.split(',')) {
    assert.ok(s.trim().startsWith('.app-shell[data-screen="play"].midi-ready ' ) || s.trim()==='.app-shell[data-screen="play"].midi-ready', s);
  }
  assert.match(block, /\.sheet-holder \{flex:1;min-height:0;/);
  assert.match(block, /\.music-sheet \{height:100%;min-height:0;/);
});

test('Harmonické kvízy zobrazují odpovědi jen ve vlastním režimu, nikoli v rytmických lekcích', () => {
  const block=css.split('/* 0.1.8.130 – teoretické volby')[1];
  assert.ok(block);
  const selectors=Array.from(block.matchAll(/^\s*([^{}\n]+)\s*\{/gm),m=>m[1].trim()).filter(x=>x.includes('.input-card'));
  assert.ok(selectors.length>=2);
  assert.ok(selectors.every(x=>x.includes('.harmony-quiz-mode')));
  assert.match(js,/ui\.shell\?\.classList\?\.toggle\?\.\("harmony-quiz-mode",kviz\)/);
});

test("Lekce 38: tlačítka v horní liště pouze v krátkém landscape focus",()=>{
 const source=js.split('function rozmistniRytmickaTlacitka() {')[1].split('\n}')[0];
 const presun=new Function("ui","window","jeRytmickaLekce","jeKlidZaveru","document",source);
 const rodic=()=>({append(prvek){prvek.parentElement=this;}});
 const practiceArea=rodic(),rhythmControlsRow=rodic(),header=rodic();
 const ui={practiceArea,rhythmControlsRow,rhythmActions:{parentElement:practiceArea},shell:{classList:{contains:()=>true}}};
 const w={innerWidth:834,innerHeight:375},doc={getElementById:id=>id==="finalBarStatus"?header:null};
 presun(ui,w,()=>true,()=>true,doc);assert.equal(ui.rhythmActions.parentElement,header);
 w.innerWidth=375;w.innerHeight=834;presun(ui,w,()=>true,()=>true,doc);assert.equal(ui.rhythmActions.parentElement,practiceArea);
 w.innerWidth=834;w.innerHeight=375;presun(ui,w,()=>true,()=>false,doc);assert.equal(ui.rhythmActions.parentElement,rhythmControlsRow);
 presun(ui,w,()=>false,()=>false,doc);assert.equal(ui.rhythmActions.parentElement,practiceArea);
 assert.match(css,/#rhythmControlsRow\{display:none!important;\}/);
 assert.match(css,/#rhythmHelp \.rhythm-help-cue\{\s*grid-column:2;grid-row:1\/3/);
});

test("Lekce 38: centrovaný odpočet a vodorovný přehled chyb",()=>{
 const design=css.split("/* 0.1.8.141 – pevný střed")[1];
 assert.ok(design);
 assert.match(design,/left:50%;top:50%;transform:translate\(-50%,-50%\)/);
 assert.match(design,/width:40px;height:40px;font-size:30px/);
 assert.match(design,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(design,/rhythm-help-labels\{display:none;\}/);
 assert.match(design,/grid-row:1;height:14px/);
 assert.match(js,/prehled\.replaceChildren\(\.\.\.chyby\.map/);
});
