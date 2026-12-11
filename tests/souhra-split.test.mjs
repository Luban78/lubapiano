import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf((n==="nastavOrientaci"?"async ":"")+"function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Souhra: pět oddělených skupin, studovny nečíslované",()=>{
 const f=fn("rezimyLekceSouhry"),m=fn("modelDoprovodu")(),v=fn("modelAkademie")()[1],a=v.kapitoly.find(k=>k.id==="souhra");
 assert.deepEqual(a.lekce,[46,47,48,49,50]);const ids=[undefined,"doprovod","drzeni","koordinace","metronom"].flatMap(s=>f({skupinaSouhry:s}));
 assert.equal(new Set(ids).size,10);assert.deepEqual(ids.sort(),m.map(x=>x.id).sort());
 assert.deepEqual(fn("polozkyAkademie")(v).filter(n=>a.lekce.includes(n.id)).map(n=>n.cislo),[1,2,3,4,5]);
});
test("Souhra: oddělené dokončení, MIDI akord není povinný",()=>{
 const f=fn("zaznamenejRezimSouhry",{rezimyLekceSouhry:fn("rezimyLekceSouhry")}),p={zkousky:Array(51).fill(0)};p.zkousky[46]=2;
 const l={skupinaSouhry:"doprovod"};assert.equal(f(p,l,47,"drzi-leva"),false);
 f(p,l,47,"bas");assert.equal(p.zkousky[47],0);f(p,l,47,"rozlozeny");assert.equal(p.zkousky[47],2);assert.equal(p.zkousky[46],2);assert.equal(p.zkousky[48],0);
});
test("Souhra: metronom oba směry, tolerance 200 ms",()=>{
 const g=fn("serieRytmuRukou"),f=fn("posudCasSouhry"),s={zacatek:1000,od:0};
 for(const rezim of ["metronom-leva","metronom-prava"]){const a=g(24,rezim,()=>0);assert.equal(a.length,24);assert.ok(a.every(n=>n.metronomRukou));assert.equal(a[0].drzeni.klic,rezim==="metronom-leva"?"bass":"treble");}
 assert.equal(f(1500,s,1).ok,true);assert.equal(f(1300,s,1).ok,true);assert.equal(f(1299,s,1).ok,false);assert.equal(f(1701,s,1).ok,false);assert.equal(f(2000,s,2).ok,true);
});
test("Souhra: metronom kliká po čtvrťových, zmeškaná osmina vrací dobu",()=>{
 const a=fn("serieRytmuRukou")(24,"metronom-leva",()=>0),klik=[],f=[],ctx={casSouhry:null,cviceni:a,index:1,bezi:true,hotovo:false,aktualniObrazovka:"play",performance:{now:()=>1500},setInterval:cb=>{f.push(cb);return 1},clearInterval(){},zahrajKlikRytmu:x=>klik.push(x),zmenaStatistik(){},posunNot(){},zpetnaVazba(){}};
 for(const n of ["zastavCasSouhry","chybaCasSouhry","zacniCasSouhry"])ctx[n]=fn(n,ctx);
 ctx.zacniCasSouhry(0,1000);assert.deepEqual(klik,[true]);f[0]();assert.equal(ctx.index,1);
 ctx.index=2;ctx.performance.now=()=>2000;f[0]();assert.deepEqual(klik,[true,false]);ctx.index=3;ctx.performance.now=()=>2701;f[0]();assert.equal(ctx.index,2);assert.equal(a[2].stav,"bad");assert.equal(ctx.casSouhry,null);
});
test("Souhra: stará zkouška tří tónů se nemění na novou lekci",()=>{
 const f=fn("nactiZkouskySouhry"),p={poradiTeckovanych:1,zkousky:Array(51).fill(0)};p.zkousky[47]=2;
 assert.equal(f(p)[3],2);p.rozdelenaSouhra=1;assert.equal(f(p)[3],0);
});
test("Otočení: odmítnutý lock není chyba, pokud je displej již otočen",async()=>{
 const log=[],volba={orientation:"auto"},ctx={window:{innerWidth:834,innerHeight:375,matchMedia:()=>({matches:true})},screen:{orientation:{lock:async()=>{throw Error("denied")},unlock(){}}},document:{},volba,bezi:false,vyberTlacitko(){},zpetnaVazba:m=>log.push(m),aktualizujTlacitkoOtoceni(){},requestAnimationFrame:cb=>cb(),vykresliOsnovu(){},vytvorKlaviaturu(){},prepniOdpoved(){},ui:{shell:{classList:{contains:()=>false}}}};
 assert.equal(await fn("nastavOrientaci",ctx)("landscape",true),true);assert.equal(log.length,0);assert.equal(volba.orientation,"auto");
});
