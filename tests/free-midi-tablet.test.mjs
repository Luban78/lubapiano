import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
const zak=readFileSync(new URL("../dist/zaklady.js",import.meta.url),"utf8");
const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
function fn(name,ctx={}){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return vm.runInNewContext("("+js.slice(a,b)+")",ctx);}
function generator(){
 const ctx={VOLNE_ROZSAHY:{treble:[[60,62,64,65,67],[67,69,71,72,74],[72,74,76,77,79]],bass:[[40,41,43,45,47],[47,48,50,52,53],[50,52,53,55,57]]},rozsahProCviceni:k=>k==="treble"?[60,62,64,65,67,69,71,72]:[43,45,47,48,50,52,53,55]};
 ctx.volnyRozsah=fn("volnyRozsah",ctx);
 ctx.volneNoty=fn("volneNoty",ctx);return ctx;
}
test("Volný trénink: MIDI dvojice a jednotlivé tóny, běžné střídání zůstává jednonotové",()=>{
 const g=generator();const a=g.volneNoty(20,"both",true,"middle",true,()=>.15);
 assert.ok(a.some(n=>Number.isInteger(n.druhaMidi)));assert.ok(a.some(n=>n.druhaMidi===undefined));
 for(const n of a){assert.ok(g.volnyRozsah(n.klic,"middle",true,true).includes(n.midi));if(n.druhaMidi!==undefined){assert.equal(n.klic,"treble");assert.ok(g.volnyRozsah("bass","middle",true,true).includes(n.druhaMidi));assert.ok(n.druhyPrstoklad.prst>=1&&n.druhyPrstoklad.prst<=5);}}
 const b=g.volneNoty(20,"both",false,"all",true,()=>.15);
 assert.equal(b.filter(n=>n.klic==="treble").length,10);assert.ok(b.every(n=>n.druhaMidi===undefined));
});
test("Volný trénink: vybraný rozsah a prstoklad každé ruky",()=>{
 const g=generator();for(const k of ["treble","bass"])for(const r of ["low","middle","high","all"]){
 const a=g.volneNoty(20,k,false,r,true,()=>.2);assert.ok(a.every(n=>g.volnyRozsah(k,r,true,false).includes(n.midi)&&n.prstoklad.prst>=1&&n.prstoklad.prst<=5));}
 assert.equal(g.volnyRozsah("treble","high",true,false).at(-1),79);
});
test("Dvojice se uzná jen po dvou správných současně držených MIDI tónech",()=>{
 const f=fn("odpovedNaPar"),nota={midi:64,druhaMidi:48},drzene=new Set(["0:64"]);
 assert.equal(f(nota,64,"midi:0:64",drzene),"wait");
 drzene.delete("0:64");drzene.add("0:48");assert.equal(f(nota,48,"midi:0:48",drzene),"wait");
 drzene.add("0:64");assert.equal(f(nota,64,"midi:0:64",drzene),"ok");
 assert.equal(f(nota,67,"midi:0:67",drzene),"wrong");
 assert.equal(f(nota,64,"dotyk:1",drzene),"wrong");
});
test("Dvojice má oba tóny na jedné vodorovné pozici, správná osnova",()=>{
 const kresby=[];const f=fn("vytvorNotu",{volba:{clef:"both"},svg:()=>({append(){}}),kresliJednuNotu:(m,k,y)=>{kresby.push([m,k,y]);return {skupina:{}};}});
 const n={midi:64,klic:"treble",druhaMidi:48};
 f(n,{trebleTop:20,bassTop:120,dualRoztec:15});
 assert.equal(n.kresba.noty.length,2);assert.equal(JSON.stringify(kresby),JSON.stringify([[64,"treble",20],[48,"bass",120]]));
});
test("Časový trénink: pauza se nepočítá a po 20 notách se pokračuje",()=>{
 const f=fn("casovyZbyva"),s={posledni:0,zbyva:600000};
 assert.equal(f(s,10000,true),590000);assert.equal(f(s,40000,false),590000);assert.equal(f(s,41000,true),589000);
 assert.equal(f(s,1000000,true),0);
 const cviceni=Array.from({length:20},(_,i)=>({stav:i<12?"ok":null,kresba:{}}));
 let kresleno=0;const ctx={casovyTrenink:{par:false},cviceni,index:12,volba:{clef:"treble"},volneVolby:{rozsah:"auto"},window:{innerWidth:1000,innerHeight:700},volneNoty:()=>Array.from({length:20},()=>({stav:null})),vykresliOsnovu:()=>kresleno++};
 fn("doplnCasoveNoty",ctx)();assert.equal(cviceni.length,40);assert.equal(ctx.index,12);assert.equal(cviceni[0].stav,"ok");assert.equal(cviceni[0].kresba,null);assert.equal(kresleno,1);
});
test("MIDI lekce 0: Note On jde do úvodu, Note Off jen uvolní evidenci",()=>{
 let hodnoty=[];const ctx={aktualniObrazovka:"intro",uvodZakladu:{midi:n=>hodnoty.push(n)},midiAktivni:new Set(),odpovez:()=>{throw Error("nesmí hodnotit Akademii");},obarviMidiKlavesu:()=>{}};
 const f=fn("prijmiMidi",ctx);
 f({data:[144,60,90]});f({data:[144,60,90]});f({data:[128,60,0]});f({data:[144,72,70]});assert.equal(hodnoty.join(","),"60,72");
 assert.match(zak,/if\(klavesy\)reakceMidi=reakce/);assert.match(zak,/midi\(m\)\{if\(!reakceMidi\|\|ceka/);
});
test("Volby a tablet: nižší tempo jen ve volném tréninku, dostupná lekce 0",()=>{
 const f=fn("omezTempo");assert.equal(f(5),20);assert.equal(f(5,5),5);assert.equal(f(0,5),5);
 assert.match(html,/id="freeBothHands"/);assert.match(html,/data-free-length="10"/);assert.match(html,/data-free-range="high"/);assert.match(js,/\{id:"uvod",nazev:"Úplné základy"[^}]*intro:true/);assert.match(js,/if\(k\.intro\)\{otevriZaklady\(\);return;\}/);assert.match(js,/Zopakovat lekci 0/);
 assert.match(css,/grid-template-rows: repeat\(5, minmax\(0, 1fr\)\)/);assert.match(css,/\.app-shell\[data-screen="play"\]\.midi-ready \.sheet-holder \{flex:1;min-height:0;/);
});

test("Volný trénink: překrývající se tón má prst z vybrané pevné polohy",()=>{
 const g=generator();const t=g.volneNoty(1,"treble",false,"middle",true,()=>0)[0],b=g.volneNoty(1,"bass",false,"middle",true,()=>0)[0];
 assert.equal(t.midi,67);assert.equal(t.prstoklad.prst,1);assert.equal(b.midi,47);assert.equal(b.prstoklad.prst,5);
});
