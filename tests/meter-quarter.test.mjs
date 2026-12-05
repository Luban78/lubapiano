import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
const LEKCE=vm.runInNewContext(js.slice(js.indexOf("const LEKCE ="),js.indexOf("\n];",js.indexOf("const LEKCE ="))+3)+"\nLEKCE");
function fn(n,ctx={}){const i=js.indexOf("function "+n+"(");return vm.runInNewContext("("+js.slice(i,js.indexOf("\n}",i)+2)+")",ctx);}
test("Takty: lekce 35 dostupná po 34, žádný zásah do pokroku",()=>{
 assert.equal(LEKCE[34].krok,"meter-quarter");assert.equal(LEKCE[35].pripravujeme,true);
 const ctx={LEKCE,postupAkademie:{zkousky:Array(37).fill(0)}},f=fn("lekceOdemcena",ctx),v=fn("lzeOtevritVizualniTrioly",ctx);
 assert.equal(f(34),false);assert.equal(v(34),false);ctx.postupAkademie.zkousky[33]=2;assert.equal(f(34),true);assert.equal(v(34),true);assert.equal(f(35),false);
});
test("Takty: každý pokus obsahuje přesně 2, 3 a 4 doby, zkouška promíchá skupiny",()=>{
 const gen=fn("vygenerujTakty");
 for(const exam of [false,true])for(const nahoda of [()=>.1,()=>.9]){
 const n=gen(exam,nahoda);assert.equal(n.length,9);assert.equal(n.filter(x=>x.doba===1).map(x=>x.takt).sort().join(","),"2,3,4");
 for(const t of [2,3,4])assert.equal(n.filter(x=>x.takt===t).map(x=>x.doba).join(","),Array.from({length:t},(_,i)=>i+1).join(","));
 }
});
test("Takty: ukázka má dvě skupiny, první doba má důraz a intervaly se nemění",()=>{
 const f=fn("vizualniTaktPlan");for(const bpm of [20,30,40,50,60])for(const t of [2,3,4]){
 const p=f(t,bpm);assert.equal(p.length,t*2);assert.equal(p.filter(x=>x.hlavni).length,2);
 for(let i=0;i<p.length;i++){assert.equal(p[i].index,i%t);assert.equal(p[i].cas,i*60000/bpm);assert.equal(p[i].hlavni,i%t===0);}
 }
});
test("Takty: devět čtvrťových nástupů, žádné hodnocení délky",()=>{
 for(const tempo of [20,30,40,50,60])for(const rezim of ["practice","exam"]){
 const cviceni=fn("vygenerujTakty")(rezim==="exam");
 const ctx={jeLekceTaktu:()=>true,jeLekceTriol:()=>false,lekceRezim:rezim,RYTMUS_TEMPO:tempo,rytmusStav:{typ:"run",zacatek:1000},bezi:true,rucnePozastaveno:false,hotovo:false,OSMINA_UVODNI_DOBY:0,cviceni,zpetnaVazba(){},zmenaStatistik(){},aktualizujZvyrazneniOsmin(){}};
 ctx.toleranceOsminy=fn("toleranceOsminy",ctx);const f=fn("odpovezNaOsminu",ctx);
 for(let i=0;i<9;i++)f(1000+i*60000/tempo+(i%2?70:-70),"dotyk:1");
 assert.ok(cviceni.every(n=>n.stav==="ok"));assert.ok(ctx.toleranceOsminy()<60000/tempo/2);
 }
});
test("Takty: čtvrťové noty plné velikosti, taktové označení a souvislý proud",()=>{
 const svg=(tag,attrs={},text)=>({tag,attrs,text,children:[],append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v}});
 const root=svg("svg"),ctx={svg};const f=fn("vykresliVizualniTakt",ctx);
 for(const t of [2,3,4]){f(root,t);assert.equal(root.children.filter(n=>n.attrs.class==="visual-rhythm-note").length,t);assert.ok(root.children.some(n=>n.text===String(t)));}
 const n=fn("vygenerujTakty")();fn("vykresliProudTaktu",ctx)(root,n,320);
 const proud=root.children.find(x=>x.attrs["clip-path"]).children[0];
 assert.equal(proud.children.filter(x=>x.attrs.class==="visual-rhythm-note").length,9);
 assert.equal(proud.children.filter(x=>x.tag==="text"&&x.attrs["font-size"]===23).length,6);
 assert.ok(proud.children.filter(x=>x.attrs.class==="visual-rhythm-note").every(x=>x.children.some(n=>n.tag==="ellipse"&&n.attrs.rx===11)));
 assert.match(html,/data-meter-quiz/);
});
test("Takty: průchod všech hranic taktů je spojitý, bez výměny not",()=>{
 const cviceni=fn("vygenerujTakty")(),proud={setAttribute(k,v){this[k]=v}};
 const ctx={cviceni,RYTMUS_TEMPO:60,OSMINA_UVODNI_DOBY:0,lekceRezim:"practice",ui:{clefCaption:{},svg:{querySelector:()=>proud,querySelectorAll:()=>[]}}};
 const f=fn("aktualizujProudTaktu",ctx),stav={typ:"run",zacatek:1000};
 for(const ms of [0,1999,2000,2999,3000,5999,6000,9999,10000]){
 f(ms,stav);assert.equal(proud.transform,`translate(${(-64*Math.max(0,Math.min(9,(ms-1000)/1000))).toFixed(2)} 0)`);
 }
});
test("Takty: skutečný metronom v ukázce má důraz na začátku každého taktu",()=>{
 const cviceni=fn("vygenerujTakty")(),kliky=[],tony=[];
 const stav={typ:"demo",zacatek:0,posledniTik:-1};
 const ctx={cviceni,rytmusStav:stav,rytmusToken:1,hotovo:false,RYTMUS_TEMPO:60,OSMINA_UVODNI_DOBY:0,jeLekceTaktu:()=>true,jeLekceTriol:()=>false,zahrajKlikRytmu:x=>kliky.push(x),zahrajOsminuUkazky:()=>tony.push(1),aktualizujZvyrazneniOsmin(){},zastavRytmus(){},zpetnaVazba(){},requestAnimationFrame(){}};
 const f=fn("aktualizujOsminy",ctx);for(let i=0;i<=9;i++)f(i*1000,1);
 assert.equal(kliky.join(","),"true,false,true,false,false,true,false,false,false");assert.equal(tony.length,9);
});

test("Takty: po poslechu a během odpočtu je první nota připravená",()=>{
 const cviceni=fn("vygenerujTakty")(),proud={setAttribute(k,v){this[k]=v}};
 const ctx={cviceni,RYTMUS_TEMPO:60,OSMINA_UVODNI_DOBY:0,lekceRezim:"practice",ui:{clefCaption:{},svg:{querySelector:()=>proud,querySelectorAll:()=>[]}}};
 const f=fn("aktualizujProudTaktu",ctx);
 f(9000,{typ:"demo",zacatek:0});assert.equal(proud.transform,"translate(-576.00 0)");
 f(0,null);assert.equal(proud.transform,"translate(0.00 0)");
 for(const ms of [1000,2000,3000,4000,4999,5000]){f(ms,{typ:"run",zacatek:5000});assert.equal(proud.transform,"translate(0.00 0)");}
 f(5500,{typ:"run",zacatek:5000});assert.equal(proud.transform,"translate(-32.00 0)");
});
