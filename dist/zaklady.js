/* Lekce 0: praktická průprava pro člověka, který nikdy neviděl noty.
 * Samostatné číslování a úložiště; nemění indexy Akademie.
 */
(function(root){
"use strict";
const KLIC="lubapiano-lekce0-dotyk-01";
const NAZVY=["C","Cis","D","Dis","E","F","Fis","G","Gis","A","Ais","H"];
const bile=[0,2,4,5,7,9,11];
const jmeno=m=>NAZVY[m%12];
const plne=m=>jmeno(m)+(Math.floor(m/12)-1);
const klav=(cil,navod=false,zadani=null)=>({typ:"key",cil,navod,zadani:zadani||("Zahraj "+plne(cil)+".")});
const posuvka=(cil,zadani,navod=false)=>({...klav(cil,navod,zadani),posuvka:true});
const vyber=(zadani,moznosti,cil,napoveda)=>({typ:"choice",zadani,moznosti,cil,napoveda});
const poloha=(p)=>({typ:"staff",p,cil:p%2===0?p/2+1:(p+1)/2,zadani:"Na které "+(p%2===0?"lince":"mezeře")+" leží hlavička?",moznosti:p%2===0?[1,2,3,4,5]:[1,2,3,4]});
const nota=(cil,navod=false)=>({typ:"note",cil,navod,zadani:navod?"Propoj notu se svítící klávesou.":"Najdi na klaviatuře tón podle noty."});
const STUPNE=[
 {nazev:"Vítej u piana",text:"Klavír má bílé a černé klávesy. Vlevo jsou hluboké tóny, vpravo vysoké. Stiskni zvýrazněné klávesy a poslouchej rozdíl. Zatím nehrajeme do rytmu, klávesu stačí krátce stisknout.",otazky:[klav(60,true,"Zahraj nižší tón C."),klav(72,true,"Zahraj vyšší tón C.")]},
 {nazev:"Najdi C podle černých kláves",text:"Černé klávesy tvoří skupiny po dvou a po třech. C je bílá klávesa těsně vlevo od dvojice černých. E je vpravo od dvojice, F vlevo od trojice.",otazky:[klav(60,true),klav(72,true),klav(60,false,"Najdi C v levé skupině."),klav(72,false,"Najdi C v pravé skupině.")]},
 {nazev:"Sedm názvů tónů",text:"Bílé klávesy se jmenují C, D, E, F, G, A, H. Za H následuje další C. V českém značení používáme H; v anglických notách se stejný tón značí B. Půltón je vzdálenost mezi dvěma sousedními klávesami (bílými nebo černými). Křížek ♯ zvyšuje tón o půltón (C → Cis), béčko ♭ snižuje o půltón (D → Des). Cis a Des jsou na pianu stejná černá klávesa, ale v notách se zapisují jinak. H snížené o půltón se česky jmenuje B. Mezi E–F a H–C je půltón i bez černé klávesy. Odrážka ♮ ruší účinek posuvky nebo předznamenání pro daný tón. Zatím si zapamatuj jejich význam; čtení v osnově si procvičíme v kapitole Pokročilé čtení not.",otazky:[...bile.map(n=>klav(60+n,true)),...[64,67,62,69,65,71,60].map(n=>klav(n)),vyber("Co udělá křížek ♯ s tónem C?",["Zvýší na Cis","Sníží na Ces","Nezmění tón"],0,"Křížek zvyšuje tón o půltón."),vyber("Co udělá béčko ♭ s tónem D?",["Zvýší na Dis","Sníží na Des","Nezmění tón"],1,"Béčko snižuje tón o půltón."),vyber("Které tóny používají stejnou klávesu?",["Cis a D","Cis a Des","C a Des"],1,"Cis a Des mají stejnou výšku na pianu."),vyber("Co znamená odrážka ♮?",["Zvýšit tón","Snížit tón","Zrušit změnu výšky"],2,"Odrážka vrací tón na jeho přirozenou výšku."),vyber("Jak se jmenuje H snížené o půltón?",["B","His","A"],0,"V českém značení je H s béčkem B."),vyber("Mezi kterými bílými klávesami je půltón?",["C–D","E–F","F–G"],1,"Mezi E a F neleží černá klávesa."),posuvka(61,"Cis: zahraj zvýrazněnou klávesu napravo od C.",true),posuvka(61,"Des: stejná klávesa, tentokrát vlevo od D.",true),posuvka(63,"Dis: černá klávesa napravo od D.",true),posuvka(66,"Fis: černá klávesa napravo od F.",true),posuvka(68,"As: černá klávesa vlevo od A.",true),posuvka(70,"B: tón H snížený o půltón.",true),posuvka(66,"Najdi Fis bez zvýraznění."),posuvka(63,"Najdi Es bez zvýraznění."),posuvka(68,"Najdi Gis bez zvýraznění."),posuvka(70,"Najdi Ais bez zvýraznění."),posuvka(65,"Najdi Eis: E zvýšené o půltón."),posuvka(71,"Najdi Ces5: C5 snížené o půltón.")]},
 {nazev:"Oktávy a celé piano",text:"Oktáva je vzdálenost mezi dvěma tóny stejného jména, například C4 a C5. Číslované oktávy začínají tónem C. Běžné piano má 88 kláves od A0 po C8: sedm úplných oktáv C1 až H7 a krajní tóny. C4 je prostřední C; vyšší číslo znamená vyšší polohu.",prehled:true,otazky:[vyber("Kde začíná další číslovaná oktáva?",["C","A","H"],0,"Po H přichází C s vyšším číslem."),vyber("Kolik kláves má běžné piano?",["61","76","88"],2,"Standardní piano má 88 kláves. Menší nástroje mohou mít méně."),klav(72,false,"Najdi C5, o oktávu výš než C4.")]},
 {nazev:"Pět linek a čtyři mezery",text:"Notová osnova má pět linek a čtyři mezery. Číslujeme je odspodu nahoru. Hlavička noty sedí buď přímo na lince, nebo mezi dvěma linkami. Poloha hlavičky, nikoli nožičky, určuje výšku tónu.",otazky:[poloha(0),poloha(1),poloha(4),poloha(3),poloha(8),poloha(7),poloha(2)]},
 {nazev:"Houslový klíč",text:"Houslový klíč určuje polohu tónů. Jeho závit obepíná druhou linku, na níž leží G4. Proto se mu říká G-klíč. V klavírních notách bývá nahoře a často jej hraje pravá ruka. Výška tónu závisí na klíči.",otazky:[{...nota(67,true),zadani:"Najdi G4 na druhé lince."},vyber("Kterou linku označuje houslový klíč?",["První","Druhou","Pátou"],1,"Je to G4 na druhé lince odspodu.")]},
 {nazev:"Pomocné linky a prostřední C",text:"Noty mohou být i pod nebo nad osnovou. Krátká pomocná linka prodlužuje osnovu jen tam, kde ji nota potřebuje. C4 leží v houslovém klíči na první pomocné lince pod osnovou. D4 leží těsně pod osnovou, E4 na spodní lince.",otazky:[nota(60,true),nota(62,true),nota(64,true),nota(60),nota(62),nota(64)]},
 {nazev:"Pomůcka pro linky: E G H D F",text:"Odspodu jsou na linkách houslového klíče E4, G4, H4, D5, F5. Pomůcka: Eva, Gábina hrají doma flétnu. První písmena slov ti připomenou pořadí. Časem se naučíš poznávat noty přímo, bez věty.",memo:{p:[0,2,4,6,8],n:["E","G","H","D","F"]},otazky:[64,67,71,74,77].map(n=>nota(n,true)).concat([71,64,77,67,74].map(n=>nota(n)))},
 {nazev:"Pomůcka pro mezery: F A C E",text:"V mezerách houslového klíče jsou odspodu F4, A4, C5, E5. Dohromady tvoří anglické slovo FACE (obličej). Česká pomůcka: Fanda a Cyril experimentují. Nezapomeň počítat odspodu.",memo:{p:[1,3,5,7],n:["F","A","C","E"]},otazky:[65,69,72,76].map(n=>nota(n,true)).concat([72,65,76,69].map(n=>nota(n)))},
 {nazev:"Spoj notu, klávesu a zvuk",text:"Teď propojíme všechno od C4 po C5. Hraj krátkým stiskem svítící klávesy. Zatím nezáleží na délce noty ani na rychlosti. Později se naučíme rytmus, pomlky a různé délky.",otazky:[60,62,64,65,67,69,71,72].map(n=>nota(n,true))},
 {nazev:"Druhá osnova: basový klíč",text:"Klavírní noty mají často dvě osnovy. Horní s houslovým klíčem většinou hraje pravá ruka, spodní s basovým klíčem levá. Dvě tečky basového klíče obklopují čtvrtou linku F3. V basovém klíči platí jiné polohy not. Naučíme se je v basové kapitole. Na dotykové klaviatuře zatím budeme hrát vždy jednu notu.",bas:true,otazky:[vyber("Který klíč obvykle používá spodní osnova klavíru?",["Houslový","Basový"],1,"Spodní osnova má obvykle basový klíč."),vyber("Jsou polohy tónů v obou klíčích stejné?",["Ano","Ne"],1,"Klíč určuje, jaké tóny jednotlivé linky znamenají.")]},
 {nazev:"Prsty a jejich čísla",text:"Na skutečném pianu používáme pět prstů každé ruky: 1 palec, 2 ukazovák, 3 prostředník, 4 prsteník, 5 malíček. Ruku nech uvolněnou, prsty mírně zakulacené. Když další tóny leží mimo pětiprstovou polohu, nepřetahuj prsty násilím. Uvolni ruku a přesuň ji s předloktím do připravené polohy. Stejnou frázi cvič se stejným prstokladem. Pohyb má být přirozený, ne strnulý. Pravá ruka: palec na C4, další prsty na D4, E4, F4, G4. Levá ruka: malíček na C3, prsteník na D3, prostředník na E3, ukazovák na F3 a palec na G3. Je to příklad polohy, ne pravidlo pro všechny skladby. Při MIDI cvičení ti učitel ukáže čísla pod notami. Na mobilu se učíme jen číst noty. MIDI pozná tón, ale ne použitý prst.",prstoklad:true,otazky:[vyber("Jaké číslo má palec levé ruky?",["1","3","5"],0,"Palec je vždy číslo 1."),vyber("Jaké číslo má malíček pravé ruky?",["1","4","5"],2,"Malíček je vždy číslo 5."),vyber("Kterým prstem pravé ruky zahraješ E4 v poloze C4–G4?",["2","3","4"],1,"E4 je třetí klávesa od palce, tedy prostředník."),vyber("Kterým prstem levé ruky zahraješ C3 v poloze C3–G3?",["1","3","5"],2,"V levé ruce leží na C3 malíček, číslo 5.")]},
 {nazev:"Zkus to samostatně",text:"Teď žádná svítící klávesa ani jméno noty. V klidu přečti polohu hlavičky a zahraj. Pomůcky pro linky a mezery si můžeš říkat v duchu. Když se spleteš, učitel ti pomůže; chybný úkol si potom zopakuješ bez pomoci.",test:true,otazky:[67,60,65,71,62,72,64,69,74,77,76].map(n=>nota(n))}
];
const prazdny=()=>({stupen:0,otazka:0,chyba:false,hotovo:false});
function nacti(store){
  try{
    const p=JSON.parse(store.getItem(KLIC)||"null");
    // Původní závěrečná část se posunula z indexu 11 na 12.
    if(p&&p.verze!==2&&p.stupen===11)p.stupen=12;
    if(p&&Number.isInteger(p.stupen)&&p.stupen>=0&&p.stupen<STUPNE.length&&Number.isInteger(p.otazka)&&p.otazka>=0&&p.otazka<STUPNE[p.stupen].otazky.length&&typeof p.chyba==="boolean"&&typeof p.hotovo==="boolean")return {...p};
  }catch{}
  return prazdny();
}
function uloz(store,p){try{store.setItem(KLIC,JSON.stringify({...p,verze:2}));return true;}catch{return false;}}
function odpovez(p,hodnota){
  if(p.hotovo)return {stav:p,spravne:false};
  const k=STUPNE[p.stupen],q=k.otazky[p.otazka];
  if(hodnota!==q.cil)return {stav:{...p,chyba:true},spravne:false};
  if(p.otazka+1<k.otazky.length)return {stav:{...p,otazka:p.otazka+1},spravne:true};
  if(k.test&&p.chyba)return {stav:{...p,otazka:0,chyba:false},spravne:true,opakovat:true};
  if(p.stupen+1===STUPNE.length)return {stav:{...p,hotovo:true},spravne:true,dokonceno:true};
  return {stav:{stupen:p.stupen+1,otazka:0,chyba:false,hotovo:false},spravne:true,novyStupen:true};
}
const svgNS="http://www.w3.org/2000/svg";
function element(tag,txt,cls){
  const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;
}
function svg(tag,attrs={},txt){
  const n=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(txt!==undefined)n.textContent=txt;return n;
}
function klavesnice(q,od,doMidi,ukaz,odp,sound){
  const box=element("div",undefined,"intro-keyboard");
  const white=[];for(let m=od;m<=doMidi;m++)if(bile.includes(m%12))white.push(m);
  box.style.setProperty("--keys",white.length);
  const radek=element("div",undefined,"intro-white-keys");
  const popis=q.typ==="key"||q.navod||ukaz;
  white.forEach((m,i)=>{
    const b=element("button",popis?plne(m):"","intro-white-key");
    b.type="button";b.setAttribute("aria-label",popis?plne(m):"Bílá klávesa "+(i+1));b.dataset.midi=m;
    if((q.navod||ukaz)&&m===q.cil)b.classList.add("intro-key-hint");
    b.onclick=()=>{sound(m);odp(m);};radek.append(b);
  });
  box.append(radek);
  white.forEach((m,i)=>{
    if(![0,2,5,7,9].includes(m%12)||m+1>doMidi)return;
    const popisky={1:"Cis/Des",3:"Dis/Es",6:"Fis/Ges",8:"Gis/As",10:"Ais/B"};
    const b=element("button",q.posuvka&&(q.navod||ukaz)?popisky[(m+1)%12]:undefined,"intro-black-key");b.type="button";b.setAttribute("aria-label",popis?plne(m+1):"Černá klávesa za bílou "+(i+1));b.dataset.midi=m+1;b.style.left=((i+1)/white.length*100)+"%";if(q.posuvka&&(q.navod||ukaz))b.classList.add("intro-accidental-label");if((q.navod||ukaz)&&m+1===q.cil)b.classList.add("intro-key-hint");b.onclick=()=>{sound(m+1);odp(m+1);};box.append(b);
  });
  return box;
}
function osnova(q,memo){
  const v=svg("svg",{viewBox:memo?"0 0 340 160":"0 0 240 160",class:memo?"intro-staff intro-memo-staff":"intro-staff intro-single-staff",role:"img","aria-label":q.typ==="staff"?"Nota v osnově":q.navod?"Nota "+plne(q.cil):"Nota v houslovém klíči"});
  const y=p=>106-p*10;
  for(let i=0;i<5;i++){
    v.append(svg("line",{x1:22,x2:memo?326:226,y1:y(i*2),y2:y(i*2),stroke:"#b8dce2","stroke-width":1.4}));
    if(q.typ==="staff")v.append(svg("text",{x:10,y:y(i*2)+4,"font-size":10,fill:"#badce2","text-anchor":"middle"},i+1));
  }
  if(q.typ==="note")v.append(svg("text",{x:25,y:108,"font-size":68,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eefafa"},"𝄞"));
  const kresli=(p,x,popis)=>{
    if(p<=-2||p>=10){for(let z=p<0?-2:10;p<0?z>=p:z<=p;z+=p<0?-2:2)v.append(svg("line",{x1:x-17,x2:x+17,y1:y(z),y2:y(z),stroke:"#b8dce2","stroke-width":1.4}));}
    v.append(svg("ellipse",{cx:x,cy:y(p),rx:10,ry:6.5,fill:"#61dce9",transform:"rotate(-20 "+x+" "+y(p)+")"}));
    if(p>=4)v.append(svg("line",{x1:x-9,x2:x-9,y1:y(p),y2:y(p)+34,stroke:"#61dce9","stroke-width":2}));
    else v.append(svg("line",{x1:x+9,x2:x+9,y1:y(p),y2:y(p)-34,stroke:"#61dce9","stroke-width":2}));
    if(popis)v.append(svg("text",{x,y:153,"text-anchor":"middle","font-size":13,"font-weight":700,fill:"#dff7fa"},popis));
  };
  if(memo){memo.p.forEach((p,i)=>kresli(p,110+i*46,memo.n[i]));}
  else if(q.typ==="staff")kresli(q.p,133,"");
  else {const i=(Math.floor(q.cil/12)-5)*7+bile.indexOf(q.cil%12);kresli(i-2,145,q.navod?plne(q.cil):"");}
  return v;
}
function celePiano(){
  const v=svg("svg",{viewBox:"0 0 520 80",class:"intro-piano-overview",role:"img","aria-label":"88 kláves od A0 po C8, C4 uprostřed"});
  const w=[];for(let m=21;m<=108;m++)if(bile.includes(m%12))w.push(m);
  w.forEach((m,i)=>{
    v.append(svg("rect",{x:i*10,y:15,width:9.6,height:45,rx:.7,fill:m===60?"#61dce9":"#f2f7f8",stroke:"#7ca0a8","stroke-width":.3}));
    if(m%12===0)v.append(svg("text",{x:i*10+5,y:72,"font-size":9,"text-anchor":"middle",fill:"#d4edf1"},plne(m)));
    if(i===0)v.append(svg("text",{x:5,y:10,"font-size":9,fill:"#d4edf1"},"A0"));
  });
  w.forEach((m,i)=>{if([0,2,5,7,9].includes(m%12)&&m+1<=108)v.append(svg("rect",{x:i*10+7,y:15,width:6,height:27,rx:.7,fill:"#13252c"}));});
  return v;
}
function basovyPrehled(){
  const v=svg("svg",{viewBox:"0 0 340 210",class:"intro-staff intro-dual-staff",role:"img","aria-label":"Houslová a basová osnova, F3 na čtvrté lince basové osnovy"});
  for(const top of [38,139])for(let i=0;i<5;i++)v.append(svg("line",{x1:20,x2:320,y1:top+i*12,y2:top+i*12,stroke:"#b8dce2","stroke-width":1.2}));
  // Popisky mají vlastní pás mimo linky. Basový klíč kreslíme s tečkami
  // přesně nad a pod F3 (čtvrtá linka odspodu, y=151).
  v.append(svg("text",{x:24,y:86,"font-size":51,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eefafa"},"𝄞"),
    svg("path",{d:"M25 151 C24 139 40 136 47 142 C60 153 43 171 25 179 C37 169 51 152 42 145 C36 140 30 144 30 151 Z",fill:"#eefafa"}),
    svg("circle",{cx:59,cy:145,r:2.5,fill:"#eefafa"}),svg("circle",{cx:59,cy:157,r:2.5,fill:"#eefafa"}),
    svg("ellipse",{cx:155,cy:151,rx:9,ry:5.5,transform:"rotate(-20 155 151)",fill:"#61dce9"}),
    svg("line",{x1:164,x2:164,y1:150,y2:124,stroke:"#61dce9","stroke-width":2}),
    svg("text",{x:155,y:132,"text-anchor":"middle","font-size":12,fill:"#eaf9fb"},"F3"),
    svg("text",{x:320,y:25,"text-anchor":"end","font-size":13,fill:"#d4edf1"},"Houslový · obvykle pravá ruka"),
    svg("text",{x:320,y:115,"text-anchor":"end","font-size":13,fill:"#d4edf1"},"Basový · obvykle levá ruka"));
  return v;
}
function prehledPrstokladu(){
  const v=svg("svg",{viewBox:"0 0 340 118",class:"intro-staff intro-finger-guide",role:"img","aria-label":"Pravá ruka C4 až G4, prsty 1 až 5. Levá ruka C3 až G3, prsty 5 až 1."});
  for(const [j,od,prava] of [[0,60,true],[1,48,false]]){
    const x0=8+j*170;
    v.append(svg("text",{x:x0+77,y:12,"text-anchor":"middle","font-size":11,fill:"#bcecf0"},prava?"Pravá ruka":"Levá ruka"));
    [0,2,4,5,7].forEach((n,i)=>{
      const x=x0+i*30;
      v.append(svg("rect",{x,y:20,width:29,height:92,rx:2,fill:"#eaf4f5",stroke:"#68858e"}),svg("text",{x:x+14.5,y:85,"text-anchor":"middle","font-size":15,"font-weight":700,fill:"#176b7b"},prava?i+1:5-i),svg("text",{x:x+14.5,y:104,"text-anchor":"middle","font-size":10,fill:"#103542"},plne(od+n)));
    });
    for(const i of [0,1,3])v.append(svg("rect",{x:x0+i*30+21,y:20,width:17,height:45,rx:2,fill:"#142830"}));
  }
  return v;
}
function vytvor(panel,store,sound,hotovoFn){
  let stav=nacti(store),ukaz=false,zprava="",ceka=false,casovac=null,reakceMidi=null;
  function pozastav(){
    if(casovac!==null)clearTimeout(casovac);
    casovac=null;ceka=false;zprava="";ukaz=false;reakceMidi=null;
  }
  function aktualizuj(){
    pozastav();stav=nacti(store);kresli();
  }
  function kresli(){
    panel.replaceChildren();reakceMidi=null;
    const k=STUPNE[stav.stupen],q=k.otazky[stav.otazka];
    const klavesy=!stav.hotovo&&(q.typ==="key"||q.typ==="note");
    panel.classList.toggle("intro-has-keys",klavesy);
    panel.classList.toggle("intro-completed",stav.hotovo);
    panel.classList.toggle("intro-has-staff",!stav.hotovo&&(q.typ==="staff"||q.typ==="note"));
    const head=element("div",undefined,"intro-header");
    head.append(element("p","LEKCE 0 · ZÁKLADY","eyebrow"),element("span",stav.hotovo?"Dokončeno ✓":(stav.stupen+1)+" / "+STUPNE.length+" částí","intro-step"));
    const progress=element("div",undefined,"intro-progress");progress.setAttribute("role","progressbar");progress.setAttribute("aria-valuemin",0);progress.setAttribute("aria-valuemax",STUPNE.length);progress.setAttribute("aria-valuenow",stav.hotovo?STUPNE.length:stav.stupen);
    const fill=element("span");fill.style.width=(stav.hotovo?100:stav.stupen/STUPNE.length*100)+"%";progress.append(fill);
    panel.append(head,progress);
    if(stav.hotovo){
      panel.append(element("h2","První setkání s notami zvládnuto!"),element("p","Umíš se orientovat na klaviatuře a v houslové osnově. V další lekci budeme poznávat první tři noty. Rytmus a délky přidáme později."));
      const b=element("button","Pokračovat do lekce 1 🎹","primary-button");b.onclick=hotovoFn;
      const r=element("button","Zopakovat lekci 0","secondary-button");r.onclick=()=>{stav=prazdny();uloz(store,stav);ukaz=false;zprava="";kresli();};panel.append(b,r);return;
    }
    const guide=element("div",undefined,"intro-guide");
    const vysvetleni=element("div",undefined,"intro-explanation");
    vysvetleni.tabIndex=0;
    vysvetleni.setAttribute("aria-label","Vysvětlení učitele");
    vysvetleni.append(element("p",k.text));
    guide.append(element("h2",k.nazev),vysvetleni);
    if(k.bas)guide.append(basovyPrehled());
    if(k.prstoklad)guide.append(prehledPrstokladu());
    if(k.memo&&!k.test&&q.navod)guide.append(osnova(q,k.memo));
    const task=element("div",undefined,"intro-task");
    if(q.typ==="note")task.classList.add("intro-note-task");
    if(q.typ==="staff")task.classList.add("intro-position-task");
    task.append(element("p","ÚKOL "+(stav.otazka+1)+" / "+k.otazky.length,"eyebrow"),element("h3",q.zadani));
    const feedback=element("p",zprava,"intro-feedback");feedback.setAttribute("role","status");
    function reakce(hodnota){
      if(ceka)return;
      const vys=odpovez(stav,hodnota);stav=vys.stav;
      const saved=uloz(store,stav);
      if(!vys.spravne){
        ukaz=q.typ==="note"||q.typ==="key";
        zprava=(q.napoveda|| (ukaz?"Zkus zvýrazněnou klávesu.": "Počítej od spodní linky nahoru."))+(saved?"":" Pokrok se nepodařilo uložit.");
        kresli();return;
      }
      ukaz=false;
      zprava=vys.opakovat?"Správně. Ještě ověříme celou závěrečnou část bez pomoci.":vys.novyStupen?"Výborně! Pokračujeme další částí.":"Správně! ✓";
      if(!saved)zprava+=" Pokrok se nepodařilo uložit.";
      ceka=true;feedback.textContent=zprava;
      // Úspěch patří výhradně zodpovězenému úkolu.
      casovac=setTimeout(()=>{
        casovac=null;if(!ceka)return;
        ceka=false;zprava="";kresli();
      },380);
    }
    if(klavesy)reakceMidi=reakce;
    if(q.typ==="staff"||q.typ==="note")task.append(osnova(q));
    let klaviatura=null;
    if(klavesy){
      const niz=60,vys=83;
      if(q.typ==="note")task.append(element("p","Klaviatura C4–H5. Levé C je prostřední C4.","intro-range"));
      klaviatura=klavesnice(q,niz,vys,ukaz,reakce,sound);
    }else{
      const moznosti=element("div",undefined,"intro-options");
      q.moznosti.forEach((m,i)=>{const b=element("button",String(m),"secondary-button");b.type="button";b.onclick=()=>reakce(q.typ==="staff"?m:i);moznosti.append(b);});task.append(moznosti);
    }
    task.append(feedback);
    panel.append(guide,task);
    if(klaviatura)panel.append(klaviatura);
  }
  return {aktualizuj,pozastav,midi(m){if(!reakceMidi||ceka||!Number.isInteger(m))return false;reakceMidi(m);return true;}};
}
function textZacatku(p,maPokusy,hotovaLekce){
  if(hotovaLekce||p.hotovo&&!maPokusy)return "▶ Pokračovat další lekcí";
  return maPokusy||p.hotovo||p.stupen>0||p.otazka>0||p.chyba?"▶ Pokračovat v učení":"▶ Začít se učit";
}
const PRUVODCE=[
 {nadpis:"Vítej v LubaPianu",text:"Nikdy jsi neviděl noty? Nevadí. Tvůj učitel tě provede od úplných základů klaviatury až ke čtení not. Nemusíš umět nic předem."},
 {nadpis:"Akademie – tady začni",text:"V Akademii učitel postupně vysvětluje nové věci, ukazuje je a připravuje cvičení. Podle tvých výsledků volí další kroky. Trenér sleduje chyby a pomáhá je procvičit."},
 {nadpis:"Volný trénink",text:"Tady si můžeš sám vybrat klíč, tempo a způsob odpovědi. Je to prostor na vlastní procvičování. Pokud začínáš, doporučujeme Akademii, kde tě vede učitel."},
 {nadpis:"Mobil nebo skutečné piano",text:"Můžeš začít na dotykové klaviatuře. Pokud máš digitální piano s MIDI, připojíš ho v Nastavení → MIDI zařízení. Učitel uchovává dotykové a MIDI pokusy odděleně. V lekci 0 můžeš tónové úkoly hrát i přes MIDI; otázky zodpovíš na displeji."}
];
const PRUVODCE_KLIC="lubapiano-pruvodce-01";
function videlPruvodce(store){try{return store.getItem(PRUVODCE_KLIC)==="1";}catch{return false;}}
function ulozPruvodce(store){try{store.setItem(PRUVODCE_KLIC,"1");return true;}catch{return false;}}
root.LubaZaklady=Object.freeze({KLIC,STUPNE,prazdny,nacti,uloz,odpovez,vytvor,textZacatku,PRUVODCE,videlPruvodce,ulozPruvodce});
})(globalThis);
