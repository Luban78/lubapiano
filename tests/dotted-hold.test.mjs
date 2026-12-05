import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const LEKCE=vm.runInNewContext(js.slice(js.indexOf("const LEKCE ="),js.indexOf("// Lekce 18–21"))+"\nLEKCE");
function fn(n,ctx={}){const i=js.indexOf("function "+n+"(");return vm.runInNewContext("("+js.slice(i,js.indexOf("\n}",i)+2)+")",ctx);}
test("Tečky: nová lekce 32, původní plán bez povinných krátkých pomlk",()=>{
 assert.equal(LEKCE[31].krok,"dotted-hold");
 assert.equal(LEKCE[32].nazev,"Vázání not");
 assert.equal(LEKCE[36].typ,"theory");assert.equal(LEKCE[37].krok,"rhythm-final");
 const ctx={LEKCE,vybranaLekce:31,jeLekceDelek:()=>true};
 assert.ok(fn("jeLekceDrzeni",ctx)());assert.ok(fn("jeSmisenaLekceDelek",ctx)());
 assert.equal(fn("jednotkaKratkychPomlk",ctx)(),1);
});
test("Tečky: trénink opakuje nové hodnoty a zkouška zachovává jejich délky",()=>{
 const ctx={LEKCE,vybranaLekce:31,jeLekceDrzeni:()=>true,CELKEM_DRZENI:10,lekceRezim:"practice"};
 const f=fn("vygenerujCviceni",ctx),n=f();
 assert.equal(n.map(x=>x.delkaDoby).join(","),"3,3,3,1.5,1.5,1.5,0.75,0.75,3,1.5");
 ctx.lekceRezim="exam";
 assert.equal(f().map(x=>x.delkaDoby).sort().join(","),n.map(x=>x.delkaDoby).sort().join(","));
 ctx.cviceni=n;ctx.index=6;assert.equal(fn("pocetDobDrzeni",ctx)(),.75);
 ctx.index=3;assert.equal(fn("pocetDobDrzeni",ctx)(),1.5);
 ctx.index=0;assert.equal(fn("pocetDobDrzeni",ctx)(),3);
});
test("Tečky: správný tvar půlové, čtvrťové, osminové a tečka v mezeře",()=>{
 const svg=(tag,attrs={},text)=>({tag,attrs,text,children:[],append(...n){this.children.push(...n)},setAttribute(k,v){this.attrs[k]=v}});
 for(const doby of [3,1.5,.75]){
   const root=svg("svg");root.getBoundingClientRect=()=>({width:375,height:138});root.replaceChildren=()=>{root.children=[]};
   const ctx={ui:{svg:root},svg,jeLekceDrzeni:()=>true,jeLekceDelek:()=>true,jeLekceOsminova:()=>false,pocetDobDrzeni:()=>doby,index:0,stavSvg:null};
   fn("vykresliOsnovuRytmu",ctx)();
   const g=root.children.find(x=>x.tag==="g");assert.ok(g);
   assert.equal(g.attrs.class,doby===3?"rhythm-note is-half":doby===.75?"rhythm-note is-eighth":"rhythm-note");
   assert.equal(g.children.filter(x=>x.attrs.class==="rhythm-eighth-flag").length,doby===.75?1:0);
   const dot=g.children.find(x=>x.attrs.class==="rhythm-note-dot"),head=g.children.find(x=>x.tag==="ellipse");
   assert.ok(dot&&head);assert.ok(dot.attrs.cx>head.attrs.cx);assert.ok(dot.attrs.cy<head.attrs.cy);assert.equal(head.attrs.rx,14);
 }
});
test("Tečky: migrace zachová 31 splněných lekcí, starý výsledek nepřenáší",()=>{
 const data={poradiOsmin:2,poradiDoby:1,zkousky:[...Array(31).fill(2),2,0,0,0,0,0]};
 const ctx={LEKCE,AKADEMIE_KLIC:"x",localStorage:{getItem:()=>JSON.stringify(data)}};
 const f=fn("nactiPostupAkademie",ctx),p=f();
 assert.equal(p.zkousky.slice(0,31).join(","),Array(31).fill(2).join(","));assert.equal(p.zkousky[31],0);
 data.poradiTeckovanych=1;assert.equal(f().zkousky[31],2);
});
test("Tečky: měření je od vlastního stisku, bez nutnosti trefit tik",()=>{
 for(const d of [3,1.5,.75])for(const tempo of [20,40,60]){
  const n={delkaDoby:d,stav:null},stav={typ:"run",zacatek:0,drzeno:{cislo:0,identifikator:"dotyk:1",casStart:1234}};
  const ctx={rytmusStav:stav,rucnePozastaveno:false,hotovo:false,cviceni:[n],index:0,RYTMUS_TEMPO:tempo,pocetDobDrzeni:()=>d,jeLekceDrzeni:()=>true,jeSmisenaLekceDelek:()=>true,toleranceDelky:()=>200,posledniMereniDrzeni:null,lekceRezim:"practice",zmenaStatistik(){},aktualizujVoditkoDelky(){},zpetnaVazba(){},konciCviceni(){}};
  fn("odpovezNaDelkuKonec",ctx)("dotyk:1",1234+d*60000/tempo);
  assert.equal(n.stav,"ok");assert.equal(n.odchylkaDelky,0);
 }
});

test("Tečky: převod trenéra a záložek zachová výsledky lekcí 1–31 a nepřenese slabinu krátkých pomlk",()=>{
 const data={poradiOsmin:2,poradiDoby:1,lekce:Array.from({length:37},(_,i)=>({pocet:i+1,posledni:{presnost:100,typ:"practice"},rytmus:{prerusenaSlabina:i===31}}))};
 let raw=data;
 const read=fn("nactiZaznamyTrenera",{LEKCE,TRENER_KLIC:"x",localStorage:{getItem:()=>JSON.stringify(raw)},bezpecnyPocet:n=>Number.isSafeInteger(n)?n:0});
 const t=read();
 assert.equal(t.lekce.slice(0,31).map(x=>x.pocet).join(","),data.lekce.slice(0,31).map(x=>x.pocet).join(","));
 assert.equal(t.lekce[31].pocet,0);assert.equal(t.lekce[31].posledni,null);assert.equal(t.lekce[31].rytmus.prerusenaSlabina,false);
 t.lekce[31].pocet=4;raw=t;assert.equal(read().lekce[31].pocet,4,"převod se nesmí opakovat");
 let nav={poradiDoby:1,posledni:31,oblibene:[0,30,31,32,36],otevrenaKapitola:"rytmus"};
 const readNav=fn("nactiNavigaciAkademie",{LEKCE,KAPITOLY:[{id:"rytmus"}],AKADEMIE_NAVIGACE_KLIC:"x",localStorage:{getItem:()=>JSON.stringify(nav)},postupAkademie:{prechodZPoradiV1:false}});
 const n=readNav();assert.equal(n.posledni,31);assert.equal(n.oblibene.join(","),"0,30,36,31,35");
 nav=n;assert.equal(readNav().oblibene.join(","),n.oblibene.join(","));
});
