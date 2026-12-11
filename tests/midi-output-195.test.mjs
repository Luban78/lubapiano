import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("async function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("MIDI výstup: jediný port odešle tón i naplánované uvolnění",async()=>{
 const events=[],logs=[],port={name:"USB",state:"connected",async open(){},send:(...v)=>events.push(v)};
 const ctx={audioTestToken:0,zastavTestMedia(){},stavTestuZvuku:m=>logs.push(m),midiVstup:{name:"USB",state:"connected"},midiPristup:{outputs:new Map([[1,port]])},performance:{now:()=>1000}};
 await fn("testMidiVystupu",ctx)();assert.deepEqual(events,[[[144,64,65]],[[128,64,0],1450]]);assert.ok(logs.at(-1).includes("odeslán E4"));
 ctx.midiPristup.outputs.clear();await fn("testMidiVystupu",ctx)();assert.equal(events.length,2);assert.ok(logs.at(-1).includes("žádný výstup"));
 ctx.midiPristup.outputs=new Map([[1,{...port,name:"A"}],[2,{...port,name:"B"}]]);await fn("testMidiVystupu",ctx)();assert.equal(events.length,2);assert.ok(logs.at(-1).includes("více výstupů"));
});
