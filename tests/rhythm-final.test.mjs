import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
const LEKCE=vm.runInNewContext(js.slice(js.indexOf("const LEKCE ="),js.indexOf("\n];",js.indexOf("const LEKCE ="))+3)+"\nLEKCE");
function fn(n,ctx={}){const i=js.indexOf("function "+n+"(");return vm.runInNewContext("("+js.slice(i,js.indexOf("\n}",i)+2)+")",ctx);}
test("Nepovinné trioly neblokují školu a dřívější výsledky se nemění",()=>{
 const p={zkousky:Array(38).fill(2)};p.zkousky[33]=0;
 const ctx={LEKCE,postupAkademie:p};const f=fn("lekceOdemcena",ctx);
 assert.equal(LEKCE[33].nepovinna,true);assert.equal(f(33),true);assert.equal(f(34),true);assert.equal(fn("dostupnaVyukaHotova",ctx)(),true);
 p.zkousky[37]=0;assert.equal(fn("dostupnaVyukaHotova",ctx)(),false);
 p.zkousky[34]=0;assert.equal(fn("dokonceniTeorie")(34,LEKCE,p,()=>true),true);assert.equal(p.zkousky[33],0);
});
test("Závěr: náhodné osm taktů po 16 dílcích, všechny základní hodnoty",()=>{
 const f=fn("vygenerujZaverecnouMelodii");
 let predchozi=null,ruzne=false;
 for(let j=0;j<40;j++){
 let seed=j+1;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const n=f(rng);assert.equal(n.length,128);
 const podpis=n.map(x=>[x.midi,x.delkaDoby,x.pomlka].join(":")).join(",");
 if(predchozi&&predchozi!==podpis)ruzne=true;predchozi=podpis;
 for(let i=0;i<128;i+=16){const b=n.slice(i,i+16);assert.equal(b.reduce((a,x)=>a+x.delkaDoby,0),16);assert.ok(b[0].delkaDoby>0);}
 const zac=n.filter(x=>x.delkaDoby);for(const d of [1,2,4,6,8,16])assert.ok(zac.some(x=>x.delkaDoby===d&&!x.pomlka));
 assert.ok(zac.some(x=>x.vazba&&x.vazba.join(",")==="4,4"));
 assert.ok(zac.some(x=>x.pomlka&&x.delkaDoby===4));assert.ok(zac.some(x=>x.pomlka&&x.delkaDoby===8));
 assert.ok(zac.every(x=>[60,62,64,65,67].includes(x.midi)));
 assert.ok(n.every((x,i)=>n[x.zacatekNoty].delkaDoby>0&&i>=x.zacatekNoty&&i<x.zacatekNoty+n[x.zacatekNoty].delkaDoby));
 }assert.ok(ruzne);
});
test("Závěr používá dělení na čtvrtiny doby a plné hodnocení melodie",()=>{
 const ctx={LEKCE,vybranaLekce:37,lekceRezim:"practice",akademieAktivni:true,melodieKrok:"read",jeLekceDelek:()=>true};
 ctx.jeZaverecnyRytmus=fn("jeZaverecnyRytmus",ctx);ctx.jeMelodieRytmu=fn("jeMelodieRytmu",ctx);
 assert.equal(fn("jeLekcePomlk",ctx)(),true);assert.equal(fn("jeLekceRytmuBezLinky",ctx)(),true);
 assert.equal(fn("jednotkaKratkychPomlk",ctx)(),.25);assert.equal(ctx.jeMelodieRytmu(),true);
 assert.equal(fn("jeMelodieCteni",ctx)(),false);assert.equal(fn("jeMelodieJenStisky",ctx)(),false);
 assert.equal(fn("pomlkyNapoveda",ctx)({typ:"run"},1),true);ctx.lekceRezim="exam";assert.equal(fn("pomlkyNapoveda",ctx)({typ:"run"},1),false);
});
test("Krátké pomlky: výklad bez testů, tři délky",()=>{
 assert.equal(LEKCE[36].typ,"theory");assert.match(html,/id="visualShortRestContent"/);
 const svg=(tag,attrs={},text)=>({tag,attrs,text,children:[],append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v}});
 const ctx={svg},root=svg("svg");ctx.vytvorSymbolPomlky=fn("vytvorSymbolPomlky",ctx);const f=fn("vykresliKratkePomlkyVyklad",ctx);
 for(let i=1;i<=3;i++){f(root,i);const rest=root.children.find(x=>x.attrs.class==="rest-symbol rest-short");assert.ok(rest);assert.equal(rest.children.filter(x=>x.tag==="circle").length,i);}
});
