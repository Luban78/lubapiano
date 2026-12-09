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
 assert.match(z,/ucitel\.insertBefore\(volby,nahledKlaviatury\)/);
 assert.match(z,/if\(!keys.children.length\|\|kompaktni!==rozsah.kompaktni\|\|Number\(keys.dataset.od\)!==rozsah.od\|\|Number\(keys.dataset.konec\)!==rozsah.konec\)postavKlaviaturu/);
});
test("Studovna: osnova využívá skutečnou plochu bez změny geometrie při změně tóniny",()=>{
 const r=fn("rozlozeniOsnovyStupnic"),a=r(800,150),b=r(340,400);
 assert.ok(a.prava-a.leva>680);assert.ok(a.r>=13);assert.equal(b.r,17);
 assert.deepEqual(r(800,150),a);assert.ok(a.popisek<=145);
 const z=fn("vytvorVyukuStupnic").toString();
 assert.match(z,/score\.setAttribute\("viewBox","0 0 "\+sirka\+" "\+vyska\)/);
 assert.match(z,/new ResizeObserver/);
});

test("Studovna: skutečná oktáva všech stupnic na výšku, dvě na šířku",()=>{
 const gen=fn("modelStupnice"),toniny=fn("toninyStudovny"),fit=fn("stupniceProKlaviaturu"),rozsah=fn("rozsahKlaviaturyStupnic");
 const r=a=>rozsah(375,834,a);
 assert.deepEqual(r(fit(gen("C"))),{od:60,konec:72,bilych:8,kompaktni:true});
 assert.deepEqual(r(fit(gen("G"))),{od:67,konec:79,bilych:8,kompaktni:true});
 assert.deepEqual(r(fit(gen("Fis"))),{od:65,konec:79,bilych:9,kompaktni:true});
 assert.equal(rozsah(834,375).bilych,14);
 for(const d of ["dur","prirozena","harmonicka","melodicka"])for(const t of toniny(d!=="dur")){
  const nahoru=fit(gen(t,d)),dolu=fit(gen(t,d,true)),p=r(nahoru);
  assert.deepEqual(p,r(dolu));
  assert.ok(p.bilych===8||p.bilych===9);
  assert.ok([0,2,4,5,7,9,11].includes(p.od%12));
  assert.ok([0,2,4,5,7,9,11].includes(p.konec%12));
  for(const a of [nahoru,dolu]){
   assert.ok(a.every(n=>n.midi>=p.od&&n.midi<=p.konec));
   assert.equal(Math.abs(a[7].midi-a[0].midi),12);
   assert.equal(new Set(a.map(n=>n.midi)).size,8);
  }
 }
 const z=fn("vytvorVyukuStupnic").toString();
 assert.match(z,/hlasy.set\(e.pointerId,hlas\)/);
 assert.match(z,/prijmi\(ton\)/);
 assert.match(z,/uvolniKlavesy\(\);uvolneni.length=0;keys.replaceChildren\(\)/);
 assert.doesNotMatch(z,/tonDotykuStupnice/);
 assert.match(z,/rozsahKlaviaturyStupnic\(window.innerWidth,window.innerHeight,a\)/);
});
test("Studovna: skutečné dotyky G4 a G5 mají různou výšku, klik se neduplikuje",()=>{
 const z=fn("vytvorVyukuStupnic").toString(),start=z.indexOf("  function postavKlaviaturu("),end=z.indexOf("  const uvolniKlavesy=",start);
 const played=[],accepted=[],released=[],preload=[];
 const keys={children:[],dataset:{},replaceChildren(){this.children=[];},append(k){this.children.push(k);}};
 const btn=()=>({dataset:{},style:{},events:{},classList:{add(){},remove(){}},setAttribute(){},append(){},addEventListener(n,fn){this.events[n]=fn;}});
 const postav=new Function("keys","btn","el","BILE","NAZVY","nazevNoty","vytvorZvukovyHlas","ukonciDrzenyZvuk","prijmi","zahraj","pripravVzorkyKlaviatury","let kompaktni=false;const uvolneni=[];const uvolniKlavesy=()=>uvolneni.forEach(fn=>fn());"+z.slice(start,end)+";return postavKlaviaturu;")(keys,btn,()=>({}),new Set([0,2,4,5,7,9,11]),["C","Cis","D","Dis","E","F","Fis","G","Gis","A","B","H"],String,(m)=>{played.push(m);return {m};},h=>released.push(h.m),m=>accepted.push(m),m=>played.push(m),(...p)=>preload.push(p));
 const rozsah=fn("rozsahKlaviaturyStupnic"),gen=fn("modelStupnice");
 postav(rozsah(375,834,gen("G")));
 assert.equal(keys.children.length,13);
 assert.equal(keys.children[0].dataset.midi,"67");assert.equal(keys.children[12].dataset.midi,"79");
 for(const k of [keys.children[0],keys.children[12]]){
  const e={pointerId:1,pointerType:"touch",detail:1};k.events.pointerdown(e);k.events.pointerup(e);k.events.click(e);
 }
 assert.deepEqual(played,[67,79]);assert.deepEqual(accepted,[67,79]);assert.deepEqual(released,[67,79]);assert.deepEqual(preload,[[67,79]]);
 postav(rozsah(375,834,gen("F")));
 assert.equal(keys.children[0].dataset.midi,"65");assert.equal(keys.children[12].dataset.midi,"77");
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
 assert.match(z,/popisekCviceni=\(\)=>"Zkusit"/);
 assert.match(z,/aktivni&&!bezNapovedy&&Number\(k.dataset.midi\)===a\[krok\]\?\.midi/);
 assert.match(z,/bezNapovedy\?"hidden":"visible"/);
 assert.match(z,/bezNapovedy=true;chyba=false;aktivni=true/);
 assert.match(z,/x:naVysku\?1:5/);
 assert.match(z,/x:sirka\/2,y:nadpis/);
 const r=fn("rozlozeniOsnovyStupnicNaVysku"),a=r(340,400);
 assert.equal(a.r,17);assert.equal(a.top,156);assert.ok(a.nadpis<a.top);
 assert.deepEqual(r(340,400),a);
});

test("Studovna: předznamenání a dodatečné posuvky všech tónin",()=>{
 const gen=fn("modelStupnice"),toniny=fn("toninyStudovny"),pred=fn("predznamenaniStupnice"),zapis=fn("zapisNotyStupnice");
 assert.equal(gen("As")[0].midi,68);
 assert.equal(gen("as","prirozena")[0].midi,68);
 assert.deepEqual(pred("Ges","dur").map(p=>p.midi),[71,76,69,74,67,72]);
 assert.deepEqual(pred("G","dur"),[{midi:77,znak:"♯"}]);
 assert.equal(pred("Cis","dur").length,7);
 assert.equal(pred("as","prirozena").length,7);
 for(const d of ["dur","prirozena","harmonicka","melodicka"])for(const t of toniny(d!=="dur"))for(const dolu of [false,true]){
  const a=gen(t,d,dolu),p=pred(t,d),z=a.map(n=>zapis(n,p));
  const pocet=d==="harmonicka"?1:d==="melodicka"&&!dolu?2:0;
  assert.equal(z.filter(n=>n.znak).length,pocet,t+" "+d+" "+dolu);
  assert.deepEqual(z.map(n=>n.midi),a.map(n=>n.midi));
  for(const [i,n] of z.entries()){
   const znak=p.find(x=>x.midi%12===n.zaklad%12)?.znak||null;
   assert.equal(n.znak==="♮"?null:n.znak||znak,a[i].znak);
  }
 }
 assert.equal(zapis(gen("d","harmonicka")[6],pred("d","harmonicka")).znak,"♯");
 assert.equal(zapis(gen("g","harmonicka")[6],pred("g","harmonicka")).znak,"♯");
 assert.equal(zapis(gen("es","harmonicka")[6],pred("es","harmonicka")).znak,"♮");
});
test("Studovna: dynamický učitel, pevné náhledy a vlastní scroll",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8"),z=fn("vytvorVyukuStupnic").toString();
 assert.match(z,/ucitel\.append\(volby,nahledKlaviatury,nahledOsnovy,vyklad,zacni\)/);
 assert.match(z,/vyklad\.scrollTop=0/);
 assert.match(z,/x1:8,x2:prava\+4/);
 assert.doesNotMatch(z,/Rozestupy |Značky jsou zapsané/);
 assert.match(css,/\.scale-teacher \.scale-explanation\{\s*display:block;flex:1 1 0;min-height:0;overflow-y:auto/);
 const gen=fn("modelStupnice"),pred=fn("predznamenaniStupnice"),zapis=fn("zapisNotyStupnice");
 const vyklad=new Function("zapisNotyStupnice","prstokladStupnice","return "+fn("vykladStupnice").toString())(zapis,fn("prstokladStupnice"));
 const d=vyklad("d","harmonicka",false,gen("d","harmonicka"),pred("d","harmonicka"));
 assert.equal(d.nazev,"d moll");assert.match(d.odstavce.join(" "),/sedmý stupeň/);assert.match(d.odstavce.join(" "),/Cis/);
 const g=fn("geometriePredznamenaniStupnice")(340,17,66,325,7);
 assert.ok(g.leva>g.zacatek+6*g.krokZnaku);
 assert.ok(g.krok>20);
});

test("Studovna portrait: vyšší náhled kláves, široké linky a kompaktní předznamenání bez zmenšení not",()=>{
 const g=fn("geometrieStupniceNaVysku"),old=fn("geometriePredznamenaniStupnice");
 for(const sirka of [300,340,375])for(let n=0;n<=7;n++){
  const a=g(sirka,17,n),b=old(sirka,17,66,sirka-15,n);
  assert.equal(a.prava,sirka-2);assert.ok(a.krok>b.krok);
  assert.ok(a.krokZnaku<b.krokZnaku);
  if(n)assert.ok(a.leva>=a.zacatek+(n-1)*a.krokZnaku+13);
  assert.ok(a.leva+7.5*a.krok+9*Math.min(1,a.krok/26)<=a.prava);
 }
 const z=fn("vytvorVyukuStupnic").toString(),css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
 assert.match(z,/nahledNaVysku\?"0 0 340 126":"0 0 340 78"/);
 assert.match(z,/nahledNaVysku\?\(bila\?122:74\):\(bila\?74:45\)/);
 assert.match(z,/x1:1,x2:sirka-1/);
 assert.match(z,/"font-size":r\*4.5/);
 assert.match(z,/naVysku\?geometrieStupniceNaVysku/);
 assert.match(css,/@media \(orientation:portrait\)\{\s*\.scale-teacher \.scale-teacher-piano\{width:100%;height:clamp\(88px,18dvh,145px\)/);
});

test("Studovna landscape: skutečná šířka klíče, předznamenání bez překrytí a linky až k okraji",()=>{
 const g=fn("geometrieTreninkuStupnic"),old=fn("geometriePredznamenaniStupnice"),portrait=fn("geometrieStupniceNaVysku");
 for(const [w,r,okraj] of [[300,17,48],[340,17,50],[375,17,54],[700,14,50],[800,17,62],[1200,17,62]])for(let n=0;n<=7;n++){
  const p=w<500?portrait(w,r,n):old(w,r,100,w-15,n),a=g(w,r,n,p,okraj);
  assert.equal(a.prava,w-1);assert.ok(a.zacatek>okraj+8);
  assert.ok(a.leva>=p.leva);
  if(n)assert.ok(a.leva>=a.zacatek+(n-1)*a.krokZnaku+13);
  assert.ok(a.krok>15);
  assert.ok(a.leva+7.5*a.krok+12*Math.min(1,a.krok/34)<=a.prava);
 }
 const z=fn("vytvorVyukuStupnic").toString();
 assert.match(z,/klic.getBBox\(\)/);
 assert.match(z,/geometrieTreninkuStupnic\(sirka,r,pred.length,puvodni,pravyOkrajKlice\)/);
 assert.match(z,/x1:1,x2:sirka-1/);
 assert.match(z,/else score.append\(svg\("text",\{x:8,y:16/);
});
test("Studovna landscape: ovládání nahoře, název nad osnovou a stejný pokus bez nápovědy",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8"),p=css.split("/* 0.1.8.153")[1],z=fn("vytvorVyukuStupnic").toString();
 assert.match(p,/@media \(orientation:landscape\)/);
 assert.match(p,/grid-template-rows:44px/);
 assert.match(p,/scale-training-header>strong\{display:none/);
 assert.match(p,/scale-options\{grid-column:1;grid-row:1/);
 assert.match(p,/scale-actions\{grid-column:2;grid-row:1/);
 assert.match(p,/data-idle="true"\]\{visibility:hidden/);
 assert.match(p,/width:calc\(100% \+ 16px\);margin-inline:-8px/);
 assert.match(z,/cvic=btn\("Zkusit"/);
 assert.match(z,/bezNapovedy=true;chyba=false;aktivni=true/);
 assert.doesNotMatch(z,/Hrát s nápovědou/);
});

test("Studovna: doporučený prstoklad pravé ruky všech tónin a směrů",()=>{
 const prsty=fn("prstokladStupnice"),gen=fn("modelStupnice"),toniny=fn("toninyStudovny"),bile=new Set([0,2,4,5,7,9,11]);
 assert.deepEqual(prsty("C","dur"),[1,2,3,1,2,3,4,5]);
 assert.deepEqual(prsty("F","dur"),[1,2,3,4,1,2,3,4]);
 assert.deepEqual(prsty("Fis","dur"),[2,3,4,1,2,3,1,2]);
 assert.deepEqual(prsty("Ges","dur"),prsty("Fis","dur"));
 assert.deepEqual(prsty("cis","harmonicka"),[3,4,1,2,3,1,2,3]);
 assert.deepEqual(prsty("cis","melodicka"),[2,3,1,2,3,4,1,2]);
 assert.deepEqual(prsty("fis","melodicka",true),prsty("fis","prirozena").reverse());
 for(const d of ["dur","prirozena","harmonicka","melodicka"])for(const t of toniny(d!=="dur"))for(const dolu of [false,true]){
  const p=prsty(t,d,dolu),a=gen(t,d,dolu);
  assert.equal(p.length,8,t+" "+d);
  assert.ok(p.every(n=>Number.isInteger(n)&&n>=1&&n<=5));
  assert.ok(p.every((n,i)=>n!==1||bile.has(a[i].midi%12)),t+" "+d+" palec");
  if(dolu)assert.deepEqual(p,prsty(t,d==="melodicka"?"prirozena":d).reverse());
 }
});
test("Studovna: čitelné popisky a prstoklad bez kolize, klaviatura beze změny",()=>{
 const g=fn("rozlozeniPopiskuStupnic"),gen=fn("modelStupnice"),toniny=fn("toninyStudovny"),fit=fn("stupniceProKlaviaturu");
 const vyskaNoty=new Function("NAZVY","PRIROZENE","return "+fn("vyskaNoty").toString())(["C","Cis","D","Dis","E","F","Fis","G","Gis","A","B","H"],["C","D","E","F","G","A","H"]);
 for(const [w,h,p] of [[340,320,true],[340,400,true],[780,150,false],[780,165,false],[1200,220,false]]){
  const b=fn(p?"rozlozeniOsnovyStupnicNaVysku":"rozlozeniOsnovyStupnic")(w,h);
  for(const d of ["dur","prirozena","harmonicka","melodicka"])for(const t of toniny(d!=="dur")){
   const ys=fit(gen(t,d)).map(n=>vyskaNoty(n.zaklad,"treble",b.top,b.r));
   const a=g(b.top,b.r,h,b.popisek,p,ys);
   assert.ok(a.popisek<=h-(p?20:5));
   assert.ok(a.prstoklad<=h-5);
   for(const y of ys){
    const spod=y>=b.top+2*b.r?y+8:y+4+Math.max(34,b.r*2.9);
    assert.ok(a.popisek-(spod-a.posun)>=14-1e-8);
   }
   assert.ok(a.posun>=(p?0:3));
  }
 }
 const z=fn("vytvorVyukuStupnic").toString();
 assert.match(z,/xPopisku=naVysku\?x:x-5,xPrstokladu=naVysku\?x:x\+n.nazev.length/);
 assert.match(z,/n.popisek.setAttribute\("visibility",bezNapovedy\?"hidden":"visible"\)/);
 assert.match(z,/n.prstoklad.setAttribute\("fill",barva\)/);
 assert.match(z,/score.append\(q.skupina,popisek,prstoklad\)/);
});

test("Studovna: na šířku učitel ve dvou sloupcích, náhledy a výklad bez scrollování celé obrazovky",()=>{
 const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8"),z=fn("vytvorVyukuStupnic").toString();
 const p=css.split("/* 0.1.8.155")[1];
 assert.match(p,/@media \(orientation:landscape\)/);
 assert.doesNotMatch(p,/orientation:portrait|\.scale-training/);
 assert.match(p,/\.scales-panel:not\(\.scale-playing\) \.scale-teacher\{\s*display:grid;grid-template-columns:minmax\(0,52fr\) minmax\(0,48fr\)/);
 assert.match(p,/grid-template-rows:46px minmax\(0,0\.45fr\) minmax\(0,0\.55fr\) 44px/);
 assert.match(p,/\.scale-options\{\s*grid-column:1\/-1;grid-row:1/);
 assert.match(p,/\.scale-teacher-piano\{\s*grid-column:1;grid-row:2;display:block;width:100%;height:100%/);
 assert.match(p,/\.scale-teacher-score\{\s*grid-column:1;grid-row:3\/5;display:block;width:100%;height:100%/);
 assert.match(p,/\.scale-explanation\{\s*grid-column:2;grid-row:2\/4;min-height:0;min-width:0;\s*overflow-y:auto/);
 assert.match(p,/> \.primary-button\{\s*grid-column:2;grid-row:4/);
 assert.match(z,/ucitel\.append\(volby,nahledKlaviatury,nahledOsnovy,vyklad,zacni\)/);
});

test("Akordy: všechny dur a moll trojzvuky, dva obraty a rozklad v basovém rozsahu",()=>{
 const gen=fn("modelAkordu"),model=fn("modelStupnice"),toniny=fn("toninyStudovny"),rozklad=fn("rozkladAkordu"),range=fn("rozsahAkordoveKlaviatury");
 for(const druh of ["dur","prirozena"])for(const t of toniny(druh!=="dur")){
  const a=gen(t,druh,0,model);assert.deepEqual(a.slice(1).map((n,i)=>n.midi-a[i].midi),druh==="dur"?[4,3]:[3,4]);
  for(const obrat of [0,1,2]){
   const b=gen(t,druh,obrat,model),r=rozklad(b);
   assert.deepEqual(b.map(n=>n.midi%12).sort((a,b)=>a-b),a.map(n=>n.midi%12).sort((a,b)=>a-b));
   assert.equal(b[0].midi%12,a[obrat].midi%12);assert.ok(b.every(n=>n.midi>=36&&n.midi<=65&&Math.abs(n.midi-n.zaklad)<=2));
   assert.deepEqual(r.map(n=>n.midi),[b[0].midi,b[1].midi,b[2].midi,b[1].midi]);
   for(const [w,h] of [[375,834],[834,375]]){const k=range(w,h,r);assert.ok(r.every(n=>n.midi>=k.od&&n.midi<=k.konec));assert.ok(k.bilych>=7&&k.bilych<=14);}
  }
 }
 assert.deepEqual(gen("C","dur",0,model).map(n=>n.midi),[48,52,55]);
 assert.deepEqual(gen("c","prirozena",0,model).map(n=>n.nazev),["C","Es","G"]);
});
test("Akordy: stejný učitel a trénink, basový klíč, oddělený poslech a MIDI",()=>{
 const z=fn("vytvorVyukuStupnic").toString();
 assert.match(z,/akordy&&nast.ruka==="leva"\?"bass":"treble"/);
 assert.match(z,/rozkladAkordu\(akord\(\)\)/);
 assert.match(z,/Poslechnout souzvuk/);assert.match(z,/Poslechnout rozklad/);
 assert.match(z,/box.prijmiMidiStudovny/);
 assert.match(js,/\{id:"akordy",nazev:"Akordy"[^}]*studovna:true/);
 assert.match(js,/if\(k\.studovna\)\{zobrazObrazovku\("scales",k\.id\);return;\}/);
 assert.match(js,/firstElementChild\.prijmiMidiStudovny\(cislo\)/);
});

test("Akordy: pravá i levá ruka, skutečná výška a doporučený prstoklad",()=>{
 const gen=fn("modelAkordu"),model=fn("modelStupnice"),toniny=fn("toninyStudovny"),prsty=fn("prstokladAkordu"),range=fn("rozsahAkordoveKlaviatury");
 for(const druh of ["dur","prirozena"])for(const t of toniny(druh!=="dur"))for(const o of [0,1,2]){
  const l=gen(t,druh,o,model,"leva"),p=gen(t,druh,o,model,"prava");
  assert.deepEqual(p.map(n=>n.midi%12),l.map(n=>n.midi%12));
  assert.ok(p.every(n=>n.midi>=60&&n.midi<=83));assert.ok(l.every(n=>n.midi>=36&&n.midi<=65));
  for(const a of [l,p])for(const [w,h] of [[375,834],[834,375]]){const r=range(w,h,a);assert.ok(a.every(n=>n.midi>=r.od&&n.midi<=r.konec));}
 }
 assert.deepEqual(gen("C","dur",0,model,"prava").map(n=>n.midi),[60,64,67]);
 assert.deepEqual(prsty("prava",1),[1,2,5,2]);assert.deepEqual(prsty("leva",2),[5,2,1,2]);
 const z=fn("vytvorVyukuStupnic").toString();
 assert.match(z,/vytvorVolbu\("ruka","Ruka"/);
 const nahled=z.slice(z.indexOf("function kresliNahledUcitel"),z.indexOf("function kresliOsnovuStupnic"));
 const hra=z.slice(z.indexOf("function kresliOsnovuStupnic"),z.indexOf("function postavKlaviaturu"));
 assert.match(nahled,/vykresliSlozenyAkord\(akord\(\),top,r,klicNot\)/);
 assert.match(nahled,/kresliJednuNotu\(n.midi,"treble",top,r,true,zapisNotyStupnice/);
 assert.match(hra,/vyskaNoty\(n.zaklad,klicNot,puvodniTop,r\)/);
 assert.match(hra,/kresliJednuNotu\(n.midi,klicNot,top,r,true,zapisNotyStupnice/);
});

test("Učitel: enharmonie ukazuje skutečně stejné klávesy a obraty zvoleného akordu",()=>{
 const gen=fn("modelAkordu"),model=fn("modelStupnice"),e=fn("vykladEnharmonie"),o=fn("vykladObratuAkordu");
 const ces=gen("Ces","dur",0,model,"prava");
 const h=gen("H","dur",0,model,"prava");
 assert.deepEqual(ces.map(n=>n.midi%12),h.map(n=>n.midi%12));
 const vyklad=e(ces);
 assert.match(vyklad,/Ces = H/);assert.match(vyklad,/Es = Dis/);assert.match(vyklad,/Ges = Fis/);
 for(const druh of ["dur","prirozena"])for(const t of fn("toninyStudovny")(druh!=="dur")){
  const a=gen(t,druh,0,model,"prava");
  for(const i of [0,1,2]){
   const b=gen(t,druh,i,model,"prava");
   assert.ok(o(a,i).includes("Právě hraješ: "+["Základní poloha","1. obrat","2. obrat"][i]+" "+b.map(n=>n.nazev).join(" – ")));
  }
 }
 assert.match(fn("vykladStupnice").toString(),/vykladEnharmonie\(noty\)/);
 assert.match(fn("vytvorVyukuStupnic").toString(),/vykladEnharmonie\(akord\(\)\)/);
});
