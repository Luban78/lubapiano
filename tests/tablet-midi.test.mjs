import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
function fn(name,ctx={}){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return vm.runInNewContext("(async "+js.slice(a,b)+")",ctx);}
test("Akademie na šířku není omezena výškou 650 px",()=>{
 const blok=css.split("/* Stejné dvousloupcové rozložení na telefonu, tabletu i PC na šířku. */")[1];
 assert.match(blok,/@media \(orientation: landscape\) and \(min-width: 600px\) \{/);
 assert.match(blok,/grid-template-columns: minmax\(230px, \.37fr\) minmax\(0, \.63fr\)/);
 assert.match(blok,/\.academy-expanded \.academy-chapter-content \{ display: block;/);
 assert.match(css,/#academyLessons \.academy-chapter \{ flex:0 0 auto; height:auto; min-height:0; \}/);
});
test("MIDI statechange během otevření neotevírá vstup souběžně",async()=>{
 let otevreni=0,aktivni=0,max=0;
 const ctx={midiPristup:{},midiObnova:null,midiObnovaZnovu:false};
 let f;
 ctx.obnovMidiJednou=async()=>{aktivni++;max=Math.max(max,aktivni);if(++otevreni===1){void f();await Promise.resolve();}aktivni--;};
 f=fn("obnovMidi",ctx);
 await f();assert.equal(max,1);assert.equal(otevreni,2);assert.equal(ctx.midiObnova,null);
});
test("PWA a MIDI diagnostika obsahují skutečné verze a stav",()=>{
 assert.match(js,/PWA: HTML \$\{pwaDiagnostika.html\} · JS \$\{pwaDiagnostika.js\} · SW/);
 assert.match(js,/znackaVerze.textContent=DEBUG_VERZE/);
 assert.match(js,/MIDI: \$\{midiVstup\?\.name/);
});
