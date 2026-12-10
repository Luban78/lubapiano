import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const kod=readFileSync(new URL("../dist/statistiky.js",import.meta.url),"utf8");
const ctx=vm.createContext({});vm.runInContext(kod,ctx);
const S=ctx.LubaStatistiky;
const p=(extra={})=>({profil:"dotyk",lekce:0,rezim:"practice",pomoc:"cteni-moving",tempo:60,cas:1,celkem:20,spravne:20,...extra});
const data=(dotyk=[],midi=[])=>({profily:{dotyk:{lekce:{0:dotyk}},midi:{lekce:{0:midi}}}});
test("Statistiky: profily a rytmické BPM odděleny, souhrn z reálných sérií",()=>{
 const d=data([p({cas:2,tempo:60}),p({cas:3,rezim:"exam",tempo:80}),p({cas:1,lekce:29,pomoc:"metronom",tempo:120,spravne:10})],[p({profil:"midi",tempo:35})]);
 const a=S.prehled(d,"dotyk");
 assert.equal(a.pocet,3);assert.equal(a.presnost,83);assert.equal(a.maxTempo,80);assert.equal(a.zkouskoveTempo,80);assert.equal(a.tempa.length,2);
 assert.equal(S.prehled(d,"midi").maxTempo,35);
});
test("Statistiky: historie chronologicky, posledních 10/20/vše",()=>{
 const d=data(Array.from({length:25},(_,i)=>p({cas:25-i,tempo:25+i})));
 const a=S.prehled(d,"dotyk","still","10");
 assert.equal(a.tempa.length,10);assert.equal(a.tempa[0].poradi,16);assert.equal(a.tempa.at(-1).tempo,25);
 assert.equal(S.prehled(d,"dotyk","still","20").tempa.length,20);
 assert.equal(S.prehled(d,"dotyk","still","all").tempa.length,25);
});
test("Statistiky: klid a pohyb odděleny, prodleva vůči konkrétnímu tempu",()=>{
 const d=data([p({pomoc:"cteni-still",tempo:0,noty:[[64,"ok",500,1],[64,"ok",1000,1],[67,"bad",500,1],[69,"ok"]]}),p({tempo:60,noty:[[64,"ok",1300,1],[67,"ok",900,0]]}),p({tempo:120,noty:[[64,"ok",700,1]]})]);
 const a=S.prehled(d,"dotyk","still");assert.equal(a.noty.length,1);assert.equal(a.noty[0].ms,750);assert.equal(a.noty[0].pocet,2);assert.equal(a.noty[0].slabina,true);
 const b=S.prehled(d,"dotyk","moving");assert.equal(b.noty[0].ms,250);assert.equal(b.noty[1].ms,0);assert.equal(b.noty[0].slabina,true);
});
test("Statistiky: tři plynulé reakce odstraní zvýraznění, starší data bez času se vynechají",()=>{
 const a=S.prehled(data([p({pomoc:"cteni-still",tempo:0,noty:[[64,"ok",900,1],[64,"ok",900,1],[64,"ok",300,0],[64,"ok",300,0],[64,"ok",300,0],[67,"ok",null,null]]})]),"dotyk");
 assert.equal(a.noty[0].slabina,false);assert.equal(a.noty.length,1);assert.equal(a.noty[0].pocet,5);
});
test("Statistiky: prázdný profil nemá falešná čísla, výpočet nemění data",()=>{
 const d=data([p()]);const pred=JSON.stringify(d);
 const a=S.prehled(d,"midi");assert.equal(a.pocet,0);assert.equal(a.presnost,null);assert.equal(a.maxTempo,null);assert.equal(a.noty.length,0);
 S.prehled(d,"dotyk");assert.equal(JSON.stringify(d),pred);
});
test("Statistiky: navigace, karty Domů a offline cache",()=>{
 const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
 const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
 const sw=readFileSync(new URL("../dist/sw.js",import.meta.url),"utf8");
 assert.ok(html.includes('class="home-choices home-insights"'));assert.ok(html.includes('id="homeStats"'));assert.ok(html.includes('id="statsPanel"'));
 const statistikyPozice=html.search(/src="\.\/statistiky\.js\?v=[^"]+"/),aplikacePozice=html.search(/src="\.\/app\.js\?v=[^"]+"/);assert.ok(statistikyPozice>=0&&aplikacePozice>statistikyPozice);
 assert.ok(app.includes('stats: ui.statsPanel?[ui.statsPanel]:[]'));assert.ok(app.includes('zobrazObrazovku("stats")'));assert.ok(sw.includes('"./statistiky.js"'));
});

test("Domů: jednosloupcové výchozí rozložení, pojmenovaná oblast Statistiky pouze v kompaktním landscape",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
 assert.ok(css.includes(".home-panel { display: grid; grid-template-columns: minmax(0,1fr);"));
 assert.ok(!/^\.home-insights\s*\{[^}]*grid-area\s*:/m.test(css));
 const selector='.app-shell[data-screen="home"] .home-choices.home-insights';
 const i=css.indexOf(selector);
 assert.ok(i>=0);
 assert.equal(css.lastIndexOf("@media",i),css.lastIndexOf("@media (orientation: landscape) and (min-width: 600px) and (max-height: 650px)",i));
 assert.ok(css.slice(i,css.indexOf("}",i)).includes("grid-template-columns:repeat(2,minmax(0,1fr))"));
});
