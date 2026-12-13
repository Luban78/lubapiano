"use strict";
// Samostatná offline studovna tvorby. Délky v šestnáctinách, nezávislé hlasy obou osnov.
const LubaTvorba=(()=>{
  const KLIC="lubapiano-vlastni-skladby-v1", PC=[0,2,4,5,7,9,11], JM=["C","D","E","F","G","A","H"];
  const TONINY=[["C dur / a moll",0],["G dur / e moll",1],["D dur / h moll",2],["F dur / d moll",-1],["B dur / g moll",-2]];
  const DELKY=[16,12,8,6,4,3,2,1], kopie=x=>JSON.parse(JSON.stringify(x));
  const prazdnyTakt=()=>[[],[]];
  const nova=(id="skladba-"+Date.now()+"-"+Math.random().toString(36).slice(2,8))=>({id,nazev:"Moje skladba",bpm:80,doby:4,fifths:0,takty:[prazdnyTakt()]});
  const soucet=hlas=>hlas.reduce((a,n)=>a+n.d,0);
  const limit=s=>s.doby*4;
  const platnyTon=n=>n&&Number.isInteger(n.y)&&PC.includes(n.y%12)&&[-1,0,1].includes(n.a)&&n.y+n.a>=21&&n.y+n.a<=108;
  function platnaSkladba(s){
    return !!s&&typeof s.id==="string"&&typeof s.nazev==="string"&&[2,3,4].includes(s.doby)&&Number.isInteger(s.bpm)&&s.bpm>=30&&s.bpm<=200&&TONINY.some(x=>x[1]===s.fifths)&&Array.isArray(s.takty)&&s.takty.length>=1&&s.takty.length<=256&&s.takty.every(t=>Array.isArray(t)&&t.length===2&&t.every(h=>Array.isArray(h)&&h.every(n=>n&&DELKY.includes(n.d)&&Array.isArray(n.tony)&&n.tony.length<=8&&n.tony.every(platnyTon)&&new Set(n.tony.map(x=>x.y+x.a)).size===n.tony.length)&&soucet(h)<=limit(s)));
  }
  function nacti(uloziste){
    try{const raw=uloziste.getItem(KLIC);if(raw===null)return {skladby:[],zapis:true};const data=JSON.parse(raw);if(!Array.isArray(data)||!data.every(platnaSkladba))throw Error("neplatná data");return {skladby:data,zapis:true};}
    catch{return {skladby:[],zapis:false};}
  }
  function uloz(uloziste,skladby){try{uloziste.setItem(KLIC,JSON.stringify(skladby));return true;}catch{return false;}}
  function predznamenani(y,f){return (f<0?[11,4,9,2,7,0,5].slice(0,-f):[5,0,7,2,9,4,11].slice(0,f)).includes(y%12)?Math.sign(f):0;}
  function zmenyPred(hlas,i,y,f){
    let a=predznamenani(y,f);
    for(const n of hlas.slice(0,i))for(const ton of n.tony)if(ton.y===y)a=ton.a;
    return a;
  }
  function zapisKlavesy(m,f,prefer="auto"){
    const kandidati=[];
    for(let a=-1;a<=1;a++){const y=m-a;if(platnyTon({y,a}))kandidati.push({y,a});}
    if(prefer==="b"||prefer==="#"){const k=kandidati.find(n=>n.a===(prefer==="b"?-1:1));if(k)return k;}
    return kandidati.find(n=>n.a===0)||kandidati.find(n=>n.a===predznamenani(n.y,f))||kandidati.find(n=>n.a===(f<0?-1:1))||kandidati[0];
  }
  function vloz(s,bar,staff,i,d,ton,chord=false){
    const h=s.takty[bar]?.[staff];
    if(!h||!Number.isInteger(i)||i<0||i>h.length||!DELKY.includes(d)||(ton!==null&&!platnyTon(ton)))return {ok:false,text:"Tuto notu nelze vložit."};
    const old=h[i];
    if(chord&&ton&&old&&old.tony.length){
      if(old.tony.some(n=>n.y+n.a===ton.y+ton.a))return {ok:false,text:"Tento tón už je v akordu."};
      if(old.tony.length>=8)return {ok:false,text:"Nejvýše osm tónů v akordu."};
      old.tony.push({...ton});old.tony.sort((a,b)=>a.y+a.a-b.y-b.a);return {ok:true,index:i};
    }
    const delka=soucet(h)-(old?.d||0)+d;
    if(delka>limit(s))return {ok:false,text:"Učitel: Do taktu zbývá "+((limit(s)-soucet(h)+(old?.d||0))/4)+" doby. Zvol kratší hodnotu nebo další takt."};
    const n={d,tony:ton?[{...ton}]:[]};
    if(old)h[i]=n;else h.push(n);
    return {ok:true,index:chord&&ton?i:i+1};
  }
  function upravDelku(s,bar,staff,i,d){
    const h=s.takty[bar]?.[staff],n=h?.[i];
    if(!n||!DELKY.includes(d)||soucet(h)-n.d+d>limit(s))return false;
    n.d=d;return true;
  }
  function upravTon(s,bar,staff,i,j,ton){
    const n=s.takty[bar]?.[staff]?.[i];
    if(!n||!n.tony[j]||!platnyTon(ton)||n.tony.some((p,k)=>k!==j&&p.y+p.a===ton.y+ton.a))return false;
    n.tony[j]={...ton};return true;
  }
  function posunNotu(s,bar,staff,i,delta){
    const h=s.takty[bar]?.[staff],j=i+delta;
    if(!h?.[i]||!h[j]||![-1,1].includes(delta))return i;
    [h[i],h[j]]=[h[j],h[i]];return j;
  }
  const OKTAVY=[21,24,36,48,60,72,84];
  function rozsahKlaviatury(start,delta=0){
    const idx=OKTAVY.indexOf(start),b=OKTAVY[Math.max(0,Math.min(OKTAVY.length-1,(idx<0?3:idx)+delta))];
    return {od:b,do:b===21?47:b===84?108:b+23};
  }
  function geometrieTvorby(w,h,bounds){
    const r=12,baseH=bounds[0][1]-bounds[0][0]+bounds[1][1]-bounds[1][0]+26;
    const aspect=w>0&&h>0?w/h:800/baseH;
    const width=Math.max(360,baseH*aspect),height=Math.max(baseH,width/aspect),offset=(height-baseH)/2;
    const tops=[offset+6-bounds[0][0],0];tops[1]=tops[0]+bounds[0][1]+14-bounds[1][0];
    return {width,height,r,tops,split:(tops[0]+bounds[0][1]+tops[1]+bounds[1][0])/2,start:130,end:width-18};
  }
  function zmenTakt(s,doby){if(![2,3,4].includes(doby)||s.takty.some(t=>t.some(h=>soucet(h)>doby*4)))return false;s.doby=doby;return true;}
  function plan(s){
    const out=[];
    s.takty.forEach((t,b)=>t.forEach((h,staff)=>{let tick=b*limit(s);h.forEach((n,i)=>{for(const p of n.tony)out.push({tick,d:n.d,m:p.y+p.a,bar:b,staff,i});tick+=n.d;});}));
    return out.sort((a,b)=>a.tick-b.tick||a.staff-b.staff||a.m-b.m);
  }
  function kontrola(s){
    const chybi=[];s.takty.forEach((t,b)=>t.forEach((h,staff)=>{if(soucet(h)<limit(s))chybi.push({bar:b+1,staff,d:limit(s)-soucet(h)});}));
    return chybi;
  }
  const DIKTAT_KLIC="lubapiano-hudebni-diktat-v1";
  const DIKTAT=[
    {nazev:"První melodie",popis:"Čtyři čtvrťové noty, C4–G4",ulohy:[
      [[60,4],[62,4],[64,4],[60,4]],[[64,4],[65,4],[67,4],[64,4]],[[67,4],[65,4],[64,4],[62,4]],[[60,4],[64,4],[62,4],[60,4]],[[62,4],[65,4],[64,4],[60,4]]]},
    {nazev:"Melodie s delšími tóny",popis:"Čtvrťové a půlové noty",ulohy:[
      [[60,4],[64,4],[67,8]],[[67,8],[65,4],[64,4]],[[64,4],[62,4],[60,8]],[[69,4],[67,8],[64,4]],[[65,4],[62,4],[60,8]]]},
    {nazev:"Melodie, osminy a ticho",popis:"Čtvrťové, půlové, osminové noty a pomlky",ulohy:[
      [[60,4],[62,2],[64,2],[67,8]],[[67,4],[65,2],[64,2],[62,4],[60,4]],[[64,4],[null,4],[65,2],[67,2],[64,4]],[[69,2],[67,2],[65,4],[64,4],[null,4]],[[67,4],[64,2],[62,2],[60,8]]]},
    {nazev:"Melodie v basovém klíči",popis:"Jeden takt, čtvrťové a půlové noty C3–G3",staff:1,ulohy:[
      [[48,4],[50,4],[52,4],[55,4]],[[55,4],[53,4],[52,8]],[[48,4],[52,4],[55,8]],[[53,4],[52,4],[50,4],[55,4]],[[55,4],[52,4],[50,4],[48,4]]]},
    {nazev:"Dva takty melodie",popis:"Houslový klíč, čtvrťové, půlové, osminové a pomlky",multi:true,ulohy:[
      [[[60,4],[62,4],[64,4],[67,4]],[[65,4],[64,4],[62,4],[60,4]]],
      [[[64,4],[65,2],[67,2],[69,8]],[[67,4],[65,4],[64,4],[62,4]]],
      [[[60,4],[64,4],[67,8]],[[65,4],[64,2],[62,2],[60,8]]],
      [[[67,4],[69,4],[67,4],[65,4]],[[64,4],[null,4],[62,4],[60,4]]],
      [[[62,2],[64,2],[65,4],[69,8]],[[67,4],[65,2],[64,2],[62,4],[60,4]]]]},
    {nazev:"Melodie a basový doprovod",popis:"Obě osnovy, jednoduchý držený bas",both:true,ulohy:[
      [[[60,4],[64,4],[67,4],[64,4]],[[48,16]]],
      [[[67,4],[65,4],[62,8]],[[55,16]]],
      [[[65,4],[69,4],[67,4],[65,4]],[[53,8],[48,8]]],
      [[[64,4],[62,2],[60,2],[64,8]],[[48,8],[55,8]]],
      [[[67,4],[65,2],[64,2],[62,4],[60,4]],[[55,8],[48,8]]]]}
  ];
  function zadaniDiktatu(level,index){
    const l=DIKTAT[level],u=l?.ulohy[index];if(!u)return null;
    const s=nova("diktat-"+level+"-"+index);s.bpm=60;
    const hlas=ns=>ns.map(([m,d])=>({d,tony:m===null?[]:[zapisKlavesy(m,0)]}));
    if(l.both)s.takty=[[hlas(u[0]),hlas(u[1])]];
    else if(l.multi)s.takty=u.map(h=>[hlas(h),[]]);
    else s.takty[0][l.staff??0]=hlas(u);
    return s;
  }
  function vyhodnotDiktat(zadani,odpoved){
    let vyska=0,rytmus=0,prvni=null,n=0;
    const pitch=x=>x?.tony.map(p=>p.y+p.a).sort((a,b)=>a-b).join(",");
    for(let bar=0;bar<Math.max(zadani.takty.length,odpoved.takty.length);bar++)for(let staff=0;staff<2;staff++){
      const a=zadani.takty[bar]?.[staff]||[],b=odpoved.takty[bar]?.[staff]||[];
      for(let i=0;i<Math.max(a.length,b.length);i++){
        n++;
        const p=!!a[i]&&!!b[i]&&pitch(a[i])===pitch(b[i]),r=!!a[i]&&!!b[i]&&a[i].d===b[i].d;
        if(p)vyska++;if(r)rytmus++;if(!prvni&&(!p||!r))prvni={i:i+1,vyska:p,rytmus:r,chybi:!b[i],navic:!a[i],bar:bar+1,staff};
      }
    }
    return {ok:n>0&&vyska===n&&rytmus===n&&odpoved.takty.length===zadani.takty.length,n,vyska,rytmus,prvni};
  }
  function souhrnDiktatu(){return {urovne:DIKTAT.length,celkem:DIKTAT.reduce((n,l)=>n+l.ulohy.length,0),hotovo:DIKTAT.reduce((n,l,i)=>n+hotovoDiktat(i),0)};}
  let diktatPokrok=null;
  function pokrokDiktatu(){
    if(diktatPokrok!==null)return diktatPokrok;
    try{const x=JSON.parse(localStorage.getItem(DIKTAT_KLIC)||"[]");diktatPokrok=Array.isArray(x)?[...new Set(x.filter(k=>typeof k==="string"&&/^\d-\d$/.test(k)&&DIKTAT[+k[0]]?.ulohy[+k[2]]))]:[];}
    catch{diktatPokrok=[];}return diktatPokrok;
  }
  function hotovoDiktat(level){return DIKTAT[level].ulohy.filter((_,i)=>pokrokDiktatu().includes(level+"-"+i)).length;}
  function odemcenyDiktat(level){return !!DIKTAT[level]&&(level===0||DIKTAT.slice(0,level).every((l,i)=>hotovoDiktat(i)===l.ulohy.length));}
  function ulozDiktat(level,index){
    const k=level+"-"+index,p=pokrokDiktatu();if(!p.includes(k))p.push(k);
    try{localStorage.setItem(DIKTAT_KLIC,JSON.stringify(p));return true;}catch{return false;}
  }
  let knihovna=null,host=null,stav=null,ukonceni=null,pozorovatel=null,diktatRezim=false;
  function data(){if(!knihovna){try{knihovna=nacti(localStorage);}catch{knihovna={skladby:[],zapis:false};}}return knihovna;}
  function bezpecneUloz(s){
    const lib=data(),i=lib.skladby.findIndex(x=>x.id===s.id),zaznam=kopie(s);
    if(i<0)lib.skladby.push(zaznam);else lib.skladby[i]=zaznam;
    return lib.zapis&&uloz(localStorage,lib.skladby);
  }
  const el=(tag,cls="",txt="")=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
  function btn(txt,fn,cls=""){const b=el("button","tvorba-btn "+cls,txt);b.type="button";b.onclick=fn;return b;}
  function volby(items,value,fn,aria){const n=el("select","tvorba-select");n.setAttribute("aria-label",aria);for(const [title,v] of items){const o=el("option","",title);o.value=String(v);n.append(o);}n.value=String(value);n.onchange=()=>fn(n.value);return n;}
  function zastav(){if(ukonceni)ukonceni();}
  function knihovnaUI(){
    zastav();pozorovatel?.disconnect();pozorovatel=null;ukonceni=null;stav=null;host.replaceChildren();
    const wrap=el("div","tvorba-library"),head=el("div","tvorba-row");
    head.append(el("h3","","Moje skladby"),btn("+ Nová skladba",()=>editor(nova()),"tvorba-primary"));wrap.append(head);
    if(!data().zapis)wrap.append(el("p","tvorba-warning","Úložiště není dostupné nebo má nečitelná data. Původní soubor nepřepisujeme; změny mohou zůstat jen v paměti."));
    if(!data().skladby.length)wrap.append(el("p","","Zatím tu nemáš žádné skladby. Vytvoř první!"));
    for(const s of [...data().skladby].reverse()){
      const row=el("div","tvorba-library-item"),open=btn(s.nazev+" · "+s.takty.length+" taktů",()=>editor(kopie(s)));
      const del=btn("Smazat",()=>{if(!window.confirm("Smazat skladbu „"+s.nazev+"“?"))return;const lib=data(),next=lib.skladby.filter(x=>x.id!==s.id);if(!lib.zapis||!uloz(localStorage,next)){wrap.append(el("p","tvorba-warning","Smazání se nepodařilo uložit."));return;}lib.skladby=next;knihovnaUI();});
      row.append(open,del);wrap.append(row);
    }
    host.append(wrap);
  }
  function diktatMenu(){
    zastav();pozorovatel?.disconnect();pozorovatel=null;ukonceni=null;stav=null;host.replaceChildren();
    const wrap=el("div","tvorba-library diktat-menu"),head=el("div","tvorba-row");
    head.append(el("h3","","Hudební diktát"),btn("← Akademie",()=>zobrazObrazovku("academy")));wrap.append(head);
    wrap.append(el("p","","Poslechni melodický takt, najdi tóny na klaviatuře a zapiš je. První tón vždy znáš. Poslech můžeš opakovat."));
    DIKTAT.forEach((l,level)=>{
      const done=hotovoDiktat(level),open=btn((level+1)+". "+l.nazev+" · "+done+"/"+l.ulohy.length,()=>{
        const i=l.ulohy.findIndex((_,j)=>!pokrokDiktatu().includes(level+"-"+j));otevriDiktat(level,i<0?0:i);
      },"tvorba-diktat-level");open.disabled=!odemcenyDiktat(level);
      const card=el("div","tvorba-diktat-card");card.append(open,el("p","",l.popis+(open.disabled?" · Nejdříve dokonči předchozí úroveň.":"")));wrap.append(card);
    });host.append(wrap);
  }
  function otevriDiktat(level,index){
    if(!odemcenyDiktat(level))return;
    const target=zadaniDiktatu(level,index);if(!target)return;
    const s=nova("diktat-odpoved");s.bpm=target.bpm;s.takty=target.takty.map(()=>prazdnyTakt());editor(s,{level,index,target});
  }
  function editor(s,diktat=null){
    zastav();pozorovatel?.disconnect();pozorovatel=null;host.replaceChildren();stav=s;
    const uroven=diktat?DIKTAT[diktat.level]:null;
    const povoleneOsnovy=uroven?(uroven.both?[0,1]:[uroven.staff??0]):[0,1];
    let bar=0,staff=povoleneOsnovy[0],i=0,d=4,dot=false,acc="auto",chord=false,pedal=false,playing=false,playTick=null,playBar=0,undo=[],timer=null,played=new Map(),sustained=new Set(),touch=new Map(),lastTime=0,vybrany=null,oktava=48,zapisPozastaven=false,ukazReseni=false,poslechZadani=false,zkontrolovano=false,splneno=false,vysledekText="";
    const root=el("div","tvorba-editor"),top=el("div","tvorba-row tvorba-head"),tools=el("div","tvorba-row tvorba-tools"),nav=el("div","tvorba-row tvorba-nav"),status=el("div","tvorba-status"),scoreBox=el("div","tvorba-score"),keyboard=el("div","tvorba-keyboard");
    const score=svg("svg",{viewBox:"0 0 800 220",role:"img","aria-label":"Houslová a basová osnova"});scoreBox.append(score);
    const title=el("input","tvorba-name");title.value=s.nazev;title.maxLength=80;title.setAttribute("aria-label","Název skladby");
    function message(t){status.textContent=t;}
    function remember(){undo.push(kopie(s));if(undo.length>80)undo.shift();}
    function save(){if(diktat){zkontrolovano=false;splneno=false;vysledekText="";refresh();return true;}const ok=bezpecneUloz(s);saveBtn.textContent=ok?"✓ Uloženo":"! Uložit";saveBtn.title=ok?"Automaticky uloženo v tomto zařízení":"Změny jsou jen v paměti, ukládání selhalo";if(!ok)message("Pozor: skladbu se nepodařilo trvale uložit.");return ok;}
    title.onchange=()=>{if(playing)return;remember();s.nazev=title.value.trim()||"Moje skladba";title.value=s.nazev;save();};
    const saveBtn=btn("Uložit",()=>save());
    const libraryBtn=btn("Moje skladby",()=>{if(title.value.trim()!==s.nazev){s.nazev=title.value.trim()||"Moje skladba";save();}knihovnaUI();});
    const playBtn=btn("▶ Přehrát",()=>playing?stop():play(),"tvorba-primary");
    const undoBtn=btn("↶",()=>{if(playing||!undo.length)return;const old=undo.pop();Object.assign(s,old);title.value=s.nazev;meter.value=String(s.doby);tempo.value=String(s.bpm);keySig.value=String(s.fifths);bar=Math.min(bar,s.takty.length-1);i=s.takty[bar][staff].length;vybrany=null;refresh();save();});
    undoBtn.setAttribute("aria-label","Vrátit poslední změnu");
    const exitBtn=btn("← Domů",()=>{save();if(typeof zobrazObrazovku==="function")zobrazObrazovku("home");});
    const rotateBtn=btn("Otočit",()=>{if(typeof nastavOrientaci==="function")void nastavOrientaci(window.innerWidth>window.innerHeight?"portrait":"landscape",true);});
    const optionsBtn=btn("⚙",()=>{root.classList.toggle?.("tvorba-options-open");});optionsBtn.title="Název, uložení a návrat";
    const closeOptions=btn("✕",()=>root.classList.remove("tvorba-options-open"));
    top.append(title,saveBtn,libraryBtn,rotateBtn,exitBtn,closeOptions);
    tools.append(playBtn,undoBtn);
    const durations=[["𝅝",16,"Celá"],["𝅗𝅥",8,"Půlová"],["♩",4,"Čtvrťová"],["♪",2,"Osminová"],["𝅘𝅥𝅯",1,"Šestnáctinová"]];
    const db=durations.map(([label,val,name])=>{const b=btn(label,()=>{const tecka=dot&&DELKY.includes(val*1.5);zvolDelku(val,tecka);});b.title=name;b.setAttribute("aria-label",name);tools.append(b);return [b,val];});
    const dotBtn=btn("·",()=>{if(DELKY.includes(d*1.5))zvolDelku(d,!dot);});dotBtn.title="Tečka prodlužuje notu o polovinu";
    const accButtons=[["Auto","auto"],["♯","#"],["♭","b"],["♮","n"]].map(([label,val])=>{const b=btn(label,()=>{acc=val;if(vybrany!==null&&val!=="auto"){const p=s.takty[bar][staff][i]?.tony[vybrany];if(p){zmenTon({y:p.y,a:val==="#"?1:val==="b"?-1:0});return;}}refresh();});b.setAttribute("aria-label",({"auto":"Podle tóniny a předchozí posuvky","#":"Křížek","b":"Béčko","n":"Odrážka"})[val]);return [b,val];});
    tools.append(dotBtn,...accButtons.map(x=>x[0]));
    const chordBtn=btn("Akord",()=>{chord=!chord;refresh();}),restBtn=btn("𝄽 Pomlka",()=>insert(null)),deleteBtn=btn("⌫",()=>{if(playing)return;const h=s.takty[bar][staff],at=i<h.length?i:i-1;if(at<0)return;remember();h.splice(at,1);i=h.length;vybrany=null;refresh();save();});deleteBtn.setAttribute("aria-label","Smazat vybranou nebo poslední notu");
    tools.append(chordBtn,restBtn,deleteBtn);
    const meter=volby([["2/4",2],["3/4",3],["4/4",4]],s.doby,v=>{if(playing)return;const prev=s.doby;remember();if(!zmenTakt(s,+v)){undo.pop();meter.value=String(prev);message("Učitel: některý takt je příliš plný pro nový takt.");return;}refresh();save();},"Takt");
    const keySig=volby(TONINY,s.fifths,v=>{if(playing)return;remember();s.fifths=+v;refresh();save();},"Tónina");
    const tempo=volby([30,40,50,60,70,80,90,100,110,120,140,160,180,200].map(x=>[x+" BPM",x]),s.bpm,v=>{if(playing)return;if(diktat){s.bpm=+v;refresh();return;}remember();s.bpm=+v;refresh();save();},"Tempo");
    const measure=el("strong","","Takt 1"),prev=btn("‹",()=>go(bar-1)),next=btn("›",()=>go(bar+1)),add=btn("+ Takt",()=>{if(playing||s.takty.length>=256)return;remember();s.takty.splice(bar+1,0,prazdnyTakt());go(bar+1);save();});
    const trebleBtn=btn("𝄞",()=>choose(0)),bassBtn=btn("𝄢",()=>choose(1)),cursorBtn=btn("Další nota ›",()=>{i=vybrany!==null?s.takty[bar][staff].length:Math.min(s.takty[bar][staff].length,i+1);vybrany=null;refresh();});
    const pedalBtn=btn("P",()=>{pedal=!pedal;if(!pedal)releaseSustain();refresh();});pedalBtn.title="Pedál při přehrávání – uvolní se na hranici taktu";
    const leftNote=btn("←",()=>presun(-1)),rightNote=btn("→",()=>presun(1)),upNote=btn("↑",()=>transponuj(1)),downNote=btn("↓",()=>transponuj(-1));
    for(const [b,t] of [[leftNote,"Posun noty dříve"],[rightNote,"Posun noty později"],[upNote,"Zvýšit o půltón"],[downNote,"Snížit o půltón"]]){b.title=t;b.setAttribute("aria-label",t);}
    const pauseWrite=btn("⏸ Pauza",()=>{
      if(playing)return;cancelPending();for(const id of [...touch.keys()])releaseKey(id);
      zapisPozastaven=!zapisPozastaven;refresh();
    },"tvorba-write-pause");
    pauseWrite.title="Hraj na klaviaturu bez zápisu do skladby";
    nav.append(optionsBtn,pauseWrite,prev,measure,next,add,trebleBtn,bassBtn,cursorBtn,leftNote,rightNote,upNote,downNote,meter,keySig,tempo,pedalBtn);
    const hint=diktat?el("span","diktat-hint",""):null;
    const listenBtn=btn("♪ Poslechnout",()=>playing?stop():play(diktat.target,true),"tvorba-primary");
    const referenceBtn=btn("První tón",()=>{if(!playing){const p=diktat.target.takty[0][staff].find(n=>n.tony.length)?.tony[0];if(p)preview(p.y+p.a);}});
    const checkBtn=btn("✓ Kontrola",()=>{
      if(playing||ukazReseni)return;
      const v=vyhodnotDiktat(diktat.target,s);zkontrolovano=true;splneno=v.ok;
      vysledekText="Tóny "+v.vyska+"/"+v.n+" · Délky "+v.rytmus+"/"+v.n+". "+(v.ok?"Výborně! Takt je správně.":
      "Učitel: "+(v.prvni?.chybi?"Chybí položka ":v.prvni?.navic?"Navíc položka ":"Zkontroluj "+(!v.prvni?.vyska?"výšku":"délku")+" položky ")+v.prvni?.i+" · takt "+v.prvni?.bar+", "+(v.prvni?.staff?"basový":"houslový")+" klíč. Zkus znovu poslech.");
      if(v.ok&&!ulozDiktat(diktat.level,diktat.index))vysledekText+=" Pokrok zůstává jen v paměti.";
      refresh();
    },"tvorba-primary");
    const solutionBtn=btn("Řešení",()=>{if(playing||!zkontrolovano)return;ukazReseni=!ukazReseni;refresh();});
    const nextTask=btn("Další takt ›",()=>{
      if(!splneno||playing)return;
      const l=DIKTAT[diktat.level];if(diktat.index+1<l.ulohy.length)otevriDiktat(diktat.level,diktat.index+1);else diktatMenu();
    });
    const backDict=btn("← Lekce",()=>diktatMenu());
    function aktualizujDiktat(){
      if(!diktat)return;
      listenBtn.textContent=playing&&poslechZadani?"■ Zastavit":"♪ Poslechnout";
      checkBtn.disabled=playing||ukazReseni;referenceBtn.disabled=playing;
      solutionBtn.disabled=playing||!zkontrolovano;solutionBtn.textContent=ukazReseni?"Můj zápis":"Řešení";
      nextTask.disabled=playing||!splneno;
      if(uroven.both)referenceBtn.textContent=staff?"První tón basu":"První tón melodie";
    }
    if(diktat){
      const prvni=povoleneOsnovy.map(st=>{const p=diktat.target.takty[0][st].find(n=>n.tony.length).tony[0];return (uroven.both?(st?"bas ":"melodie "):"")+nazevNoty(p.y+p.a);}).join(" / ");
      hint.textContent="Úloha "+(diktat.index+1)+"/"+uroven.ulohy.length+" · první tón "+prvni+" · 4/4";
      root.className+=" tvorba-diktat";
      top.replaceChildren(rotateBtn,backDict,closeOptions);
      tools.replaceChildren(listenBtn,referenceBtn,undoBtn,...db.map(x=>x[0]),dotBtn,restBtn,deleteBtn);
      nav.replaceChildren(optionsBtn,checkBtn,solutionBtn,nextTask,pauseWrite,...(uroven.both?[trebleBtn,bassBtn]:[]),...(s.takty.length>1?[prev,measure,next]:[]),playBtn,cursorBtn,leftNote,rightNote,upNote,downNote,tempo,hint);
      playBtn.textContent="▶ Můj zápis";
    }
    scoreBox.append(status);root.append(top,tools,nav,scoreBox,keyboard);host.append(root);
    function choose(st){if(playing||!povoleneOsnovy.includes(st))return;staff=st;i=s.takty[bar][staff].length;vybrany=null;refresh();}
    function go(b){if(playing||b<0||b>=s.takty.length)return;bar=b;i=s.takty[bar][staff].length;vybrany=null;refresh();}
    function currentDuration(){return dot?d*1.5:d;}
    function zvolDelku(val,tecka){
      if(playing||zapisPozastaven||ukazReseni)return;
      if(vybrany!==null){remember();if(!upravDelku(s,bar,staff,i,tecka?val*1.5:val)){undo.pop();message("Učitel: nová délka by překročila počet dob v taktu.");return;}}
      d=val;dot=tecka;refresh();if(vybrany!==null)save();
    }
    function zmenTon(ton){
      if(playing||zapisPozastaven||ukazReseni)return false;
      remember();if(!upravTon(s,bar,staff,i,vybrany,ton)){undo.pop();message("Tón nelze změnit – mimo rozsah nebo duplicitní tón akordu.");return false;}
      refresh();save();return true;
    }
    function transponuj(delta){
      const p=vybrany!==null?s.takty[bar][staff][i]?.tony[vybrany]:null;
      if(!p||playing)return;const ton=zapisKlavesy(p.y+p.a+delta,s.fifths,acc);
      if(ton&&zmenTon(ton))preview(ton.y+ton.a);
    }
    function presun(delta){
      if(vybrany===null||playing||zapisPozastaven||ukazReseni)return;remember();const j=posunNotu(s,bar,staff,i,delta);
      if(j===i){undo.pop();return;}i=j;refresh();save();
    }
    function vyber(st,j,k){
      staff=st;i=j;vybrany=k;chord=false;acc="auto";const n=s.takty[bar][st][j];dot=[3,6,12].includes(n.d);d=dot?n.d/1.5:n.d;refresh();
    }
    function insert(ton){
      if(playing||zapisPozastaven||ukazReseni)return;
      if(vybrany!==null&&!chord&&ton&&s.takty[bar][staff][i]?.tony[vybrany]){zmenTon(ton);return;}
      remember();const res=vloz(s,bar,staff,i,currentDuration(),ton,chord);if(!res.ok){undo.pop();message(res.text);return;}i=res.index;vybrany=null;refresh();save();
    }
    function signButton(b,on){b.setAttribute("aria-pressed",String(on));}
    const line=(x1,y1,x2,y2,c="#a9c5cb",w=1.3)=>svg("line",{x1,y1,x2,y2,stroke:c,"stroke-width":w});
    const txt=(x,y,t,size=13,c="#eaf9fb")=>svg("text",{x,y,"font-size":size,fill:c,"text-anchor":"middle","font-family":"Noto Music, Segoe UI Symbol, serif"},t);
    let geometrie={tops:[28,143],r:12,split:110,width:800,height:220,start:130,end:782},hit=[];
    const xAt=t=>geometrie.start+Math.min(t,limit(s))*((geometrie.end-geometrie.start)/limit(s));
    function paint(){
      score.replaceChildren();const b=playing&&!poslechZadani?playBar:bar,t=(ukazReseni&&!poslechZadani?diktat.target:s).takty[b],r=12;
      const bounds=t.map((h,st)=>{let lo=-25,hi=73;for(const n of h)for(const p of n.tony){const y=vyskaNoty(p.y,st?"bass":"treble",0,r);lo=Math.min(lo,y-((n.d!==16&&y>=2*r)?43:10));hi=Math.max(hi,y+((n.d!==16&&y<2*r)?43:10));}return [lo,hi];});
      geometrie=geometrieTvorby(score.clientWidth,score.clientHeight,bounds);const {tops,width,height}=geometrie;hit=[];
      score.setAttribute("viewBox","0 0 "+width+" "+height);
      for(const [st,topY] of tops.entries()){
        if(!playing&&!ukazReseni&&st===staff)score.append(svg("rect",{x:5,y:topY-18,width:width-10,height:85,rx:9,fill:"#65deeb",opacity:.06}));
        for(let l=0;l<5;l++)score.append(line(9,topY+l*r,width-9,topY+l*r));
        score.append(txt(25,topY+(st?36:51),st?"𝄢":"𝄞",st?51:62));
        const pitches=s.fifths<0?(st?[47,52]:[71,76]):(st?[53,48]:[77,72]);
        for(let k=0;k<Math.abs(s.fifths);k++)score.append(txt(53+k*13,vyskaNoty(pitches[k],st?"bass":"treble",topY,r)+5,s.fifths<0?"♭":"♯",19));
        score.append(txt(95,topY+21,String(s.doby),19),txt(95,topY+43,"4",19));
        let tick=0;
        for(const [j,n] of t[st].entries()){
          const x=xAt(tick),sel=!playing&&!ukazReseni&&st===staff&&j===i,c=sel?"#65deeb":"#eaf9fb";
          if(!n.tony.length){
            const glyph=n.d===16?"𝄻":n.d>=8?"𝄼":n.d>=4?"𝄽":n.d>=2?"𝄾":"𝄿";score.append(txt(x,topY+32,glyph,25,c));hit.push({x,y:topY+24,st,j,k:0});
            if([3,6,12].includes(n.d))score.append(svg("circle",{cx:x+14,cy:topY+27,r:2,fill:c}));
          }else{
            for(const [k,p] of n.tony.entries()){
              hit.push({x,y:vyskaNoty(p.y,st?"bass":"treble",topY,r),st,j,k});
              const prevAlt=zmenyPred(t[st],j,p.y,s.fifths),znak=p.a===prevAlt?"":p.a===1?"♯":p.a===-1?"♭":"♮";
              const g=kresliJednuNotu(p.y,st?"bass":"treble",topY,r,true,{zaklad:p.y,znak});g.skupina.setAttribute("transform","translate("+x+" 0)");
              g.hlavicka.setAttribute("fill",n.d>=8?"none":c);g.hlavicka.setAttribute("stroke",n.d>=8?c:"none");if(n.d>=8)g.hlavicka.setAttribute("stroke-width","2");
              g.stonek.setAttribute("stroke",c);
              if(n.d===16){g.stonek.setAttribute("visibility","hidden");g.hlavicka.removeAttribute("transform");}
              if(n.d<=3){const sx=+g.stonek.getAttribute("x2"),ey=+g.stonek.getAttribute("y2"),dir=ey<+g.hlavicka.getAttribute("cy")?1:-1;for(let f=0;f<(n.d===1?2:1);f++){const yy=ey+dir*f*6;g.skupina.append(svg("path",{d:"M "+sx+" "+yy+" q 14 "+dir*8+" 7 "+dir*19,stroke:c,"stroke-width":2,fill:"none"}));}}
              if([3,6,12].includes(n.d))g.skupina.append(svg("circle",{cx:14,cy:+g.hlavicka.getAttribute("cy"),r:2,fill:c}));
              score.append(g.skupina);
            }
          }
          tick+=n.d;
        }
        if(!playing&&!ukazReseni&&st===staff){const x=xAt(soucet(t[st].slice(0,i)));score.append(line(x,topY-13,x,topY+61,"#65deeb",2));}
      }
      score.append(line(9,tops[0],9,tops[1]+4*r),line(width-9,tops[0],width-9,tops[1]+4*r));
      if(playing&&!poslechZadani&&playTick!==null){const x=xAt(playTick-b*limit(s));score.append(line(x,8,x,height-8,"#65deeb",2));}
    }
    function refresh(){
      signButton(pauseWrite,zapisPozastaven);pauseWrite.textContent=zapisPozastaven?"▶ Zapisovat":"⏸ Pauza";pauseWrite.disabled=playing;
      signButton(dotBtn,dot);signButton(chordBtn,chord);signButton(trebleBtn,staff===0);signButton(bassBtn,staff===1);signButton(pedalBtn,pedal);
      for(const [b,v] of db)signButton(b,d===v);for(const [b,v] of accButtons)signButton(b,acc===v);
      const locked=playing||zapisPozastaven||ukazReseni;
      dotBtn.disabled=locked||!DELKY.includes(d*1.5);
      for(const b of [title,undoBtn,meter,keySig,tempo,prev,next,add,trebleBtn,bassBtn,cursorBtn,chordBtn,restBtn,deleteBtn,...db.map(x=>x[0]),...accButtons.map(x=>x[0])])b.disabled=locked;
      prev.disabled=(diktat?playing:locked)||bar===0;next.disabled=(diktat?playing:locked)||bar===s.takty.length-1;undoBtn.disabled=locked||!undo.length;
      leftNote.disabled=locked||vybrany===null||i===0;rightNote.disabled=locked||vybrany===null||i>=s.takty[bar][staff].length-1;
      upNote.disabled=downNote.disabled=locked||vybrany===null||!s.takty[bar][staff][i]?.tony[vybrany];
      measure.textContent="Takt "+((playing?playBar:bar)+1)+" / "+s.takty.length;
      if(!playing){const h=s.takty[bar];message(zapisPozastaven?"⏸ Zápis pozastaven – můžeš volně hrát. Pokračuj tlačítkem Zapisovat.":"Houslový "+soucet(h[0])/4+"/"+s.doby+" · Basový "+soucet(h[1])/4+"/"+s.doby+" doby · "+(staff?"basový":"houslový")+" klíč"+(vybrany!==null?" · Vybraná nota: uprav hodnotu, klávesu nebo šipky":chord?" · Akord: přidej tóny, pak Další nota":""));}
      if(diktat){aktualizujDiktat();if(!playing)message((ukazReseni?"Správné řešení · ":zapisPozastaven?"Volná hra · ":"")+hint.textContent+" · "+(s.takty.length>1?"Takt "+(bar+1)+"/"+s.takty.length+" · ":"")+(vysledekText||"Zapiš melodii. "+(staff?"Basový":"Houslový")+" klíč "+soucet(s.takty[bar][staff])/4+"/4 doby"));}
      paint();
    }
    score.addEventListener("pointerdown",e=>{
      if(playing||zapisPozastaven||ukazReseni||e.button>0)return;e.preventDefault();
      const p=score.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const matrix=score.getScreenCTM();if(!matrix)return;const pos=p.matrixTransform(matrix.inverse());
      const found=hit.filter(p=>Math.abs(p.x-pos.x)<=13&&Math.abs(p.y-pos.y)<=10).sort((a,b)=>Math.hypot(a.x-pos.x,a.y-pos.y)-Math.hypot(b.x-pos.x,b.y-pos.y))[0];
      if(found){if(povoleneOsnovy.includes(found.st))vyber(found.st,found.j,found.k);return;}
      if(pos.x<geometrie.start-14)return;
      const st=pos.y<geometrie.split?0:1;if(!povoleneOsnovy.includes(st))return;const topY=geometrie.tops[st],base=st?43:64;
      const steps=Math.round((topY+48-pos.y)/6),di=(Math.floor(base/12)-1)*7+PC.indexOf(base%12)+steps;
      const pc=PC[((di%7)+7)%7],y=12*(Math.floor(di/7)+1)+pc;
      const oldStaff=staff;staff=st;const h=s.takty[bar][staff];if(!chord||oldStaff!==st)i=h.length;vybrany=null;
      const a=acc==="auto"?zmenyPred(h,i,y,s.fifths):acc==="#"?1:acc==="b"?-1:0;
      if(!platnyTon({y,a})){message("Tón je mimo rozsah A0–C8.");return;}
      preview(y+a);insert({y,a});
    });
    function preview(m){if(typeof vytvorZvukovyHlas==="function")vytvorZvukovyHlas(m,false,0.8,false,true,true);}
    function releaseSustain(){for(const h of sustained)ukonciDrzenyZvuk(h,.16);sustained.clear();}
    function playKey(id,m,k){if(playing||touch.has(id))return;const h=vytvorZvukovyHlas(m,true,.85,false,true,true);touch.set(id,{h,k});k.classList.add("active");const p=zapisKlavesy(m,s.fifths,acc);if(p)insert(p);}
    function releaseKey(id){const v=touch.get(id);if(!v)return;touch.delete(id);ukonciDrzenyZvuk(v.h,false);if(![...touch.values()].some(t=>t.k===v.k))v.k.classList.remove("active");}
    const keys=new Map(),pending=new Map(),track=el("div","tvorba-key-track");keyboard.append(track);
    const hasTouch="ontouchstart" in window||typeof window.TouchEvent==="function";
    const bileKlavesy=Array.from({length:88},(_,i)=>21+i).filter(m=>PC.includes(m%12));
    let swipeId=null;
    function labelMidi(m){return ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","B","H"][m%12]+(Math.floor(m/12)-1);}
    function positionTrack(dx=0,animate=false){
      const range=rozsahKlaviatury(oktava),before=bileKlavesy.filter(m=>m<range.od).length,count=bileKlavesy.filter(m=>m>=range.od&&m<=range.do).length;
      const total=bileKlavesy.length,w=keyboard.clientWidth||700,base=-before*w/count,min=-(total-count)*w/count,offset=Math.max(min,Math.min(0,base+dx))-base;
      track.style.width=(total/count*100)+"%";track.style.transition=animate?"transform 180ms ease-out":"none";
      track.style.transform="translate3d(calc("+(-before/total*100)+"% + "+offset+"px),0,0)";
      keyboard.dataset.rangeStart=String(range.od);keyboard.dataset.rangeEnd=String(range.do);
      keyboard.setAttribute("aria-label","Klaviatura "+labelMidi(range.od)+"–"+labelMidi(range.do)+", posuň prstem pro jiné oktávy");
      for(const [k,m] of keys)k.tabIndex=m>=range.od&&m<=range.do?0:-1;
    }
    function warmKeys(){
      const range=rozsahKlaviatury(oktava);
      if(typeof pripravVzorkyKlaviatury==="function")pripravVzorkyKlaviatury(Math.max(36,Math.min(60,range.od)),Math.min(83,Math.max(59,range.do)));
    }
    function shiftOctave(delta){
      if(playing)return;const range=rozsahKlaviatury(oktava,delta);
      if(range.od===oktava){positionTrack(0,true);return;}
      oktava=range.od;positionTrack(0,true);warmKeys();
    }
    function cancelPending(){
      for(const [id,p] of pending){if(p.timer!=null)clearTimeout(p.timer);releaseKey(id);}
      pending.clear();swipeId=null;positionTrack(0,true);
    }
    function buildKeys(){
      const count=bileKlavesy.length;let white=0;
      for(let m=21;m<=108;m++){
        const isWhite=PC.includes(m%12),k=el("button","tvorba-key "+(isWhite?"white":"black"));k.type="button";k.setAttribute("aria-label",nazevNoty(m));k.dataset.midi=String(m);
        const w=(isWhite?1:.63)*100/count;k.style.width=w+"%";k.style.left=(white*100/count-(isWhite?0:w/2))+"%";if(isWhite){white++;if(m%12===0||m===21)k.textContent=labelMidi(m);}
        keys.set(k,m);track.append(k);
        k.addEventListener("pointerdown",e=>{if(hasTouch&&e.pointerType==="touch"||e.button>0)return;e.preventDefault();try{k.setPointerCapture(e.pointerId);}catch{}playKey("p"+e.pointerId,m,k);});
        for(const type of ["pointerup","pointercancel","lostpointercapture"])k.addEventListener(type,e=>releaseKey("p"+e.pointerId));
        k.addEventListener("click",e=>{if(playing||e.detail||e.pointerType==="touch"||e.sourceCapabilities?.firesTouchEvents)return;preview(m);insert(zapisKlavesy(m,s.fifths,acc));});
      }
      positionTrack();warmKeys();
    }
    if(hasTouch)for(const type of ["touchstart","touchmove","touchend","touchcancel"])keyboard.addEventListener(type,e=>{
      if(e.cancelable)e.preventDefault();
      for(const t of Array.from(e.changedTouches||[])){
        const id="t"+t.identifier,x=t.clientX??0,y=t.clientY??0;
        if(type==="touchstart"){
          const k=keys.has(t.target)?t.target:t.target?.closest?.(".tvorba-key");
          if(!playing&&swipeId===null&&keys.has(k)){
            const p={k,m:keys.get(k),x,y,swipe:false,timer:null,started:false};pending.set(id,p);
            // Volná hra: krátké rozlišení klepnutí od posunu, potom držení tónu až do puštění.
            if(zapisPozastaven)p.timer=setTimeout(()=>{
              if(pending.get(id)===p&&!p.swipe&&swipeId===null&&!playing&&zapisPozastaven){p.started=true;playKey(id,p.m,p.k);}
            },55);
          }
          continue;
        }
        const p=pending.get(id);if(!p)continue;
        const dx=x-p.x,dy=y-p.y;
        if(type==="touchmove"){
          if(swipeId===id||swipeId===null&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)&&!p.started&&pending.size===1){
            swipeId=id;p.swipe=true;if(p.timer!=null){clearTimeout(p.timer);p.timer=null;}positionTrack(dx);
          }
          continue;
        }
        pending.delete(id);if(p.timer!=null)clearTimeout(p.timer);if(p.started)releaseKey(id);
        if(type==="touchcancel"){if(swipeId===id){swipeId=null;positionTrack(0,true);}continue;}
        if(p.swipe||!p.started&&Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)&&pending.size===0){
          if(swipeId===id)swipeId=null;
          if(Math.abs(dx)>30)shiftOctave(dx<0?1:-1);else positionTrack(0,true);
          continue;
        }
        if(p.started||Math.abs(dy)>30||playing)continue;
        // Zápis až po potvrzeném klepnutí, nikdy při posunu rozsahu.
        preview(p.m);const ton=zapisKlavesy(p.m,s.fifths,acc);if(ton)insert(ton);
      }
    },{passive:false});
    keyboard.addEventListener("wheel",e=>{if(playing||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();shiftOctave(e.deltaX>0?1:-1);},{passive:false});
    buildKeys();
    function stop(quiet=false){
      if(timer!==null)clearInterval(timer);timer=null;
      for(const {h} of played.values())ukonciDrzenyZvuk(h,.16);played.clear();releaseSustain();cancelPending();for(const id of [...touch.keys()])releaseKey(id);
      playing=false;poslechZadani=false;playTick=null;playBtn.textContent=diktat?"▶ Můj zápis":"▶ Přehrát";refresh();if(!quiet&&!diktat)message("Přehrávání zastaveno.");
    }
    function play(source=s,skryte=false){
      if(diktat&&ukazReseni&&!skryte)return;
      const events=plan(source);if(!events.length){message("Nejprve zapiš alespoň jednu notu.");return;}
      cancelPending();for(const id of [...touch.keys()])releaseKey(id);
      playing=true;poslechZadani=skryte;playBar=0;playTick=0;if(!skryte)playBtn.textContent="■ Zastavit";refresh();
      const ms=60000/s.bpm/4,start=performance.now(),end=source.takty.length*limit(source);let cursor=0,lastBar=0;lastTime=-1;
      const tick=()=>{
        if(!playing)return;const now=(performance.now()-start)/ms;
        for(const [j,v] of played)if(v.end<=now){played.delete(j);if(pedal&&v.bar===Math.min(s.takty.length-1,Math.floor(now/limit(s))))podrzPedalovyHlas(sustained,v.h);else ukonciDrzenyZvuk(v.h,true);}
        const current=Math.min(s.takty.length-1,Math.floor(now/limit(s)));
        if(current!==lastBar){releaseSustain();lastBar=current;}
        while(cursor<events.length&&events[cursor].tick<=now){const n=events[cursor];if(n.tick+n.d>now){const h=vytvorZvukovyHlas(n.m,true,.8,false,true,true);played.set(cursor,{h,end:n.tick+n.d,bar:n.bar});}cursor++;}
        if(now>=end){stop(true);if(!diktat)message("Skladba přehrána. "+(kontrola(s).length?"Neúplné takty zazněly s tichem.":"Všechny takty mají správný počet dob."));return;}
        playBar=current;playTick=now;if(Math.floor(now*4)!==lastTime){lastTime=Math.floor(now*4);if(!skryte){measure.textContent="Takt "+(current+1)+" / "+s.takty.length;paint();}}
      };
      tick();timer=setInterval(tick,15);
    }
    ukonceni=()=>stop(true);
    refresh();if(typeof ResizeObserver==="function"){pozorovatel=new ResizeObserver(()=>{if(root.isConnected!==false)paint();});pozorovatel.observe(score);}
    if(typeof otocDotykovouSkladbu==="function")otocDotykovouSkladbu();
  }
  function otevri(panel,rezim="new"){host=panel;diktatRezim=rezim==="diktat";if(diktatRezim)diktatMenu();else if(rezim==="library")knihovnaUI();else editor(nova());}
  function jeDiktat(){return diktatRezim;}
  return {otevri,zastav,jeDiktat,zadaniDiktatu,vyhodnotDiktat,souhrnDiktatu,hotovoDiktat,odemcenyDiktat,DIKTAT_KLIC,nova,platnaSkladba,nacti,uloz,soucet,predznamenani,zmenyPred,zapisKlavesy,vloz,upravDelku,upravTon,posunNotu,rozsahKlaviatury,geometrieTvorby,zmenTakt,plan,kontrola,KLIC};
})();