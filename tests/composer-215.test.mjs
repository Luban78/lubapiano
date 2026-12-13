import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/tvorba.js",import.meta.url),"utf8");
const api=new Function(js+";return LubaTvorba;")();
test("Tvorba: dva nezávislé hlasy, kontrola délky, akord a pomlka",()=>{
 const s=api.nova("test");assert.equal(api.platnaSkladba(s),true);
 assert.deepEqual(api.vloz(s,0,0,0,4,{y:60,a:0}),{ok:true,index:1});
 assert.equal(api.vloz(s,0,0,0,4,{y:64,a:0},true).ok,true);
 assert.equal(api.vloz(s,0,0,0,4,{y:64,a:0},true).ok,false);
 assert.equal(api.vloz(s,0,1,0,16,{y:48,a:0}).ok,true);
 assert.equal(api.vloz(s,0,0,1,12,null).ok,true);
 assert.equal(api.vloz(s,0,0,2,1,{y:67,a:0}).ok,false);
 assert.equal(api.kontrola(s).length,0);assert.equal(api.zmenTakt(s,3),false);
 assert.deepEqual(api.plan(s).map(x=>[x.tick,x.d,x.m]),[[0,4,60],[0,4,64],[0,16,48]]);
});
test("Tvorba: posuvky, odrážky a platnost jen v daném taktu a oktávě",()=>{
 const s=api.nova("test");s.fifths=1;assert.equal(api.predznamenani(65,1),1);assert.equal(api.predznamenani(65,0),0);
 assert.deepEqual(api.zapisKlavesy(66,1),{y:65,a:1});assert.deepEqual(api.zapisKlavesy(70,-2),{y:71,a:-1});
 api.vloz(s,0,0,0,4,{y:65,a:0});assert.equal(api.zmenyPred(s.takty[0][0],1,65,1),0);assert.equal(api.zmenyPred(s.takty[0][0],1,77,1),1);
});
test("Tvorba: offline archiv oddělený od výuky, selhání a nečitelná data",()=>{
 const data=new Map(),store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},s=api.nova("test");
 api.vloz(s,0,0,0,3,{y:60,a:0});assert.equal(api.uloz(store,[s]),true);assert.deepEqual(api.nacti(store),{skladby:[s],zapis:true});
 data.set(api.KLIC,"broken");assert.equal(api.nacti(store).zapis,false);
 assert.equal(api.uloz({setItem(){throw Error("quota")}},[s]),false);
});
test("Tvorba: neúplné takty zachovávají čas dalšího taktu a validaci",()=>{
 const s=api.nova("test");s.doby=3;api.vloz(s,0,0,0,2,{y:60,a:0});s.takty.push([[],[]]);api.vloz(s,1,1,0,6,{y:48,a:0});
 assert.deepEqual(api.plan(s).map(n=>n.tick),[0,12]);assert.equal(api.kontrola(s).length,4);assert.equal(api.platnaSkladba(s),true);s.takty[1][1][0].d=16;assert.equal(api.platnaSkladba(s),false);
});
test("Tvorba: obě vstupní dlaždice, samostatná navigace a offline skript",()=>{
 const read=p=>readFileSync(new URL("../dist/"+p,import.meta.url),"utf8"),html=read("index.html"),app=read("app.js"),sw=read("sw.js");
 assert.match(html,/id="homeComposer"/);assert.match(html,/id="homeCompositions"/);assert.match(html,/tvorba\.js\?v=/);
 assert.match(app,/LubaTvorba\.otevri/);assert.match(sw,/"\.\/tvorba\.js"/);
});