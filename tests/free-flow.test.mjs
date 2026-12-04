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
