import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const data=new Function(readFileSync(new URL("../dist/moonlight-data.js",import.meta.url),"utf8")+";return MOONLIGHT_DATA;")();
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Moonlight: 69 taktů a originální nástupy, ligatury a akordy",()=>{
 assert.equal(data.length,69);
 assert.equal(data.flatMap(m=>m.notes).filter(n=>!n.rest).length,1183);
 assert.equal(data.flatMap(m=>m.events).length,823);
 assert.deepEqual(data[0].events[0].notes.map(n=>n.m),[56,37,49]);
 assert.deepEqual(data.at(-1).events[0].notes.map(n=>n.m),[61,52,56,37,44,49]);
 assert.equal(data.flatMap(m=>m.notes).filter(n=>n.tie).length,15);
});
test("Moonlight: všech 69 taktů lze vykreslit",()=>{
 const node=(tag,attr={},text="")=>({tag,attr,text,children:[],append(...v){this.children.push(...v)},replaceChildren(){this.children=[]}});
 const ctx={svg:node,vyskaNoty:(m,k,y,r)=>y+2*r};const render=fn("kresliMoonlight",ctx);
 for(const [i,m] of data.entries()){const g=node("g");render(g,m,i,{r:14,vrch:{treble:31,bass:161},gap:50},new Map(),m.events[0]);assert.equal(g.children.filter(x=>x.attr["data-moon-id"]!==undefined).length,m.notes.filter(n=>!n.rest).length);}
});
test("Moonlight: čtení čeká na všechny tóny souzvuku a projde 69 taktů",()=>{
 const nodes=[],node=tag=>({tag,children:[],textContent:"",style:{},classList:{remove(){},toggle(){}},append(...a){this.children.push(...a)},setAttribute(){},clientWidth:0,clientHeight:0});
 const ctx={document:{createElement:t=>{const n=node(t);nodes.push(n);return n;}},svg:node,bachCasNastupu:fn("bachCasNastupu"),posudBachNotu:fn("posudBachNotu"),performance:{now:()=>0},clearInterval(){},setInterval(){return 1},zahrajKlikRytmu(){}};
 const box=fn("vytvorStudovnuBach",ctx)(data),get=t=>nodes.find(n=>n.textContent===t),status=nodes.find(n=>n.className==="feedback");
 get("Začít cvičení").onclick();box.prijmiMidiStudovny(37);assert.match(status.textContent,/zbývá 2/);box.prijmiMidiStudovny(49);assert.match(status.textContent,/zbývá 1/);box.prijmiMidiStudovny(56);assert.match(status.textContent,/Správně/);
 for(const [b,m] of data.entries())for(const [i,e] of m.events.entries()){if(b===0&&i===0)continue;for(const midi of new Set(e.notes.map(n=>n.m)))box.prijmiMidiStudovny(midi);}
 assert.match(status.textContent,/Hotovo.*100 %.*Správně 1144 \/ 1144.*Navíc 0/);
});
