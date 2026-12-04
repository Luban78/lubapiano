import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
const a=js.indexOf("const LEKCE = ["),b=js.indexOf("\n];",a)+3;
const LEKCE=vm.runInNewContext(js.slice(a,b)+"\nLEKCE");
function fn(name,ctx={}) {
  const start=js.indexOf("function "+name+"("),end=js.indexOf("\n}",start)+2;
  return vm.runInNewContext("("+js.slice(start,end)+")",ctx);
}
test("Zkouška bez časové linky je omezena na všechny lekce samostatného držení",()=>{
  const ctx={LEKCE,vybranaLekce:0,lekceRezim:"practice",jeLekceDelek:i=>LEKCE[i]?.typ==="duration"};
  ctx.jeLekceDrzeni=fn("jeLekceDrzeni",ctx);
  const zkouska=fn("jeZkouskaDrzeni",ctx);
  let pocet=0;
  for(let i=0;i<LEKCE.length;i++){
    ctx.vybranaLekce=i;
    ctx.lekceRezim="practice";assert.equal(zkouska(),false);
    ctx.lekceRezim="exam";assert.equal(zkouska(),ctx.jeLekceDrzeni(i));
    if(zkouska())pocet++;
  }
  assert.equal(pocet,16);
  ctx.vybranaLekce=31;ctx.lekceRezim="exam";assert.equal(zkouska(),true,"noty s tečkou mají zkoušku bez linky");
  ctx.lekceRezim="practice";assert.equal(zkouska(),false);
  assert.match(js,/ui\.shell\.classList\.toggle\("hold-exam-mode",/);
  assert.match(css,/\.app-shell\.hold-exam-mode \.duration-guide-track,\s*\.app-shell\.hold-exam-mode \.duration-beat-numbers,\s*\.app-shell\.hold-exam-mode #durationGuideTarget \{ visibility: hidden; \}/);
  assert.ok(!/\.hold-exam-mode[^{}]*duration-metronome-toggle/.test(css));
});
test("Učitel odlišuje zkoušku bez linky od tréninku s plnou nápovědou",()=>{
  const ctx={jeRytmickaLekce:()=>true,jeLekceDrzeni:()=>true,ucitelRidiCteni:()=>false,jeLekceRytmuBezLinky:()=>false,
    ucitelProfil:()=>"dotyk",LEKCE,vybranaLekce:14,lekceRezim:"practice",volba:{answer:"keyboard"},RYTMUS_TEMPO:60,zvukZapnuty:true,akademieVolby:{metronomDelek:true}};
  const meta=fn("ucitelPodminky",ctx);
  assert.equal(meta().pomoc,"plna");
  ctx.lekceRezim="exam";assert.equal(meta().pomoc,"metronom");assert.equal(meta().metronom,true);
  ctx.akademieVolby.metronomDelek=false;assert.equal(meta().pomoc,"samostatne");assert.equal(meta().metronom,false);
  ctx.lekceRezim="practice";assert.equal(meta().pomoc,"plna");
});
test("Zákaz označování textu zachovává editovatelné vstupy i kopírovací tlačítko Debug Hubu",()=>{
  assert.match(css,/body \{ -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; \}/);
  assert.match(css,/input, textarea, \[contenteditable="true"\] \{ -webkit-user-select: text; user-select: text;/);
  assert.match(js,/navigator\.clipboard\.writeText\(obsahDebugVypisu\(\)\)/);
});
