import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8"),css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
test("Skladby: panel má vyhrazený řádek pro ovládání a měří klientské pixely",()=>{
 const a=js.indexOf("function vytvorStudovnuBach(){"),b=js.indexOf("function zobrazObrazovku(",a),src=js.slice(a,b);
 assert.ok(src.includes('box.append(heading,trackProgress,toolbar,scoreCard,feedback,actions)'));
 assert.ok(src.includes('width=wrap.clientWidth,height=wrap.clientHeight'));
 assert.ok(src.includes('score.setAttribute("preserveAspectRatio","none")'));
 assert.ok(src.includes('box.obnovRozmerySkladby='));
 assert.ok(css.includes('grid-template-rows:auto 5px auto minmax(0,1fr) auto auto'));
 assert.ok(css.includes('#scalesPanel .song-practice > .play-actions{display:flex'));
 assert.ok(!css.includes('/* Skladby: stejný typ hracího panelu a souvislá čtecí osnova. */'));
});
