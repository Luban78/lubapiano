import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Souhra s metronomem: celý takt skutečnou cestou odpovez, oba směry a překryv MIDI",()=>{
 for(const rezim of ["metronom-leva","metronom-prava"])for(const bpm of [20,30,40,50,60])for(const op of [false,true]){
  const a=fn("serieRytmuRukou")(8,rezim,()=>0),p=fn("parametryCasovaneSouhry")(bpm),klik=[],log=[],ctx={cviceni:a,index:0,spusteno:true,hotovo:false,bezi:true,rucnePozastaveno:false,cekamNaOpravu:false,volba:{mode:"bars",error:"stop"},CELKEM:8,midiAktivni:new Set(),dotykDvojiceAktivni:new Set(),jeLekceDvojic:()=>true,odpovedNaPar(){throw Error("old pair");},sediNota:(a,b)=>a===b,nazevNoty:String,zpetnaVazba:(...v)=>log.push(v),zmenaStatistik(){},posunNot(){},konciCviceni(){},casSouhry:null,tempoSouhry:()=>bpm,parametryCasovaneSouhry:fn("parametryCasovaneSouhry"),zahrajKlikRytmu:v=>klik.push(v),setInterval:()=>1,clearInterval(){},aktualniObrazovka:"play"};
  for(const n of ["odpovedNaNezavislost","posudCasSouhry","zastavCasSouhry","chybaCasSouhry","zacniCasSouhry","obnovDrzeniSouhry","odpovez"])ctx[n]=fn(n,ctx);
  const id=m=>"0:"+m, down=(m,t)=>{assert.ok(!ctx.midiAktivni.has(id(m)));ctx.midiAktivni.add(id(m));ctx.odpovez(m,false,"midi:"+id(m),t);},up=m=>{ctx.midiAktivni.delete(id(m));ctx.obnovDrzeniSouhry("midi:"+id(m));};
  let prevLong=null,prevShort=null;
  for(let i=0;i<8;i++){
   const n=a[i],long=n.drzeni.midi,short=n.drzeni.klic==="bass"?n.midi:n.druhaMidi,t=1000+i*p.krok;
   if(i%2===0){
    if(prevLong===long){up(prevLong);prevLong=null;}
    if(prevShort===short){up(prevShort);prevShort=null;}
    for(const m of op?[short,long]:[long,short])down(m,t);
    if(prevLong!==null)up(prevLong);
   }else down(short,t);
   if(prevShort!==null)up(prevShort);
   assert.equal(ctx.index,i+1,rezim+" "+bpm+" krok "+i+" "+JSON.stringify(log.at(-1)));
   prevLong=long;prevShort=short;
  }
  assert.ok(a.every(n=>n.stav==="ok"));assert.equal(ctx.casSouhry,null);
 }
});
test("Vizuální metronom ukazuje skutečnou dobu i osminu bez zvuku",()=>{
 const el={textContent:"—",style:{setProperty(){}}},f=fn("zobrazPulsSouhry",{document:{getElementById:()=>el}}),s={zacatek:1000,od:0,krok:500,konec:8};
 for(const [t,v] of [[1000,"1"],[1500,"1 +"],[2000,"2"],[4500,"4 +"]]){f(s,t);assert.equal(el.textContent,v);}f();assert.equal(el.textContent,"—");
});
