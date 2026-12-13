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
test("Tvorba: bílé klávesy s odrážkou se nezapisují jako enharmonický křížek nebo béčko",()=>{
 assert.deepEqual(api.zapisKlavesy(65,1),{y:65,a:0});
 assert.deepEqual(api.zapisKlavesy(71,-2),{y:71,a:0});
 assert.deepEqual(api.zapisKlavesy(66,1),{y:65,a:1});
});
test("Tvorba: otevření, dotykový zápis, souzvuk, přehrání a návrat do archivu",()=>{
 const store=new Map(),nodes=[],voices=[],stopped=[],timers=new Map();let now=0,id=0,rotations=0;
 function node(tag,attrs={},str=""){const n={tag,attrs:{...attrs},textContent:str,children:[],style:{},dataset:{},events:{},classList:{add(){},remove(){}},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},setAttribute(k,v){this.attrs[k]=String(v)},getAttribute(k){return this.attrs[k]},removeAttribute(k){delete this.attrs[k]},addEventListener(k,f){this.events[k]=f},createSVGPoint(){return {x:0,y:0,matrixTransform(){return this}}},getScreenCTM(){return {inverse(){return {}}}},setPointerCapture(){},closest(){return this}};nodes.push(n);return n;}
 const ctx={document:{createElement:t=>node(t)},window:{TouchEvent:function(){},confirm:()=>true},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},svg:node,kresliJednuNotu:(m,k,y,r)=>{const skupina=node("g"),hlavicka=node("ellipse",{cy:y}),stonek=node("line",{x2:8,y2:y-35});skupina.append(hlavicka,stonek);return {skupina,hlavicka,stonek}},vyskaNoty:(m,k,y,r)=>y+2*r,nazevNoty:String,vytvorZvukovyHlas:(m,d)=>{const h={m,d};voices.push(h);return h},ukonciDrzenyZvuk:(h,d)=>stopped.push([h?.m,d]),podrzPedalovyHlas:(set,h)=>set.add(h),pripravVzorkyKlaviatury(){},otocDotykovouSkladbu(){rotations++},performance:{now:()=>now},setInterval:f=>{timers.set(++id,f);return id},clearInterval:i=>timers.delete(i)};
 const ui=new Function("ctx","with(ctx){"+js+";return LubaTvorba;}")(ctx),host=node("section");ui.otevri(host);assert.equal(rotations,1);
 const find=t=>nodes.find(n=>n.textContent===t&&n.onclick),key=m=>nodes.find(n=>n.dataset.midi===String(m)),kb=nodes.find(n=>n.className==="tvorba-keyboard");
 const press=(m,id)=>{kb.events.touchstart({changedTouches:[{identifier:id,target:key(m)}]});kb.events.touchend({changedTouches:[{identifier:id,target:key(m)}]});};
 press(60,0);press(64,0);find("𝄢").onclick();press(48,0);find("Akord").onclick();press(55,0);press(59,0);find("Další nota ›").onclick();find("𝄽 Pomlka").onclick();
 const saved=JSON.parse(store.get(ui.KLIC))[0];assert.equal(ui.platnaSkladba(saved),true);assert.deepEqual(saved.takty[0][1][1].tony.map(p=>p.y),[55,59]);assert.equal(saved.takty[0][1][2].tony.length,0);
 find("▶ Přehrát").onclick();for(now=0;now<4000;now+=50)for(const f of [...timers.values()])f();
 assert.equal(timers.size,0);assert.deepEqual(voices.slice(5).map(v=>v.m),[60,48,64,55,59]);assert.equal(stopped.length,5);
 assert.equal(voices.slice(0,5).every(v=>v.d===false),true,"dotykovy zapis spousti plny kratky zvuk, nikoli okamzite uvolneny hlas");
 const sheet=nodes.find(n=>n.tag==="svg"&&n.attrs["aria-label"]==="Houslová a basová osnova");
 // Klepnuti na prvni notu bez zmeny ulozenych dat.
 const before=store.get(ui.KLIC);sheet.events.pointerdown({button:0,clientX:130,clientY:55,preventDefault(){}});
 assert.equal(store.get(ui.KLIC),before);
 find("𝅗𝅥").onclick();assert.equal(JSON.parse(store.get(ui.KLIC))[0].takty[0][0][0].d,8);
 press(62,0);assert.equal(JSON.parse(store.get(ui.KLIC))[0].takty[0][0][0].tony[0].y,62);
 find("→").onclick();assert.deepEqual(JSON.parse(store.get(ui.KLIC))[0].takty[0][0].map(n=>n.tony[0].y),[64,62]);
 // Vodorovny pohyb nemeni skladbu ani nezahraje ton; posune rozsah.
 const beforeSwipe=store.get(ui.KLIC),voiceCount=voices.length;
 const move=(type,x)=>kb.events[type]({changedTouches:[{identifier:0,target:key(48),clientX:x,clientY:300}],preventDefault(){},cancelable:true});
 const track=kb.children[0],initial=track.style.transform;
 assert.equal(track.children.length,88);assert.equal(kb.dataset.rangeStart,"48");
 move("touchstart",200);move("touchmove",110);
 assert.equal(track.style.transform===initial,false);assert.equal(track.style.transition,"none");
 move("touchend",80);
 assert.equal(store.get(ui.KLIC),beforeSwipe);assert.equal(voices.length,voiceCount);
 assert.equal(kb.dataset.rangeStart,"60");assert.match(track.style.transition,/180ms/);
 move("touchstart",80);move("touchmove",170);move("touchend",200);
 assert.equal(kb.dataset.rangeStart,"48");
 assert.equal(find("‹8"),undefined);assert.equal(find("8›"),undefined);
 const pauseBefore=store.get(ui.KLIC),countBeforePause=voices.length;
 const pause=find("⏸ Pauza");pause.onclick();assert.equal(pause.textContent,"▶ Zapisovat");
 press(65,0);press(67,0);assert.equal(store.get(ui.KLIC),pauseBefore);assert.deepEqual(voices.slice(countBeforePause).map(v=>v.m),[65,67]);
 sheet.events.pointerdown({button:0,clientX:130,clientY:55,preventDefault(){}});assert.equal(store.get(ui.KLIC),pauseBefore);
 pause.onclick();assert.equal(pause.textContent,"⏸ Pauza");press(65,0);
 assert.equal(JSON.parse(store.get(ui.KLIC))[0].takty[0][0][1].tony[0].y,65);
 find("Moje skladby").onclick();assert.equal(host.children[0].className,"tvorba-library");assert.match(host.children[0].children[1].children[0].textContent,/Moje skladba/);ui.zastav();
});

test("Tvorba: uprava delky zachova akord, nepripustne zmeny nemeni data",()=>{
 const s=api.nova("edit");api.vloz(s,0,0,0,4,{y:60,a:0},true);api.vloz(s,0,0,0,4,{y:64,a:0},true);api.vloz(s,0,0,1,4,{y:67,a:0});
 assert.equal(api.upravDelku(s,0,0,0,8),true);assert.equal(api.upravDelku(s,0,0,0,16),false);
 assert.deepEqual(s.takty[0][0][0],{d:8,tony:[{y:60,a:0},{y:64,a:0}]});
 assert.equal(api.upravTon(s,0,0,0,0,{y:64,a:0}),false);assert.equal(api.upravTon(s,0,0,0,0,{y:62,a:0}),true);
 assert.equal(api.posunNotu(s,0,0,0,1),1);assert.deepEqual(api.plan(s).map(n=>[n.tick,n.m]),[[0,67],[4,62],[4,64]]);
});
test("Tvorba: 88 klaves a krajni rozsahy, stara data zustavaji platna",()=>{
 assert.deepEqual(api.rozsahKlaviatury(48,-1),{od:36,do:59});assert.deepEqual(api.rozsahKlaviatury(21,-1),{od:21,do:47});assert.deepEqual(api.rozsahKlaviatury(84,1),{od:84,do:108});
 const s=api.nova("range");for(const [i,m] of [21,108].entries())assert.equal(api.vloz(s,0,0,i,4,api.zapisKlavesy(m,0)).ok,true);
 assert.equal(api.platnaSkladba(s),true);assert.deepEqual(api.plan(s).map(n=>n.m),[21,108]);
});
test("Tvorba: osnova podle skutecne plochy bez stlaceni do maleho stredu",()=>{
 const bounds=[[-25,73],[-25,73]];
 for(const [w,h] of [[790,220],[350,340],[810,170]]){const g=api.geometrieTvorby(w,h,bounds);assert.ok(Math.abs(g.width/g.height-w/h)<.00001);assert.ok(g.tops[1]>g.tops[0]+4*g.r);assert.ok(g.end<g.width);}
});

test("Diktát: patnáct melodických taktů, postupná obtížnost a platný zápis",()=>{
 for(let l=0;l<3;l++)for(let i=0;i<5;i++){
  const x=api.zadaniDiktatu(l,i);assert.equal(api.platnaSkladba(x),true);assert.equal(api.soucet(x.takty[0][0]),16);
  assert.ok(x.takty[0][0][0].tony.length===1);assert.ok(api.plan(x).every(n=>n.m>=60&&n.m<=69));
  assert.ok(x.takty[0][0].every(n=>(l===0?[4]:l===1?[4,8]:[2,4,8]).includes(n.d)));
  assert.equal(api.vyhodnotDiktat(x,x).ok,true);
 }
});
test("Diktát: rozlišení výšky, délky, chybějících not a pomlk",()=>{
 const x=api.zadaniDiktatu(0,0),y=JSON.parse(JSON.stringify(x));
 y.takty[0][0][1].tony[0].y=65;
 let v=api.vyhodnotDiktat(x,y);assert.equal(v.vyska,3);assert.equal(v.rytmus,4);assert.equal(v.prvni.i,2);assert.equal(v.ok,false);
 y.takty[0][0][1].d=2;v=api.vyhodnotDiktat(x,y);assert.equal(v.rytmus,3);
 y.takty[0][0].pop();v=api.vyhodnotDiktat(x,y);assert.equal(v.n,4);assert.equal(v.ok,false);
 const z=api.zadaniDiktatu(2,2),w=JSON.parse(JSON.stringify(z));w.takty[0][0][1].tony=[{y:60,a:0}];assert.equal(api.vyhodnotDiktat(z,w).ok,false);
 assert.ok(api.DIKTAT_KLIC!==api.KLIC);
});

test("Diktát: dalších 15 úloh, basový klíč, dva takty a souhra",()=>{
 for(let l=3;l<6;l++)for(let i=0;i<5;i++){
  const x=api.zadaniDiktatu(l,i);assert.equal(api.platnaSkladba(x),true);
  assert.equal(x.takty.length,l===4?2:1);
  for(const bar of x.takty)for(let st=0;st<2;st++)assert.equal(api.soucet(bar[st]),l===5||st===(l===3?1:0)?16:0);
  assert.equal(api.vyhodnotDiktat(x,x).ok,true);
  const wrong=JSON.parse(JSON.stringify(x));wrong.takty.at(-1)[l===4?0:1].pop();const v=api.vyhodnotDiktat(x,wrong);
  assert.equal(v.ok,false);assert.equal(v.prvni.bar,l===4?2:1);assert.equal(v.prvni.staff,l===4?0:1);
 }
});
test("Diktát: obě ruce skutečně znějí současně a druhý takt navazuje",()=>{
 const two=api.plan(api.zadaniDiktatu(4,0));assert.equal(two[4].tick,16);
 const both=api.plan(api.zadaniDiktatu(5,0));assert.deepEqual(both.filter(n=>n.tick===0).map(n=>n.m),[60,48]);
 assert.equal(both.find(n=>n.m===48).d,16);
});

test("Diktát: zachování pokroku a průchod basem, dvěma takty a oběma hlasy",()=>{
 const store=new Map(),nodes=[],voices=[],stopped=[],timers=new Map();let now=0,id=0,rotations=0;
 function node(tag,attrs={},str=""){const n={tag,attrs:{...attrs},textContent:str,children:[],style:{},dataset:{},events:{},classList:{add(){},remove(){}},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},setAttribute(k,v){this.attrs[k]=String(v)},getAttribute(k){return this.attrs[k]},removeAttribute(k){delete this.attrs[k]},addEventListener(k,f){this.events[k]=f},createSVGPoint(){return {x:0,y:0,matrixTransform(){return this}}},getScreenCTM(){return {inverse(){return {}}}},setPointerCapture(){},closest(){return this}};nodes.push(n);return n;}
 const ctx={document:{createElement:t=>node(t)},window:{TouchEvent:function(){},confirm:()=>true},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},svg:node,kresliJednuNotu:(m,k,y,r)=>{const skupina=node("g"),hlavicka=node("ellipse",{cy:y}),stonek=node("line",{x2:8,y2:y-35});skupina.append(hlavicka,stonek);return {skupina,hlavicka,stonek}},vyskaNoty:(m,k,y,r)=>y+2*r,nazevNoty:String,vytvorZvukovyHlas:(m,d)=>{const h={m,d};voices.push(h);return h},ukonciDrzenyZvuk:(h,d)=>stopped.push([h?.m,d]),podrzPedalovyHlas:(set,h)=>set.add(h),pripravVzorkyKlaviatury(){},otocDotykovouSkladbu(){rotations++},performance:{now:()=>now},setInterval:f=>{timers.set(++id,f);return id},clearInterval:i=>timers.delete(i)};
 const ui=new Function("ctx","with(ctx){"+js+";return LubaTvorba;}")(ctx),host=node("section");for(let l=0;l<3;l++)for(let i=0;i<5;i++){const p=JSON.parse(store.get("lubapiano-hudebni-diktat-v1")||"[]");p.push(l+"-"+i);store.set("lubapiano-hudebni-diktat-v1",JSON.stringify(p));}ui.otevri(host,"diktat");assert.deepEqual(ui.souhrnDiktatu(),{urovne:6,celkem:30,hotovo:15});assert.equal(ui.odemcenyDiktat(3),true);assert.equal(ui.odemcenyDiktat(4),false);const level=n=>host.children[0].children.filter(x=>x.className==="tvorba-diktat-card")[n].children[0];level(3).onclick();assert.equal(rotations,1);
 const find=t=>nodes.find(n=>n.textContent===t&&n.onclick),key=m=>nodes.find(n=>n.dataset.midi===String(m)),kb=nodes.find(n=>n.className==="tvorba-keyboard");
 const press=(m,id)=>{kb.events.touchstart({changedTouches:[{identifier:id,target:key(m)}]});kb.events.touchend({changedTouches:[{identifier:id,target:key(m)}]});};

 const buttons=()=>host.children[0].children.flatMap(n=>n.children||[]);const click=t=>{const b=buttons().find(n=>n.textContent===t&&n.onclick);assert.ok(b,t);assert.equal(!!b.disabled,false,t);b.onclick();};
 function write(m,d){const k=nodes.findLast(n=>n.dataset.midi===String(m));const kb=nodes.findLast(n=>n.className==="tvorba-keyboard");click(({4:"♩",8:"𝅗𝅥",16:"𝅝",2:"♪"})[d]);kb.events.touchstart({changedTouches:[{identifier:0,target:k}]});kb.events.touchend({changedTouches:[{identifier:0,target:k}]});}
 function fill(levelIndex,task){const x=ui.zadaniDiktatu(levelIndex,task);for(const [bar,voices] of x.takty.entries()){if(bar)click("›");for(const [st,h] of voices.entries()){if(!h.length)continue;if(levelIndex===5)click(st?"𝄢":"𝄞");for(const n of h){if(n.tony.length)write(n.tony[0].y+n.tony[0].a,n.d);else{click(({4:"♩",8:"𝅗𝅥",2:"♪"})[n.d]);click("𝄽 Pomlka");}}}}click("✓ Kontrola");click("Další takt ›");}
 const bassStart=voices.length;click("♪ Poslechnout");for(now=0;now<4300;now+=50)for(const f of [...timers.values()])f();assert.deepEqual(voices.slice(bassStart).map(v=>v.m),[48,50,52,55]);
 for(let j=0;j<5;j++)fill(3,j);assert.equal(ui.hotovoDiktat(3),5);level(4).onclick();
 const twoStart=voices.length;click("♪ Poslechnout");const end=now+8300;for(;now<end;now+=50)for(const f of [...timers.values()])f();assert.deepEqual(voices.slice(twoStart).map(v=>v.m),[60,62,64,67,65,64,62,60]);
 for(let j=0;j<5;j++)fill(4,j);level(5).onclick();
 for(let j=0;j<5;j++)fill(5,j);assert.equal(ui.souhrnDiktatu().hotovo,30);assert.equal(store.has(ui.KLIC),false);ui.zastav();
});
