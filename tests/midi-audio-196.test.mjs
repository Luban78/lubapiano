import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("MIDI zvuk: výstup, souzvuk, opakovaný tón a uvolnění bez cizích tónů",()=>{
 const events=[],timers=[],port={id:"p",name:"USB",state:"connected",send:v=>events.push(v)},ctx={midiPristup:{outputs:new Map([[1,port]])},midiVstup:{name:"USB",state:"connected"},zvukovyVystup:"midi",zvukZapnuty:true,midiZvukHlasy:new Map(),drzeneZvuky:new Set(),setTimeout:f=>{timers.push(f);return timers.length},clearTimeout(){},akademieVolby:{metronomHlasitost:2}};
 for(const n of ["pouzijMidiZvuk","vyberMidiZvukPort","ukonciMidiZvuk","vytvorMidiZvuk","vytvorZvukovyHlas","ukonciDrzenyZvuk","zahrajKlikRytmu","uvolniVsechnyZvuky"])ctx[n]=fn(n,ctx);
 const a=ctx.vytvorZvukovyHlas(60,true),b=ctx.vytvorZvukovyHlas(64,true),c=ctx.vytvorZvukovyHlas(60,true);
 assert.ok(a.hotovo);timers[0]();assert.ok(!c.hotovo);ctx.ukonciDrzenyZvuk(b);ctx.zahrajKlikRytmu(true);assert.deepEqual(events.at(-1),[144,96,48]);timers.at(-1)();assert.deepEqual(events.at(-1),[128,96,0]);ctx.uvolniVsechnyZvuky();assert.equal(ctx.midiZvukHlasy.size,0);assert.equal(ctx.drzeneZvuky.size,0);assert.deepEqual(events.at(-1),[128,60,0]);
 ctx.midiVstup.state="disconnected";assert.equal(ctx.vytvorZvukovyHlas(60,true),null);
});
