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
  const ucitelPozice=html.search(/src="\.\/ucitel\.js\?v=[^"]+"/),aplikacePozice=html.search(/src="\.\/app\.js\?v=[^"]+"/);assert.ok(ucitelPozice>=0&&aplikacePozice>ucitelPozice);
  assert.ok(sw.includes('"./ucitel.js"'));
  assert.equal((app.match(/if\(typeof zacniPokusUcitel==="function"\)zacniPokusUcitel\(\);/g)||[]).length,4);
  // Odmítnutý vstup smí být diagnostikován, ale nesmí být vyhodnocen.
  const zacatek=app.indexOf("function odpovez("),konec=app.indexOf("\n}",zacatek)+2;
  const udalosti=[];
  const kontext={ucitelZaznamVstupu:()=>false,debugCteni:(d)=>udalosti.push(d),jeRytmickaLekce:()=>{throw Error("Odmítnutý vstup nesmí pokračovat do hodnocení");}};
  const odpovez=vm.runInNewContext("("+app.slice(zacatek,konec)+")",kontext);
  odpovez(64,false,"midi:0:64",1000,"MIDI note-on");
  assert.deepEqual(udalosti,["STISK","ODMÍTNUTÝ PROFIL"]);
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
test("Reset: tlačítko má samostatné potvrzení a nenabízí se během hry",()=>{
  const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
  const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
  assert.ok(html.includes('id="resetProgressConfirm" class="reset-progress-confirm" hidden'));
  assert.ok(html.includes('id="resetProgressYes"'));
  assert.ok(html.includes('id="resetProgressNo"'));
  assert.ok(app.includes('aktualniObrazovka==="play" || !ucitelData'));
  assert.ok(app.includes('if(!ui.resetProgressConfirm || ui.resetProgressConfirm.hidden)return;'));
  assert.ok(!app.includes("localStorage.clear()"));
});

function rizenyPokus(d,lekce=0,ok=20,reakceMs){
  const p=U.planCteni(d,"dotyk",lekce);
  const meta=podminky("dotyk",{lekce,rezim:p.rezim,faze:p.faze,pomoc:"cteni-"+p.mode,tempo:p.tempo,metronom:false});
  const session=U.novyPokus(meta);
  U.prijmiVstup(session,"dotyk");
  return U.dokoncit(d,session,Array.from({length:20},(_,i)=>({midi:64+i%3,stav:i<ok?"ok":"bad",reakceMs})),123);
}
test("Řízené čtení: dva jisté pokusy v každém stupni a dvě bezchybné zkoušky",()=>{
  const d=U.prazdna();
  assert.equal(U.planCteni(d,"dotyk",0).mode,"still");
  for(let k=0;k<3;k++){
    rizenyPokus(d,0,19);assert.equal(U.planCteni(d,"dotyk",0).stupen,k);
    rizenyPokus(d,0,20);assert.equal(U.planCteni(d,"dotyk",0).stupen,k+1);
  }
  assert.equal(U.planCteni(d,"dotyk",0).rezim,"exam");
  rizenyPokus(d,0,20);assert.equal(U.planCteni(d,"dotyk",0).zkousky,1);
  rizenyPokus(d,0,20);assert.equal(U.planCteni(d,"dotyk",0).zkousky,2);
  assert.equal(U.planCteni(d,"dotyk",0).rezim,"practice");
  assert.equal(U.planCteni(d,"dotyk",1).stupen,0);
  assert.equal(U.planCteni(d,"midi",0).stupen,0);
});
test("Řízené čtení: slabší pokusy zpomalí, chyba ve zkoušce vrací k tréninku",()=>{
  const d=U.prazdna();
  rizenyPokus(d);rizenyPokus(d);
  rizenyPokus(d,0,11);assert.equal(U.planCteni(d,"dotyk",0).stupen,1);
  rizenyPokus(d,0,11);assert.equal(U.planCteni(d,"dotyk",0).stupen,0);
  for(let i=0;i<6;i++)rizenyPokus(d);
  rizenyPokus(d,0,19);assert.equal(U.planCteni(d,"dotyk",0).rezim,"practice");
  assert.equal(U.planCteni(d,"dotyk",0).zkousky,0);
});
test("Řízené čtení: starý pokus, jiný profil a jiné tempo nepostoupí",()=>{
  const d=U.prazdna();
  pokus(d,podminky("dotyk",{lekce:0}));pokus(d,podminky("dotyk",{lekce:0}));
  pokus(d,podminky("midi",{lekce:0,faze:"cteni-rizene-0",tempo:0,pomoc:"cteni-still",metronom:false}));
  pokus(d,podminky("dotyk",{lekce:0,faze:"cteni-rizene-0",tempo:20,pomoc:"cteni-still",metronom:false}));
  assert.equal(U.planCteni(d,"dotyk",0).stupen,0);assert.equal(U.planCteni(d,"dotyk",0).jiste,0);
});
test("Řízené čtení: stav a slabiny přežijí načtení, reset vrátí první stupeň",()=>{
  const d=U.prazdna();rizenyPokus(d,0,15);rizenyPokus(d,0,20);
  let text="";
  const store={setItem(k,v){if(k===U.KLIC)text=v;},getItem(k){return k===U.KLIC?text:null;},removeItem(){}};
  U.uloz(d,store);
  const z=U.nacti(store);
  assert.equal(U.planCteni(z,"dotyk",0).jiste,1);
  assert.ok(U.cteniNoty(z,"dotyk",0).noty[64].chyby>0);
  assert.equal(U.resetDotyk(store,36).ok,true);
  assert.equal(U.planCteni(U.nacti(store),"dotyk",0).jiste,0);
  assert.equal(U.cteniNoty(U.nacti(store),"dotyk",0).noty[64],undefined);
});

test("Adaptivní tempo: rychlá a pomalá reakce určují různý start",()=>{
  const a=U.prazdna(),b=U.prazdna();
  rizenyPokus(a,0,20,300);rizenyPokus(a,0,20,300);
  rizenyPokus(b,0,20,1700);rizenyPokus(b,0,20,1700);
  assert.equal(U.planCteni(a,"dotyk",0).tempo,100);
  assert.equal(U.planCteni(b,"dotyk",0).tempo,20);
  rizenyPokus(a);rizenyPokus(a);
  assert.equal(U.planCteni(a,"dotyk",0).tempo,120);
  rizenyPokus(a);rizenyPokus(a);
  assert.equal(U.planCteni(a,"dotyk",0).rezim,"exam");
  assert.equal(U.planCteni(a,"dotyk",0).tempo,120);
});
test("Adaptivní tempo: 85 % drží, 80 % zpomalí, pod 70 % výrazněji",()=>{
  const d=U.prazdna();rizenyPokus(d,0,20,450);rizenyPokus(d,0,20,450);
  const a=U.planCteni(d,"dotyk",0).tempo;
  rizenyPokus(d,0,17);assert.equal(U.planCteni(d,"dotyk",0).tempo,a);
  rizenyPokus(d,0,16);assert.equal(U.planCteni(d,"dotyk",0).tempo,a-5);
  rizenyPokus(d,0,13);assert.equal(U.planCteni(d,"dotyk",0).tempo,a-20);
});
test("Adaptivní tempo: přenos z dokončené lekce a starý plán",()=>{
  const d=U.prazdna();for(let i=0;i<8;i++)rizenyPokus(d,0,20,300);
  assert.equal(U.planCteni(d,"dotyk",0).zkousky,2);
  assert.equal(U.planCteni(d,"dotyk",0).zkouskoveTempo,120);
  rizenyPokus(d,1);rizenyPokus(d,1);
  assert.equal(U.planCteni(d,"dotyk",1).tempo,95);
  assert.equal(U.planCteni(d,"midi",1).tempo,0);
  d.profily.dotyk.cteni[2]={stupen:3,zkousky:1,jiste:0,obtizne:0};
  assert.equal(U.planCteni(d,"dotyk",2).tempo,35);
  assert.equal(U.planCteni(d,"dotyk",2).zkousky,1);
  let txt="";const store={setItem:(k,v)=>txt=v,getItem:()=>txt};
  U.uloz(d,store);
  assert.equal(U.planCteni(U.nacti(store),"dotyk",1).tempo,95);
});
test("Adaptivní tempo: pomalé reakce mají přednost před předchozí rychlou lekcí",()=>{
  const d=U.prazdna();for(let i=0;i<8;i++)rizenyPokus(d,0,20,300);
  rizenyPokus(d,1,20,1500);rizenyPokus(d,1,20,1500);
  assert.equal(U.planCteni(d,"dotyk",1).tempo,25);
});
test("Adaptivní tempo: malý vzorek, chyby a nereálné časy se nepoužívají",()=>{
  const a=Array.from({length:20},(_,i)=>({stav:i<11?"ok":"bad",reakceMs:300}));
  assert.equal(U.odhadTempa(a).tempo,0);
  const b=Array.from({length:20},(_,i)=>({stav:"ok",reakceMs:i<4?30:i<15?300:900}));
  assert.equal(U.odhadTempa(b).pocet,16);
  assert.equal(U.odhadTempa(b).ms,900);
});
test("Adaptivní tempo: měření první odpovědi a pauzy v integraci",()=>{
  const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
  const ctx=vm.createContext({ucitelPokus:{faze:"cteni-rizene-0"},spusteno:true,bezi:true,hotovo:false,rucnePozastaveno:false,animaceKlidu:null,stavSvg:{},cviceni:[{stav:null},{stav:null},{stav:null}],index:0});
  for(const name of ["ucitelPripravenaNota","ucitelZmerNotu","ucitelPrerusMereni"]){
    const i=app.indexOf("function "+name+"(");
    vm.runInContext(app.slice(i,app.indexOf("\n}",i)+2),ctx);
  }
  ctx.ucitelPripravenaNota(1000);ctx.ucitelZmerNotu(ctx.cviceni[0],true,1400);
  assert.equal(ctx.cviceni[0].reakceMs,400);
  ctx.index=1;ctx.animaceKlidu={};ctx.ucitelPripravenaNota(1500);ctx.animaceKlidu=null;ctx.ucitelPripravenaNota(1800);
  ctx.ucitelPrerusMereni();ctx.ucitelPripravenaNota(2500);ctx.ucitelZmerNotu(ctx.cviceni[1],true,2800);
  assert.equal(ctx.cviceni[1].reakceMs,undefined);
  ctx.index=2;ctx.ucitelPripravenaNota(3000);ctx.ucitelZmerNotu(ctx.cviceni[2],false,3300);ctx.ucitelZmerNotu(ctx.cviceni[2],true,3500);
  assert.equal(ctx.cviceni[2].reakceMs,undefined);
});

test("Tempo: dvě perfektní série ověří vyšší tempo i při pomalém odhadu",()=>{
  const d=U.prazdna();for(let i=0;i<8;i++)rizenyPokus(d,0,20,300);
  rizenyPokus(d,1,20,1500);rizenyPokus(d,1,20,1500);
  assert.equal(U.planCteni(d,"dotyk",1).tempo,25);
  rizenyPokus(d,1);rizenyPokus(d,1);
  assert.equal(U.planCteni(d,"dotyk",1).tempo,45);
  rizenyPokus(d,1);rizenyPokus(d,1);
  assert.equal(U.planCteni(d,"dotyk",1).tempo,65);
  assert.equal(U.planCteni(d,"dotyk",1).rezim,"practice");
  rizenyPokus(d,1);rizenyPokus(d,1);
  assert.equal(U.planCteni(d,"dotyk",1).rezim,"exam");
});
function casovanaSerie(d,lekce,ms,mezery){
  const p=U.planCteni(d,"dotyk",lekce);
  const session=U.novyPokus(podminky("dotyk",{lekce,rezim:p.rezim,faze:p.faze,pomoc:"cteni-"+p.mode,tempo:p.tempo,metronom:false}));
  U.prijmiVstup(session,"dotyk");
  return U.dokoncit(d,session,Array.from({length:20},(_,i)=>({midi:i%5===0?64:67,stav:"ok",reakceMs:ms?.(i),mezeraMs:mezery?.(i,p.tempo)})),123);
}
test("Váhání: správná pomalá nota je slabina a plynulé opakování ji odstraní",()=>{
  const d=U.prazdna();
  const a=casovanaSerie(d,0,i=>i%5===0?950:300);
  assert.equal(a.spravne,20);
  assert.equal(U.cteniNoty(d,"dotyk",0).noty[64].vahani,3);
  assert.equal(U.cteniNoty(d,"dotyk",0).noty[67].vahani,0);
  casovanaSerie(d,0,()=>300);
  assert.equal(U.cteniNoty(d,"dotyk",0).noty[64].vahani,0);
});
test("Váhání: mezery v pohybu se hodnotí relativně k tempu a zachovají se po načtení",()=>{
  const d=U.prazdna();rizenyPokus(d);rizenyPokus(d);
  const a=casovanaSerie(d,0,null,(i,tempo)=>i%5===0?60000/tempo*1.5:60000/tempo);
  assert.equal(a.spravne,20);
  assert.equal(U.cteniNoty(d,"dotyk",0).noty[64].vahani,3);
  let txt="";const store={setItem:(k,v)=>txt=v,getItem:()=>txt};
  U.uloz(d,store);
  assert.equal(U.cteniNoty(U.nacti(store),"dotyk",0).noty[64].vahani,3);
  assert.equal(U.cteniNoty(U.nacti(store),"midi",0).noty[64],undefined);
});
test("Váhání: měření pohybu pouze mezi sousedními správnými stisky, ne přes pauzu",()=>{
  const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
  const ctx=vm.createContext({ucitelPokus:{faze:"cteni-rizene-1"},index:0});
  for(const name of ["ucitelZmerNotu","ucitelPrerusMereni"]){
    const i=app.indexOf("function "+name+"(");
    vm.runInContext(app.slice(i,app.indexOf("\n}",i)+2),ctx);
  }
  const n=()=>({stav:null});
  const a=n();ctx.ucitelZmerNotu(a,true,1000);assert.equal(a.mezeraMs,undefined);
  ctx.index=1;const b=n();ctx.ucitelZmerNotu(b,true,2300);assert.equal(b.mezeraMs,1300);
  ctx.index=2;ctx.ucitelPrerusMereni();const c=n();ctx.ucitelZmerNotu(c,true,9000);assert.equal(c.mezeraMs,undefined);
  ctx.index=4;const d=n();ctx.ucitelZmerNotu(d,true,12000);assert.equal(d.mezeraMs,undefined);
  ctx.index=5;ctx.ucitelZmerNotu(n(),false,13000);
  ctx.index=6;const e=n();ctx.ucitelZmerNotu(e,true,14000);assert.equal(e.mezeraMs,undefined);
});
test("Váhání: váha trenéra roste i po správných odpovědích, zkouška zůstává nevážená",()=>{
  const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
  const i=app.indexOf("function vahaNotyTrenera("),ctx=vm.createContext({});
  vm.runInContext(app.slice(i,app.indexOf("\n}",i)+2),ctx);
  assert.equal(ctx.vahaNotyTrenera({spravne:5,chyby:0,zmeskane:0,serie:3,vahani:3}),4);
  assert.equal(ctx.vahaNotyTrenera({spravne:5,chyby:0,zmeskane:0,serie:3,vahani:0}),1);
  assert.ok(app.includes('akademieAktivni && lekceRezim === "practice"'));
});

test("Učitel: harmonický kvíz nepoužije starý pokus a běžná hra jej nadále vytváří",()=>{
 const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
 const zac=app.indexOf("function zacniPokusUcitel("),kon=app.indexOf("\n}",zac)+2;
 const ctx={ucitelPokus:{stary:true},akademieAktivni:true,ucitelData:{},jeHarmonickyKviz:()=>true,ucitelPodminky:()=>({profil:"dotyk"}),LubaUcitel:{novyPokus:p=>p}};
 const f=vm.runInNewContext("("+app.slice(zac,kon)+")",ctx);
 f();assert.equal(ctx.ucitelPokus,null);
 ctx.jeHarmonickyKviz=()=>false;f();assert.equal(ctx.ucitelPokus.profil,"dotyk");
});
