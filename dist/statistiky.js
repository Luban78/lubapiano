/* Statistiky: skutečná historie učitele, bez zápisu do dat. */
(function(root){
"use strict";
const jeCteni=p=>p.lekce>=0&&p.lekce<=10&&["cteni-still","cteni-moving"].includes(p.pomoc);
const jeCas=x=>Number.isFinite(x)&&x>=100&&x<=60000;
function prehled(data,profil,rezim="still",obdobi="20"){
  const p=data?.profily?.[profil];
  const vse=Object.values(p?.lekce||{}).flat().filter(a=>a&&a.profil===profil&&Number.isFinite(a.cas)&&a.celkem>0).sort((a,b)=>a.cas-b.cas);
  const cteni=vse.filter(jeCteni);
  const pohyb=cteni.filter(a=>a.pomoc==="cteni-moving"&&a.tempo>0);
  const posledni=vse.slice(-10);
  const soucet=posledni.reduce((a,b)=>a+b.celkem,0);
  const presnost=soucet?Math.round(posledni.reduce((a,b)=>a+b.spravne,0)/soucet*100):null;
  const tempa=pohyb.map((a,i)=>({tempo:a.tempo,lekce:a.lekce+1,rezim:a.rezim,presnost:Math.round(a.spravne/a.celkem*100),poradi:i+1}));
  const zkousky=pohyb.filter(a=>a.rezim==="exam"&&a.spravne===a.celkem);
  const skupiny=new Map();
  for(const a of cteni){
    if(a.pomoc!=="cteni-"+rezim||!Array.isArray(a.noty))continue;
    for(const n of a.noty){
      if(!Array.isArray(n)||n[1]!=="ok"||!Number.isInteger(n[0])||!jeCas(n[2]))continue;
      if(rezim==="moving"&&!(a.tempo>0))continue;
      const v=skupiny.get(n[0])||{midi:n[0],soucet:0,pocet:0,vahani:0,plynule:0};
      v.soucet+=rezim==="still"?n[2]:Math.max(0,n[2]-60000/a.tempo);v.pocet++;
      if(n[3]===1){v.vahani=Math.min(3,v.vahani+1);v.plynule=0;}
      else if(n[3]===0){v.plynule++;if(v.plynule>=3)v.vahani=0;}
      else v.plynule=0;
      skupiny.set(n[0],v);
    }
  }
  const noty=[...skupiny.values()].map(n=>({midi:n.midi,ms:Math.round(n.soucet/n.pocet),pocet:n.pocet,slabina:n.vahani>=2})).sort((a,b)=>b.ms-a.ms||a.midi-b.midi);
  return {pocet:vse.length,presnost,pocetZkousek:vse.filter(a=>a.rezim==="exam"&&a.spravne===a.celkem).length,
    zkouskoveTempo:zkousky.at(-1)?.tempo??null,maxTempo:tempa.length?Math.max(...tempa.map(a=>a.tempo)):null,
    tempa:obdobi==="all"?tempa:tempa.slice(-(obdobi==="10"?10:20)),noty,
    zamereni:noty.filter(n=>n.slabina).slice(0,5).map(n=>n.midi)};
}
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;}
function svg(tag,attrs={},txt){const n=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(txt!==undefined)n.textContent=txt;return n;}
function graf(tempa){
  const v=svg("svg",{viewBox:"0 0 340 190",class:"stats-chart",role:"img","aria-label":"Vývoj tempa: "+tempa.map(a=>a.tempo).join(", ")+" not za minutu"});
  const max=Math.max(40,Math.ceil(Math.max(...tempa.map(a=>a.tempo))/20)*20);
  const x=i=>tempa.length===1?184:35+i*287/(tempa.length-1),y=t=>152-t/max*128;
  for(let n=0;n<=max;n+=20)v.append(svg("line",{x1:35,x2:322,y1:y(n),y2:y(n),stroke:"#416675","stroke-width":1}),svg("text",{x:28,y:y(n)+4,"text-anchor":"end","font-size":10,fill:"#b8d4dc"},n));
  if(tempa.length>1)v.append(svg("polyline",{points:tempa.map((a,i)=>x(i)+","+y(a.tempo)).join(" "),fill:"none",stroke:"#61dce9","stroke-width":2.5,"stroke-linejoin":"round"}));
  const krok=Math.max(1,Math.ceil(tempa.length/10));
  tempa.forEach((a,i)=>{
    const g=svg("circle",{cx:x(i),cy:y(a.tempo),r:tempa.length>40?1.8:3.3,fill:a.rezim==="exam"?"#a8e8ad":"#61dce9"});
    g.append(svg("title",{}, "Série "+a.poradi+" · lekce "+a.lekce+" · "+a.tempo+" not/min · "+a.presnost+" %"));v.append(g);
    if(i===0||i===tempa.length-1||i%krok===0)v.append(svg("text",{x:x(i),y:169,"text-anchor":"middle","font-size":9,fill:"#b8d4dc"},a.poradi));
  });
  const a=tempa.at(-1);v.append(svg("text",{x:x(tempa.length-1),y:y(a.tempo)-8,"text-anchor":tempa.length===1?"middle":"end","font-size":12,"font-weight":700,fill:"#e7fafa"},a.tempo));
  v.append(svg("text",{x:180,y:186,"text-anchor":"middle","font-size":10,fill:"#b8d4dc"},"Série v pohybu"));
  return v;
}
function vykresli(panel,data,profil,rezim,obdobi,nazevNoty){
  const d=prehled(data,profil,rezim,obdobi);
  const souhrn=panel.querySelector("#statsSummary"),tempo=panel.querySelector("#statsTempoChart"),noty=panel.querySelector("#statsNotes"),rada=panel.querySelector("#statsAdvice");
  souhrn.replaceChildren();tempo.replaceChildren();noty.replaceChildren();rada.replaceChildren();
  for(const [nazev,hodnota,jednotka] of [
    ["Uložené série",d.pocet,""],["Úspěšnost posledních 10 sérií",d.presnost===null?"—":d.presnost+" %",""],
    ["Poslední bezchybná zkouška v pohybu",d.zkouskoveTempo??"—","not/min"],["Nejvyšší vyzkoušené tempo",d.maxTempo??"—","not/min"]]){
    const karta=el("div",undefined,"stats-metric");karta.append(el("span",nazev),el("strong",String(hodnota)),el("small",jednotka));souhrn.append(karta);
  }
  if(d.tempa.length)tempo.append(graf(d.tempa),el("p","Tyrkysová: trénink · zelená: zkouška","stats-caption"));
  else tempo.append(el("p","Zatím nemáme uložené série čtení v pohybu.","stats-empty"));
  panel.querySelector("#statsNoteCaption").textContent=rezim==="still"?"Průměrný čas správné první odpovědi v klidu.":"Průměrná kladná prodleva nad očekávaný interval mezi notami. Nejde o reakční čas.";
  if(d.noty.length){
    const max=Math.max(1,...d.noty.map(n=>n.ms));
    for(const n of d.noty){
      const radek=el("div",undefined,"stats-note-row");
      const popis=el("div",undefined,"stats-note-label");popis.append(el("strong",nazevNoty(n.midi)),el("small",n.pocet+" měř."));radek.append(popis);
      const track=el("div",undefined,"stats-note-track"),bar=el("span");bar.style.width=(100*n.ms/max)+"%";if(n.slabina)bar.classList.add("is-hesitant");track.append(bar);radek.append(track);
      const hodnota=el("span",n.ms+" ms","stats-note-value");if(n.slabina){hodnota.classList.add("is-hesitant");hodnota.title="Opakované váhání";hodnota.setAttribute("aria-label",n.ms+" milisekund, opakované váhání");}
      radek.append(hodnota);noty.append(radek);
    }
    noty.append(el("p","Oranžová: opakované váhání · počet měření u každé noty.","stats-caption"));
  }else noty.append(el("p","Zatím nemáme individuální časy pro tento režim. Objeví se po dokončení nových cvičení s měřením.","stats-empty"));
  if(!d.pocet)rada.append(el("p","Pro tento profil ještě nemáme výsledky. Až dokončíš cvičení v Akademii, uvidíš je tady."));
  else {
    rada.append(el("p","Bezchybných zkoušek v uložené historii: "+d.pocetZkousek+"."));
    if(d.zamereni.length)rada.append(el("p","Opakované váhání v tomto režimu: "+d.zamereni.map(nazevNoty).join(", ")+". Učitel sleduje i jistotu správných odpovědí."));
    else rada.append(el("p",d.noty.length?"V tomto režimu zatím nevidíme opakované váhání.":"Na posouzení jistoty zatím chybí měření."));
  }
}
root.LubaStatistiky=Object.freeze({prehled,vykresli});
})(globalThis);
