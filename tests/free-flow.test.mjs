import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
function fn(name,ctx={}){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return vm.runInNewContext("("+js.slice(a,b)+")",ctx);}
function hra(noty=[64,65,67,69],error="continue",mode="moving"){
 const ctx={akademieAktivni:false,spusteno:true,hotovo:false,rucnePozastaveno:false,bezi:true,cekamNaOpravu:false,cviceni:noty.map(midi=>({midi,stav:null})),index:0,pozice:3,stavSvg:{nastup:3},CELKEM:noty.length,volba:{mode,error},sediNota:(a,b)=>a===b,nazevNoty:String,zpetnaVazba(){},zmenaStatistik(){},posunNot(){},konciCviceni(){ctx.hotovo=true;},spustAnimaci(){},posledniSnimek:0};
 ctx.zaznamenejZmeskanou=fn("zaznamenejZmeskanou",ctx);
 ctx.odpovez=fn("odpovez",ctx);return ctx;
}
test("Volný pohyb: chybná nota se uzavře a další správné noty zůstanou správné",()=>{
 const h=hra();h.odpovez(60);assert.equal(h.index,1);assert.equal(h.cviceni[0].stav,"bad");
 h.odpovez(65);assert.equal(h.index,1,"předčasný další stisk se nesmí započítat");
 h.pozice=4;h.odpovez(65);h.pozice=5;h.odpovez(67);h.pozice=6;h.odpovez(69);
 assert.equal(h.cviceni.map(n=>n.stav).join(","),"bad,ok,ok,ok");assert.equal(h.hotovo,true);
});
test("Opožděný snímek: tentýž vstup uzavře prošlé noty a vyhodnotí právě aktuální",()=>{
 const h=hra();h.pozice=5;h.odpovez(67);
 assert.equal(h.cviceni.map(n=>n.stav).join(","),"miss,miss,ok,");assert.equal(h.index,3);
 h.pozice=7;h.odpovez(69);assert.equal(h.hotovo,true);assert.equal(h.cviceni[3].stav,"miss");
});
test("Výslovné zastavení i Klid stále opravují stejnou notu",()=>{
 const h=hra([64,65],"stop");h.odpovez(60);assert.equal(h.index,0);assert.equal(h.cekamNaOpravu,true);h.odpovez(64);assert.equal(h.index,1);assert.equal(h.cviceni[0].stav,"bad");
 const k=hra([64,65],"continue","still");k.odpovez(60);assert.equal(k.index,0);k.odpovez(64);assert.equal(k.index,1);assert.equal(k.cviceni[0].stav,"bad");
});
test("Druhá ruka po chybné dvojici neznehodnotí následující notu",()=>{
 const h=hra();h.cviceni[0].druhaMidi=48;h.midiAktivni=new Set(["0:60","0:48"]);h.odpovedNaPar=fn("odpovedNaPar",h);
 h.odpovez(60,false,"midi:0:60");h.odpovez(48,false,"midi:0:48");assert.equal(h.index,1);assert.equal(h.cviceni[1].stav,null);
 h.pozice=4;h.odpovez(65);assert.equal(h.cviceni[1].stav,"ok");
});
test("Mobilní volby mají dva pružné sloupce a bez přetékání; pravý placeholder je skrytý",()=>{
 assert.match(css,/#freePanel \.free-setting-options \.segment \{ min-width:0; white-space:normal;/);
 assert.match(css,/#freePanel \.free-summary > \.free-choice-placeholder \{ display:none;/);
 assert.match(css,/#freePanel \.free-setting-options \.segmented \{ display:grid; grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(html,/id="freeErrorControl"/);assert.match(html,/data-error="continue" aria-pressed="true">Pokračovat dál/);
});

test("Volný pohyb 35 not/min: opožděný stisk po ujeté notě nesmí vytvořit další chybu",()=>{
 const h=hra([43,41,62,69,47]);h.volba.tempo=35;
 h.pozice=3-.165;h.odpovez(40);assert.equal(h.cviceni[0].stav,"bad");
 h.pozice=4+.424;h.zaznamenejZmeskanou();assert.equal(h.cviceni[1].stav,"miss");
 h.pozice=5-.469;h.odpovez(45);assert.equal(h.index,2);assert.equal(h.cviceni[2].stav,null);
 h.pozice=5-.502;h.odpovez(38);assert.equal(h.index,2);
 h.pozice=5-.207;h.odpovez(62);assert.equal(h.cviceni[2].stav,"ok");
 h.pozice=6;h.odpovez(69);h.pozice=7;h.odpovez(47);
 assert.equal(h.cviceni.map(n=>n.stav).join(","),"bad,miss,ok,ok,ok");
});
test("Volný pohyb: po chybné notě se předčasný stisk nezapočítá ani když je správný",()=>{
 const h=hra();h.volba.tempo=20;h.odpovez(60);h.pozice=3.55;h.odpovez(65);
 assert.equal(h.index,1);assert.equal(h.cviceni[1].stav,null);
 h.pozice=4-.13;h.odpovez(65);assert.equal(h.cviceni[1].stav,"ok");
});
test("Volný pohyb: rychlé tempo nezvětší původní okno a Akademie se nemění",()=>{
 const h=hra();h.volba.tempo=140;h.pozice=3-.59;h.odpovez(64);assert.equal(h.index,0);
 h.pozice=3-.57;h.odpovez(64);assert.equal(h.index,1);
 const a=hra();a.akademieAktivni=true;a.volba.tempo=35;a.pozice=3-.9;a.odpovez(64);assert.equal(a.index,1);
});
test("Volný pohyb: ruční pauza nehodnotí ani správný stisk",()=>{
 const h=hra();h.bezi=false;h.rucnePozastaveno=true;const log=[];
 h.debugCteni=(d)=>log.push(d);h.odpovez(64);
 assert.equal(h.index,0);assert.equal(h.cviceni[0].stav,null);assert.ok(log.includes("POZASTAVENO"));
 h.rucnePozastaveno=false;h.bezi=true;h.odpovez(64);assert.equal(h.cviceni[0].stav,"ok");
});

test("Volný trénink: pevné takty mají stálé souřadnice a mění stránku po 4/8 notách",()=>{
 const f=fn("rozlozeniVolnychTaktu");
 for(const [w,h,l,n] of [[375,200,false,4],[834,170,true,8]]){
  const a=f(w,h,0,20,l,false),b=f(w,h,n-1,20,l,false);
  assert.equal(JSON.stringify(a),JSON.stringify(b));
  assert.equal(a.velikost,n);assert.equal(f(w,h,n,20,l,false).od,n);
  assert.equal(f(w,h,20,20,l,false).od,Math.floor(19/n)*n);
 }
 assert.ok(html.includes('data-mode="bars"'));
});
test("Volný trénink: pevné takty nepouští animaci a opravují chybnou notu",()=>{
 const h=hra([64,65,67,69],"continue","bars");let anim=0;
 h.zahajPosunKlidu=()=>anim++;h.spustAnimaci=()=>anim++;
 h.odpovez(60);assert.equal(h.index,0);h.odpovez(64);assert.equal(h.index,1);
 h.odpovez(65);assert.equal(h.index,2);assert.equal(anim,0);
});
