import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
function setup(){
 let now=0,tick=null,clicks=0;const nodes=[];
 const node=(tag)=>({tag,children:[],textContent:"",style:{},classList:{remove(){},toggle(){}},append(...a){this.children.push(...a)},setAttribute(){},clientWidth:0,clientHeight:0});
 const ctx={document:{createElement:t=>{const n=node(t);nodes.push(n);return n;}},svg:node,bachTakty:()=>Array.from({length:35},(_,i)=>i===34?[36,48,64,67,72]:Array.from({length:16},(_,j)=>60+j%2)),bachCasNastupu:fn("bachCasNastupu"),posudBachNotu:fn("posudBachNotu"),performance:{now:()=>now},setInterval:f=>{tick=f;return 1},clearInterval(){tick=null},zahrajKlikRytmu(){clicks++}};
 const box=fn("vytvorStudovnuBach",ctx)(),get=t=>nodes.find(n=>n.textContent===t),status=nodes.find(n=>n.className==="feedback");
 return {box,get,status,nodes,time(t){now=t;},tick(t){now=t;tick?.();},clicks:()=>clicks};
}
test("Pohyb bez metronomu: chyba i vynechání pokračují, na konci výsledek",()=>{
 const t=setup();t.get("Posuv: po notě").onclick();t.get("Začít cvičení").onclick();assert.equal(t.clicks(),0);
 t.time(2000);t.box.prijmiMidiStudovny(60);
 t.time(2500);t.box.prijmiMidiStudovny(99);
 t.tick(3800);assert.match(t.status.textContent,/Vynechaná/);
 t.tick(300000);assert.match(t.status.textContent,/Hotovo.*Správně 1 \/ 549.*Chybné 1.*Vynechané 547/);assert.equal(t.clicks(),0);
});
test("Klid čeká na správnou notu; rytmus pokračuje při chybě",()=>{
 const t=setup();t.get("Začít cvičení").onclick();t.box.prijmiMidiStudovny(99);assert.match(t.status.textContent,/Zkus stejnou/);t.box.prijmiMidiStudovny(60);assert.match(t.status.textContent,/Správně/);
 t.get("2. Noty a rytmus").onclick();t.get("Začít cvičení").onclick();assert.equal(t.clicks(),1);t.time(8000);t.box.prijmiMidiStudovny(99);assert.match(t.status.textContent,/Chybná nota/);t.time(8500);t.box.prijmiMidiStudovny(61);assert.match(t.status.textContent,/Správně/);
});

test("Volné čtení přijímá správné noty výrazně před i za čárou bez rytmické penalizace",()=>{
 const t=setup();t.get("Posuv: po notě").onclick();t.get("Začít cvičení").onclick();
 t.time(2000);t.box.prijmiMidiStudovny(60);
 t.time(2001);t.box.prijmiMidiStudovny(61);assert.match(t.status.textContent,/Správně/);
 t.time(2002);t.box.prijmiMidiStudovny(60);assert.match(t.status.textContent,/Správně/);
 t.time(2003);t.box.prijmiMidiStudovny(61);assert.match(t.status.textContent,/příliš daleko/);
 t.time(4100);t.box.prijmiMidiStudovny(61);assert.match(t.status.textContent,/Správně/);
 t.tick(300000);assert.match(t.status.textContent,/Správně 4 \/ 549.*Chybné 0.*Vynechané 545.*Navíc 0/);
});
test("Klid: nastavitelná doba přejezdu nezmění hodnocení not",()=>{
 const t=setup(),prejezd=t.nodes.filter(n=>n.tag==="select")[1];
 assert.equal(prejezd.value,"500");assert.equal(prejezd.children.length,5);
 prejezd.value="1200";prejezd.onchange();assert.match(t.status.textContent,/1200 ms/);
 t.get("Začít cvičení").onclick();t.time(600000);t.box.prijmiMidiStudovny(60);assert.match(t.status.textContent,/Správně/);
 assert.match(js,/\(now-animStart\)\/delkaPrejezdu\(\)/);
});
