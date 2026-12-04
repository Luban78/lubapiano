import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
function fn(name,ctx){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return vm.runInNewContext("("+js.slice(a,b)+")",ctx);}
function classes(){const set=new Set();return {toggle:(k,v)=>v?set.add(k):set.delete(k),remove:(...ks)=>ks.forEach(k=>set.delete(k)),contains:k=>set.has(k)};}
test("Osminová linka používá čas metronomu při všech tempech a je skrytá ve zkoušce",()=>{
  const ui={eighthGuide:{style:{}},eighthGuideFill:{style:{}},eighthGuideStart:{},eighthGuideEnd:{}};
  const ctx={ui,jeLekceOsminova:()=>true,RYTMUS_TEMPO:60,OSMINA_UVODNI_DOBY:0,cviceni:Array(16),lekceRezim:"practice"};
  const draw=fn("aktualizujVoditkoOsmin",ctx),stav={typ:"run",zacatek:4000};
  for(const bpm of [20,30,40,50,60]){
    ctx.RYTMUS_TEMPO=bpm;const d=60000/bpm;
    draw(3999,stav);assert.equal(ui.eighthGuideFill.style.width,"0.00%");
    draw(4000+d/2,stav);assert.equal(ui.eighthGuideFill.style.width,"50.00%");
    draw(4000+d,stav);assert.equal(ui.eighthGuideStart.textContent,"DVA");assert.equal(ui.eighthGuideFill.style.width,"0.00%");
  }
  ctx.lekceRezim="exam";draw(4500,stav);assert.equal(ui.eighthGuide.style.visibility,"hidden");
  ctx.lekceRezim="practice";draw(0);assert.equal(ui.eighthGuide.style.visibility,"");assert.equal(ui.eighthGuideFill.style.width,"0.00%");
  assert.match(html,/id="eighthGuide"[^>]*hidden/);assert.match(css,/\.rhythm-exam-mode \.eighth-guide \{ visibility: hidden; \}/);
});
test("Osminová zkouška neprozrazuje okamžik stisku, barva výsledku zůstává",()=>{
  const notes=Array.from({length:8},()=>({classList:classes()})),beats=Array.from({length:4},()=>({classList:classes()}));
  const cviceni=Array.from({length:16},()=>({stav:null}));cviceni[0].stav="ok";
  const ctx={ui:{svg:{querySelectorAll:()=>notes},rhythmBeats:{children:beats}},jeLekceOsminova:()=>true,RYTMUS_TEMPO:60,OSMINA_UVODNI_DOBY:0,cviceni,rytmusStav:{typ:"run",zacatek:1000},lekceRezim:"practice"};
  const draw=fn("aktualizujZvyrazneniOsmin",ctx);
  draw(1500);assert.ok(notes[1].classList.contains("is-active"));assert.ok(beats[0].classList.contains("is-active"));
  ctx.lekceRezim="exam";draw(1500);assert.ok(notes[0].classList.contains("is-correct"));assert.ok(!notes.some(n=>n.classList.contains("is-active")));assert.ok(!beats.some(n=>n.classList.contains("is-active")));
});
test("Proud not ve zkoušce skrývá linku i přepínač bez přepsání preference tréninku",()=>{
  const ui={rhythmHelpArea:{style:{}},rhythmHelp:{},rhythmHelpToggle:{setAttribute(){}}};
  const ctx={ui,jeLekceRytmuBezLinky:()=>true,akademieVolby:{pomocnaLinkaRytmu:true},lekceRezim:"exam"};
  const draw=fn("vykresliPomocnouLinkuRytmu",ctx);
  draw();assert.equal(ui.rhythmHelpArea.style.visibility,"hidden");assert.equal(ui.rhythmHelpToggle.hidden,true);
  ctx.lekceRezim="practice";draw();assert.equal(ui.rhythmHelpArea.style.visibility,"");assert.equal(ui.rhythmHelp.hidden,false);assert.equal(ctx.akademieVolby.pomocnaLinkaRytmu,true);
});
test("Druhá lekce pulsu má také kruh pouze v tréninku",()=>{
  const cl=classes();const props=new Map();const ctx={ui:{rhythmBeats:{classList:cl,style:{setProperty:(k,v)=>props.set(k,v),removeProperty:k=>props.delete(k)}}},jeUvodniDoba:()=>false,jeRytmickaLekce:()=>true,jeLekceDelek:()=>false,jeLekceOsminova:()=>false,lekceRezim:"practice",RYTMUS_TEMPO:60,CELKEM:20};
  const draw=fn("aktualizujKruhDoby",ctx);draw(1500,{typ:"run",zacatek:1000});assert.equal(props.get("--beat-progress"),"180deg");
  ctx.lekceRezim="exam";draw(1500,{typ:"run",zacatek:1000});assert.ok(!cl.contains("has-beat-progress"));
});
