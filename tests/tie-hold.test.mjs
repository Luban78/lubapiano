import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const LEKCE=vm.runInNewContext(js.slice(js.indexOf("const LEKCE ="),js.indexOf("// Lekce 18–21"))+"\nLEKCE");
function fn(n,ctx={}){const i=js.indexOf("function "+n+"(");return vm.runInNewContext("("+js.slice(i,js.indexOf("\n}",i)+2)+")",ctx);}
test("Ligatura: lekce 33 je samostatné držení a odemkne se po 32",()=>{
 const ctx={LEKCE,vybranaLekce:32,jeLekceDelek:()=>true,postupAkademie:{zkousky:Array(37).fill(0)}};
 assert.equal(LEKCE[32].krok,"tie-hold");assert.ok(fn("jeLekceDrzeni",ctx)());assert.ok(fn("jeSmisenaLekceDelek",ctx)());assert.equal(fn("jeLekceRytmuBezLinky",ctx)(),false);
 const f=fn("lekceOdemcena",ctx);assert.equal(f(32),false);ctx.postupAkademie.zkousky[31]=2;assert.equal(f(32),true);assert.equal(f(33),true,"dobrovolné trioly jsou samostatně přístupné");assert.equal(f(34),false,"další povinná lekce čeká na ligaturu");
});
test("Ligatura: deset dvojic, součet délek a náhodné zkoušky",()=>{
 const ctx={LEKCE,vybranaLekce:32,jeLekceDrzeni:()=>true,lekceRezim:"practice"};
 const f=fn("vygenerujCviceni",ctx),n=f();assert.equal(n.length,10);
 assert.ok(n.every(x=>x.vazba.length===2&&x.delkaDoby===x.vazba[0]+x.vazba[1]&&x.midi===64));
 ctx.lekceRezim="exam";assert.equal(f().map(x=>x.vazba.join("+")).sort().join(","),n.map(x=>x.vazba.join("+")).sort().join(","));
 ctx.cviceni=n;ctx.index=5;assert.equal(fn("pocetDobDrzeni",ctx)(),1.5);
});
test("Ligatura: dva plnohodnotné symboly a oblouček pod stejnou výškou",()=>{
 const svg=(tag,attrs={},text)=>({tag,attrs,text,children:[],append(...n){this.children.push(...n)},setAttribute(k,v){this.attrs[k]=v}});
 for(const width of [280,375,720])for(const vazba of [[1,1],[2,1],[1,.5],[.5,.5],[2,2]]){
 const root=svg("svg");root.getBoundingClientRect=()=>({width,height:138});root.replaceChildren=()=>{root.children=[]};
 const ctx={ui:{svg:root},svg,jeLekceDrzeni:()=>true,jeLekceDelek:()=>true,jeLekceOsminova:()=>false,pocetDobDrzeni:()=>vazba[0]+vazba[1],cviceni:[{vazba}],index:0,stavSvg:null};
 fn("vykresliOsnovuRytmu",ctx)();const g=root.children.find(x=>x.attrs.class==="rhythm-note is-tied");assert.ok(g);
 const heads=g.children.slice(0,2).map(x=>x.children.find(n=>n.tag==="ellipse"));assert.equal(heads[0].attrs.cy,heads[1].attrs.cy);assert.ok(heads.every(x=>x.attrs.rx===14));assert.ok(g.children.some(x=>x.attrs.class==="rhythm-tie"));assert.equal(g.children.filter(x=>x.attrs.class==="tied-half").length,vazba.filter(x=>x===2).length);
 }
});
test("Ligatura: jeden stisk měří celou dvojici, uvolnění uprostřed je chyba",()=>{
 for(const vazba of [[1,1],[2,1],[1,.5],[.5,.5],[2,2]])for(const tempo of [20,40,60])for(const predcasne of [false,true]){
 const d=vazba[0]+vazba[1],n={vazba,delkaDoby:d,stav:null},stav={typ:"run",zacatek:0,drzeno:{cislo:0,identifikator:"dotyk:1",casStart:1234}};
 const ctx={rytmusStav:stav,rucnePozastaveno:false,hotovo:false,cviceni:[n],index:0,RYTMUS_TEMPO:tempo,pocetDobDrzeni:()=>d,jeLekceDrzeni:()=>true,jeSmisenaLekceDelek:()=>true,toleranceDelky:()=>200,posledniMereniDrzeni:null,lekceRezim:"practice",zmenaStatistik(){},aktualizujVoditkoDelky(){},zpetnaVazba(){},konciCviceni(){}};
 fn("odpovezNaDelkuKonec",ctx)("dotyk:1",1234+(predcasne?vazba[0]:d)*60000/tempo);assert.equal(n.stav,predcasne?"bad":"ok");
 }
});
