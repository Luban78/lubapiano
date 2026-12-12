import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Bach originál: dvě osnovy, pomlky, ligatury, skupiny a půlové basy",()=>{
 const takty=fn("bachTakty")(),part=fn("bachPartitura"),delka=fn("bachDelkaNastupu");
 for(const takt of takty.slice(0,32)){const p=part(takt);assert.equal(p.noty.length,18);assert.equal(p.pomlky.length,4);assert.deepEqual(p.tramy,[[2,3],[4,5,6,7],[10,11],[12,13,14,15]]);assert.equal(p.vazby.length,2);
 for(const z of [0,8]){const n=p.noty.filter(v=>v.klic==="bass"&&v.i>=z&&v.i<z+8);assert.deepEqual(n.map(v=>[v.i-z,v.doba]),[[0,8],[1,3],[4,4]]);assert.equal(n[2].vazano,z+1);assert.equal(delka(z),8);assert.equal(delka(z+1),7);}
 const nastupy=p.noty.filter(n=>n.vazano===undefined).sort((a,b)=>a.i-b.i);assert.deepEqual(nastupy.map(n=>n.midi),takt);
 }
});
test("Bach zápis: renderer bez označení rukou, dvě osnovy a ligatury",()=>{
 const node=(tag,attr={},text="")=>({tag,attr,text,children:[],append(...v){this.children.push(...v)},replaceChildren(){this.children=[]}});
 const ctx={svg:node,bachPartitura:fn("bachPartitura"),bachZapisMidi:fn("bachZapisMidi"),vyskaNoty:(m,k,y)=>y+24};const score=node("svg");fn("kresliBachPartituru",ctx)(score,fn("bachTakty")()[0],[],0);
 assert.equal(score.children.filter(n=>n.attr["data-tie"]!==undefined).length,2);
 assert.equal(score.children.filter(n=>n.attr["data-rest-duration"]!==undefined).length,4);
 assert.equal(score.children.filter(n=>n.attr["data-clef"]==="bass").length,6);
 assert.equal(score.children.filter(n=>n.attr["data-clef"]==="treble").length,12);
 assert.ok(!score.children.some(n=>n.text==="L"||n.text==="P"));
});
