import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Rytmus rukou: celé takty, obě role, dva kroky na dobu",()=>{
 const gen=fn("serieRytmuRukou"),dispatch=fn("serieDoprovodu",{serieRytmuRukou:gen});
 for(const r of ["rytmus-leva","rytmus-prava"])for(const seed of [0,.5,.99]){
  const a=dispatch(24,r,()=>seed);assert.equal(a.length,24);
  for(let i=0;i<24;i+=2){const n=a[i],m=a[i+1],d=n.drzeni;assert.equal(d,m.drzeni);assert.equal(d.od,i);assert.equal(d.pocet,2);assert.equal(n.dobaDrzeni,0);assert.equal(m.dobaDrzeni,1);assert.equal(d.klic,r==="rytmus-leva"?"bass":"treble");assert.notEqual(d.klic==="bass"?n.midi:n.druhaMidi,d.klic==="bass"?m.midi:m.druhaMidi);}
  assert.equal(fn("pocetKrokuCviceni",{casovyTrenink:null,cviceni:a,CELKEM:20})(),24);
 }
});
test("Rytmus rukou: obě pořadí, předčasné puštění vrací jen dobu",()=>{
 const gen=fn("serieRytmuRukou"),f=fn("odpovedNaNezavislost");
 for(const r of ["rytmus-leva","rytmus-prava"])for(const zdroj of ["dotyk","midi"])for(const op of [false,true]){
  const a=gen(8,r,()=>0),d=a[2].drzeni,n=a[2],m=a[3],k=x=>d.klic==="bass"?x.midi:x.druhaMidi;
  const L=zdroj+":long",K=zdroj+":short",held=new Set(),first=op?[k(n),K]:[d.midi,L],second=op?[d.midi,L]:[k(n),K];
  held.add(first[1]);assert.equal(f(n,...first,held),"wait");held.add(second[1]);assert.equal(f(n,...second,held),"ok");
  held.delete(K);held.add(K+"2");assert.equal(f(m,k(m),K+"2",held),"ok");
  n.stav="ok";const ctx={cviceni:a,index:3,spusteno:true,hotovo:false,zmenaStatistik(){},posunNot(){},zpetnaVazba(){}};
  assert.equal(fn("obnovDrzeniSouhry",ctx)(L),true);assert.equal(ctx.index,2);assert.equal(n.stav,"bad");
 }
});
test("Rytmus rukou: celý takt na obrazovce, původní rozložení beze změny",()=>{
 const f=fn("rozlozeniVolnychTaktu");
 for(const wide of [false,true]){assert.equal(f(375,210,7,24,wide,true,true).od,0);assert.equal(f(375,210,8,24,wide,true,true).od,8);assert.equal(f(375,210,23,24,wide,true,true).od,16);assert.equal(f(375,210,0,20,wide,true).velikost,wide?8:4);}
});
test("Rytmus rukou: poslech 4 čtvrťové, 8 osminových a 500 ms interval",()=>{
 const a=fn("serieRytmuRukou")(8,"rytmus-leva",()=>0),timers=new Map(),played=[],released=[],b={};let id=0;
 const ctx={doprovodCasovac:null,doprovodTlacitko:null,doprovodHlasy:new Set(),aktualniObrazovka:"lesson",zvukZapnuty:true,setTimeout:(f,ms)=>{assert.equal(ms,500);timers.set(++id,f);return id},clearTimeout:id=>timers.delete(id),vytvorZvukovyHlas:m=>{played.push(m);return {m}},ukonciDrzenyZvuk:h=>released.push(h.m)};
 ctx.zastavDoprovodUkazku=fn("zastavDoprovodUkazku",ctx);fn("poslechNezavislosti",ctx)(a,b);
 for(let i=0;i<8;i++){const [key,cb]=timers.entries().next().value;timers.delete(key);cb();}
 assert.equal(played.filter(m=>m<60).length,4);assert.equal(played.filter(m=>m>=60).length,8);assert.equal(released.length,12);assert.equal(ctx.doprovodHlasy.size,0);
});
