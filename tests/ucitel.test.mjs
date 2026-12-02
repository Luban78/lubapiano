import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const kod=readFileSync(new URL("../dist/ucitel.js",import.meta.url),"utf8");
const ctx=vm.createContext({});
vm.runInContext(kod,ctx);
const U=ctx.LubaUcitel;
const podminky=(profil="dotyk",extra={})=>({profil,lekce:29,rezim:"practice",faze:"pomlky-3",pomoc:"metronom",odpoved:profil==="midi"?"midi":"klaviatura",tempo:60,metronom:true,...extra});
function pokus(d,meta,ok=20){
  const p=U.novyPokus(meta);
  assert.equal(U.prijmiVstup(p,meta.profil),true);
  return U.dokoncit(d,p,Array.from({length:20},(_,i)=>({stav:i<ok?"ok":"bad"})),123);
}
test("Učitel: oddělené profily a vlastní doporučení",()=>{
  const d=U.prazdna(),a=podminky(),b=podminky("midi");
  pokus(d,a);pokus(d,a,19);pokus(d,b,10);pokus(d,b,11);
  assert.equal(U.prehled(d,"dotyk",29).pocet,2);
  assert.equal(U.prehled(d,"midi",29).pocet,2);
  assert.equal(U.rozhodni(d,"dotyk",29,a).akce,"uber-pomoc");
  assert.equal(U.rozhodni(d,"midi",29,b).akce,"vrat-pomoc");
});
test("Učitel: jediný úspěch nestačí, jiné tempo ani pomoc se nemíchají",()=>{
  const d=U.prazdna(),a=podminky();
  pokus(d,a);assert.equal(U.rozhodni(d,"dotyk",29,a).akce,"opakuj");
  pokus(d,podminky("dotyk",{tempo:40}));pokus(d,a);
  assert.equal(U.rozhodni(d,"dotyk",29,a).akce,"opakuj");
  pokus(d,podminky("dotyk",{pomoc:"plna"}));
  assert.equal(U.rozhodni(d,"dotyk",29,a).akce,"pozoruj");
});
test("Učitel: odmítá smíšený vstup, zrušený, prázdný nebo nedokončený pokus",()=>{
  const d=U.prazdna(),p=U.novyPokus(podminky());
  assert.equal(U.prijmiVstup(p,"midi"),false);
  assert.equal(U.dokoncit(d,p,[{stav:"ok"}]),null);
  U.prijmiVstup(p,"dotyk");
  assert.equal(U.dokoncit(d,p,[{stav:null}]),null);
  U.zrus(p);assert.equal(U.dokoncit(d,p,[{stav:"ok"}]),null);
  assert.equal(U.prehled(d,"dotyk",29).pocet,0);
});
test("Učitel: jeden dokončený pokus se uloží právě jednou",()=>{
  const d=U.prazdna(),p=U.novyPokus(podminky("midi"));
  U.prijmiVstup(p,"midi");
  assert.ok(U.dokoncit(d,p,[{stav:"ok"}]));
  assert.equal(U.dokoncit(d,p,[{stav:"ok"}]),null);
  assert.equal(U.prehled(d,"midi",29).pocet,1);
});
test("Učitel: místní uložení zachová profily, odmítne cizí záznamy a stará data",()=>{
  const d=U.prazdna();pokus(d,podminky());pokus(d,podminky("midi"),17);
  let text="";
  const store={setItem(k,v){assert.equal(k,U.KLIC);text=v;},getItem(){return text;}};
  assert.equal(U.uloz(d,store),true);
  const c=U.nacti(store);
  assert.equal(U.prehled(c,"midi",29).posledni.spravne,17);
  const z=JSON.parse(text);z.profily.dotyk.lekce[29].push(z.profily.midi.lekce[29][0]);text=JSON.stringify(z);
  assert.equal(U.prehled(U.nacti(store),"dotyk",29).pocet,1);
  text='{"zkousky":[2,2,2]}';assert.equal(U.prehled(U.nacti(store),"dotyk",0).pocet,0);
  text="{bad";assert.equal(U.prehled(U.nacti(store),"midi",29).pocet,0);
});
test("Učitel: zkouška neubírá pomoc v tréninku a nízká přesnost vede k opakování",()=>{
  const d=U.prazdna(),a=podminky();
  pokus(d,a,15);
  assert.equal(U.rozhodni(d,"dotyk",29,a).akce,"cilene-opakuj");
  const exam=podminky("dotyk",{rezim:"exam"});
  pokus(d,exam);pokus(d,exam);
  assert.equal(U.rozhodni(d,"dotyk",29,exam).akce,"zkouska");
  assert.equal(U.rozhodni(d,"dotyk",29,a).akce,"pozoruj");
});
test("Učitel: historie je omezená po lekcích a po profilech",()=>{
  const d=U.prazdna();for(let i=0;i<45;i++)pokus(d,podminky());
  assert.equal(U.prehled(d,"dotyk",29).pocet,40);
  assert.equal(U.prehled(d,"midi",29).pocet,0);
});
test("Učitel: modul je načten před aplikací a uložen v offline cache",()=>{
  const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
  const sw=readFileSync(new URL("../dist/sw.js",import.meta.url),"utf8");
  const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
  assert.ok(html.indexOf('src="./ucitel.js"')>=0&&html.indexOf('src="./ucitel.js"')<html.indexOf('src="./app.js"'));
  assert.ok(sw.includes('"./ucitel.js"'));
  assert.equal((app.match(/if\(typeof zacniPokusUcitel==="function"\)zacniPokusUcitel\(\);/g)||[]).length,4);
  assert.ok(app.includes('if(typeof ucitelZaznamVstupu==="function"&&!ucitelZaznamVstupu(identifikator))return;'));
  assert.ok(app.includes('if(typeof dokoncPokusUcitel==="function")dokoncPokusUcitel();'));
});
