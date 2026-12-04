import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(name,ctx={}){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return vm.runInNewContext("("+js.slice(a,b)+")",ctx);}
test("Diagnostika čtení zachytí skutečný krok, dvojici, pozici a MIDI čas",()=>{
 const zaznam=[];const ctx={spusteno:true,jeRytmickaLekce:()=>false,cviceni:[{midi:64,druhaMidi:48,stav:null},{midi:67}],index:0,pozice:3.2,stavSvg:{nastup:3},volba:{mode:"moving",error:"continue",tempo:60},performance:{now:()=>1050},posledniSnimek:1040,bezi:true,cekamNaOpravu:false,rucnePozastaveno:false,hotovo:false,midiAktivni:new Set(["0:60"]),zapisDebug:(d,p)=>zaznam.push([d,p]),formatDebugMs:fn("formatDebugMs")};
 const f=fn("debugCteni",ctx);f("STISK",60,1000,"MIDI");
 assert.equal(zaznam[0][0],"ČTENÍ STISK");assert.match(zaznam[0][1],/krok=1\/2 očekává=64\+48\/čeká další=67\/čeká zahráno=60/);
 assert.match(zaznam[0][1],/od čáry=\+200,0 ms/);assert.match(zaznam[0][1],/zpoždění=50,0 ms/);
 ctx.jeRytmickaLekce=()=>true;f("STISK",60);assert.equal(zaznam.length,1);
 ctx.jeRytmickaLekce=()=>false;ctx.spusteno=false;f("STISK",60);assert.equal(zaznam.length,1);
});
test("Čtení loguje rozhodnutí včetně nepřijatého vstupu a MIDI duplicity",()=>{
 for(const t of ["STISK","VÝSLEDEK","PŘÍLIŠ BRZY","UJETÁ","DUPLICITA","MIDI OFF","ČEKÁ DRUHÁ RUKA","POMALÝ SNÍMEK"])assert.ok(js.includes('debugCteni("'+t+'"'),t);
});
