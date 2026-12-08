import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(name){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return new Function("return ("+js.slice(a,b)+")")();}
test("Lekce 47: dvacet dvojic v dosažitelných oktávách",()=>{for(const zk of [false,true]){const a=fn("serieDvojic")(20,zk);assert.equal(a.length,20);assert.ok(a.every(n=>[64,65,67,69,71].includes(n.midi)&&[48,50,52,53,55].includes(n.druhaMidi)&&n.klic==="treble"));}});
test("Dvojice: dotyk musí být současný, postupný ani smíšený zdroj se neuzná",()=>{const f=fn("odpovedNaDvojici"),n={midi:64,druhaMidi:48},d=new Set(["dotyk:1"]);assert.equal(f(n,64,"dotyk:1",d),"wait");d.delete("dotyk:1");d.add("dotyk:2");assert.equal(f(n,48,"dotyk:2",d),"wait");d.add("dotyk:3");assert.equal(f(n,64,"dotyk:3",d),"ok");assert.equal(f(n,64,"dotyk:3",d),"wait");d.add("midi:0:48");assert.equal(f(n,48,"midi:0:48",d),"wait");assert.equal(f(n,65,"dotyk:3",d),"wrong");});
test("Dvojice: přesný MIDI stisk, v obou pořadích",()=>{for(const [a,b] of [[48,64],[64,48]]){const f=fn("odpovedNaDvojici"),n={midi:64,druhaMidi:48},d=new Set(["midi:0:"+a]);assert.equal(f(n,a,"midi:0:"+a,d),"wait");d.add("midi:0:"+b);assert.equal(f(n,b,"midi:0:"+b,d),"ok");}});
test("Dvojice: samostatná nepovinná lekce, pevné takty a dvě oktávy",()=>{assert.match(js,/nazev:"Dva tóny současně",nepovinna:true,volnePristupna:true/);assert.match(js,/lekce: \[38,39,40,41,42,46\]/);assert.match(js,/volba.mode="bars";volba.answer="keyboard"/);assert.match(js,/zacatek = dvojice\?48/);assert.match(js,/kompaktni = !dvojice&&jenJednaOktava/);assert.match(js,/dotykDvojiceAktivni.delete/);});
