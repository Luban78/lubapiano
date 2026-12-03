/* Doporučené pětiprstové polohy; MIDI nepozná použitý prst. */
(function(root){
"use strict";
const KLIC="lubapiano-prstoklad-midi-01";
const T=[[64,65,67,69,71]], B=[[43,45,47,48,50]], T2=[...T,[71,72,74,76,77]], B2=[...B,[50,52,53,55,57]];
const POLOHY=[{treble:T},{treble:T},{treble:T2},{treble:[[60,62,64,65,67],[65,67,69,71,72]]},{bass:B},{bass:B},{bass:B2},{bass:[[36,38,40,41,43],...B]},{treble:T,bass:B},{treble:T,bass:B},{treble:T2,bass:B2}];
function zapnuto(store){try{return store.getItem(KLIC)!=="0";}catch{return true;}}
function uloz(store,hodnota){try{store.setItem(KLIC,hodnota?"1":"0");return true;}catch{return false;}}
function aktivni(midi,akademie,lekce,povoleno){return !!midi&&!!akademie&&!!povoleno&&Number.isInteger(lekce)&&lekce>=0&&lekce<POLOHY.length;}
const KROKY="lubapiano-prstoklad-polohy-01";
const vicePoloh=lekce=>Object.values(POLOHY[lekce]||{}).some(p=>p.length>1);
function krok(store,lekce){
 try{const x=JSON.parse(store.getItem(KROKY)||"{}")[lekce];return Number.isInteger(x)&&x>=0&&x<=3?x:0;}catch{return 0;}
}
function posunKroku(store,lekce,aktualni){
 if(!vicePoloh(lekce)||aktualni!==krok(store,lekce)||aktualni>=3)return false;
 try{let d;try{d=JSON.parse(store.getItem(KROKY)||"{}");}catch{d={};}if(!d||typeof d!=="object"||Array.isArray(d))d={};
 d[lekce]=aktualni+1;store.setItem(KROKY,JSON.stringify(d));return true;}catch{return false;}
}
// Dvě pevné polohy, potom předvídatelné bloky. U každé ruky vlastní stav.
// V propojení přichází změna po pěti tónech dané ruky (nikoli podle náhodného tónu).
function serie(lekce,stupen,pocet,rozsahy,random=Math.random){
 const p=POLOHY[lekce];if(!vicePoloh(lekce))return null;
 const klice=Object.keys(p),pocty={},minule={};
 return Array.from({length:pocet},(_,i)=>{
  const k=klice[i%klice.length],j=pocty[k]||0;pocty[k]=j+1;
  const pol=Math.min(p[k].length-1,stupen<2?stupen:Math.floor(j/5)%2);
  const moznosti=p[k][pol].filter(m=>rozsahy[k].includes(m));
  // Začátek bloku ukáže krajní tón směrem k předchozí poloze.
  // Při změně se nejprve uvolní ruka a přesune jako celek.
  const kandidat=stupen>=2&&j%5===0?(pol===1?moznosti[0]:j?moznosti.at(-1):moznosti[0]):null;
  const dalsi=moznosti.filter(m=>m!==minule[k]);
  const m=kandidat??(dalsi.length?dalsi:moznosti)[Math.floor(random()*(dalsi.length||moznosti.length))];
  minule[k]=m;return {midi:m,klic:k,polohaPrstu:pol,stav:null,kresba:null};
 });
}
function rozlozeni(dvojita,vyska){
 if(!dvojita)return {vyska:Math.max(238,vyska),singleY:209};
 // Logický prostor se vejde i na malý displej; žádná čísla v prostoru nožiček.
 const h=Math.max(266,vyska),r=Math.min(17,Math.max(12,(h-122)/12));
 const top=(h-(8*r+116))/2+18;
 const bass=top+4*r+58;
 return {vyska:h,trebleTop:top,bassTop:bass,dualRoztec:r,trebleY:top+4*r+30,bassY:bass+4*r+30};
}
function plan(lekce,noty){
 const polohy=POLOHY[lekce],posledni={};
 return noty.map(n=>{
  const k=n.klic,moznosti=polohy?.[k];if(!moznosti)return null;
  const pred=posledni[k];
  const aktualni=Number.isInteger(n.polohaPrstu)?n.polohaPrstu:moznosti.length===1?0:moznosti.findIndex(p=>p.includes(n.midi));
  if(aktualni<0||!moznosti[aktualni]?.includes(n.midi))return null;
  posledni[k]=aktualni;
  const i=moznosti[aktualni].indexOf(n.midi);
  return {prst:k==="bass"?5-i:i+1,poloha:aktualni,posun:pred===undefined?aktualni!==0:pred!==aktualni,klic:k};
 });
}
function rada(lekce,nazev,stupen=0){
 const polohy=POLOHY[lekce];if(!polohy)return "";
 const popisy=[];
 for(const k of ["treble","bass"]){
  const pp=polohy[k];if(!pp)continue;
  const prava=k==="treble";
  const vybrane=vicePoloh(lekce)&&stupen<2?[pp[Math.min(stupen,pp.length-1)]]:pp;
  popisy.push((prava?"Pravá":"Levá")+" ruka: "+vybrane.map(p=>nazev(p[0])+"–"+nazev(p[4])+" (palec na "+nazev(p[prava?0:4])+")").join(" / ")+".");
 }
 if(vicePoloh(lekce))popisy.unshift(["1/3 · První poloha. Hraj pomalu a nech ruku na místě.","2/3 · Druhá poloha. Před začátkem přesuň celou ruku, potom ji nech na místě.","3/3 · Propojíme polohy. Po pěti tónech dané ruky se poloha změní. Uvolni prsty, přesuň předloktí a ruku bez natahování. ↔ označuje změnu.","Polohy procvičeny. Při čtení se střídají předvídatelné bloky po pěti tónech každé ruky. Hraj uvolněně."][stupen]);
 else popisy.push("Polož všech pět prstů na sousední bílé klávesy; polohu neměň.");
 return popisy.join(" ")+" Čísla 1–5 pod notami doporučují prsty.";
}
root.LubaPrstoklad=Object.freeze({KLIC,KROKY,POLOHY,zapnuto,uloz,aktivni,plan,rada,vicePoloh,krok,posunKroku,serie,rozlozeni});
})(globalThis);
