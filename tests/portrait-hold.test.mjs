import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const css = readFileSync(new URL('../dist/style.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const deploy = readFileSync(new URL('../deploy/lubapiano-deploy.sh', import.meta.url), 'utf8');

test('Půlová nota v mobilním portrait zkracuje osnovu a zachová celou klaviaturu', () => {
  const pravidlo = '.app-shell[data-screen="play"].hold-mode:not(.focus)';
  assert.match(css, /@media \(orientation: portrait\) and \(max-width: 520px\)/);
  assert.ok(css.includes(`${pravidlo} .music-sheet { height: clamp(105px, 13dvh, 118px); }`));
  assert.ok(css.includes(`${pravidlo} .virtual-keyboard { height: clamp(115px, 19dvh, 145px); }`));
  assert.ok(css.includes(`${pravidlo} .piano-key.white { height: calc(100% - 2px); }`));
  assert.ok(css.includes(`${pravidlo} .play-instruction { display: none; }`));
  assert.ok(css.includes(`${pravidlo} .input-hint { display: none; }`));
});

test('Deploy načítá aktuální verzi z HTML a vypisuje ji jako poslední údaj', () => {
  const cislo = html.match(/class="brand-version">(\d+\.\d+\.\d+\.\d+)</)?.[1];
  assert.ok(cislo);
  assert.match(deploy, /CISLO_VERZE="\$\(sed .*"\$ZDROJ\/dist\/index\.html"/);
  assert.match(deploy.trim().split('\n').at(-1), /printf 'Verze: %s\\n' "\$CISLO_VERZE"/);
});
