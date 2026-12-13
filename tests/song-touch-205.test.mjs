import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Menuet: 32 taktů, jedna melodie, každá nota v C4–H5",()=>{const t=fn("mobilniMenuet")();assert.equal(t.length,32);for(const m of t){assert.equal(m.notes.reduce((s,n)=>s+n.d,0),12);assert.ok(m.notes.every(n=>n.m>=60&&n.m<=83&&n.s===0));assert.ok(m.events.every(e=>e.notes.length===1));}assert.deepEqual(t[0].notes.map(n=>n.m),[74,67,69,71,72]);});
test("Dotykový Menuet: 24 kláves a průchod kompletní melodií",()=>{const nodes=[],node=tag=>({tag,children:[],textContent:"",style:{},classList:{remove(){},toggle(){},add(){}},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},setAttribute(){},addEventListener(){},clientWidth:0,clientHeight:0});const ctx={document:{createElement:t=>{const n=node(t);nodes.push(n);return n;}},svg:node,performance:{now:()=>0},clearInterval(){},setInterval(){return 1},nazevNoty:m=>String(m),zahrajKlikRytmu(){}};const data=fn("mobilniMenuetDveOsnovy",{mobilniMenuet:fn("mobilniMenuet")})();const box=fn("vytvorStudovnuBach",ctx)(data,true);assert.equal(nodes.filter(n=>n.className?.startsWith("piano-key ")).length,24);nodes.find(n=>n.textContent==="Začít cvičení").onclick();for(const m of data)for(const e of m.events)for(const n of e.notes)box.prijmiMidiStudovny(n.m);assert.match(nodes.find(n=>n.className==="feedback").textContent,/Hotovo.*100 %/);});
test("Moonlight: neviditelná posuvka má připomínku i v dalším taktu",()=>{const node=(tag,attr={},text="")=>({tag,attr,text,children:[],append(...v){this.children.push(...v)},replaceChildren(){this.children=[]}});const render=fn("kresliMoonlight",{svg:node,vyskaNoty:(m,k,y,r)=>y+2*r}),score=node("g"),note={id:1,t:0,d:1,s:0,v:1,k:"quarter",c:"G",y:60,m:60};const m={notes:[note],dirs:[]};render(score,m,0,{r:12,vrch:{treble:30,bass:150},gap:55},new Map(),null);assert.ok(score.children.some(n=>n.children.some(v=>v.text==="(♮)")));render(score,{notes:[{...note,m:61}],dirs:[]},1,{r:12,vrch:{treble:30,bass:150},gap:55,previous:m},new Map(),null);assert.ok(score.children.some(n=>n.children.some(v=>v.text==="(♯)")));});

test("Menuet na dvě osnovy: zachovává melodii o oktávu níž, basy, pomlky a hratelné souzvuky",()=>{
 const original=fn("mobilniMenuet")(),data=fn("mobilniMenuetDveOsnovy",{mobilniMenuet:()=>original})();
 assert.equal(data.length,32);let chords=0;
 for(const [i,m] of data.entries()){
  const notes=m.notes.filter(n=>!n.rest);assert.ok(notes.every(n=>n.m>=48&&n.m<=71));
  for(const n of original[i].notes){const v=notes.find(x=>x.id===n.id);assert.equal(v.m,n.m-12);assert.equal(v.t,n.t);assert.equal(v.d,n.d);}
  for(const staff of [0,1]){const ns=m.notes.filter(n=>n.s===staff).sort((a,b)=>a.t-b.t);let end=0;for(const n of ns){assert.equal(n.t,end);end+=n.d;}assert.equal(end,12);}
  for(const e of m.events){assert.equal(e.notes.length,new Set(e.notes.map(n=>n.m)).size);if(e.notes.length>1)chords++;}
 }
 assert.ok(chords>0);assert.deepEqual(data[0].events[0].notes.map(n=>n.m),[62,55]);
});
test("Dotykové skladby: dvě osnovy se vejdou i do malé výšky",()=>{
 const f=fn("rozvrhDotykoveSkladby");
 for(const [w,h] of [[810,120],[810,170],[350,340]]){const g=f(w,h);assert.ok(g.vrch.treble>0);assert.ok(g.vrch.bass>g.vrch.treble+4*g.r);assert.ok(g.vrch.bass+4*g.r<h);assert.ok(g.caraX<w);}
});
test("Dotykové skladby: nastavení místo náhledu; pauza a pokračování bez ztráty souzvuku",()=>{
 const t=touchFixture(),{box,get,nodes}=t,toolbar=nodes.find(n=>n.className==="song-toolbar"),card=nodes.find(n=>n.className==="score-card"),actions=nodes.find(n=>n.className==="play-actions"),heading=nodes.find(n=>n.className==="practice-heading"),tap=nodes.find(n=>n.className==="song-score-tap");
 assert.equal(toolbar.hidden,false);assert.equal(card.hidden,true);get("Začít cvičení").onclick();assert.equal(toolbar.hidden,true);assert.equal(card.hidden,false);assert.equal(actions.hidden,true);assert.equal(heading.hidden,true);assert.equal(tap.hidden,false);
 box.prijmiMidiStudovny(62);tap.onclick();assert.equal(actions.hidden,false);assert.equal(tap.hidden,true);assert.equal(toolbar.hidden,false);assert.equal(card.hidden,true);box.prijmiMidiStudovny(55);get("Pokračovat").onclick();assert.equal(actions.hidden,true);box.prijmiMidiStudovny(55);assert.match(t.status.textContent,/Správně/);box.ukonciStudovnu();assert.equal(toolbar.hidden,false);assert.equal(card.hidden,true);
});
function touchFixture(){
 const nodes=[],voices=[],stopped=[],releases=[],logs=[],warm=[];let now=0;
 const node=tag=>({tag,children:[],textContent:"",style:{},hidden:false,attrs:{},events:{},active:new Set(),classList:{remove(){},toggle(){},add(){}},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.events[k]=f},clientWidth:0,clientHeight:0});
 const ctx={window:{TouchEvent:function(){}},document:{createElement:t=>{const n=node(t);nodes.push(n);n.classList.add=k=>n.active.add(k);n.classList.remove=k=>n.active.delete(k);return n;}},svg:node,performance:{now:()=>now},clearInterval(){},setInterval(){return 1},nazevNoty:m=>String(m),zahrajKlikRytmu(){},vytvorZvukovyHlas:m=>{const v={m,vzorek:true};voices.push(v);return v;},ukonciDrzenyZvuk:(v,exact)=>{stopped.push(v);releases.push(exact)},zapisDebug:(type,msg)=>logs.push(type+" "+msg),pripravVzorkyKlaviatury:(a,b)=>warm.push([a,b])};
 ctx.podrzPedalovyHlas=fn("podrzPedalovyHlas",ctx);
 const box=fn("vytvorStudovnuBach",ctx)(fn("mobilniMenuetDveOsnovy",{mobilniMenuet:fn("mobilniMenuet")})(),true);
 return {box,nodes,voices,stopped,releases,logs,warm,time:t=>{now=t},keyboard:nodes.find(n=>n.className==="song-touch-keyboard"),get:t=>nodes.find(n=>n.textContent===t),status:nodes.find(n=>n.className==="feedback"),key:m=>nodes.find(n=>n.attrs["data-midi"]===String(m))};
}
test("Dotykové souzvuky: dva současné prsty, nezávislé uvolnění, žádný duplicitní pointer/click",()=>{
 for(const order of [[62,55],[55,62]]){
  const t=touchFixture();t.get("Začít cvičení").onclick();const a=t.key(order[0]),b=t.key(order[1]);
  const event=(id,key,type="touchstart")=>({type,cancelable:true,preventDefault(){},changedTouches:[{identifier:id,target:key}]});
  a.events.pointerdown({pointerType:"touch",pointerId:1,preventDefault(){}});t.keyboard.events.touchstart(event(1,a));assert.match(t.status.textContent,/zbývá 1/);
  b.events.pointerdown({pointerType:"touch",pointerId:2,preventDefault(){}});t.keyboard.events.touchstart(event(2,b));assert.match(t.status.textContent,/Správně/);
  assert.equal(t.voices.length,2);assert.ok(a.active.has("active")&&b.active.has("active"));
  t.keyboard.events.touchend(event(1,a,"touchend"));assert.equal(t.stopped.length,1);assert.equal(t.stopped[0].m,order[0]);assert.ok(!a.active.has("active")&&b.active.has("active"));
  t.keyboard.events.touchcancel(event(2,b,"touchcancel"));assert.equal(t.stopped.length,2);assert.ok(!b.active.has("active"));
  a.events.click({detail:1,sourceCapabilities:{firesTouchEvents:true}});b.events.click({detail:1});assert.equal(t.voices.length,2);assert.match(t.status.textContent,/Správně/);
  t.box.prijmiMidiStudovny(55);assert.match(t.status.textContent,/Správně/);
 }
});
test("Dotykové noty používají skutečnou společnou kresbu z lekcí",()=>{
 const node=(tag,attrs={},text="")=>({tag,attrs:{...attrs},text,children:[],append(...v){this.children.push(...v)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},removeAttribute(k){delete this.attrs[k]}});
 const ctx={svg:node,vyskaNoty:(m,k,y,r)=>y+2*r};const shared=fn("kresliJednuNotu",ctx);
 let calls=0;const render=fn("kresliMoonlight",{...ctx,kresliJednuNotu:(...a)=>{calls++;return shared(...a)}});
 const data=fn("mobilniMenuetDveOsnovy",{mobilniMenuet:fn("mobilniMenuet")})();const score=node("g");
 render(score,data[0],0,{r:14,vrch:{treble:25,bass:120},gap:25,mobile:true,lastBar:31},new Map(),data[0].events[0]);
 assert.equal(calls,data[0].notes.filter(n=>!n.rest).length);
 const g=score.children.find(n=>n.attrs["data-midi"]===62),head=g.children[0].children.find(n=>n.tag==="ellipse");assert.equal(head.attrs.rx,9);assert.equal(head.attrs.ry,5.8);
});

test("Dotykové skladby: čistá plocha uvolní místo pro větší noty",()=>{const f=fn("rozvrhDotykoveSkladby");assert.ok(f(810,220).r>f(810,135).r);assert.ok(f(810,250).r>14);});

test("Skladba: oba prsty v jedné události, uvolnění i mimo původní klávesu, přirozený dozvuk",()=>{
 const t=touchFixture();assert.deepEqual(t.warm[0],[48,71]);t.get("Začít cvičení").onclick();
 const a=t.key(55),b=t.key(62),k=t.keyboard;
 k.events.touchstart({type:"touchstart",cancelable:true,preventDefault(){},changedTouches:[{identifier:1,target:a,clientX:35,clientY:280},{identifier:2,target:b,clientX:420,clientY:280}]});
 assert.match(t.status.textContent,/Správně/);assert.equal(t.voices.length,2);
 t.time(9);k.events.touchcancel({type:"touchcancel",changedTouches:[{identifier:1,target:k}]});
 assert.equal(t.stopped.length,1);assert.equal(t.releases[0],false);assert.ok(b.active.has("active"));
 t.time(150);k.events.touchend({type:"touchend",changedTouches:[{identifier:2,target:k}]});
 assert.deepEqual(t.releases,[false,false]);assert.ok(t.logs.some(x=>x.includes("touchcancel")&&x.includes("držení=9 ms")));assert.ok(t.logs.some(x=>x.includes("OK 62+55")));
});
test("Skladba: opakovaný stisk basového C a krátké zrušení se evidují samostatně",()=>{
 const t=touchFixture(),k=t.keyboard,c=t.key(48);
 for(let i=0;i<3;i++){t.time(i*100);k.events.touchstart({type:"touchstart",changedTouches:[{identifier:1,target:c}]});t.time(i*100+1);k.events.touchcancel({type:"touchcancel",changedTouches:[{identifier:1,target:c}]});}
 assert.equal(t.voices.length,3);assert.deepEqual(t.releases,[false,false,false]);assert.equal(t.logs.filter(x=>x.includes("touchcancel")&&x.includes("midi=48")).length,3);
});

test("Výsledek skladby: chybné pokusy nejsou navíc a opakování resetuje chyby",()=>{
 const t=touchFixture();t.get("Začít cvičení").onclick();t.box.prijmiMidiStudovny(48);t.box.prijmiMidiStudovny(49);
 const data=fn("mobilniMenuetDveOsnovy",{mobilniMenuet:fn("mobilniMenuet")})();for(const m of data)for(const e of m.events)for(const n of e.notes)t.box.prijmiMidiStudovny(n.m);
 assert.match(t.status.textContent,/Hotovo.*99 %.*Správně 147 \/ 147.*Chybné 2.*Vynechané 0.*Navíc 0/);
 t.get("Začít cvičení").onclick();for(const m of data)for(const e of m.events)for(const n of e.notes)t.box.prijmiMidiStudovny(n.m);assert.match(t.status.textContent,/100 %.*Chybné 0/);
});
test("Nové skladby: celé takty, obě osnovy, rozsah a unikátní nástupy",()=>{
 const aranz=fn("mobilniAranz"),songs=fn("mobilniRepertoar",{mobilniAranz:aranz,mobilniMenuetDveOsnovy:fn("mobilniMenuetDveOsnovy",{mobilniMenuet:fn("mobilniMenuet")})})();
 assert.equal(songs.length,5);assert.equal(songs[1].fifths,-2);assert.equal(songs[2].fifths,0);
 for(const song of songs){const data=song.data();assert.ok(data.length>=16);let chords=0;for(const m of data){for(const staff of [0,1]){let end=0;for(const n of m.notes.filter(n=>n.s===staff)){assert.equal(n.t,end);end+=n.d;if(!n.rest){assert.ok(n.m>=48&&n.m<=71);assert.ok(n.k);}}assert.equal(end,12);}for(const e of m.events){assert.equal(e.notes.length,new Set(e.notes.map(n=>n.m)).size);if(e.notes.length>1)chords++;}}assert.ok(chords>0);}
});
test("Výsledkový modal používá společné metriky a konkrétní takt učitele",()=>{
 const ui=Object.fromEntries(["resultOverlay","resultTitle","resultSummary","resultAccuracy","resultCorrect","resultCorrectLabel","resultWrong","resultRecord","resultAgain","resultRepeatMelody"].map(k=>[k,{focus(){}}]));ui.resultWrong.nextElementSibling={};
 const again=()=>{};fn("zobrazVysledekSkladby",{ui})({nazev:"Menuet",uspesnost:84,spravne:147,total:147,chyby:29,vynechane:0,navic:0,takt:29,mode:"read"},again);
 assert.equal(ui.resultOverlay.hidden,false);assert.equal(ui.resultOverlay.songAgain,again);assert.equal(ui.resultWrong.textContent,"29");assert.match(ui.resultRecord.textContent,/taktu 29/);assert.match(ui.resultSummary.textContent,/včetně oprav/);
});

test("Dotykový repertoár: obtížnost a nové tradiční melodie",()=>{
 const songs=fn("mobilniRepertoar",{mobilniAranz:fn("mobilniAranz"),mobilniMenuetDveOsnovy:fn("mobilniMenuetDveOsnovy",{mobilniMenuet:fn("mobilniMenuet")})})();
 assert.deepEqual(songs.map(s=>s.obtiznost),[2,3,2,1,2]);
 assert.deepEqual(songs.slice(3).map(s=>s.id),["mobile-amazing-grace","mobile-scarborough"]);
 assert.deepEqual(songs.slice(3).map(s=>s.data().length),[16,18]);
});
test("Dotyková skladba: otočení na šířku jen při portrétu",()=>{
 const calls=[],window={innerWidth:375,innerHeight:834},f=fn("otocDotykovouSkladbu",{window,nastavOrientaci:(...a)=>calls.push(a)});
 assert.equal(f(),true);assert.deepEqual(calls,[["landscape",true]]);window.innerWidth=834;window.innerHeight=375;assert.equal(f(),false);assert.equal(calls.length,1);
});

test("Pedál skladby: drží puštěné tóny, P je uvolní bez ukončení držených kláves",()=>{
 const t=touchFixture(),p=t.get("P"),k=t.keyboard;
 const ev=(type,id,m)=>({type,changedTouches:[{identifier:id,target:t.key(m)}]});
 assert.equal(p.hidden,true);t.get("Začít cvičení").onclick();assert.equal(p.hidden,false);assert.equal(p.attrs["aria-pressed"],"false");
 p.onclick();assert.equal(p.attrs["aria-pressed"],"true");
 k.events.touchstart(ev("touchstart",0,62));k.events.touchend(ev("touchend",0,62));
 assert.equal(t.stopped.length,0);
 k.events.touchstart(ev("touchstart",1,55));assert.match(t.status.textContent,/Správně/);
 p.onclick();assert.equal(p.attrs["aria-pressed"],"false");assert.deepEqual(t.stopped.map(v=>v.m),[62]);assert.deepEqual(t.releases,[.16]);assert.ok(t.key(55).active.has("active"));
 k.events.touchend(ev("touchend",1,55));assert.deepEqual(t.releases,[.16,false]);
});
test("Pedál skladby: zrušené dotyky nezůstávají pod pedálem, pauza a ukončení ho vypnou",()=>{
 const t=touchFixture(),p=t.get("P"),k=t.keyboard;
 const ev=(type,id,m)=>({type,changedTouches:[{identifier:id,target:t.key(m)}]});
 t.get("Začít cvičení").onclick();p.onclick();
 k.events.touchstart(ev("touchstart",0,62));k.events.touchcancel(ev("touchcancel",0,62));assert.deepEqual(t.releases,[false]);
 k.events.touchstart(ev("touchstart",1,55));k.events.touchend(ev("touchend",1,55));assert.equal(t.stopped.length,1);
 t.nodes.find(n=>n.className==="song-score-tap").onclick();assert.equal(p.hidden,true);assert.equal(p.attrs["aria-pressed"],"false");assert.deepEqual(t.releases,[false,.16]);
 t.get("Pokračovat").onclick();p.onclick();k.events.touchstart(ev("touchstart",2,55));k.events.touchend(ev("touchend",2,55));
 t.box.uvolniPedalSkladby();assert.equal(p.attrs["aria-pressed"],"false");assert.deepEqual(t.releases,[false,.16,.16]);
 p.onclick();k.events.touchstart(ev("touchstart",3,57));k.events.touchend(ev("touchend",3,57));t.box.ukonciStudovnu();
 assert.equal(p.hidden,true);assert.equal(p.attrs["aria-pressed"],"false");assert.deepEqual(t.releases,[false,.16,.16,.16]);
});
test("Pedál skladby: dokončení nenechá pedálové hlasy viset ani nezmění výsledek",()=>{
 const t=touchFixture(),p=t.get("P"),k=t.keyboard;t.get("Začít cvičení").onclick();p.onclick();
 const ev=(type,id,m)=>({type,changedTouches:[{identifier:id,target:t.key(m)}]});
 k.events.touchstart(ev("touchstart",0,62));k.events.touchend(ev("touchend",0,62));assert.equal(t.stopped.length,0);
 t.box.prijmiMidiStudovny(55);
 const data=fn("mobilniMenuetDveOsnovy",{mobilniMenuet:fn("mobilniMenuet")})();
 for(const [i,m] of data.entries())for(const [j,e] of m.events.entries()){if(i===0&&j===0)continue;for(const n of e.notes)t.box.prijmiMidiStudovny(n.m);}
 assert.match(t.status.textContent,/Hotovo.*100 %/);assert.equal(p.hidden,true);assert.equal(p.attrs["aria-pressed"],"false");assert.deepEqual(t.releases,[.16]);
});
