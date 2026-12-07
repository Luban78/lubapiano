import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const fn=n=>{const i=js.indexOf("function "+n+"(");return new Function("return ("+js.slice(i,js.indexOf("\n}",i)+2)+")")();};
test("Studovna: všechny běžné zápisy dur/moll, správné půltóny a diatonický pravopis",()=>{
 const gen=fn("modelStupnice"),keys=fn("toninyStudovny");
 for(const [d,pattern] of [["dur",[2,2,1,2,2,2,1]],["prirozena",[2,1,2,2,1,2,2]],["harmonicka",[2,1,2,2,1,3,1]],["melodicka",[2,1,2,2,2,2,1]]]){
 const t=keys(d!=="dur");assert.equal(t.length,15);
 for(const k of t){const a=gen(k,d);assert.equal(a.length,8);assert.deepEqual(a.slice(1).map((n,i)=>n.midi-a[i].midi),pattern);assert.ok(a.every(n=>Math.abs(n.midi-n.zaklad)<=2));assert.equal(a[7].nazev,a[0].nazev);const b=gen(k,d,true);assert.equal(b[0].midi-b[7].midi,12);if(d==="melodicka")assert.deepEqual(b.slice(1).map((n,i)=>b[i].midi-n.midi),[2,2,1,2,2,1,2]);}
 }
 assert.deepEqual(gen("C").map(n=>n.nazev),["C","D","E","F","G","A","H","C"]);
 assert.deepEqual(gen("F").map(n=>n.nazev),["F","G","A","B","C","D","E","F"]);
 assert.deepEqual(gen("fis","harmonicka").map(n=>n.nazev),["Fis","Gis","A","H","Cis","D","Eis","Fis"]);
 assert.match(js,/volnePristupna:true/);
});
test("Zvuk: diagnostika zachovává samostatné hlasy, dobu puštění a typ zdroje",()=>{
 const rows=[],map=new Map();const ctx={state:"running",currentTime:1};
 const f=new Function("debugZvukHlasy","zapisDebug","performance","zvukovyKontext","let debugZvukId=0;return "+fn("debugZvuk").toString())(map,(...a)=>rows.push(a),{now:()=>1000},ctx);
 const a={ctx,vzorek:true},b={ctx,vzorek:true};f("START",a,36);f("START",b,36);f("PUŠTĚNÍ",a,null);f("KONEC",a,36);
 assert.equal(map.size,1);assert.match(rows[1][1],/stejné=2/);assert.match(rows[2][1],/midi=36/);assert.match(rows[2][1],/zdroj=vzorek/);
});

test("Studovna: oddělený učitel, vlastní nabídky, pevný trénink a návrat",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
 const zdroj=fn("vytvorVyukuStupnic").toString();
 assert.doesNotMatch(zdroj,/el\("select"\)/);
 assert.match(zdroj,/ucitel\.hidden=true;hra\.hidden=false/);
 assert.match(zdroj,/hra\.hidden=true;ucitel\.hidden=false/);
 assert.match(zdroj,/input\.append\(keys\)/);
 assert.match(zdroj,/virtual-keyboard scale-piano/);
 assert.match(zdroj,/karta\.append\(hlavicka,holder\)/);
 assert.match(css,/\.scale-training \.virtual-keyboard\{height:clamp\(110px,37dvh,240px\)/);
 assert.match(css,/\.scale-training \.scale-sheet-holder\{position:relative;flex:1 1 0;min-height:0;/);
 const back=fn("jdiZpet");
 const nav=[];let trening=true;
 const env={ui:{settingsOverlay:{hidden:true},scalesPanel:{firstElementChild:{zpetZeTreninku(){const a=trening;trening=false;return a;}}}},aktualniObrazovka:"scales",zobrazObrazovku:x=>nav.push(x)};
 const z=new Function("env","with(env){return "+back.toString()+";}")(env);
 z();assert.deepEqual(nav,[]);z();assert.deepEqual(nav,["academy"]);
});

test("Studovna: dvě pevné oktávy obsáhnou každou tóninu a směr",()=>{
 const gen=fn("modelStupnice"),toniny=fn("toninyStudovny"),fit=fn("stupniceProKlaviaturu");
 for(const d of ["dur","prirozena","harmonicka","melodicka"])for(const t of toniny(d!=="dur"))for(const dolu of [false,true]){
  const a=gen(t,d,dolu),b=fit(a);assert.ok(b.every(n=>n.midi>=60&&n.midi<=83));
  assert.deepEqual(b.map(n=>n.midi-n.zaklad),a.map(n=>n.midi-n.zaklad));
 }
 const z=fn("vytvorVyukuStupnic").toString();
 assert.deepEqual(fn("rozsahKlaviaturyStupnic")(834,375),{od:60,konec:83,bilych:14,kompaktni:false});
 assert.match(z,/w=100\/bilych/);
 assert.match(z,/hlavicka\.insertBefore\(volby,actions\)/);
 assert.match(z,/ucitel\.insertBefore\(volby,popis\)/);
 assert.match(z,/if\(!keys.children.length\|\|kompaktni!==rozsah.kompaktni\)postavKlaviaturu/);
});
test("Studovna: osnova využívá skutečnou plochu bez změny geometrie při změně tóniny",()=>{
 const r=fn("rozlozeniOsnovyStupnic"),a=r(800,150),b=r(340,400);
 assert.ok(a.prava-a.leva>680);assert.ok(a.r>=13);assert.equal(b.r,17);
 assert.deepEqual(r(800,150),a);assert.ok(a.popisek<=145);
 const z=fn("vytvorVyukuStupnic").toString();
 assert.match(z,/score\.setAttribute\("viewBox","0 0 "\+sirka\+" "\+vyska\)/);
 assert.match(z,/new ResizeObserver/);
});

test("Studovna: na výšku jedna oktáva, správná výška všech tónů a při otočení dvě",()=>{
 const gen=fn("modelStupnice"),toniny=fn("toninyStudovny"),fit=fn("stupniceProKlaviaturu"),rozsah=fn("rozsahKlaviaturyStupnic"),dotyk=fn("tonDotykuStupnice");
 assert.deepEqual(rozsah(375,834),{od:60,konec:71,bilych:7,kompaktni:true});
 assert.equal(rozsah(834,375).bilych,14);
 for(const d of ["dur","prirozena","harmonicka","melodicka"])for(const t of toniny(d!=="dur"))for(const dolu of [false,true])for(const n of fit(gen(t,d,dolu))){
  const k=60+n.midi%12;assert.equal(dotyk(k,n.midi,true),n.midi);
  assert.equal(dotyk(k,n.midi,false),k);
  const spatne=60+(n.midi+1)%12;assert.equal(dotyk(spatne,n.midi,true),spatne);
 }
 assert.equal(dotyk(60,null,true),60);
 const z=fn("vytvorVyukuStupnic").toString();
 assert.match(z,/hlasy.set\(e.pointerId,hlas\)/);
 assert.match(z,/prijmi\(ton\)/);
 assert.match(z,/uvolniKlavesy\(\);uvolneni.length=0;keys.replaceChildren\(\)/);
});
test("Studovna: skrytá horní navigace na šířku bez přepočtu plochy při otevření",()=>{
 const landscape=fn("jeSoustredeniStupnic"),css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8"),z=fn("vytvorVyukuStupnic").toString();
 assert.equal(landscape(834,375),true);assert.equal(landscape(375,834),false);assert.equal(landscape(1200,800),false);
 assert.match(css,/\.app-shell\[data-screen="scales"\]:has\(\.scales-panel.scale-playing\) \.topbar\{\s*display:none;position:absolute/);
 assert.match(css,/scale-menu-open:has\(\.scales-panel.scale-playing\) \.topbar\{display:flex;/);
 assert.match(z,/menu.onclick=\(\)=>nastavMenuStupnic/);
 assert.match(z,/holder.append\(score,menu\)/);
 assert.match(z,/box.zavriMenuStupnic=\(\)=>nastavMenuStupnic\(false\)/);
 assert.match(js,/aktualniObrazovka==="scales"\)\{\s*if\(!otevrit&&obnovitHru\)ui.scalesPanel\?\.firstElementChild\?\.zavriMenuStupnic/);
});

test("Studovna portrait: pevné pořadí, nadpis, obrysy a pokus bez nápovědy",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8"),z=fn("vytvorVyukuStupnic").toString();
 const p=css.split("/* 0.1.8.149")[1];
 assert.match(p,/@media \(orientation:portrait\)/);
 assert.match(p,/grid-template-rows:46px minmax\(0,1fr\) 24px 44px/);
 assert.match(p,/scale-sheet-holder\{grid-column:1;grid-row:2/);
 assert.match(p,/scale-actions\{\s*grid-column:1;grid-row:4/);
 assert.match(p,/data-idle="true"\]\{visibility:hidden/);
 assert.match(p,/scale-choice-options .segment\{\s*border:1px solid/);
 assert.match(z,/kompaktni\?"Zkusit":"Hrát s nápovědou"/);
 assert.match(z,/aktivni&&!bezNapovedy&&tonDotykuStupnice/);
 assert.match(z,/bezNapovedy\?"hidden":"visible"/);
 assert.match(z,/bezNapovedy=kompaktni/);
 assert.match(z,/x:naVysku\?12:15/);
 assert.match(z,/x:sirka\/2,y:nadpis/);
 const r=fn("rozlozeniOsnovyStupnicNaVysku"),a=r(340,400);
 assert.equal(a.r,17);assert.equal(a.top,156);assert.ok(a.nadpis<a.top);
 assert.deepEqual(r(340,400),a);
});
