import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Bach: čtyři pevné takty, šestnáct nástupů, dva stejné vzory",()=>{const t=fn("bachTakty")();assert.equal(t.length,35);for(const b of t.slice(0,32)){assert.equal(b.length,16);assert.deepEqual(b.slice(0,8),b.slice(8));}assert.deepEqual(t[0].slice(0,8),[60,64,67,72,76,67,72,76]);assert.equal(t[2][0],59);});
test("Bach: čtení nezávisí na čase, rytmus hodnotí výšku i nástup",()=>{const f=fn("posudBachNotu");assert.equal(f(60,60,false,1000,999999,60),"ok");assert.equal(f(60,61,false,0,0,20),"nota");for(const bpm of [15,20,30,40,50,60]){assert.equal(f(60,60,true,1000,1000,bpm),"ok");assert.equal(f(60,60,true,1000,0,bpm),"brzy");assert.equal(f(60,60,true,1000,2000,bpm),"pozde");assert.equal(f(60,61,true,1000,1000,bpm),"nota");}});
