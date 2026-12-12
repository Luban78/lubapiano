import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Bach: společná čtecí čára a stejné rozestupy přes taktovou čáru",()=>{
 const shared=fn("rozvrhOsnovy"),layout=fn("rozvrhBachOsnovy",{rozvrhOsnovy:shared}),pos=fn("poziceBachNoty");
 for(const [w,h] of [[834,220],[375,240],[1024,330]]){const g=layout(w,h);assert.equal(g.caraX,Math.max(82,shared(w,4).caraX));assert.ok(g.r>=9&&g.r<=17);assert.ok(g.vrch.bass>g.vrch.treble+4*g.r);assert.ok(Math.abs(pos(1,0,g.gap)-pos(0,15,g.gap)-g.gap)<1e-8);assert.equal(pos(34,4,g.gap),pos(34,0,g.gap));}
});
test("Bach: spojitý renderer nevykresluje opakované rámce ani klíče",()=>{
 const node=(tag,attr={},text="")=>({tag,attr,text,children:[],append(...v){this.children.push(...v)},replaceChildren(){this.children=[]}});
 const ctx={svg:node,bachPartitura:fn("bachPartitura"),bachZapisMidi:fn("bachZapisMidi"),vyskaNoty:(m,k,y)=>y+24};
 const render=fn("kresliBachPartituru",ctx),all=fn("bachTakty")();
 for(let i=0;i<35;i++){const score=node("g");render(score,all[i],[],0,i,{r:14,vrch:{treble:25,bass:145},gap:48});assert.ok(score.children.length);assert.equal(score.children.filter(n=>n.tag==="line"&&n.attr.x1===n.attr.x2&&n.attr.y1===25&&n.attr.y2===201).length,i===34?2:1);if(i!==32&&i!==33)assert.ok(!score.children.some(n=>n.text==="𝄞"||n.text==="𝄢"));}
});
