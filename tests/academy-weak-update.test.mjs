import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const sw=readFileSync(new URL("../dist/sw.js",import.meta.url),"utf8");
function fn(name,ctx={}){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return vm.runInNewContext("("+js.slice(a,b)+")",ctx);}
test("PWA upozorňuje jen na skutečně vyšší verzi",()=>{
 const f=fn("jeNovejsiVerze");assert.equal(f("0.1.8.95","0.1.8.95"),false);assert.equal(f("0.1.8.94","0.1.8.95"),false);assert.equal(f("0.1.8.100","0.1.8.95"),true);assert.equal(f(null,"0.1.8.95"),false);
 assert.match(sw,/type:"APP_VERSION",version:APP_VERSION/);assert.match(js,/const novejsi = jeNovejsiVerze\(event.data.version, DEBUG_VERZE\)/);assert.match(js,/ui.updateNotice.hidden = !novejsi/);
});
test("Slabiny používají rytmické pokusy a po třech bezchybných sériích ustoupí",()=>{
 const historie=[{celkem:20,spravne:12},{celkem:20,spravne:20},{celkem:20,spravne:20}];
 const ctx={LEKCE:[{typ:"duration"}],lekceOdemcena:()=>true,slabeNotyTrenera:()=>[],ucitelProfil:()=>"dotyk",ucitelData:{profily:{dotyk:{lekce:{0:historie}}}},zaznamyTrenera:{lekce:[{posledni:{presnost:100},rytmus:{kratce:20}}]}};
 const f=fn("slabinaLekce",ctx);assert.match(f(0).text,/60 %/);historie.push({celkem:20,spravne:20});assert.equal(f(0),null);
 ctx.zaznamyTrenera.lekce[0].rytmus.prerusenaSlabina=true;assert.match(f(0).text,/přerušeném/);
 ctx.zaznamyTrenera.lekce[0].rytmus.prerusenaSlabina=false;historie.length=0;ctx.zaznamyTrenera.lekce[0].posledni.presnost=81;assert.match(f(0).text,/81 %/);
});
test("Filtry obnoví předchozí kapitolu i pokud byly Slabiny prázdné",()=>{
 const ctx={filtrLekci:"all",otevrenaKapitola:"rytmus",kapitolaPredFiltrem:undefined,navigaceAkademie:{otevrenaKapitola:"rytmus"},prvniKapitolaSVysledkem:()=>null,vykresliSeznamLekci(){},ui:{}};
 const f=fn("zmenFiltrAkademie",ctx);f("weak");assert.equal(ctx.otevrenaKapitola,null);f("favorites");f("all");assert.equal(ctx.otevrenaKapitola,"rytmus");
 ctx.otevrenaKapitola=null;f("weak");f("all");assert.equal(ctx.otevrenaKapitola,null);
});
test("Návrat k hotové lekci neposune aktuální výuku zpět",()=>{
 const ctx={LEKCE:Array.from({length:37},(_,i)=>({pripravujeme:i>30})),postupAkademie:{zkousky:Array.from({length:37},(_,i)=>i<28?2:0)},lekceOdemcena:i=>i<=28,lekceProPokracovani:()=>0};
 assert.equal(fn("domaciCil",ctx)(),28);
});
