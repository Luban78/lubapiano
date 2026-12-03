import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
const a=js.indexOf("const LEKCE = ["), b=js.indexOf("\n];",a)+3;
const LEKCE=vm.runInNewContext(js.slice(a,b)+"\nLEKCE");
function fn(name,ctx={}) {
  const start=js.indexOf("function "+name+"("), end=js.indexOf("\n}",start)+2;
  return vm.runInNewContext("("+js.slice(start,end)+")",ctx);
}
test("Nová lekce 12 je vložená před původní lekce a nechává je přístupné ve správném pořadí",()=>{
  assert.equal(LEKCE.length,37);
  assert.equal(LEKCE[11].krok,"pulse-intro");
  assert.equal(LEKCE[12].nazev,"Co je doba?");
  assert.equal(LEKCE[13].krok,"quarter-only");
  assert.equal(LEKCE[28].krok,"pulse-basic");
  assert.equal(LEKCE[30].krok,"rests-basic");
});
test("Převod pokroku, trenéra a navigace proběhne právě jednou",()=>{
  let raw={poradiOsmin:2,zkousky:Array.from({length:36},(_,i)=>i%3)};
  const ctx={LEKCE,AKADEMIE_KLIC:"x",localStorage:{getItem:()=>JSON.stringify(raw)}};
  const load=fn("nactiPostupAkademie",ctx);
  const old=raw.zkousky; const result=load();
  assert.deepEqual(Array.from(result.zkousky),[...old.slice(0,11),0,...old.slice(11)]);
  raw=result;
  assert.deepEqual(Array.from(load().zkousky),Array.from(result.zkousky));
  let trainer={poradiOsmin:2,lekce:Array.from({length:36},(_,i)=>({pocet:i+1}))};
  const read=fn("nactiZaznamyTrenera",{LEKCE,TRENER_KLIC:"x",localStorage:{getItem:()=>JSON.stringify(trainer)},bezpecnyPocet:n=>Number.isSafeInteger(n)?n:0});
  const t=read();
  assert.equal(t.lekce[11].pocet,0); assert.equal(t.lekce[12].pocet,12);
  trainer=t; assert.deepEqual(Array.from(read().lekce,x=>x.pocet),Array.from(t.lekce,x=>x.pocet));
  let nav={posledni:11,oblibene:[8,11,29],otevrenaKapitola:"rytmus"};
  const readNav=fn("nactiNavigaciAkademie",{LEKCE,KAPITOLY:[{id:"rytmus"}],AKADEMIE_NAVIGACE_KLIC:"x",localStorage:{getItem:()=>JSON.stringify(nav)},postupAkademie:{prechodZPoradiV1:false}});
  const n=readNav(); assert.equal(n.posledni,12); assert.deepEqual(Array.from(n.oblibene),[8,12,30]);
  nav=n; assert.equal(readNav().posledni,12); assert.deepEqual(Array.from(readNav().oblibene),[8,12,30]);
});
test("Jen úvodní lekce má pevné tempo 60 a širší časové okno tréninku",()=>{
  const ctx={jeRytmickaLekce:()=>true,jeUvodniDoba:()=>true,akademieVolby:{rytmusTempo:60},lekceRezim:"practice",RYTMUS_TOLERANCE_MS:320};
  const tempo=fn("tempoRytmuProLekci",ctx), tolerance=fn("toleranceDoby",ctx);
  assert.equal(tempo(),60); assert.equal(tolerance(),450);
  ctx.akademieVolby.rytmusTempo=20; assert.equal(tempo(),60);
  ctx.lekceRezim="exam"; assert.equal(tolerance(),320);
  ctx.jeUvodniDoba=()=>false;ctx.lekceRezim="practice";
  assert.equal(tempo(),20); assert.equal(tolerance(),320);
});
test("Zmeškaný první úder tréninku znovu spustí čtyři doby, ve zkoušce se počítá chyba",()=>{
  const cviceni=Array.from({length:20},()=>({stav:null}));
  const pokyny={textContent:"",classList:{add(){},remove(){}},style:{setProperty(){}}};
  const ctx={rytmusStav:{typ:"run",zacatek:4000,posledniTik:-1},rytmusToken:1,hotovo:false,rucnePozastaveno:false,index:0,
    RYTMUS_TEMPO:60,RYTMUS_ROZBEH:0,RYTMUS_TOLERANCE_MS:320,RYTMUS_POCET_ODPOCTOVYCH_DOB:4,CELKEM:20,cviceni,
    jeLekceDrzeni:()=>false,jeUvodniDoba:()=>true,lekceRezim:"practice",toleranceDoby:()=>450,
    ui:{instructions:pokyny},requestAnimationFrame:()=>{},zahrajKlikRytmu:()=>{},zmenZvyraznenouDobu:()=>{},zpetnaVazba:()=>{},zmenaStatistik:()=>{},konciCviceni:()=>{}};
  const tik=fn("aktualizujRytmus",ctx);
  tik(4000,1); assert.equal(pokyny.textContent,"HRAJ!");
  tik(4451,1); assert.equal(cviceni[0].stav,null);assert.equal(ctx.index,0);assert.equal(ctx.rytmusStav.zacatek,8451);assert.equal(pokyny.textContent,"4");
  ctx.lekceRezim="exam";ctx.toleranceDoby=()=>320;
  tik(8451,1);tik(8772,1);assert.equal(cviceni[0].stav,"miss");assert.equal(ctx.index,1);
});

test("Kruh ubývá od 360 do 0 na každé době a je skrytý před startem, po konci a mimo trénink 12",()=>{
  const flags=new Set(), props=new Map();
  const rhythmBeats={classList:{toggle:(k,v)=>v?flags.add(k):flags.delete(k)},style:{setProperty:(k,v)=>props.set(k,v),removeProperty:k=>props.delete(k)}};
  const ctx={ui:{rhythmBeats},RYTMUS_TEMPO:60,CELKEM:20,lekceRezim:"practice",jeUvodniDoba:()=>true};
  const draw=fn("aktualizujKruhDoby",ctx), stav={typ:"run",zacatek:4000};
  draw(3999,stav);assert.equal(flags.has("has-beat-progress"),false);
  for(let i=0;i<20;i++){
    const start=4000+i*1000;
    draw(start,stav);assert.equal(flags.has("has-beat-progress"),true);assert.equal(props.get("--beat-progress"),"360deg");
    draw(start+500,stav);assert.equal(props.get("--beat-progress"),"180deg");
    draw(start+999,stav);assert.ok(parseFloat(props.get("--beat-progress"))<1);
  }
  draw(24000,stav);assert.equal(flags.has("has-beat-progress"),false);
  draw(4000,stav);draw(0);assert.equal(props.has("--beat-progress"),false);
  ctx.lekceRezim="exam";draw(4000,stav);assert.equal(flags.has("has-beat-progress"),false);
  ctx.lekceRezim="practice";ctx.jeUvodniDoba=()=>false;draw(4000,stav);assert.equal(flags.has("has-beat-progress"),false);
  ctx.jeUvodniDoba=()=>true;draw(4000,{...stav,typ:"demo"});assert.equal(flags.has("has-beat-progress"),false);
});
test("Kruhová nápověda nemění hodnocení ani rozměry koleček a je vázaná na aktivní dobu",()=>{
  const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
  assert.match(css,/\.intro-pulse-mode \.rhythm-beats\.has-beat-progress span\.is-active::after/);
  assert.match(css,/conic-gradient\(from -90deg, #edffff var\(--beat-progress, 360deg\)/);
  assert.match(js,/aktualizujKruhDoby\(cas, stav\)/);
  assert.match(js,/if \(typeof aktualizujKruhDoby === "function"\) aktualizujKruhDoby\(0\)/);
});
