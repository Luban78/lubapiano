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
  assert.ok(LEKCE.length>=38);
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
  const poVlozeni=[...old.slice(0,11),0,...old.slice(11)];
  assert.deepEqual(Array.from(result.zkousky),[...poVlozeni.slice(0,31),...Array(LEKCE.length-31).fill(0)],"původní převod zachová lekce 1–31; zrušená lekce 32 a dosud nehratelné lekce se nepřenášejí");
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
function pripravPuls(rezim) {
  const cviceni=Array.from({length:20},()=>({stav:null}));
  const flags=new Set(), props=new Map(), kliky=[], aktivniDoby=[], zpravy=[];
  const pokyny={textContent:"",classList:{add(){},remove(){}},style:{setProperty(){}}};
  const rhythmBeats={classList:{toggle:(k,v)=>v?flags.add(k):flags.delete(k)},style:{setProperty:(k,v)=>props.set(k,v),removeProperty:k=>props.delete(k)}};
  let konce=0;
  const ctx={rytmusStav:{typ:"run",zacatek:4000,posledniTik:-1},rytmusToken:1,hotovo:false,rucnePozastaveno:false,index:0,bezi:true,
    RYTMUS_TEMPO:60,RYTMUS_ROZBEH:0,RYTMUS_TOLERANCE_MS:320,RYTMUS_POCET_ODPOCTOVYCH_DOB:4,CELKEM:20,cviceni,
    jeLekceDrzeni:()=>false,jeUvodniDoba:()=>true,lekceRezim:rezim,toleranceDoby:()=>rezim==="practice"?450:320,
    ui:{instructions:pokyny,rhythmBeats},requestAnimationFrame:()=>{},zahrajKlikRytmu:(duraz)=>kliky.push(duraz),zmenZvyraznenouDobu:(i)=>aktivniDoby.push(i),zpetnaVazba:(s)=>zpravy.push(s),zmenaStatistik:()=>{},konciCviceni:()=>{konce++;ctx.hotovo=true;},performance:{now:()=>4000}};
  ctx.aktualizujKruhDoby=fn("aktualizujKruhDoby",ctx);
  ctx.vyhodnotDobu=fn("vyhodnotDobu",ctx);
  const tik=fn("aktualizujRytmus",ctx), odpovez=fn("odpovezNaDobu",ctx);
  return {ctx,cviceni,pokyny,kliky,aktivniDoby,zpravy,flags,props,tik,odpovez,konce:()=>konce};
}
test("Trénink i zkouška mají jediný odpočet a všech 20 dob doběhne i bez stisku",()=>{
  for(const rezim of ["practice","exam"]){
    const p=pripravPuls(rezim),{ctx,tik,pokyny,cviceni,kliky,flags,aktivniDoby}=p;
    for(let i=0;i<4;i++){tik(i*1000,1);assert.equal(pokyny.textContent,String(4-i));}
    tik(4000,1);assert.equal(pokyny.textContent,"HRAJ!");
    assert.equal(flags.has("has-beat-progress"),rezim==="practice");
    for(let cas=4050;cas<=24000;cas+=50){
      tik(cas,1);
      assert.equal(ctx.rytmusStav.zacatek,4000,"časová osa se nesmí restartovat");
      assert.ok(!["4","3","2","1"].includes(pokyny.textContent),"odpočet se nesmí vrátit");
    }
    assert.equal(p.konce(),1);
    assert.equal(ctx.index,20);
    assert.ok(cviceni.every(n=>n.stav==="miss"));
    assert.equal(kliky.length,24,"čtyři odpočtové a dvacet herních kliků");
    assert.deepEqual(aktivniDoby,Array.from({length:20},(_,i)=>i%4));
  }
});
test("Po vynechané první době je možné zahrát druhou; kruh pokračuje bez skoku",()=>{
  const {ctx,tik,odpovez,cviceni,props,pokyny}=pripravPuls("practice");
  tik(4000,1);tik(4451,1);
  assert.equal(cviceni[0].stav,"miss");assert.equal(ctx.index,1);
  tik(4500,1);assert.equal(props.get("--beat-progress"),"180deg");
  tik(5000,1);assert.equal(props.get("--beat-progress"),"360deg");
  ctx.performance.now=()=>5050;odpovez();
  assert.equal(cviceni[1].stav,"ok");
  assert.equal(ctx.rytmusStav.zacatek,4000);
  assert.ok(!["4","3","2","1"].includes(pokyny.textContent));
});
test("Nepřesný první stisk se normálně zaznamená a nepřeruší rytmus",()=>{
  const {ctx,tik,odpovez,cviceni}=pripravPuls("practice");
  tik(4000,1);
  ctx.performance.now=()=>4460;odpovez();
  assert.equal(cviceni[0].stav,"bad");
  tik(4461,1);assert.equal(ctx.index,1);assert.equal(ctx.rytmusStav.zacatek,4000);
  tik(5000,1);ctx.performance.now=()=>5000;odpovez();assert.equal(cviceni[1].stav,"ok");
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
