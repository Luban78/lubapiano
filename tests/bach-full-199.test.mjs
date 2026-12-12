import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Bach: všech 35 taktů, zvláštní závěr, původní časování",()=>{
 const a=fn("bachTakty")(),part=fn("bachPartitura"),dur=fn("bachDelkaNastupu"),at=fn("bachCasNastupu");
 assert.equal(a.length,35);assert.ok(a.slice(0,34).every(t=>t.length===16));assert.deepEqual(a[34],[36,48,64,67,72]);
 assert.deepEqual(a[5].slice(0,8),[60,62,66,69,74,66,69,74]);
 assert.deepEqual(a[32],[36,48,53,57,60,65,60,57,60,57,53,57,53,50,53,50]);
 assert.equal(dur(0,32),16);assert.equal(dur(1,33),15);assert.equal(dur(4,34),16);
 for(let b=0;b<35;b++){const p=part(a[b],b);assert.deepEqual(p.noty.filter(n=>n.vazano===undefined).sort((a,b)=>a.i-b.i).map(n=>n.midi),a[b]);}
 assert.equal(at(1,0),16);assert.equal(at(34,4),544);assert.ok(part(a[34],34).arpeggio);
});
test("Bach: renderer zvládne všech 35 taktů bez výjimky",()=>{
 const node=(tag,attr={},text="")=>({tag,attr,text,children:[],append(...v){this.children.push(...v)},replaceChildren(){this.children=[]}});
 const ctx={svg:node,bachPartitura:fn("bachPartitura"),bachZapisMidi:fn("bachZapisMidi"),vyskaNoty:(m,k,y)=>y+24};const render=fn("kresliBachPartituru",ctx);for(const [i,t] of fn("bachTakty")().entries()){const score=node("svg");render(score,t,[],0,i);assert.ok(score.children.length>0);}
});
