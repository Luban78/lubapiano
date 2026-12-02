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

test("Reset: vymaže pouze dotyk a společný pokrok, zachová MIDI i nastavení",()=>{
  const d=U.prazdna();pokus(d,podminky());pokus(d,podminky("midi"),17);
  const hodnoty=new Map([[U.KLIC,JSON.stringify(d)],["lubapiano-akademie-01",'{"zkousky":[2,2]}'],["lubapiano-trener-01",'{"lekce":[{}]}'],["lubapiano-postup-01",'{"best":100}'],["lubapiano-akademie-volby-01","nezmenit"],["cizi-app","nezmenit"]]);
  const store={getItem:k=>hodnoty.get(k)??null,setItem:(k,v)=>hodnoty.set(k,v),removeItem:k=>hodnoty.delete(k)};
  const vysledek=U.resetDotyk(store,36,[1,5,5,99]);
  assert.equal(vysledek.ok,true);
  assert.equal(U.prehled(U.nacti(store),"dotyk",29).pocet,0);
  assert.equal(U.prehled(U.nacti(store),"midi",29).posledni.spravne,17);
  assert.equal(JSON.stringify(JSON.parse(hodnoty.get("lubapiano-akademie-01")).zkousky),JSON.stringify(Array(36).fill(0)));
  const nav=JSON.parse(hodnoty.get("lubapiano-akademie-navigace-01"));
  assert.equal(nav.posledni,0);assert.equal(nav.otevrenaKapitola,"houslovy");
  assert.equal(JSON.stringify(nav.oblibene),"[1,5]");
  assert.equal(hodnoty.get("lubapiano-postup-01"),"{}");
  assert.equal(hodnoty.get("lubapiano-akademie-volby-01"),"nezmenit");
  assert.equal(hodnoty.get("cizi-app"),"nezmenit");
});
test("Reset: neúspěšný zápis vrátí již změněné klíče",()=>{
  const hodnoty=new Map([["lubapiano-akademie-01","puvodni"],[U.KLIC,JSON.stringify(U.prazdna())]]);
  const pred=JSON.stringify([...hodnoty]);
  const store={getItem:k=>hodnoty.get(k)??null,setItem(k,v){if(k==="lubapiano-akademie-navigace-01")throw Error("quota");hodnoty.set(k,v);},removeItem:k=>hodnoty.delete(k)};
  const v=U.resetDotyk(store,36);
  assert.equal(v.ok,false);assert.equal(v.obnoveno,true);assert.equal(JSON.stringify([...hodnoty]),pred);
});
test("Reset: tlačítko má samostatné potvrzení a nenabízí se během hry nebo MIDI",()=>{
  const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
  const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
  assert.ok(html.includes('id="resetProgressConfirm" class="reset-progress-confirm" hidden'));
  assert.ok(html.includes('id="resetProgressYes"'));
  assert.ok(html.includes('id="resetProgressNo"'));
  assert.ok(app.includes('aktualniObrazovka==="play" || ucitelProfil()!=="dotyk"'));
  assert.ok(app.includes('if(!ui.resetProgressConfirm || ui.resetProgressConfirm.hidden)return;'));
  assert.ok(!app.includes("localStorage.clear()"));
});
