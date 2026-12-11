import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Čtvrťová souhra: čtyři souzvuky na takt a všechny rychlosti",()=>{
 const gen=fn("serieDoprovodu",{serieRytmuRukou:fn("serieRytmuRukou")});
 for(const bpm of [20,30,40,50,60]){
 const a=gen(4,"metronom-ctvrt",()=>0),klik=[],callbacks=[],ctx={cviceni:a,index:0,bezi:true,hotovo:false,aktualniObrazovka:"play",casSouhry:null,tempoSouhry:()=>bpm,parametryCasovaneSouhry:fn("parametryCasovaneSouhry"),zahrajKlikRytmu:v=>klik.push(v),performance:{now:()=>1000},setInterval:f=>{callbacks.push(f);return 1},clearInterval(){},zmenaStatistik(){},posunNot(){},zpetnaVazba(){}};
 assert.equal(a.length,4);assert.ok(a.every(n=>n.ctvrtiSouhra&&n.metronomRukou&&!n.drzeni));
 for(const n of ["zacniCasSouhry","zastavCasSouhry","chybaCasSouhry"])ctx[n]=fn(n,ctx);
 ctx.zacniCasSouhry(0,1000);assert.equal(ctx.casSouhry.krok,60000/bpm);assert.equal(ctx.casSouhry.konec,4);
 for(let i=1;i<4;i++){ctx.index=i;ctx.performance.now=()=>1000+i*60000/bpm;callbacks[0]();}
 assert.equal(klik.length,4);ctx.index=3;ctx.chybaCasSouhry("Pozdě");assert.equal(a[3].stav,"bad");assert.equal(ctx.casSouhry,null);
 }
});
test("BPM: časovaná souhra nesmí být odfiltrována jako nerytmická lekce",()=>{assert.ok(js.includes('(!jeRytmickaLekce()&&!jeCasovanaSouhra())'));assert.ok(js.includes('akademieVolby.souhraTempo=tempo'));});
