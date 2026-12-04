import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(name,ctx={}){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return vm.runInNewContext("("+js.slice(a,b)+")",ctx);}
test("Krátké pomlky: pět 4/4 taktů, osminy a šestnáctiny, žádné překročení taktu",()=>{
 const f=fn("vygenerujKratkePomlky");
 for(const exam of [false,true])for(const krok of [0,1,2,3])for(let j=0;j<20;j++){
 const n=f(krok,exam);assert.equal(n.length,80);
 const p=n.filter(n=>n.delkaDoby&&n.pomlka);
 assert.ok(p.some(n=>n.delkaDoby===2));assert.equal(p.some(n=>n.delkaDoby===1),exam||krok>0);
 for(let i=0;i<n.length;i++){const x=n[i];if(x.delkaDoby)assert.ok(i%16+x.delkaDoby<=16);else assert.ok(x.zacatekNoty<i);}
 }
});
test("Krátké pomlky: půl doby ticha je 500 ms a čtvrt doby 250 ms při 60 BPM",()=>{
 const f=fn("vygenerujKratkePomlky"),n=f(1,true,()=>0);
 const ctx={RYTMUS_TEMPO:60,cviceni:n,toleranceDelky:()=>100,jednotkaKratkychPomlk:()=>.25};
 const stisk=fn("pomlkyStisk",ctx),presah=fn("pomlkyOznacPresah",ctx);
 const i=n.findIndex(p=>p.pomlka&&p.delkaDoby===1),j=n.findIndex(p=>p.pomlka&&p.delkaDoby===2);
 assert.ok(i>=0&&j>=0);
 const stav={zacatek:1000};stisk(stav,"midi:60",1000+i*250+100);assert.equal(n[i].rusena,true);
 presah(stav,1000+j*250-100,1000+j*250+150);assert.equal(n[j].rusena,true);
 n[j].rusena=false;presah(stav,1000+j*250-100,1000+j*250+20);assert.equal(n[j].rusena,false);
});
test("Krátké pomlky: klik metronomu zůstává jedna celá doba, dílky nejsou kliky",()=>{
 const n=fn("vygenerujKratkePomlky")(1,false,()=>0);
 const clicks=[],notes=[];const stav={typ:"demo",zacatek:1000,posledniTik:-1};
 const ctx={rytmusStav:stav,rytmusToken:1,hotovo:false,rucnePozastaveno:false,jeLekceOsminova:()=>false,jeLekceDrzeni:()=>false,jeLekceRytmuBezLinky:()=>true,jeLekceDelek:()=>true,jeLekcePomlk:()=>true,jeMelodieRytmu:()=>false,aktualizujPomocnouLinkuRytmu(){},aktualizujProudRytmu(){},aktualizujVoditkoDelky(){},RYTMUS_TEMPO:60,RYTMUS_ROZBEH:0,cviceni:n,CELKEM:20,jednotkaKratkychPomlk:()=>.25,zahrajKlikRytmu:x=>clicks.push(x),zahrajUkazkuDelky:i=>notes.push(i),zmenZvyraznenouDobu(){},requestAnimationFrame(){},zastavRytmus(){},zpetnaVazba(){}};
 const f=fn("aktualizujRytmus",ctx);
 for(let t=1000;t<=21000;t+=250)f(t,1);
 assert.equal(clicks.length,21);assert.equal(notes.length,80);assert.equal(notes.at(-1),79);
});
test("Krátké pomlky: okna sousedních šestnáctin se nepřekrývají",()=>{
 const ctx={jednotkaKratkychPomlk:()=>.25,RYTMUS_TEMPO:60,lekceRezim:"practice"};
 const f=fn("toleranceDelky",ctx);assert.equal(f(),120);ctx.lekceRezim="exam";assert.equal(f(),100);ctx.RYTMUS_TEMPO=120;assert.equal(f(),50);
});
test("Po poslední dostupné lekci není žák posílán zpět do zkoušky",()=>{
 const ctx={LEKCE:[{}, {},{pripravujeme:true}],postupAkademie:{zkousky:[2,2,0]},lekceOdemcena:i=>i<2,lekceProPokracovani:()=>0};
 assert.equal(fn("dostupnaVyukaHotova",ctx)(),true);assert.equal(fn("domaciCil",ctx)(),1);
 ctx.postupAkademie.zkousky[1]=0;assert.equal(fn("dostupnaVyukaHotova",ctx)(),false);assert.equal(fn("domaciCil",ctx)(),1);
 assert.match(js,/dalsiKrokAkademie="available-done"/);assert.match(js,/ui.lessonRecent.disabled=true/);
});
