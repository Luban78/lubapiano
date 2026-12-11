import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8"),css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Nastavení: dostupné pouze pro skutečně nastavitelné lekce",()=>{
 const f=fn("nastaveniPodleLekce");
 for(const skupinaSouhry of [undefined,"doprovod","drzeni","koordinace"])assert.equal(f({krok:"two-hands-pair",skupinaSouhry}),"none");
 assert.equal(f({krok:"two-hands-pair",skupinaSouhry:"metronom"}),"rhythm");
 assert.equal(f({typ:"theory"}),"none");assert.equal(f({krok:"interval-number-quiz"}),"none");
 assert.equal(f({},true),"teacher");assert.equal(f({},false,true),"none");assert.equal(f({typ:"duration"}),"rhythm");assert.equal(f({krok:"sharp-reading"}),"keyboard-reading");
});
test("Vlastní čtení: samostatné nastavení a návrat k učiteli",()=>{
 let data="{}";const ctx={ucitelRidiCteni:()=>true,vybranaLekce:2,localStorage:{getItem:()=>data,setItem:(k,v)=>data=v},omezTempo:n=>Math.min(140,Math.max(20,Math.round(n/5)*5))};
 ctx.normalizujVlastniCteni=fn("normalizujVlastniCteni",ctx);
 const get=fn("vlastniCteni",ctx),save=fn("ulozVlastniCteni",ctx);
 assert.equal(get(),null);assert.equal(save({mode:"moving",tempo:45,answer:"names"}),true);assert.deepEqual(get(),{mode:"moving",tempo:45,answer:"names"});
 ctx.vybranaLekce=3;assert.equal(get(),null);ctx.vybranaLekce=2;save(null);assert.equal(get(),null);
});
test("Vlastní čtení: při spuštění se použije zvolené tempo a nezapočte zkouška",()=>{
 const ctx={ucitelRidiCteni:()=>true,ui:{shell:{classList:{toggle(){}}}},ucitelRizeneNastaveni:null,akademieAktivni:true,volba:{mode:"still",tempo:35,answer:"keyboard",error:"stop"},lekceRezim:"exam",planCteniUcitel:()=>({mode:"moving",tempo:35,rezim:"exam"}),vlastniCteni:()=>({mode:"moving",tempo:55,answer:"names"}),nastavTempo:n=>ctx.volba.tempo=n,prepniOdpoved(){}};
 fn("pouzijPlanCteniUcitel",ctx)();assert.equal(ctx.volba.tempo,55);assert.equal(ctx.volba.answer,"names");assert.equal(ctx.lekceRezim,"practice");
 ctx.vlastniCteni=()=>null;fn("pouzijPlanCteniUcitel",ctx)();assert.equal(ctx.volba.tempo,35);assert.equal(ctx.lekceRezim,"exam");
});
test("Vlastní čtení: hodnocení nezasahuje do postupu učitele",()=>{
 const ctx={vlastniCteni:()=>({mode:"moving"}),cviceni:Array(20),dalsiKrokAkademie:null,ui:{resultTitle:{},resultSummary:{},resultAgain:{},resultRecord:{}}};
 fn("vyhodnotCteniUcitel",ctx)(20,100);assert.equal(ctx.dalsiKrokAkademie,"practice");assert.match(ctx.ui.resultSummary.textContent,/beze změny/);
});
test("Nastavení: skryté tlačítko nezabírá prostor, metronom má kompaktní dva sloupce",()=>{
 assert.match(css,/#lessonSettingsButton\[hidden\][^{]*\{display:none!important/);
 assert.match(css,/#academySettings:has\(#lessonRhythmTempo:not\(\[hidden\]\)\):has\(#lessonMetronomeVolume:not\(\[hidden\]\)\)\{grid-template-columns:repeat\(2/);
});
