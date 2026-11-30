import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const js = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../dist/style.css', import.meta.url), 'utf8');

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
  assert.doesNotMatch(opravaRytmu, /\.virtual-keyboard|\.piano-key/);
  assert.match(css, /\.app-shell\.rhythm-mode \.input-hint \{ display: none; \}/);
});

test('Odpočet zůstává viditelný bez posouvání, otočení nepřepíše hodnocení', () => {
  assert.match(css, /\.app-shell\.focus\.rhythm-mode \.play-instruction\.is-countdown \{[^}]*position: absolute;/);
  assert.doesNotMatch(js, /zpetnaVazba\(orientace === "auto" \? "Automatická orientace je zapnutá\." : `Zobrazení přepnuto/);
});
