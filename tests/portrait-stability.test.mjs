import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";

const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");

const blok = css.split("/* Portrait: osnova má pevnou výšku")[1]?.split("\n}\n")[0];

test("Výška popisků i zpětné vazby je v portrait stálá bez ohledu na zalomení textu", () => {
  assert.ok(blok, "chybí cílená oprava rytmických lekcí na výšku");
  assert.match(blok, /@media \(orientation: portrait\) and \(max-width: 600px\)/);
  assert.match(blok, /\.duration-guide-labels \{\s*height: 42px;/);
  assert.match(blok, /\.feedback-row \{\s*height: 62px;\s*min-height: 62px;\s*overflow: hidden;/);
  assert.match(blok, /\.feedback \{[\s\S]*?-webkit-line-clamp: 3;/);
});

test("Osnova má na výšku pevnou, dostatečnou výšku a nemění klaviaturu ani landscape", () => {
  assert.match(blok, /\.music-sheet \{\s*height: 170px;/);
  assert.match(css, /@media \(orientation: portrait\) and \(max-width: 600px\) and \(max-height: 700px\) \{\s*\.app-shell\.rhythm-mode\.hold-mode \.music-sheet \{ height: 146px; \}/);
  assert.doesNotMatch(blok, /height:\s*(?:clamp|calc)\(/, "výška osnovy nesmí záviset na aktuálním viewportu");
  assert.doesNotMatch(blok, /\.virtual-keyboard|\.piano-key|\.input-card|\.rhythm-actions/);
  assert.match(html, /id="durationGuideLabel"/);
  assert.match(html, /id="feedback"/);
});
