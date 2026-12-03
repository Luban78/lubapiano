/* LubaPiano: lokální adaptivní učitel, nezávislý na DOM a MIDI.
 * Verze dat 1. Historický postup Akademie nikdy nepřevádíme na důkazy DOTYK/MIDI.
 */
(function(root){
  "use strict";
  const KLIC="lubapiano-ucitel-01";
  const PROFILY=["dotyk","midi"];
  const MAX_POKUSU=40;
  const POMOCI=["plna","linka","rozjezd","metronom","samostatne"];
  const prazdna=()=>({verze:1,profily:{dotyk:{lekce:{},cteni:{}},midi:{lekce:{},cteni:{}}}});
  const STUPNE_CTENI=[{mode:"still",tempo:0,rezim:"practice"},{mode:"moving",tempo:25,rezim:"practice"},{mode:"moving",tempo:35,rezim:"practice"},{mode:"moving",tempo:35,rezim:"exam"}];
  const prazdneCteni=()=>({stupen:0,zkousky:0,jiste:0,obtizne:0,tempo:0,odhad:0,zkouskoveTempo:0,jiste100:false,overenoRychleji:false});
  const omezTempo=t=>Math.max(20,Math.min(140,Math.round(t/5)*5));
  const platneTempo=t=>cele(t,20,140)&&t%5===0;
  function platneCteni(p){
    return p&&cele(p.stupen,0,3)&&cele(p.zkousky,0,2)&&cele(p.jiste,0,1)&&cele(p.obtizne,0,1)&&!(p.zkousky===2&&p.stupen===3);
  }
  function normalizujCteni(p){
    return {stupen:p.stupen,zkousky:p.zkousky,jiste:p.jiste,obtizne:p.obtizne,
      tempo:platneTempo(p.tempo)?p.tempo:STUPNE_CTENI[p.stupen].tempo,
      odhad:platneTempo(p.odhad)?p.odhad:0,
      jiste100:p.jiste===1&&p.jiste100===true,
      overenoRychleji:p.overenoRychleji===true,
      zkouskoveTempo:p.zkousky?(platneTempo(p.zkouskoveTempo)?p.zkouskoveTempo:35):0};
  }
  function predchoziTempo(data,profil,lekce){
    let tempo=0,pocet=0;
    for(let i=lekce-1;i>=0&&pocet<3;i--){
      const p=data.profily[profil]?.cteni?.[i];
      if(platneCteni(p)&&p.zkousky===2){tempo=Math.max(tempo,normalizujCteni(p).zkouskoveTempo);pocet++;}
    }
    return tempo;
  }
  function planCteni(data,profil,lekce){
    const p=data.profily[profil]?.cteni?.[lekce];
    const stav=platneCteni(p)?normalizujCteni(p):prazdneCteni();
    return {...stav,...STUPNE_CTENI[stav.stupen],tempo:stav.stupen?(stav.tempo||STUPNE_CTENI[stav.stupen].tempo):0,faze:"cteni-rizene-"+stav.stupen};
  }
  // Konzervativní odhad z 75. percentilu správných prvních reakcí.
  // Animace, chyby a pauzy nejsou měření; malé vzorky se nepoužijí.
  function odhadTempa(polozky){
    const hodnoty=polozky.filter(n=>n.stav==="ok"&&Number.isFinite(n.reakceMs)&&n.reakceMs>=100&&n.reakceMs<=60000).map(n=>n.reakceMs).sort((a,b)=>a-b);
    if(hodnoty.length<Math.max(6,Math.ceil(polozky.length*.6)))return {pocet:hodnoty.length,ms:0,tempo:0};
    const ms=Math.round(hodnoty[Math.ceil(hodnoty.length*.75)-1]);
    return {pocet:hodnoty.length,ms,tempo:omezTempo(60000/(ms*1.7))};
  }
  function zpracujCteni(data,z){
    if(z.profil!=="dotyk"||!cele(z.lekce,0,10))return;
    const p=planCteni(data,z.profil,z.lekce);
    if(z.faze!==p.faze||z.rezim!==p.rezim||z.tempo!==p.tempo||z.odpoved!=="klaviatura"||z.pomoc!=="cteni-"+p.mode||z.metronom)return;
    const q=normalizujCteni(p);
    const procent=presnost(z);
    if(p.rezim==="exam"){
      if(procent===100){
        q.zkousky=Math.min(2,q.zkousky+1);
        q.zkouskoveTempo=q.zkouskoveTempo?Math.min(q.zkouskoveTempo,p.tempo):p.tempo;
        if(q.zkousky===2)q.stupen=2;
      }else{
        q.stupen=2;
        if(procent<85)q.tempo=omezTempo(p.tempo-(procent<70?15:5));
      }
      q.jiste=0;q.jiste100=false;q.obtizne=0;
    }else if(procent>=95){
      q.obtizne=0;
      if(p.stupen===0&&platneTempo(z.odhadTempa))q.odhad=p.jiste&&q.odhad?Math.min(q.odhad,z.odhadTempa):z.odhadTempa;
      if(q.jiste===1){
        const bezchybne=q.jiste100&&procent===100;
        const pred=predchoziTempo(data,z.profil,z.lekce);
        q.jiste=0;q.jiste100=false;
        if(p.stupen===0){
          // Nové noty mají vlastní měření, ověřená minulá rychlost je
          // výchozí bod pouze při nedostatku měření a strop prudkého skoku.
          q.tempo=q.odhad?omezTempo(Math.min(100,q.odhad,pred?pred+20:140)):pred?omezTempo(pred*.8):25;
          q.stupen=1;
        }else if(p.stupen===1){
          q.tempo=omezTempo(p.tempo+(bezchybne&&Math.max(q.odhad,pred)>=p.tempo+15?20:10));
          q.stupen=2;
        }else if(q.zkousky<2){
          // Jeden dodatečný rychlejší pokus (dvě jisté série) před zkouškou.
          // Pomalý odhad v klidu nemá zůstat stropem při bezchybném pohybu.
          const cil=Math.min(140,Math.max(pred,q.odhad));
          if(bezchybne&&!q.overenoRychleji&&cil>=p.tempo+10){
            q.tempo=omezTempo(Math.min(cil,p.tempo+20));q.overenoRychleji=true;
          }else q.stupen=3;
        }
      }else {q.jiste=1;q.jiste100=procent===100;}
    }else{
      q.jiste=0;q.jiste100=false;
      if(p.stupen===0)q.odhad=0;
      if(procent<60&&q.obtizne===1){
        q.stupen=0;q.tempo=0;q.odhad=0;q.obtizne=0;q.overenoRychleji=false;
      }else{
        q.obtizne=procent<60?1:0;
        if(p.stupen>0&&procent<85)q.tempo=omezTempo(p.tempo-(procent<70?15:5));
      }
    }
    const profil=data.profily[z.profil];
    if(!profil.cteni)profil.cteni={};
    profil.cteni[z.lekce]=q;
  }
  // V klidu porovnáváme reakci s typickou reakcí v téže sérii.
  // V pohybu porovnáváme čas mezi dvěma po sobě správnými stisky
  // s intervalem not při daném tempu. Bez měření nehodnotíme váhání.
  function zaznamyNot(polozky,pokus){
    const klid=pokus.faze==="cteni-rizene-0";
    const hodnoty=polozky.filter(n=>n.stav==="ok"&&platnyCas(n.reakceMs)).map(n=>n.reakceMs).sort((a,b)=>a-b);
    const stred=hodnoty.length>=6?hodnoty[Math.floor(hodnoty.length/2)]:0;
    const interval=pokus.tempo>0?60000/pokus.tempo:0;
    return polozky.map(n=>{
      const ms=klid?n.reakceMs:n.mezeraMs;
      const zaklad=klid?stred:interval;
      if(n.stav!=="ok"||!platnyCas(ms)||!zaklad)return [n.midi,n.stav,null,null];
      const pomer=ms/zaklad;
      const vahani=klid?pomer>=1.5&&ms-zaklad>=250:pomer>=1.25&&ms-zaklad>=150;
      // Střední odchylku nepovažujeme za potvrzení jistoty.
      const plynule=klid?pomer<=1.2:pomer<=1.12;
      return [n.midi,n.stav,Math.round(ms),vahani?1:plynule?0:null];
    });
  }
  function cteniNoty(data,profil,lekce){
    const vysledek={noty:{}};
    const pokusy=data.profily[profil]?.lekce?.[lekce]||[];
    for(const pokus of pokusy){
      if(!/^cteni-rizene-[0-3]$/.test(pokus.faze)||!Array.isArray(pokus.noty))continue;
      for(const [midi,stav,ms,vahani] of pokus.noty){
        const n=vysledek.noty[midi]??={spravne:0,chyby:0,zmeskane:0,serie:0,vahani:0,plynule:0};
        if(stav==="ok"){
          n.spravne++;n.serie=Math.min(3,n.serie+1);
          if(vahani===1){n.vahani=Math.min(3,n.vahani+1);n.plynule=0;}
          else if(vahani===0){n.plynule=Math.min(3,n.plynule+1);if(n.plynule===3)n.vahani=0;}
          else n.plynule=0;
        }else{n.serie=0;n.plynule=0;if(stav==="miss")n.zmeskane++;else n.chyby++;}
      }
    }
    return vysledek;
  }
  function platnyCas(ms){return Number.isFinite(ms)&&ms>=100&&ms<=60000;}
  function bezpecneNoty(n){
    return Array.isArray(n)?n.filter(a=>Array.isArray(a)&&cele(a[0],0,127)&&["ok","bad","miss"].includes(a[1])).slice(0,1000).map(a=>[a[0],a[1],platnyCas(a[2])?Math.round(a[2]):null,a[1]==="ok"&&platnyCas(a[2])&&(a[3]===0||a[3]===1)?a[3]:null]):[];
  }
  const jeProfil=p=>PROFILY.includes(p);
  const cele=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  function platnyPokus(p){
    return p && cele(p.lekce,0,999) && jeProfil(p.profil) &&
      ["practice","exam"].includes(p.rezim) && typeof p.faze==="string" && p.faze.length<=60 &&
      typeof p.pomoc==="string" && p.pomoc.length<=30 &&
      typeof p.odpoved==="string" && p.odpoved.length<=30 &&
      cele(p.tempo,0,200) && cele(p.celkem,1,1000) && cele(p.spravne,0,p.celkem) &&
      cele(p.vynechano,0,p.celkem-p.spravne) && cele(p.pomlky,0,p.celkem-p.spravne-p.vynechano) &&
      typeof p.metronom==="boolean" && Number.isFinite(p.cas) && p.cas>=0;
  }
  function nacti(uloziste){
    const data=prazdna();
    try{
      const stare=JSON.parse(uloziste.getItem(KLIC)||"null");
      if(stare?.verze!==1)return data;
      for(const profil of PROFILY){
        const stav=stare.profily?.[profil]?.cteni;
        if(stav&&typeof stav==="object")for(const [id,p] of Object.entries(stav)){
          if(/^\d{1,2}$/.test(id)&&Number(id)<=10&&platneCteni(p))data.profily[profil].cteni[id]=normalizujCteni(p);
        }
        const lekce=stare.profily?.[profil]?.lekce;
        if(!lekce || typeof lekce!=="object")continue;
        for(const [id,pokusy] of Object.entries(lekce)){
          if(!/^\d{1,3}$/.test(id)||!Array.isArray(pokusy))continue;
          data.profily[profil].lekce[id]=pokusy.filter(p=>platnyPokus(p)&&p.profil===profil&&p.lekce===Number(id)).slice(-MAX_POKUSU).map(p=>({...p,noty:bezpecneNoty(p.noty)}));
        }
      }
    }catch{/* poškozené úložiště nesmí zastavit výuku */}
    return data;
  }
  function uloz(data,uloziste){
    try{uloziste.setItem(KLIC,JSON.stringify(data));return true;}catch{return false;}
  }
  function novyPokus(meta){
    if(!jeProfil(meta.profil))return null;
    return {...meta,vstupy:0,zrusen:false,dokonceny:false};
  }
  function prijmiVstup(pokus,profil){
    if(!pokus)return true;
    if(pokus.zrusen || pokus.dokonceny || pokus.profil!==profil)return false;
    pokus.vstupy++;
    return true;
  }
  function zrus(pokus){if(pokus)pokus.zrusen=true;}
  function dokoncit(data,pokus,polozky,cas=Date.now()){
    if(!pokus||pokus.zrusen||pokus.dokonceny||!pokus.vstupy||!Array.isArray(polozky)||!polozky.length)return null;
    if(polozky.some(n=>!["ok","bad","miss"].includes(n.stav)))return null;
    const zaznam={profil:pokus.profil,lekce:pokus.lekce,rezim:pokus.rezim,faze:pokus.faze,
      pomoc:pokus.pomoc,odpoved:pokus.odpoved,tempo:pokus.tempo,metronom:pokus.metronom,cas,
      celkem:polozky.length,spravne:polozky.filter(n=>n.stav==="ok").length,
      vynechano:polozky.filter(n=>n.stav==="miss").length,
      pomlky:polozky.filter(n=>n.stav==="bad"&&n.pomlka).length};
    if(!platnyPokus(zaznam))return null;
    if(/^cteni-rizene-[0-3]$/.test(zaznam.faze)){
      zaznam.noty=bezpecneNoty(zaznamyNot(polozky,pokus));
      if(zaznam.faze==="cteni-rizene-0"){
        const o=odhadTempa(polozky);
        zaznam.reakcePocet=o.pocet;zaznam.reakceP75=o.ms;zaznam.odhadTempa=o.tempo;
      }
    }
    pokus.dokonceny=true;
    const lekce=data.profily[pokus.profil].lekce;
    lekce[pokus.lekce]=[...(lekce[pokus.lekce]||[]),zaznam].slice(-MAX_POKUSU);
    zpracujCteni(data,zaznam);
    return zaznam;
  }
  const presnost=p=>Math.round(p.spravne/p.celkem*100);
  function stejne(a,b){
    return a.rezim===b.rezim&&a.faze===b.faze&&a.pomoc===b.pomoc&&a.tempo===b.tempo&&a.odpoved===b.odpoved&&a.metronom===b.metronom;
  }
  function prehled(data,profil,lekce){
    const historie=jeProfil(profil)?data.profily[profil].lekce[lekce]||[]:[];
    return {pocet:historie.length,posledni:historie.at(-1)||null};
  }
  function rozhodni(data,profil,lekce,meta){
    if(!jeProfil(profil))return {akce:"pozoruj",duvod:"neznamy-profil"};
    const vse=data.profily[profil].lekce[lekce]||[];
    // Jen souvislé pokusy za stejných podmínek; zkouška ani jiné tempo
    // nemohou potvrdit snížení pomoci v právě procvičované fázi.
    const srovnatelne=[];
    for(let i=vse.length-1;i>=0&&stejne(vse[i],meta);i--)srovnatelne.unshift(vse[i]);
    const posledni=srovnatelne.at(-1);
    if(!posledni)return {akce:"pozoruj",duvod:"chybi-data"};
    const dva=srovnatelne.slice(-2).map(presnost);
    if(meta.rezim==="exam")return {akce:"zkouska",duvod:"oddeleny-rezim"};
    if(dva.length===2&&dva.every(p=>p>=95))return {akce:"uber-pomoc",duvod:"dva-jiste-pokusy"};
    if(dva.length===2&&dva.every(p=>p<60))return {akce:"vrat-pomoc",duvod:"dva-obtizne-pokusy"};
    if(presnost(posledni)<80)return {akce:"cilene-opakuj",duvod:posledni.pomlky?"pomlky":posledni.vynechano?"vynechane-noty":"ostatni-chyby"};
    return {akce:"opakuj",duvod:"potvrdit-jistotu"};
  }
  // Reset výuky používá pouze výslovně povolené klíče, nikdy localStorage.clear().
  // Původní postup byl společný: nelze z něj vyjmout jen historické dotykové pokusy.
  function resetDotyk(uloziste,pocetLekci,oblibene=[]){
    if(!cele(pocetLekci,1,1000))return {ok:false};
    const data=nacti(uloziste);
    data.profily.dotyk={lekce:{},cteni:{}};
    const zmeny=[
      ["lubapiano-akademie-01",{poradiOsmin:2,prechodZPoradiV1:false,zkousky:Array(pocetLekci).fill(0)}],
      ["lubapiano-trener-01",{poradiOsmin:2,lekce:[]}],
      ["lubapiano-akademie-navigace-01",{oblibene:[...new Set(oblibene.filter(i=>cele(i,0,pocetLekci-1)))],posledni:0,otevrenaKapitola:"houslovy"}],
      ["lubapiano-postup-01",{}],
      ["lubapiano-lekce0-dotyk-01",{stupen:0,otazka:0,chyba:false,hotovo:false}],
      [KLIC,data]
    ];
    const pred=[];
    try{
      for(const [k] of zmeny)pred.push([k,uloziste.getItem(k)]);
    }catch{return {ok:false};}
    let hotovo=0;
    try{
      for(const [k,v] of zmeny){uloziste.setItem(k,JSON.stringify(v));hotovo++;}
      return {ok:true,data};
    }catch{
      let obnoveno=true;
      for(let i=hotovo-1;i>=0;i--){
        const [k,v]=pred[i];
        try{if(v===null)uloziste.removeItem(k);else uloziste.setItem(k,v);}catch{obnoveno=false;}
      }
      return {ok:false,obnoveno};
    }
  }
  root.LubaUcitel=Object.freeze({KLIC,POMOCI:Object.freeze(POMOCI),prazdna,nacti,uloz,novyPokus,prijmiVstup,zrus,dokoncit,presnost,prehled,rozhodni,resetDotyk,planCteni,cteniNoty,odhadTempa});
})(globalThis);
