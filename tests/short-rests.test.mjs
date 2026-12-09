import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(name,ctx={}){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return vm.runInNewContext("("+js.slice(a,b)+")",ctx);}
test("Krátké pomlky: šest stupňů, nejvýše jedna krátká pomlka na takt a žádné překročení taktu",()=>{
 const f=fn("vygenerujKratkePomlky");
 for(const exam of [false,true])for(const krok of [0,1,2,3,4,5])for(let j=0;j<20;j++){
 const n=f(krok,exam);assert.equal(n.length,exam?32:[16,32,16,32,32,32][krok]);
 const p=n.filter(n=>n.delkaDoby&&n.pomlka);
 assert.equal(p.length,exam||krok>=4?2:1);
 assert.equal(p.some(n=>n.delkaDoby===1),exam||krok>=2);
 assert.equal(p.some(n=>n.delkaDoby===2),exam||krok<2||krok>=4);
 for(let od=0;od<n.length;od+=16){
   const symbols=n.slice(od,od+16).filter(x=>x.delkaDoby);
   assert.ok(symbols.length<=5);
   assert.ok(symbols.filter(x=>x.pomlka).length<=1);
   assert.ok(symbols.some(x=>!x.pomlka&&x.delkaDoby>=4));
   assert.equal(symbols.reduce((a,x)=>a+x.delkaDoby,0),16);
 }
 for(let i=0;i<n.length;i++){const x=n[i];if(x.delkaDoby)assert.ok(i%16+x.delkaDoby<=16);else assert.ok(x.zacatekNoty<i);}
 }
});
test("Krátké pomlky: půl doby ticha je 500 ms a čtvrt doby 250 ms při 60 BPM",()=>{
 const f=fn("vygenerujKratkePomlky"),n=f(1,true,()=>0);
 const ctx={RYTMUS_TEMPO:60,cviceni:n,toleranceDelky:()=>100,jednotkaKratkychPomlk:()=>.25};
 const stisk=fn("pomlkyStisk",ctx),presah=fn("pomlkyOznacPresah",ctx);
 const i=n.findIndex(p=>p.pomlka&&p.delkaDoby===1),j=n.findIndex(p=>p.pomlka&&p.delkaDoby===2);
 assert.ok(i>=0&&j>=0);
 const stav={zacatek:1000};stisk(stav,"midi:60",1000+i*250+125);assert.equal(n[i].rusena,true);
 presah(stav,1000+j*250-100,1000+j*250+150);assert.equal(n[j].rusena,true);
 n[j].rusena=false;presah(stav,1000+j*250-100,1000+j*250+20);assert.equal(n[j].rusena,false);
});
test("Krátké pomlky: klik metronomu zůstává jedna celá doba, dílky nejsou kliky",()=>{
 const n=fn("vygenerujKratkePomlky")(1,false,()=>0);
 const clicks=[],notes=[];const stav={typ:"demo",zacatek:1000,posledniTik:-1};
 const ctx={rytmusStav:stav,rytmusToken:1,hotovo:false,rucnePozastaveno:false,jeLekceOsminova:()=>false,jeLekceDrzeni:()=>false,jeLekceRytmuBezLinky:()=>true,jeLekceDelek:()=>true,jeLekcePomlk:()=>true,jeMelodieRytmu:()=>false,aktualizujPomocnouLinkuRytmu(){},aktualizujProudRytmu(){},aktualizujVoditkoDelky(){},RYTMUS_TEMPO:60,RYTMUS_ROZBEH:0,cviceni:n,CELKEM:20,jednotkaKratkychPomlk:()=>.25,zahrajKlikRytmu:x=>clicks.push(x),zahrajUkazkuDelky:i=>notes.push(i),zmenZvyraznenouDobu(){},requestAnimationFrame(){},zastavRytmus(){},zpetnaVazba(){}};
 const f=fn("aktualizujRytmus",ctx);
 for(let t=1000;t<=1000+n.length*250;t+=250)f(t,1);
 assert.equal(clicks.length,n.length/4+1);assert.equal(notes.length,n.length);assert.equal(notes.at(-1),n.length-1);
});
test("Krátké pomlky: okna sousedních šestnáctin se nepřekrývají",()=>{
 const ctx={jednotkaKratkychPomlk:()=>.25,RYTMUS_TEMPO:60,lekceRezim:"practice"};
 const f=fn("toleranceDelky",ctx);assert.equal(f(),120);ctx.lekceRezim="exam";assert.equal(f(),100);ctx.RYTMUS_TEMPO=120;assert.equal(f(),50);
});
test("Po poslední dostupné lekci není žák posílán zpět do zkoušky",()=>{
 const ctx={LEKCE:[{}, {},{pripravujeme:true}],postupAkademie:{zkousky:[2,2,0]},lekceOdemcena:i=>i<2,lekceProPokracovani:()=>0};
 assert.equal(fn("dostupnaVyukaHotova",ctx)(),true);assert.equal(fn("domaciCil",ctx)(),1);
 ctx.postupAkademie.zkousky[1]=0;assert.equal(fn("dostupnaVyukaHotova",ctx)(),false);assert.equal(fn("domaciCil",ctx)(),1);
 assert.match(js,/dalsiKrokAkademie="available-done"/);assert.match(js,/if\(dalsiKrokAkademie==="available-done"\)\{dalsiKrokAkademie="practice";zobrazObrazovku\("academy"\);return;\}/);assert.match(js,/else if\(dostupnaVyukaHotova\(\)\)zobrazObrazovku\("academy"\)/);
});

test("Krátké pomlky: tolerovaný předčasný nástup po pomlce nezkazí ticho",()=>{
 const n=fn("vygenerujKratkePomlky")(0,false);
 const ctx={RYTMUS_TEMPO:60,cviceni:n,toleranceDelky:()=>230,jednotkaKratkychPomlk:()=>.25};
 const stav={zacatek:1000};
 const i=n.findIndex(x=>x.pomlka&&x.delkaDoby),dalsi=i+n[i].delkaDoby;
 const a=stav.zacatek+i*250,b=stav.zacatek+dalsi*250,cas=b-200;
 assert.equal(fn("kratkePomlkyNastup",ctx)(cas,stav,250,230),dalsi);
 fn("pomlkyStisk",ctx)(stav,"midi:60",cas);
 fn("pomlkyOznacPresah",ctx)(stav,cas,b+100);
 assert.ok(!n[i].rusena);
 fn("pomlkyOznacPresah",ctx)(stav,a-50,b-100);
 assert.equal(n[i].rusena,true);
});
test("Krátké pomlky: samostatné noty a pomlky se počítají jen jednou",()=>{
 const n=fn("vygenerujKratkePomlky")(0,false);
 assert.equal(fn("kratkePomlkyHodnocene",{jednotkaKratkychPomlk:()=>.25})(n).length,4);
 assert.equal(fn("kratkePomlkyHodnocene",{jednotkaKratkychPomlk:()=>1})(n).length,16);
});
test("Krátké pomlky: osminový trénink má širší okno; šestnáctiny a zkouška zachovají oddělená okna",()=>{
 const ctx={jednotkaKratkychPomlk:()=>.25,RYTMUS_TEMPO:60,lekceRezim:"practice",pomlkyKrok:0};
 const f=fn("toleranceDelky",ctx);assert.equal(f(),240);ctx.pomlkyKrok=2;assert.equal(f(),120);ctx.lekceRezim="exam";assert.equal(f(),100);
});
test("Krátké pomlky: mezikliky jen při výuce, nikdy ve zkoušce",()=>{
 const ctx={jednotkaKratkychPomlk:()=>.25,lekceRezim:"practice",pomlkyKrok:0,kratkePomlkyMezikliky:true};
 const deleni=fn("kratkePomlkyDeleni",ctx);
 for(let i=0;i<6;i++){ctx.pomlkyKrok=i;assert.equal(deleni(),i<2?2:i<4?4:1);}
 ctx.lekceRezim="exam";ctx.pomlkyKrok=0;assert.equal(deleni(),1);
});

test("Krátké pomlky: ideální i mírně předčasné skutečné stisky projdou všemi stupni a tempy",()=>{
 const gen=fn("vygenerujKratkePomlky");
 for(const tempo of [20,30,40,50,60])for(const exam of [false,true])for(const krok of [0,1,2,3,4,5]){
  const n=gen(krok,exam,()=>.23), jednotka=60000/tempo*.25, start=1000;
  let now=start-100,koncu=0;
  const stav={typ:"run",zacatek:start,posledniTik:-1};
  const ctx={cviceni:n,RYTMUS_TEMPO:tempo,RYTMUS_ROZBEH:0,CELKEM:20,lekceRezim:exam?"exam":"practice",pomlkyKrok:krok,kratkePomlkyMezikliky:true,jednotkaKratkychPomlk:()=>.25,rytmusStav:stav,rytmusToken:1,hotovo:false,rucnePozastaveno:false,bezi:true,index:0,posledniMereniDrzeni:null,
   performance:{now:()=>now},jeLekceOsminova:()=>false,jeLekceDrzeni:()=>false,jeLekceRytmuBezLinky:()=>true,jeLekceDelek:()=>true,jeLekcePomlk:()=>true,jeMelodieRytmu:()=>false,
   aktualizujPomocnouLinkuRytmu(){},aktualizujProudRytmu(){},aktualizujVoditkoDelky(){},zahrajKlikRytmu(){},zmenZvyraznenouDobu(){},requestAnimationFrame(){},zpetnaVazba(){},zmenaStatistik(){},
   ui:{instructions:{classList:{add(){},remove(){}},style:{setProperty(){}},textContent:""}},
   konciCviceni(){koncu++;ctx.hotovo=true;}
  };
  for(const name of ["toleranceDelky","kratkePomlkyNastup","kratkePomlkyDeleni","pomlkyOznacPresah","pomlkyStisk","pomlkyPust","rezervaUvolneni","oznacDelkuNoty"])ctx[name]=fn(name,ctx);
  const stisk=fn("odpovezNaDelkuZacatek",ctx),pust=fn("odpovezNaDelkuKonec",ctx),tik=fn("aktualizujRytmus",ctx);
  const akce=[];
  for(let i=0;i<n.length;i++)if(n[i].delkaDoby&&!n[i].pomlka){
   const odch=Math.min(40,ctx.toleranceDelky()*.3);
   akce.push({cas:start+i*jednotka-odch,stisk:true},{cas:start+(i+n[i].delkaDoby)*jednotka-odch-5,stisk:false});
  }
  akce.sort((a,b)=>a.cas-b.cas);
  let p=0;for(let ms=start-100;ms<=start+n.length*jednotka+400;ms+=10){
    while(p<akce.length&&akce[p].cas<=ms){const e=akce[p++];now=e.cas;if(e.stisk)stisk("midi:60",now,"MIDI",60);else pust("midi:60",now,"MIDI");}
    now=ms;tik(ms,1);
  }
  assert.equal(koncu,1,"dokončení "+tempo+"/"+krok+"/"+exam);
  assert.ok(n.every(x=>x.stav==="ok"),"hodnocení "+tempo+"/"+krok+"/"+exam+" chyby: "+n.map((x,i)=>x.stav!=="ok"?i+":"+x.stav:null).filter(Boolean).join(","));
 }
});

test("Krátké pomlky: hlavičky, nožičky a pomlky se kreslí v přirozeném poměru",()=>{
 const gen=fn("vygenerujKratkePomlky");
 const vytvor=(tag,attrs={},text)=>({tag,attrs:{...attrs},text,children:[],append(...items){this.children.push(...items);},setAttribute(k,v){this.attrs[k]=v;}});
 const najdi=(root,pred)=>[...(pred(root)?[root]:[]),...root.children.flatMap(n=>najdi(n,pred))];
 function kresba(kratke,krok,sirka){
   const root=vytvor("svg");root.dataset={};root.getBoundingClientRect=()=>({width:sirka,height:138});root.replaceChildren=()=>{root.children=[];};
   const cviceni=kratke?gen(krok,false):[{midi:64,delkaDoby:1,zacatekNoty:0,pomlka:false}];
   const ctx={ui:{svg:root},svg:vytvor,cviceni,stavSvg:null,rytmusStav:null,performance:{now:()=>0},jeLekceDelek:()=>true,jeLekceDrzeni:()=>false,jeLekceOsminova:()=>false,jeLekceRytmuBezLinky:()=>true,jednotkaKratkychPomlk:()=>kratke?.25:1,aktualizujProudRytmu(){},zmenZvyraznenouDobu(){}};
   ctx.vytvorSymbolPomlky=fn("vytvorSymbolPomlky",ctx);ctx.kratkePomlkyRozlozeni=fn("kratkePomlkyRozlozeni",ctx);fn("vykresliOsnovuRytmu",ctx)();
   return root;
 }
 for(const sirka of [320,375,720]){
   const zaklad=kresba(false,0,sirka);
   const hlavicka=najdi(zaklad,n=>n.tag==="ellipse")[0];
   for(const krok of [0,2]){
     const root=kresba(true,krok,sirka);
     const symboly=najdi(root,n=>n.tag==="g"&&n.attrs["data-rhythm-note"]!==undefined);
     assert.ok(symboly.length>0);
     assert.ok(symboly.every(n=>!n.attrs.transform),"celý symbol se nesmí deformovat");
     assert.ok(najdi(root,n=>n.tag==="ellipse").every(n=>n.attrs.rx===hlavicka.attrs.rx&&n.attrs.ry===hlavicka.attrs.ry));
     assert.ok(Number(root.dataset.rhythmStreamStep)>=24);
   }
 }
});

test("Krátké pomlky: prostor mezi plnými symboly a správná časová poloha",()=>{
 const gen=fn("vygenerujKratkePomlky"),rozlozeni=fn("kratkePomlkyRozlozeni"),posun=fn("kratkePomlkyPosun");
 for(const dobaPx of [34,48,64])for(let krok=0;krok<6;krok++)for(const exam of [false,true]){
   const n=gen(krok,exam,()=>.23),body=rozlozeni(n,dobaPx);
   assert.equal(body.length,n.filter(x=>x.delkaDoby).length+1);
   for(let j=0;j<body.length;j++){
     assert.equal(posun(body,body[j].dilek),body[j].x);
     if(j)assert.ok(body[j].x-body[j-1].x>=38);
   }
   let pred=posun(body,-16);
   for(let p=-15.99;p<=n.length;p+=.01){
     const x=posun(body,p);assert.ok(x>=pred-1e-8,"pohyb se nesmí vracet");pred=x;
   }
   const e=.0001;
   for(const p of body.slice(0,-1)){
     const a=(posun(body,p.dilek)-posun(body,p.dilek-e))/e;
     const b=(posun(body,p.dilek+e)-posun(body,p.dilek))/e;
     assert.ok(Math.abs(a-b)<.03,"žádný skok rychlosti u noty ani na konci odpočtu");
   }
 }
});
test("Krátké pomlky: jeden plynulý pruh se nezastaví a nepřepne na hranici taktu",()=>{
 const n=fn("vygenerujKratkePomlky")(4,false,()=>.23);
 const body=fn("kratkePomlkyRozlozeni")(n,48);
 const proud={attrs:{},setAttribute(k,v){this.attrs[k]=v}};
 const ctx={ui:{svg:{dataset:{rhythmStreamStep:"48",shortRestOffsets:JSON.stringify(body)},querySelector:()=>proud,querySelectorAll:()=>{throw Error("žádné přepínání taktů")}}},rytmusStav:{typ:"run",zacatek:8000,posledniTik:0},cviceni:n,CELKEM:20,RYTMUS_TEMPO:30,jeLekceRytmuBezLinky:()=>true,jeLekcePomlk:()=>true,jednotkaKratkychPomlk:()=>.25,aktualizujNapoveduPomlk(){},zmenZvyraznenouDobu(){}};
 ctx.kratkePomlkyPosun=fn("kratkePomlkyPosun",ctx);
 const f=fn("aktualizujProudRytmu",ctx);
 let pred=Infinity;
 for(const cas of [0,2000,7999,8000,8500,10999,11000,13500,14000,15990,16000,16010,22000,24000]){
   f(cas);const px=Number(proud.attrs.transform.match(/translate\(([-.\d]+)/)[1]);
   assert.ok(px<=pred);pred=px;
   assert.equal(proud.attrs.transform,`translate(${(-ctx.kratkePomlkyPosun(body,(cas-8000)/500)).toFixed(2)} 0)`);
 }
});

test("Krátké pomlky: pomalejší tempo rozšiřuje okno a logované malé odchylky jsou přijatelné",()=>{
 const ctx={jednotkaKratkychPomlk:()=>.25,RYTMUS_TEMPO:20,lekceRezim:"practice",pomlkyKrok:2};
 const f=fn("toleranceDelky",ctx);
 assert.equal(f(),360);
 for(const d of [251,-203,226,-341,-349])assert.ok(Math.abs(d)<=f());
 assert.ok(f()<750/2);
 ctx.pomlkyKrok=0;assert.equal(f(),450);
 ctx.pomlkyKrok=2;ctx.RYTMUS_TEMPO=40;assert.equal(f(),180);
 ctx.RYTMUS_TEMPO=60;assert.equal(f(),120);
 ctx.RYTMUS_TEMPO=20;ctx.lekceRezim="exam";assert.equal(f(),300);
});
test("Krátké pomlky: šestnáctinová pomlka je na konci doby, další nota začíná na hlavní tik",()=>{
 const gen=fn("vygenerujKratkePomlky");
 for(const krok of [2,3,4,5])for(let j=0;j<20;j++){
   const n=gen(krok,false);
   for(let i=0;i<n.length;i++)if(n[i].pomlka&&n[i].delkaDoby===1)assert.equal((i+1)%4,0);
 }
});
test("Krátké pomlky: nápověda respektuje skutečné držení a uvolnění klávesy",()=>{
 const n=fn("vygenerujKratkePomlky")(2,false);
 const stav={typ:"run",zacatek:1000,drzeno:{cislo:0}};
 const cue={textContent:"",dataset:{}},label={textContent:""};
 const ctx={cviceni:n,rytmusStav:stav,RYTMUS_TEMPO:20,jednotkaKratkychPomlk:()=>.25,jeLekceRytmuBezLinky:()=>true,jeLekcePomlk:()=>true,pomlkyNapoveda:()=>true,toleranceDelky:()=>360,rezervaUvolneni:()=>450,vykresliZonuUvolneni(){},ui:{rhythmHelpArea:{style:{}},rhythmHelpLabel:{},rhythmHelpNext:{},rhythmHelpFill:{style:{}},rhythmHelpTrack:{dataset:{}},rhythmHelpCue:cue,svg:{querySelector:()=>label}}};
 const f=fn("aktualizujPomocnouLinkuRytmu",ctx);
 f(1200);assert.equal(cue.textContent,"DRŽ DO ORANŽOVÉ");
 f(3800);assert.equal(cue.textContent,"ZVEDNI PRST");
 n[0].stav="ok";stav.drzeno=null;f(3900);assert.equal(cue.textContent,"ČEKEJ NA DALŠÍ NOTU");
 f(4100);assert.equal(cue.textContent,"STISKNI");
 stav.drzeno={cislo:6};f(5500);assert.equal(cue.textContent,"DRŽ DO ORANŽOVÉ");
 stav.drzeno=null;f(6500);assert.equal(cue.textContent,"POMLKA – NEHRAJ");
});
