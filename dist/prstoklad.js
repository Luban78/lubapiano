/* Doporučené pětiprstové polohy; MIDI nepozná použitý prst. */
(function(root){
"use strict";
const KLIC="lubapiano-prstoklad-midi-01";
const T=[[64,65,67,69,71]], B=[[43,45,47,48,50]], T2=[...T,[71,72,74,76,77]], B2=[...B,[50,52,53,55,57]];
const POLOHY=[{treble:T},{treble:T},{treble:T2},{treble:[[60,62,64,65,67],[65,67,69,71,72]]},{bass:B},{bass:B},{bass:B2},{bass:[[36,38,40,41,43],...B]},{treble:T,bass:B},{treble:T,bass:B},{treble:T2,bass:B2}];
function zapnuto(store){try{return store.getItem(KLIC)!=="0";}catch{return true;}}
function uloz(store,hodnota){try{store.setItem(KLIC,hodnota?"1":"0");return true;}catch{return false;}}
function aktivni(midi,akademie,lekce,povoleno){return !!midi&&!!akademie&&!!povoleno&&Number.isInteger(lekce)&&lekce>=0&&lekce<POLOHY.length;}
function plan(lekce,noty){
 const polohy=POLOHY[lekce],posledni={};
 return noty.map(n=>{
  const k=n.klic,moznosti=polohy?.[k];if(!moznosti)return null;
  const pred=posledni[k];
  const aktualni=pred!==undefined&&moznosti[pred].includes(n.midi)?pred:moznosti.findIndex(p=>p.includes(n.midi));
  if(aktualni<0)return null;
  posledni[k]=aktualni;
  const i=moznosti[aktualni].indexOf(n.midi);
  return {prst:k==="bass"?5-i:i+1,poloha:aktualni,posun:pred===undefined?aktualni!==0:pred!==aktualni,klic:k};
 });
}
function rada(lekce,nazev){
 const polohy=POLOHY[lekce];if(!polohy)return "";
 const popisy=[];
 for(const k of ["treble","bass"]){
  const pp=polohy[k];if(!pp)continue;
  const prava=k==="treble";
  popisy.push((prava?"Pravá":"Levá")+" ruka: "+pp.map(p=>nazev(p[0])+"–"+nazev(p[4])+" (palec na "+nazev(p[prava?0:4])+")").join(" / ")+".");
 }
 if(Object.values(polohy).some(p=>p.length>1))popisy.push("↔ označuje změnu polohy ruky. Zpočátku hraj v klidu a nepřepínej polohu natahováním prstů.");
 else popisy.push("Polož všech pět prstů na sousední bílé klávesy; polohu neměň.");
 return popisy.join(" ")+" Čísla 1–5 pod notami doporučují prsty.";
}
root.LubaPrstoklad=Object.freeze({KLIC,POLOHY,zapnuto,uloz,aktivni,plan,rada});
})(globalThis);
