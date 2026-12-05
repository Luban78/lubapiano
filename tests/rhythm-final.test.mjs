import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
const LEKCE=vm.runInNewContext(js.slice(js.indexOf("const LEKCE ="),js.indexOf("\n];",js.indexOf("const LEKCE ="))+3)+"\nLEKCE");
function fn(n,ctx={}){const i=js.indexOf("function "+n+"(");return vm.runInNewContext("("+js.slice(i,js.indexOf("\n}",i)+2)+")",ctx);}
test("Bonusy včetně triol a závěrečné výzvy neblokují hlavní školu",()=>{
 const p={zkousky:Array(LEKCE.length).fill(2)};p.zkousky[33]=0;
 const ctx={LEKCE,postupAkademie:p};const f=fn("lekceOdemcena",ctx);
 assert.equal(LEKCE[33].nepovinna,true);assert.equal(f(33),true);assert.equal(f(34),true);assert.equal(fn("dostupnaVyukaHotova",ctx)(),true);
 p.zkousky[37]=0;assert.equal(fn("dostupnaVyukaHotova",ctx)(),true);assert.equal(f(38),true);
 p.zkousky[38]=0;assert.equal(fn("dostupnaVyukaHotova",ctx)(),false);
 p.zkousky[34]=0;assert.equal(fn("dokonceniTeorie")(34,LEKCE,p,()=>true),true);assert.equal(p.zkousky[33],0);
});
test("Závěr: náhodné osm taktů po 16 dílcích, všechny základní hodnoty",()=>{
 const f=fn("vygenerujZaverecnouMelodii");
 let predchozi=null,ruzne=false;
 for(let j=0;j<40;j++){
 let seed=j+1;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const n=f(rng);assert.equal(n.length,128);
 const podpis=n.map(x=>[x.midi,x.delkaDoby,x.pomlka].join(":")).join(",");
 if(predchozi&&predchozi!==podpis)ruzne=true;predchozi=podpis;
 for(let i=0;i<128;i+=16){const b=n.slice(i,i+16);assert.equal(b.reduce((a,x)=>a+x.delkaDoby,0),16);assert.ok(b[0].delkaDoby>0);}
 const zac=n.filter(x=>x.delkaDoby);for(const d of [1,2,4,6,8,16])assert.ok(zac.some(x=>x.delkaDoby===d&&!x.pomlka));
 assert.ok(zac.some(x=>x.vazba&&x.vazba.join(",")==="4,4"));
 assert.ok(zac.some(x=>x.pomlka&&x.delkaDoby===4));assert.ok(zac.some(x=>x.pomlka&&x.delkaDoby===8));
 assert.ok(zac.every(x=>[60,62,64,65,67].includes(x.midi)));
 assert.ok(n.every((x,i)=>n[x.zacatekNoty].delkaDoby>0&&i>=x.zacatekNoty&&i<x.zacatekNoty+n[x.zacatekNoty].delkaDoby));
 }assert.ok(ruzne);
});
test("Závěr používá dělení na čtvrtiny doby a plné hodnocení melodie",()=>{
 const ctx={LEKCE,vybranaLekce:37,lekceRezim:"practice",akademieAktivni:true,melodieKrok:"read",jeLekceDelek:()=>true};
 ctx.jeZaverecnyRytmus=fn("jeZaverecnyRytmus",ctx);ctx.jeMelodieRytmu=fn("jeMelodieRytmu",ctx);
 assert.equal(fn("jeLekcePomlk",ctx)(),true);assert.equal(fn("jeLekceRytmuBezLinky",ctx)(),true);
 assert.equal(fn("jednotkaKratkychPomlk",ctx)(),.25);assert.equal(ctx.jeMelodieRytmu(),true);
 assert.equal(fn("jeMelodieCteni",ctx)(),false);assert.equal(fn("jeMelodieJenStisky",ctx)(),false);
 assert.equal(fn("pomlkyNapoveda",ctx)({typ:"run"},1),true);ctx.lekceRezim="exam";assert.equal(fn("pomlkyNapoveda",ctx)({typ:"run"},1),false);
});
test("Krátké pomlky: výklad bez testů, tři délky",()=>{
 assert.equal(LEKCE[36].typ,"theory");assert.match(html,/id="visualShortRestContent"/);
 const svg=(tag,attrs={},text)=>({tag,attrs,text,children:[],append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v}});
 const ctx={svg},root=svg("svg");ctx.vytvorSymbolPomlky=fn("vytvorSymbolPomlky",ctx);const f=fn("vykresliKratkePomlkyVyklad",ctx);
 for(let i=1;i<=3;i++){f(root,i);const rest=root.children.find(x=>x.attrs.class==="rest-symbol rest-short");assert.ok(rest);assert.equal(rest.children.filter(x=>x.tag==="circle").length,i);}
});

function serie(hodnoty){
 const n=[];for(const [d,midi] of hodnoty){const i=n.length;for(let j=0;j<Math.abs(d);j++)n.push({midi,delkaDoby:j===0?Math.abs(d):0,zacatekNoty:i,pomlka:d<0,stav:null});}return n;
}
test("Závěr: tolerance delších not, sousední šestnáctiny bez překryvu",()=>{
 const f=fn("oknaZaverecneNoty"),n=serie([[8,64],[4,62],[2,60],[1,62],[1,64],[4,65],[16,60]]);
 for(const bpm of [20,30,40,50,60])for(const exam of [false,true]){
 const d=15000/bpm;
 for(let i=0;i<n.length;i++)if(n[i].delkaDoby){
 const a=f(n,i,d,exam),j=i+n[i].delkaDoby,b=f(n,j,d,exam);
 if(b)assert.ok(a.pozde+b.drive<(j-i)*d);
 assert.ok(a.pustDrive<n[i].delkaDoby*d*.5);
 }
 }
 const a=f(n,8,250,false);assert.equal(a.pozde,300);assert.ok(a.pustDrive>=194);
 assert.equal(f(n,14,250,false).pozde,120);assert.ok(f(n,16,250,false).drive<=120);
});
test("Závěr: nástup +129 a +190 ms míří na skutečnou notu, nikoli na vnitřní dílek",()=>{
 const n=serie([[8,64],[4,62],[2,60],[2,62]]);
 const f=fn("vyberZaverecnyNastup");
 assert.equal(f(n,2129.2,250),8);assert.equal(f(n,3189.8,250),12);
 n[8].stav="bad";assert.equal(f(n,2129.2,250),8);assert.equal(f(n,3500,250),14);
});
function finaleKontext(hodnoty,exam=false,bpm=60){
 const cviceni=serie(hodnoty),zpravy=[],logy=[];
 const stav={typ:"run",zacatek:0,posledniTik:0};
 const ctx={cviceni,rytmusStav:stav,bezi:true,rucnePozastaveno:false,hotovo:false,RYTMUS_TEMPO:bpm,RYTMUS_ROZBEH:0,lekceRezim:exam?"exam":"practice",jeZaverecnyRytmus:()=>true,jeLekcePomlk:()=>true,jeLekceDrzeni:()=>false,jeLekceRytmuBezLinky:()=>true,jeMelodieRytmu:()=>true,jeMelodieCteni:()=>false,jeMelodieJenStisky:()=>false,jednotkaKratkychPomlk:()=>.25,performance:{now:()=>0},posledniMereniDrzeni:null,zpetnaVazba:(x)=>zpravy.push(x),debugRytmusUdalost:(k,s,c,x)=>logy.push([k,x]),formatDebugMs:x=>String(x),jmenoBezOktavy:x=>String(x),aktualizujVoditkoDelky(){},zmenaStatistik(){},zmenZvyraznenouDobu(){}};
 for(const n of ["oknaZaverecneNoty","zaverecnaOkna","vyberZaverecnyNastup","zaverecneHranicePomlky","pomlkyStisk","pomlkyPust","pomlkyOznacPresah","toleranceDelky","oznacDelkuNoty","rezervaUvolneni","odpovezNaDelkuZacatek","odpovezNaDelkuKonec"])ctx[n]=fn(n,ctx);
 return {ctx,stav,cviceni,zpravy,logy,stisk:(id,t,m)=>ctx.odpovezNaDelkuZacatek(id,t,"pointerdown",m),pust:(id,t)=>ctx.odpovezNaDelkuKonec(id,t,"pointerup")};
}
test("Závěr: skutečné hodnoty z logu +129 ms, −194 ms a následný správný nástup",()=>{
 const q=finaleKontext([[8,64],[4,62],[4,62],[2,60]]);
 q.stisk("dotyk:1",-17,64);q.pust("dotyk:1",2016);assert.equal(q.cviceni[0].stav,"ok");
 q.stisk("dotyk:2",2129.2,62);q.pust("dotyk:2",2805.7);assert.equal(q.cviceni[8].stav,"ok");
 q.stisk("dotyk:3",3061.9,62);q.pust("dotyk:3",3969);assert.equal(q.cviceni[12].stav,"ok");
 q.stisk("dotyk:4",4189.8,60);q.pust("dotyk:4",4450);assert.equal(q.cviceni[16].stav,"ok");
});
test("Závěr: chyba tónu a staré držení neblokují další správnou notu",()=>{
 const q=finaleKontext([[4,64],[4,62],[4,60],[4,65]],true);
 q.stisk("midi:1",0,65);assert.equal(q.cviceni[0].stav,"bad");
 q.stisk("midi:2",1000,62);q.stisk("midi:3",2000,60);
 assert.equal(q.cviceni[4].stav,"bad");assert.equal(q.stav.drzeno.cislo,8);
 q.pust("midi:2",2020);assert.equal(q.stav.drzeno.cislo,8);
 q.pust("midi:3",2900);assert.equal(q.cviceni[8].stav,"ok");
 q.stisk("midi:4",3000,65);q.pust("midi:4",3950);assert.equal(q.cviceni[12].stav,"ok");
});
test("Závěr: šestnáctinová s příliš dlouhým skutečným držením neprojde",()=>{
 const q=finaleKontext([[1,64],[1,64],[4,62]]);
 q.stisk("dotyk:1",-96,64);q.pust("dotyk:1",359);assert.equal(q.cviceni[0].stav,"bad");
 q.stisk("dotyk:2",500,62);q.pust("dotyk:2",1440);assert.equal(q.cviceni[2].stav,"ok");
});
test("Závěr: běžná pomlka toleruje hranice, nikoliv hraní uvnitř",()=>{
 const q=finaleKontext([[4,64],[-4,64],[4,62]]);
 q.stisk("dotyk:1",0,64);q.pust("dotyk:1",1130);
 q.stisk("dotyk:2",1750,62);q.pust("dotyk:2",2950);
 assert.ok(!q.cviceni[4].rusena);assert.equal(q.cviceni[8].stav,"ok");
 const r=finaleKontext([[4,64],[-4,64],[4,62]]);
 r.stisk("dotyk:1",1400,64);r.pust("dotyk:1",1500);assert.equal(r.cviceni[4].rusena,true);
});

test("Klid: rozdělení a spojení celé melodie bez změny rytmu a tónů",()=>{
 const n=fn("vygenerujZaverecnouMelodii")(()=>.4),takty=fn("rozdelZaverecneTakty")(n);
 assert.equal(takty.length,8);for(const t of takty){assert.equal(t.length,16);assert.ok(t.every((p,i)=>p.zacatekNoty<=i&&p.zacatekNoty>=0));}
 // Funkce fn() vytváří samostatné VM kontexty; sjednotíme prototypy, nikoli data.
 assert.deepEqual(structuredClone(fn("spojZaverecneTakty")(takty)),structuredClone(n));
});
test("Klid: trénink opakuje jen chybný takt, zkouška nefalšuje první pokus",()=>{
 const f=fn("rozhodniZaverecnyTakt"),n=serie([[4,60],[12,62]]);
 n[0].stav="bad";n[4].stav="ok";
 assert.equal(f(n,false,2,8).akce,"retry");assert.equal(f(n,true,2,8).akce,"next");assert.equal(f(n,true,7,8).akce,"finish");
 n[0].stav="ok";assert.equal(f(n,false,2,8).akce,"next");assert.equal(f(n,false,7,8).akce,"finish");
 const c=fn("cistyZaverecnyTakt")(n);assert.ok(c.every(x=>x.stav===null));assert.equal(n[0].stav,"ok");
});
test("Klid: statická osnova obsahuje všechny symboly, ligaturu, tečku i pomlku",()=>{
 const svg=(tag,attrs={},text)=>({tag,attrs,text,children:[],append(...x){this.children.push(...x)}});
 const ctx={svg};ctx.vytvorSymbolPomlky=fn("vytvorSymbolPomlky",ctx);const f=fn("vykresliStatickyTakt",ctx);
 for(const sirka of [280,375,720]){
 const n=serie([[6,60],[2,62],[-4,62],[4,64]]);const root=svg("svg");f(root,n,sirka,138,35,17);
 assert.equal(root.children.filter(x=>x.attrs["data-rhythm-note"]!==undefined).length,4);
 assert.ok(root.children[2].children.some(x=>x.attrs.class==="rhythm-note-dot"));
 assert.ok(root.children.some(x=>x.attrs.class==="rhythm-note is-rest"));
 const l=serie([[8,64],[8,60]]);l[0].vazba=[4,4];const r=svg("svg");f(r,l,sirka,138,35,17);assert.ok(r.children[2].children.some(x=>x.attrs.class==="rhythm-tie"));
 }assert.match(html,/id="finalBarStatus"/);assert.match(html,/data-final-mode="still"/);
});

test("Klid: přechody mezi takty a celkové hodnocení zachovají první pokus zkoušky",()=>{
 for(const rezim of ["practice","exam"]){
 const a=serie([[16,60]]),b=serie([[16,62]]);
 const f={takty:[a,b],hotove:[],poradi:0,faze:"run"};let konce=0;
 const ctx={finaleTakty:f,cviceni:a,index:0,lekceRezim:rezim,bezi:true,spusteno:true,rucnePozastaveno:false,ui:{rhythmTry:{},rhythmListen:{}},zastavRytmus(){},stavZaverecnehoTaktu(){},zmenaStatistik(){},vykresliOsnovuRytmu(){},zpetnaVazba(){},konciCviceni(){konce++},rozhodniZaverecnyTakt:fn("rozhodniZaverecnyTakt"),spojZaverecneTakty:fn("spojZaverecneTakty")};
 const konec=fn("ukonciZaverecnyTakt",ctx);a[0].stav="bad";konec();
 if(rezim==="practice"){assert.equal(f.faze,"retry");assert.equal(f.hotove.length,0);a[0].stav="ok";f.faze="run";konec();}
 assert.equal(f.faze,"next");assert.equal(f.hotove[0][0].stav,rezim==="exam"?"bad":"ok");
 f.faze="run";f.poradi=1;ctx.cviceni=b;b[0].stav="ok";konec();
 assert.equal(f.faze,"done");assert.equal(ctx.cviceni.length,32);assert.equal(ctx.cviceni[16].zacatekNoty,16);assert.equal(ctx.cviceni[0].stav,rezim==="exam"?"bad":"ok");assert.equal(konce,1);konec();assert.equal(konce,1);
 }
});

test("Klid: skupiny taktů odpovídají šířce, zůstávají pevné a nepřekročí konec",()=>{
 const f=fn("rozlozeniZaverecnychTaktu");
 for(const [w,pocet] of [[280,1],[375,1],[720,2],[1024,3],[1280,4]]){
  const a=f(w,0,8);assert.equal(a.length,pocet);
  for(let i=0;i<pocet;i++)assert.deepEqual(structuredClone(f(w,i,8)),structuredClone(a));
  assert.ok(Math.abs(a.at(-1).konec-(w-16))<.001);
  assert.ok(a.every(b=>b.zacatek<b.konec));
  assert.equal(f(w,7,8).at(-1).poradi,7);
 }
});
test("Klid: správný stisk obarví jen aktuální notu, zkouška bez nápovědy",()=>{
 const n=serie([[4,60],[12,62]]),tridy=new Set();
 const g={dataset:{rhythmNote:"0"},classList:{toggle(k,v){if(v)tridy.add(k);else tridy.delete(k);}}};
 const ctx={jeKlidZaveru:()=>true,finaleTakty:{faze:"run"},lekceRezim:"practice",cviceni:n,rytmusStav:{typ:"run",drzeno:{cislo:0}},ui:{svg:{querySelectorAll(s){assert.equal(s,'.rhythm-note[data-final-current="true"]');return [g];}}}};
 const f=fn("zmenZvyraznenouDobu",ctx);
 f();assert.ok(tridy.has("is-active"));assert.ok(!tridy.has("is-correct"));
 n[0].stav="ok";ctx.rytmusStav.drzeno=null;f();assert.ok(!tridy.has("is-active"));assert.ok(tridy.has("is-correct"));
 n[0].stav="bad";f();assert.ok(tridy.has("is-incorrect"));assert.ok(!tridy.has("is-correct"));
 ctx.lekceRezim="exam";tridy.clear();f();assert.equal(tridy.size,0);
});

test("Klid: přehled uchová jednotlivé chyby a ignoruje správné noty",()=>{
 const n=serie([[4,60],[2,62],[2,64],[-4,64],[4,65]]);
 n[0].stav="ok";n[4].stav="bad";n[4].chybaDetail="Pozdní puštění o 132 ms";
 n[6].stav="miss";n[8].stav="bad";n[12].stav="ok";
 const chyby=fn("chybyZaverecnehoTaktu")(n);
 assert.equal(chyby.length,3);assert.match(chyby[0],/2\. D: Pozdní puštění o 132 ms/);
 assert.match(chyby[1],/3\. E: Vynechaná nota/);assert.match(chyby[2],/4\. pomlka/);
 assert.equal(fn("cistyZaverecnyTakt")(n)[4].chybaDetail,null);
});
test("Klid: výuková linka pouze v tréninku a lze ji vypnout",()=>{
 const el=()=>({hidden:false,style:{}});
 const ctx={jeKlidZaveru:()=>true,lekceRezim:"practice",finaleVoditko:true,ui:{rhythmHelpArea:el(),rhythmHelp:el(),rhythmHelpToggle:el()}};
 const f=fn("vykresliPomocnouLinkuRytmu",ctx);
 f();assert.equal(ctx.ui.rhythmHelpArea.hidden,false);
 ctx.finaleVoditko=false;f();assert.equal(ctx.ui.rhythmHelpArea.hidden,true);
 ctx.finaleVoditko=true;ctx.lekceRezim="exam";f();assert.equal(ctx.ui.rhythmHelpArea.hidden,true);
});

test("Klid: viewBox odpovídá skutečnému prostoru i po změně výšky linkou",()=>{
 const f=fn("rozmeryKlidoveOsnovy");
 assert.equal(f({width:0,height:0}),null);
 assert.equal(f({width:320,height:280}).viewBox,"0 0 320 280");
 assert.equal(f({width:320,height:150}).viewBox,"0 0 320 150");
 assert.equal(f({width:720,height:82}).viewBox,"0 0 720 82");
});
test("Klid: změna rozměrů překreslí pouze osnovu bez resetu taktu",()=>{
 let box="0 0 320 280",pocet=0;
 const ctx={aktualniObrazovka:"play",jeKlidZaveru:()=>true,finaleTakty:{poradi:2,faze:"run"},ui:{svg:{getBoundingClientRect:()=>({width:320,height:150}),getAttribute:()=>box}},rozmeryKlidoveOsnovy:fn("rozmeryKlidoveOsnovy"),vykresliOsnovuRytmu(){pocet++;box="0 0 320 150";}};
 const f=fn("obnovRozmeryKlidoveOsnovy",ctx);f();f();assert.equal(pocet,1);assert.equal(ctx.finaleTakty.poradi,2);assert.equal(ctx.finaleTakty.faze,"run");
 ctx.aktualniObrazovka="lesson";box="0 0 320 280";f();assert.equal(pocet,1);
});

test("Klid: linka a výsledky sdílejí pevnou plochu bez změny výšky osnovy",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
 const od=html.indexOf('id="finalBarTools"'),doT=html.indexOf('id="eighthGuide"',od);
 assert.ok(od>=0&&doT>od);
 const panel=html.slice(od,doT);
 assert.match(panel,/id="finalBarErrors"/);assert.match(panel,/id="rhythmHelpArea"/);
 assert.match(css,/\.final-bar-tools\{display:contents;\}/);
 assert.match(css,/#finalBarTools\{[\s\S]*?height:96px;min-height:96px;max-height:96px/);
 assert.match(css,/#finalBarTools #finalBarErrors\{\s*grid-area:1\/1/);
 assert.match(css,/#finalBarTools\{flex-basis:60px;height:60px;min-height:60px;max-height:60px/);
});
