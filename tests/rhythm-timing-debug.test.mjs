import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");
function funkce(jmeno, ctx) {
  const a = js.indexOf("function " + jmeno + "(");
  assert.ok(a >= 0);
  return vm.runInNewContext("(" + js.slice(a, js.indexOf("\n}", a) + 2) + ")", ctx);
}
function okno() {
  const cviceni = [1,1,2,0,2,0].map((delkaDoby,i)=>({delkaDoby,zacatekNoty:i===3?2:i===5?4:i,stav:null}));
  const log = [];
  const rytmusStav={typ:"run",zacatek:1000,posledniTik:0};
  const ctx={cviceni,rytmusStav, RYTMUS_TEMPO:60,RYTMUS_ROZBEH:0,CELKEM:6,
    jeLekceDrzeni:()=>false,jeLekceRytmuBezLinky:()=>true,jeLekceDelek:()=>true,
    bezi:true,rucnePozastaveno:false,hotovo:false,index:0,lekceRezim:"practice",
    toleranceDelky:()=>450,performance:{now:()=>3500},posledniMereniDrzeni:null,
    formatDebugMs:n=>String(n),debugRytmusUdalost:(...a)=>log.push(a),zpetnaVazba:()=>{},
    aktualizujVoditkoDelky:()=>{},oznacDelkuNoty:(i,s,a,b)=>Object.assign(cviceni[i],{stav:s,odchylkaRytmu:a,odchylkaDelky:b}),
    aktualizujPomocnouLinkuRytmu:()=>{},aktualizujProudRytmu:()=>{},rytmusToken:1,
    requestAnimationFrame:()=>{},zmenZvyraznenouDobu:()=>{},zahrajKlikRytmu:()=>{},
    zmenaStatistik:()=>{},konciCviceni:()=>{},ui:{instructions:{classList:{add(){},remove(){}},style:{setProperty(){}}}},
  };
  return {ctx,cviceni,rytmusStav,log};
}
test("Rytmus: skutečný timestamp uvolnění rozhoduje i při 500 ms zpoždění JS",()=>{
  const {ctx,cviceni,log}=okno();
  funkce("odpovezNaDelkuZacatek",ctx)("dotyk:1",2000,"pointerdown");
  funkce("odpovezNaDelkuKonec",ctx)("dotyk:1",3000,"pointerup");
  assert.equal(cviceni[1].stav,"ok");
  assert.equal(cviceni[1].odchylkaDelky,0);
  assert.equal(ctx.posledniMereniDrzeni.drzeneMs,1000);
  assert.match(log.at(-1)[3],/obsluha \+500/);
});
test("Rytmus: první nota má stejnou toleranci jako následující",()=>{
  const {ctx,rytmusStav}=okno();
  funkce("odpovezNaDelkuZacatek",ctx)("dotyk:1",950,"pointerdown");
  assert.equal(rytmusStav.drzeno.cislo,0);
  assert.equal(rytmusStav.drzeno.odchylkaRytmu,-50);
});
test("Rytmus: vynechaný stisk se oznámí v jeho době, ne až během další noty",()=>{
  const {ctx,cviceni,rytmusStav,log}=okno();
  rytmusStav.zobrazenoTed=true;
  funkce("aktualizujRytmus",ctx)(1560,1);
  assert.equal(cviceni[0].stav,"miss");
  assert.equal(cviceni[1].stav,null);
  assert.equal(ctx.index,1);
  assert.equal(log.at(-1)[0],"MISS");
});
test("Rytmus: půlová, linka a proud sdílejí časovou nulu i hranici nové noty",()=>{
  const {ctx,rytmusStav}=okno();
  ctx.akademieVolby={pomocnaLinkaRytmu:true};
  let posun="";
  ctx.ui.svg={dataset:{rhythmStreamStep:"50"},querySelector:()=>({setAttribute:(k,v)=>posun=v})};
  ctx.ui.rhythmHelpLabel={textContent:""};ctx.ui.rhythmHelpFill={style:{}};
  const linka=funkce("aktualizujPomocnouLinkuRytmu",ctx);
  const proud=funkce("aktualizujProudRytmu",ctx);
  linka(4500);proud(4500);
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"75%");
  assert.equal(posun,"translate(-175.00 0)");
  assert.equal(rytmusStav.debugLinka.zacatek,2);
  assert.equal(rytmusStav.debugVizual.doby,3.5);
  linka(5000);proud(5000);
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"0%");
  assert.equal(posun,"translate(-200.00 0)");
  assert.equal(rytmusStav.debugLinka.zacatek,4);
});
test("Celá nota: hodnocení zobrazí správnou délku čtyř dob",()=>{
  const {ctx,cviceni}=okno();
  cviceni[2].delkaDoby=4;
  let zprava="";ctx.zpetnaVazba=t=>zprava=t;
  funkce("odpovezNaDelkuZacatek",ctx)("dotyk:1",3000,"pointerdown");
  funkce("odpovezNaDelkuKonec",ctx)("dotyk:1",7000,"pointerup");
  assert.equal(cviceni[2].stav,"ok");
  assert.match(zprava,/Celá.*čtyři/);
});

function voditkoRytmu() {
  const t = okno();
  t.ctx.akademieVolby = {pomocnaLinkaRytmu:true};
  t.ctx.ui.rhythmHelpLabel = {textContent:""};
  t.ctx.ui.rhythmHelpFill = {style:{}};
  t.ctx.ui.rhythmHelpCue = {textContent:"",dataset:{}};
  t.ctx.ui.rhythmHelpTrack = {dataset:{}};
  return {...t, linka:funkce("aktualizujPomocnouLinkuRytmu",t.ctx)};
}
test("Pevná linka: STISKNI na první době, DRŽ během tónu, PUSŤ na konci",()=>{
  const {ctx,rytmusStav,cviceni,linka}=voditkoRytmu();
  linka(900);assert.equal(ctx.ui.rhythmHelpCue.textContent,"PŘIPRAV SE");
  linka(1000);assert.equal(ctx.ui.rhythmHelpCue.textContent,"STISKNI");
  rytmusStav.drzeno={cislo:0,casStart:1000};
  linka(1900);assert.equal(ctx.ui.rhythmHelpCue.textContent,"DRŽ DO KONCE");
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"90%");
  linka(2000);assert.equal(ctx.ui.rhythmHelpCue.textContent,"PUSŤ → HRAJ");
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"0%");
  rytmusStav.drzeno={cislo:1,casStart:2000};linka(2001);
  assert.equal(ctx.ui.rhythmHelpCue.textContent,"DRŽ DO KONCE");
  rytmusStav.drzeno=null;cviceni[1].stav="bad";linka(2450);
  assert.equal(ctx.ui.rhythmHelpCue.textContent,"ČEKEJ NA TIK");
  linka(3000);assert.equal(ctx.ui.rhythmHelpCue.textContent,"PUSŤ → HRAJ");
  assert.equal(ctx.ui.rhythmHelpTrack.dataset.beats,"2");
  rytmusStav.drzeno={cislo:2,casStart:3000};
  linka(4000);assert.equal(ctx.ui.rhythmHelpFill.style.width,"50%");
  assert.equal(ctx.ui.rhythmHelpCue.textContent,"DRŽ DO KONCE");
  linka(5000);assert.equal(ctx.ui.rhythmHelpCue.textContent,"PUSŤ → HRAJ");
});
test("Celá má tři vnitřní značky a závěr na 100 %",()=>{
  const {ctx,cviceni,rytmusStav,linka}=voditkoRytmu();
  cviceni.splice(0,cviceni.length,...[4,0,0,0].map(delkaDoby=>({delkaDoby,zacatekNoty:0,stav:null})));
  rytmusStav.drzeno={cislo:0,casStart:1000};
  linka(2000);assert.equal(ctx.ui.rhythmHelpTrack.dataset.beats,"4");
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"25%");
  linka(4000);assert.equal(ctx.ui.rhythmHelpFill.style.width,"75%");
  assert.equal(ctx.ui.rhythmHelpCue.textContent,"DRŽ DO KONCE");
  linka(5000);assert.equal(ctx.ui.rhythmHelpFill.style.width,"100%");
  assert.equal(ctx.ui.rhythmHelpCue.textContent,"PUSŤ");
});
test("Na konci série zazní ještě jediný závěrečný tik, bez nové hodnocené doby",()=>{
  const {ctx,cviceni,rytmusStav,log}=okno();
  let kliky=0,dokonceno=0;
  ctx.zahrajKlikRytmu=()=>kliky++;
  ctx.konciCviceni=()=>dokonceno++;
  ctx.index=4;rytmusStav.posledniTik=5;rytmusStav.zobrazenoTed=true;
  // Poslední půlová se stále drží: závěrečný tik musí zaznít ještě před hodnocením.
  rytmusStav.drzeno={cislo:4,casStart:5000,odchylkaRytmu:0};
  const tik=funkce("aktualizujRytmus",ctx);
  tik(6999,1);assert.equal(kliky,0);
  tik(7000,1);assert.equal(kliky,1);
  tik(7100,1);assert.equal(kliky,1);
  assert.equal(dokonceno,0);
  assert.ok(log.some(l=>l[0]==="TIK KONEC"));
  assert.equal(rytmusStav.posledniTik,5);
  cviceni[4].stav="ok";cviceni[5].stav="ok";rytmusStav.drzeno=null;
  tik(7120,1);assert.equal(dokonceno,1);assert.equal(kliky,1);
});
test("Ukázka má závěrečný pokyn i tik na čtvrté době po konci taktu",()=>{
  const {ctx,rytmusStav,linka}=voditkoRytmu();
  rytmusStav.typ="demo";
  linka(4999);assert.equal(ctx.ui.rhythmHelpCue.textContent,"DRŽ DO KONCE");
  linka(5000);assert.equal(ctx.ui.rhythmHelpCue.textContent,"PUSŤ");
  let kliky=0;ctx.zahrajKlikRytmu=()=>kliky++;ctx.zahrajUkazkuDelky=()=>{};
  rytmusStav.posledniTik=3;
  funkce("aktualizujRytmus",ctx)(5000,1);
  assert.equal(kliky,1);
});

test("20 BPM: čtvrťová trvá 3 s, půlová 6 s, dotyk okraje není signál HRAJ",()=>{
  const {ctx,cviceni,rytmusStav,linka}=voditkoRytmu();
  ctx.RYTMUS_TEMPO=20;
  const label={textContent:"",setAttribute(){}};
  const line={setAttribute(){}};
  ctx.ui.svg={querySelector:s=>s===".rhythm-read-label"?label:line};
  ctx.ui.rhythmHelpNext={textContent:""};
  // První dvě čtvrťové, půlová začíná přesně na t=6000 ms.
  cviceni[1].stav="miss";
  linka(6500);
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"83%");
  assert.match(ctx.ui.rhythmHelpLabel.textContent,/TEĎ: Čtvrťová/);
  assert.match(ctx.ui.rhythmHelpNext.textContent,/DALŠÍ: Půlová/);
  assert.equal(label.textContent,"ČEKEJ");
  linka(6999);
  assert.equal(label.textContent,"ČEKEJ");
  linka(7000);
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"0%");
  assert.match(ctx.ui.rhythmHelpLabel.textContent,/TEĎ: Půlová/);
  assert.equal(label.textContent,"HRAJ");
  rytmusStav.drzeno={cislo:2,casStart:7000};
  linka(10000);
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"50%");
  assert.equal(label.textContent,"DRŽ");
  linka(13000);
  assert.equal(label.textContent,"PUSŤ");
});
test("Včasný stisk před tikem dostane neutrální potvrzení a nezmění časovou osu",()=>{
  const {ctx,rytmusStav,linka}=voditkoRytmu();
  rytmusStav.drzeno={cislo:2,casStart:2800};
  linka(2800);
  assert.equal(ctx.ui.rhythmHelpCue.textContent,"STISK VČAS · DRŽ");
  linka(3000);
  assert.equal(ctx.ui.rhythmHelpCue.textContent,"DRŽ DO KONCE");
});
test("Skrytí linky nesmí vypnout časově správný nápis u čáry",()=>{
  const {ctx,linka}=voditkoRytmu();
  ctx.akademieVolby.pomocnaLinkaRytmu=false;
  const label={textContent:"",setAttribute(){}};
  ctx.ui.svg={querySelector:s=>s===".rhythm-read-label"?label:null};
  linka(999);assert.equal(label.textContent,"ČEKEJ");
  linka(1000);assert.equal(label.textContent,"HRAJ");
});


test("Lekce 29: nové melodie, správné čtyřdobé takty, zkouška 20 dob",()=>{
  const ctx={vybranaLekce:28,lekceRezim:"practice",CELKEM:20,jeLekceRytmuBezLinky:()=>true,melodieVzor:null,posledniMelodie:null};
  ctx.jeMelodieRytmu=funkce("jeMelodieRytmu",ctx);
  ctx.novaMelodieKeCteni=funkce("novaMelodieKeCteni",ctx);
  const generuj=funkce("vygenerujDelkyNot",ctx);
  const a=generuj();assert.equal(a.length,16);
  const sig=JSON.stringify(ctx.melodieVzor);
  assert.equal(JSON.stringify(generuj()),JSON.stringify(a),"poslech a hra sdílejí vzor");
  ctx.melodieVzor=null;generuj();assert.notEqual(JSON.stringify(ctx.melodieVzor),sig);
  ctx.lekceRezim="exam";ctx.melodieVzor=null;
  const b=generuj();assert.equal(b.length,20);
  assert.ok(b.every(n=>[60,62,64,65,67].includes(n.midi)));
  assert.ok(b.every((n,i)=>!n.delkaDoby||i%4+n.delkaDoby<=4));
  ctx.lekceRezim="practice";ctx.vybranaLekce=29;assert.equal(generuj().length,20);
});
test("Zkouška melodie odmítá chybný tón i následnou opravu",()=>{
  const {ctx,cviceni,rytmusStav}=okno();ctx.jeMelodieRytmu=()=>true;ctx.lekceRezim="exam";cviceni[0].midi=64;
  const stisk=funkce("odpovezNaDelkuZacatek",ctx);
  stisk("midi:60",1000,"midi",60);assert.equal(cviceni[0].stav,"bad");assert.equal(cviceni[0].chybaTonu,true);
  stisk("midi:64",1000,"midi",64);assert.equal(rytmusStav.drzeno,undefined);
});
test("Ani shodný los neopakuje předchozí melodii",()=>{
  const nova=funkce("novaMelodieKeCteni",{});const a=nova(4,null,()=>0);
  const b=nova(4,a,()=>0);assert.notEqual(JSON.stringify(a),JSON.stringify(b));
  assert.ok(b.every((n,i)=>!i||Math.abs(n[0]-b[i-1][0])<=4));
});

test("Melodie posouvá noty i po prvním úderu",()=>{
  const {ctx,cviceni}=okno();ctx.jeMelodieRytmu=()=>true;
  let transform="";ctx.ui.svg={dataset:{rhythmStreamStep:"50"},querySelector:()=>({setAttribute:(k,v)=>transform=v})};
  const posun=funkce("aktualizujProudRytmu",ctx);
  posun(1000);assert.equal(transform,"translate(0.00 0)");
  posun(2000);assert.equal(transform,"translate(-50.00 0)");
});
test("Melodie vyžaduje správný tón a hodnotí jeho trvání",()=>{
  const {ctx,cviceni,rytmusStav}=okno();ctx.jeMelodieRytmu=()=>true;
  cviceni[0].midi=64;ctx.jmenoBezOktavy=()=>"E";
  const stisk=funkce("odpovezNaDelkuZacatek",ctx);
  stisk("dotyk:1",1000,"pointerdown",60);assert.equal(rytmusStav.drzeno,undefined);
  stisk("dotyk:1",1000,"pointerdown",64);assert.equal(rytmusStav.drzeno.cislo,0);
  funkce("odpovezNaDelkuKonec",ctx)("dotyk:1",2000,"pointerup");assert.equal(cviceni[0].stav,"ok");
});
test("Ukázka melodie pokračuje přes čtvrtou dobu až do konce",()=>{
  const {ctx,cviceni,rytmusStav}=okno();ctx.jeMelodieRytmu=()=>true;
  rytmusStav.typ="demo";rytmusStav.posledniTik=-1;
  let kliky=0,noty=0,konec=0;
  ctx.zahrajKlikRytmu=()=>kliky++;ctx.zahrajUkazkuDelky=()=>noty++;ctx.zastavRytmus=()=>konec++;
  const tik=funkce("aktualizujRytmus",ctx);
  tik(1000,1);tik(5000,1);assert.equal(konec,0);assert.equal(kliky,5);
  tik(7000,1);assert.equal(konec,1);assert.equal(kliky,7);assert.equal(noty,6);
});
test("Ukázka používá MIDI konkrétní noty, ne stále E",()=>{
  const played=[];const ctx={cviceni:[{midi:67,delkaDoby:1}],RYTMUS_TEMPO:60,
    vytvorZvukovyHlas:(midi)=>{played.push(midi);return {};},setTimeout:()=>1};
  funkce("zahrajUkazkuDelky",ctx)(0,{});
  assert.deepEqual(played,[67]);
});

test("Óda: linka je viditelná i s dříve uloženým skrytím",()=>{
  const {ctx}=okno();ctx.jeMelodieRytmu=()=>true;ctx.akademieVolby={pomocnaLinkaRytmu:false};
  ctx.ui.rhythmHelpArea={};ctx.ui.rhythmHelp={};ctx.ui.rhythmHelpToggle={setAttribute(){}};
  funkce("vykresliPomocnouLinkuRytmu",ctx)();
  assert.equal(ctx.ui.rhythmHelpArea.hidden,false);
  assert.equal(ctx.ui.rhythmHelp.hidden,false);
  assert.equal(ctx.ui.rhythmHelpToggle.hidden,true);
  assert.equal(ctx.akademieVolby.pomocnaLinkaRytmu,false);
});
test("Óda: poslech ukazuje skutečnou notu, její průběh i celkový progress bez příkazů ke hře",()=>{
  const {ctx,cviceni,rytmusStav,linka}=voditkoRytmu();
  ctx.jeMelodieRytmu=()=>true;ctx.jmenoBezOktavy=n=>({64:"E",65:"F",67:"G"})[n]||"E";
  cviceni.forEach((n,i)=>n.midi=[64,65,67,67,64,64][i]);
  ctx.akademieVolby.pomocnaLinkaRytmu=false;
  ctx.ui.rhythmHelpNext={textContent:""};ctx.ui.progressFill={style:{}};
  rytmusStav.typ="demo";
  linka(1500);
  assert.match(ctx.ui.rhythmHelpLabel.textContent,/TEĎ: E/);
  assert.match(ctx.ui.rhythmHelpNext.textContent,/DALŠÍ: F/);
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"50%");
  assert.equal(ctx.ui.rhythmHelpCue.textContent,"POSLOUCHEJ");
  assert.equal(ctx.ui.progressFill.style.width,"8.33%");
  linka(6500);
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"75%");
  assert.equal(ctx.ui.rhythmHelpTrack.dataset.beats,"2");
  linka(7000);
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"100%");
  assert.equal(ctx.ui.progressFill.style.width,"100.00%");
  assert.equal(ctx.ui.rhythmHelpCue.textContent,"KONEC MELODIE");
  assert.equal(cviceni.every(n=>n.stav===null),true);
  rytmusStav.typ="run";linka(1000);
  assert.equal(ctx.ui.rhythmHelpFill.style.width,"0%");
  assert.equal(ctx.ui.rhythmHelpCue.textContent,"STISKNI");
});

test("Oranžová rezerva je úměrná délce ve všech 5 tempech a 6 délkách",()=>{
  const rezerva=funkce("rezervaUvolneni",{});
  for(const bpm of [20,30,40,50,60]) for(const d of [.125,.25,.5,1,2,4]) {
    const ms=d*60000/bpm, r=rezerva(ms);
    assert.ok(r>0 && r<=150 && r<=ms*.15);
    assert.ok(ms-r>=ms*.85-1e-8);
  }
  assert.equal(rezerva(1000),150);assert.equal(rezerva(125),18.75);
});
test("Proud: oranžová před hranicí, správná mezera 150 ms a žádný posun dalšího nástupu",()=>{
  const {ctx,cviceni,rytmusStav,linka}=voditkoRytmu();
  ctx.rezervaUvolneni=funkce("rezervaUvolneni",ctx);
  ctx.vykresliZonuUvolneni=funkce("vykresliZonuUvolneni",ctx);
  const zone={style:{},classList:{toggle(){}}};ctx.ui.rhythmReleaseZone=zone;
  const stisk=funkce("odpovezNaDelkuZacatek",ctx), pust=funkce("odpovezNaDelkuKonec",ctx);
  stisk("dotyk:1",1000);linka(1849);assert.equal(ctx.ui.rhythmHelpCue.textContent,"DRŽ DO ORANŽOVÉ");
  linka(1850);assert.equal(ctx.ui.rhythmHelpCue.textContent,"ZVEDNI PRST");assert.equal(zone.style.width,"15.000%");
  pust("dotyk:1",1850);assert.equal(cviceni[0].stav,"ok");linka(1999);assert.equal(ctx.ui.rhythmHelpCue.textContent,"ČEKEJ NA TIK");
  stisk("dotyk:1",2000);assert.equal(rytmusStav.drzeno.cislo,1);
  linka(2000);assert.equal(ctx.ui.rhythmHelpFill.style.width,"0%");
  linka(6500);assert.equal(zone.hidden,true);
});
test("Ukázka uvolní první notu před následujícím tikem, poslední až na konci",()=>{
  const delays=[],ctx={cviceni:[{midi:64,delkaDoby:1},{midi:64,delkaDoby:1}],RYTMUS_TEMPO:60,
    vytvorZvukovyHlas:()=>({}),setTimeout:(fn,ms)=>{delays.push(ms);return 1;},clearTimeout(){},ukonciDrzenyZvuk(){}};
  ctx.rezervaUvolneni=funkce("rezervaUvolneni",ctx);
  const play=funkce("zahrajUkazkuDelky",ctx);const stav={};play(0,stav);play(1,stav);
  assert.deepEqual(delays,[850,1000]);
});
test("Samostatné držení: oranžová i u krátkých not při všech tempech",()=>{
  for(const bpm of [20,30,40,50,60]) for(const d of [.125,.25,.5,1,2,4]){
    const cil=d*60000/bpm;
    const ctx={RYTMUS_TEMPO:bpm,rytmusStav:{typ:"run",drzeno:{casStart:1000}},
      jeLekceDelek:()=>true,jeLekceDrzeni:()=>true,pocetDobDrzeni:()=>d,toleranceDelky:()=>450,
      aktualizujCislaDobDrzeni(){},ui:{durationGuide:{classList:{toggle(){}}},durationGuideMid:{},durationGuideFill:{style:{}},durationGuideLabel:{},durationGuideTarget:{},durationReleaseZone:{style:{},classList:{toggle(){}}},svg:{querySelector:()=>null}}};
    ctx.rezervaUvolneni=funkce("rezervaUvolneni",ctx);ctx.vykresliZonuUvolneni=funkce("vykresliZonuUvolneni",ctx);
    const f=funkce("aktualizujVoditkoDelky",ctx);
    f(1000+cil-ctx.rezervaUvolneni(cil)+.01);
    assert.equal(ctx.ui.durationGuideTarget.textContent,"ZVEDNI PRST");
    assert.equal(ctx.ui.durationReleaseZone.hidden,false);
  }
});

test("20 BPM: reprodukce Debug Hubu – včasný stisk -659 ms a oranžové uvolnění -143 ms",()=>{
  const {ctx,cviceni,rytmusStav,linka}=voditkoRytmu();
  ctx.RYTMUS_TEMPO=20;ctx.DELKA_TOLERANCE_MS=320;ctx.DELKA_TOLERANCE_TRENING_MS=450;
  ctx.toleranceDelky=funkce("toleranceDelky",ctx);
  ctx.rezervaUvolneni=funkce("rezervaUvolneni",ctx);
  ctx.vykresliZonuUvolneni=funkce("vykresliZonuUvolneni",ctx);
  ctx.ui.rhythmReleaseZone={style:{},classList:{toggle(){}}};
  assert.equal(ctx.toleranceDelky(),750);
  const stisk=funkce("odpovezNaDelkuZacatek",ctx),pust=funkce("odpovezNaDelkuKonec",ctx);
  stisk("dotyk:1",3341);assert.equal(rytmusStav.drzeno.cislo,1);
  linka(6550);assert.equal(ctx.ui.rhythmHelpCue.textContent,"ZVEDNI PRST");
  assert.equal(ctx.ui.rhythmReleaseZone.style.width,"15.000%");
  pust("dotyk:1",6857);
  assert.equal(cviceni[1].stav,"ok");assert.equal(cviceni[1].odchylkaDelky,-143);
  assert.equal(ctx.posledniMereniDrzeni.drzeneMs,3516);
});
test("Mimo okno se stisk nepřijme, lze opravit; příliš krátká nota zůstává chybou",()=>{
  const {ctx,cviceni,rytmusStav}=okno();ctx.RYTMUS_TEMPO=20;ctx.toleranceDelky=()=>750;
  ctx.rezervaUvolneni=funkce("rezervaUvolneni",ctx);
  const stisk=funkce("odpovezNaDelkuZacatek",ctx),pust=funkce("odpovezNaDelkuKonec",ctx);
  stisk("midi:64",3199);assert.equal(rytmusStav.drzeno,undefined);
  assert.equal(cviceni[1].stav,null);
  stisk("midi:64",4000);pust("midi:64",6177);
  assert.equal(cviceni[1].stav,"bad");assert.equal(cviceni[1].odchylkaDelky,-823);
});
test("Zkouška: okno stisku zůstává 320 ms, oranžová zóna je uznána i při 20 BPM",()=>{
  const {ctx,cviceni,rytmusStav}=okno();
  ctx.RYTMUS_TEMPO=20;ctx.lekceRezim="exam";ctx.DELKA_TOLERANCE_MS=320;ctx.DELKA_TOLERANCE_TRENING_MS=450;
  ctx.toleranceDelky=funkce("toleranceDelky",ctx);ctx.rezervaUvolneni=funkce("rezervaUvolneni",ctx);
  assert.equal(ctx.toleranceDelky(),320);
  const stisk=funkce("odpovezNaDelkuZacatek",ctx),pust=funkce("odpovezNaDelkuKonec",ctx);
  stisk("midi:64",3679);assert.equal(rytmusStav.drzeno,undefined);
  stisk("midi:64",4000);pust("midi:64",6550);assert.equal(cviceni[1].stav,"ok");
});
test("Souvislá oranžová zóna odpovídá tempu, samostatné držení se nemění",()=>{
  const rezerva=funkce("rezervaUvolneni",{});
  for(const bpm of [20,30,40,50,60]) for(const d of [1,2,4]){
    const cil=d*60000/bpm;
    assert.equal(rezerva(cil,true),Math.min(450,cil*.15));
    assert.equal(rezerva(cil),Math.min(150,cil*.15));
  }
});

test("Krok melodie 1 hodnotí jen správný nástup; krátké uvolnění výsledek nezmění",()=>{
  const {ctx,cviceni,rytmusStav}=okno();
  ctx.jeMelodieRytmu=()=>true;ctx.jeMelodieJenStisky=()=>true;
  cviceni[1].midi=64;
  const stisk=funkce("odpovezNaDelkuZacatek",ctx),pust=funkce("odpovezNaDelkuKonec",ctx);
  stisk("midi:64",2000,"midi",64);
  assert.equal(cviceni[1].stav,"ok");assert.equal(cviceni[1].odchylkaDelky,null);
  assert.equal(rytmusStav.drzeno,undefined);
  pust("midi:64",2050);assert.equal(cviceni[1].stav,"ok");
});
test("Krok melodie 1 odmítá nesprávný tón a nástup mimo okno; dovolí opravu",()=>{
  const {ctx,cviceni}=okno();ctx.jeMelodieRytmu=()=>true;ctx.jeMelodieJenStisky=()=>true;
  ctx.jmenoBezOktavy=()=>"E";cviceni[1].midi=64;
  const stisk=funkce("odpovezNaDelkuZacatek",ctx);
  stisk("midi:65",2000,"midi",65);assert.equal(cviceni[1].stav,null);
  stisk("midi:64",1549,"midi",64);assert.equal(cviceni[1].stav,null);
  stisk("midi:64",2100,"midi",64);assert.equal(cviceni[1].stav,"ok");
});
test("První krok melodie nemá oranžovou zónu ani pokyn držet",()=>{
  const {ctx,cviceni,linka}=voditkoRytmu();
  ctx.jeMelodieJenStisky=()=>true;ctx.rezervaUvolneni=funkce("rezervaUvolneni",ctx);
  ctx.vykresliZonuUvolneni=funkce("vykresliZonuUvolneni",ctx);
  ctx.ui.rhythmReleaseZone={style:{},classList:{toggle(){}}};
  linka(1000);assert.equal(ctx.ui.rhythmHelpCue.textContent,"HRAJ NA TIK");
  cviceni[0].stav="ok";linka(1600);
  assert.equal(ctx.ui.rhythmHelpCue.textContent,"HRAJ NA TIK");
  assert.equal(ctx.ui.rhythmReleaseZone.hidden,true);
});
test("Jednodušší krok patří výhradně tréninku melodie, ne zkoušce",()=>{
  const ctx={jeMelodieRytmu:()=>true,melodieKrok:"onset"};
  const jen=funkce("jeMelodieJenStisky",ctx);
  assert.equal(jen(),true);ctx.melodieKrok="full";assert.equal(jen(),false);
  ctx.lekceRezim="exam";ctx.melodieKrok="onset";assert.equal(jen(),false);
  ctx.lekceRezim="practice";ctx.jeMelodieRytmu=()=>false;assert.equal(jen(),false);
});
test("Výsledek prvního kroku nabídne další krok při 12 z 15 not, neukládá zkoušku",()=>{
  const cviceni=Array.from({length:15},(_,i)=>({delkaDoby:1,stav:i<12?"ok":"miss"}));
  const ctx={akademieAktivni:true,lekceRezim:"practice",postupAkademie:{zkousky:Array(37).fill(0)},vybranaLekce:28,
    jeMelodieJenStisky:()=>true,cviceni,dalsiKrokAkademie:"practice",ui:{resultTitle:{},resultSummary:{},resultAgain:{},resultRecord:{}},
    ulozVysledekTrenera:()=>{throw Error("neukládat lehčí krok")}};
  const vyhodnot=funkce("vyhodnotLekci",ctx);vyhodnot(12,80);
  assert.equal(ctx.dalsiKrokAkademie,"melody-full");assert.equal(ctx.postupAkademie.zkousky[28],0);
  cviceni[11].stav="miss";vyhodnot(11,73);assert.equal(ctx.dalsiKrokAkademie,"practice");
});

test("Portrait: pevná výška zpětné vazby platí pro všechny rytmické lekce, nejen hold-mode",()=>{
  const css = readFileSync(new URL("../dist/style.css", import.meta.url), "utf8");
  const blok=css.slice(css.lastIndexOf("@media (orientation: portrait) and (max-width: 760px)"));
  assert.match(blok,/\.app-shell\.rhythm-mode \.feedback-row,\s*\.app-shell\.rhythm-mode\.hold-mode \.feedback-row\s*\{[^}]*flex:\s*0 0 62px;[^}]*height:\s*62px;[^}]*min-height:\s*62px;[^}]*max-height:\s*62px;/);
  assert.match(blok,/\.app-shell\.rhythm-mode \.feedback,[^}]*overflow-y:\s*auto;/);
  assert.match(blok,/\.melody-mode \.rhythm-help-labels\s*\{[^}]*height:\s*30px;[^}]*min-height:\s*30px;[^}]*max-height:\s*30px;/);
});

test("Nová melodie má čtyři takty, tóny C–G a malé intervaly",()=>{
  const nova=funkce("novaMelodieKeCteni",{});
  for(let i=0;i<30;i++){
    const m=nova();assert.equal(m.reduce((n,x)=>n+x[1],0),16);
    assert.ok(m.every(x=>[60,62,64,65,67].includes(x[0])));
    assert.ok(m.every((x,j)=>!j||Math.abs(x[0]-m[j-1][0])<=4));
  }
});
test("Čtení: špatný tón nepřeskočí notu, správný pokračuje bez ohledu na čas",()=>{
  const {ctx,cviceni}=okno();ctx.jeMelodieCteni=()=>true;
  cviceni[0].midi=60;cviceni[1].midi=62;
  ctx.vykresliOsnovuRytmu=()=>{};
  const stisk=funkce("odpovezNaDelkuZacatek",ctx);
  stisk("midi:62",1000000,"midi",62);assert.equal(ctx.index,0);assert.equal(cviceni[0].stav,null);
  stisk("midi:60",2000000,"midi",60);assert.equal(ctx.index,1);assert.equal(cviceni[0].stav,"bad");
  stisk("midi:62",3000000,"midi",62);assert.equal(ctx.index,2);assert.equal(cviceni[1].stav,"ok");
});
test("Čtení: půlová se počítá jako jediný správný stisk, nikoli dva",()=>{
  const {ctx,cviceni}=okno();ctx.jeMelodieCteni=()=>true;ctx.index=2;cviceni[2].midi=64;
  ctx.vykresliOsnovuRytmu=()=>{};
  funkce("odpovezNaDelkuZacatek",ctx)("midi:64",50000,"midi",64);
  assert.equal(ctx.index,4);assert.equal(cviceni[2].stav,"ok");
});
test("Čtení se nenabízí při zkoušce a neodemyká lekce",()=>{
  const ctx={jeMelodieRytmu:()=>true,melodieKrok:"read"};
  const cti=funkce("jeMelodieCteni",ctx);assert.equal(cti(),true);
  ctx.lekceRezim="exam";assert.equal(cti(),false);
  ctx.lekceRezim="practice";ctx.jeMelodieRytmu=()=>false;assert.equal(cti(),false);
  const c={akademieAktivni:true,lekceRezim:"practice",postupAkademie:{zkousky:Array(37).fill(0)},vybranaLekce:28,jeMelodieCteni:()=>true,
    cviceni:[{delkaDoby:2,stav:"ok"},{delkaDoby:0,stav:"ok"}],dalsiKrokAkademie:"practice",ui:{resultTitle:{},resultSummary:{},resultAgain:{},resultRecord:{},resultCorrect:{},resultCorrectLabel:{},resultWrong:{},resultAccuracy:{}}};
  funkce("vyhodnotLekci",c)(2,100);
  assert.equal(c.dalsiKrokAkademie,"melody-onset");assert.equal(c.postupAkademie.zkousky[28],0);
  assert.equal(c.ui.resultCorrectLabel.textContent,"Správně z 1");assert.equal(c.ui.resultCorrect.textContent,"1");
});
test("Výsledek používá skutečný počet položek, ne pevně dvacet",()=>{
  const ctx={cviceni:Array(16),ui:{resultAccuracy:{},resultCorrect:{},resultCorrectLabel:{},resultWrong:{},resultTitle:{},resultSummary:{},resultRecord:{}}};
  funkce("zobrazVysledky",ctx)(16,100,false,null,false);
  assert.equal(ctx.ui.resultCorrectLabel.textContent,"Správně z 16");
  ctx.ui.resultOverlay={songAgain:()=>{},hidden:true};
  funkce("zobrazVysledky",ctx)(12,75,false,null,false);
  assert.equal(ctx.ui.resultOverlay.songAgain,null);
  assert.equal(ctx.ui.resultOverlay.hidden,true);
  assert.equal(ctx.ui.resultWrong.textContent,"4");
});

test("Pomlky: každý takt má 4 doby a všechny hodnoty se objeví ve smíšené výuce",()=>{
  const gen=funkce("vygenerujPomlky",{});
  for(const k of [0,1,2,3])for(const exam of [false,true]){
    const n=gen(k,exam,()=>.4);
    assert.equal(n.length,20);
    assert.ok(n.every((p,i)=>!p.delkaDoby || i%4+p.delkaDoby<=4));
    const r=n.filter(p=>p.pomlka&&p.delkaDoby).map(p=>p.delkaDoby);
    assert.ok(r.includes(1));
    if(k||exam){assert.ok(r.includes(2));assert.ok(r.includes(4));}
    else assert.ok(r.every(d=>d===1));
  }
});
test("Pomlky: stisk uprostřed ticha i držený tón přes pomlku se zaznamená",()=>{
  const n=[{delkaDoby:1,zacatekNoty:0},{delkaDoby:1,zacatekNoty:1,pomlka:true},{delkaDoby:1,zacatekNoty:2}];
  const ctx={cviceni:n,RYTMUS_TEMPO:60,toleranceDelky:()=>450};
  const stav={zacatek:1000};
  ctx.pomlkyOznacPresah=funkce("pomlkyOznacPresah",ctx);
  const stisk=funkce("pomlkyStisk",ctx),pust=funkce("pomlkyPust",ctx);
  stisk(stav,"midi:1",2500);pust(stav,"midi:1",2510);assert.equal(n[1].rusena,true);
  n[1].rusena=false;
  stisk(stav,"dotyk:1",1000);pust(stav,"dotyk:1",2400);assert.equal(n[1].rusena,true);
  n[1].rusena=false;
  stisk(stav,"midi:2",2850);pust(stav,"midi:2",3500);assert.equal(n[1].rusena,false);
});
test("Pomlky: pomoc zmizí přesně po dvou dobách, zkouška nemá pomoc",()=>{
  const ctx={lekceRezim:"practice",pomlkyKrok:2};
  const pom=funkce("pomlkyNapoveda",ctx);
  assert.equal(pom({typ:"run"},1.999),true);assert.equal(pom({typ:"run"},2),false);
  ctx.lekceRezim="exam";ctx.pomlkyKrok=0;assert.equal(pom({typ:"run"},0),false);
  assert.equal(pom({typ:"demo"},0),true);
});
test("Metronom má tři úrovně, výrazný je silnější než původní",()=>{
  const amplitudy=[];const param={setValueAtTime(){},exponentialRampToValueAtTime(v){amplitudy.push(v)}};
  const osc={frequency:param,connect(){return {connect(){}}},start(){},stop(){}};
  const ctx={zvukZapnuty:true,akademieVolby:{metronomHlasitost:1},ziskejZvukovyKontext:()=>({currentTime:0,createOscillator:()=>osc,createGain:()=>({gain:param}),destination:{}})};
  const klik=funkce("zahrajKlikRytmu",ctx);
  for(let i=1;i<=3;i++){ctx.akademieVolby.metronomHlasitost=i;klik(false);}
  assert.deepEqual(amplitudy.filter(v=>v>.001),[.12,.25,.42]);
});

test("Pomlky používají společný proud přes hranici taktu bez skoku či překreslení",()=>{
  const {ctx,rytmusStav}=okno();
  ctx.jeLekcePomlk=()=>true;
  ctx.aktualizujNapoveduPomlk=()=>{};
  ctx.vykresliOsnovuRytmu=()=>{throw Error("Takt se nesmí překreslit");};
  const posuny=[];
  ctx.ui.svg={dataset:{rhythmStreamStep:"50"},querySelector:()=>({setAttribute:(k,v)=>posuny.push(v)})};
  const proud=funkce("aktualizujProudRytmu",ctx);
  proud(-3000);proud(1000);proud(4990);proud(5000);proud(5010);
  assert.deepEqual(posuny,["translate(100.00 0)","translate(0.00 0)","translate(-199.50 0)","translate(-200.00 0)","translate(-200.50 0)"]);
});
test("Pomlky: obě lekce mají souvislý proud, společný ořez a pevnou čáru",()=>{
  function uzel(tag,attrs={},text){
    return {tag,attrs:{...attrs},text,children:[],
      append(...items){this.children.push(...items);},
      setAttribute(k,v){this.attrs[k]=v;}
    };
  }
  const vsechny=root=>[root,...root.children.flatMap(vsechny)];
  for(const kratke of [false,true]){
    const cviceni=kratke?funkce("vygenerujKratkePomlky",{})(4,false,()=>.23):funkce("vygenerujPomlky",{})(1,false,()=>.23);
    const root=uzel("svg");
    root.dataset={};
    root.getBoundingClientRect=()=>({width:375,height:138});
    root.replaceChildren=()=>{root.children=[];};
    const ctx={ui:{svg:root},svg:uzel,cviceni,stavSvg:null,rytmusStav:null,
      performance:{now:()=>0},jeLekceDelek:()=>true,jeLekceDrzeni:()=>false,
      jeLekceOsminova:()=>false,jeLekceRytmuBezLinky:()=>true,
      jednotkaKratkychPomlk:()=>kratke?.25:1,aktualizujProudRytmu(){},zmenZvyraznenouDobu(){}};
    ctx.vytvorSymbolPomlky=funkce("vytvorSymbolPomlky",ctx);
    ctx.kratkePomlkyRozlozeni=funkce("kratkePomlkyRozlozeni",ctx);
    funkce("vykresliOsnovuRytmu",ctx)();
    const vse=vsechny(root);
    const proud=vse.find(n=>n.attrs.class==="rhythm-note-stream");
    assert.ok(proud);
    const orez=root.children.find(n=>n.attrs["clip-path"]==="url(#rhythm-stream-clip)");
    assert.ok(orez&&orez.children.includes(proud),"proud patří dovnitř společného ořezu");
    assert.ok(vse.some(n=>n.tag==="clipPath"&&n.attrs.id==="rhythm-stream-clip"));
    const symboly=vsechny(proud).filter(n=>n.attrs["data-rhythm-note"]!==undefined);
    const ocek=[];
    for(let i=0;i<cviceni.length;i++)if(cviceni[i].delkaDoby)ocek.push(i);
    assert.deepEqual(symboly.map(n=>Number(n.attrs["data-rhythm-note"])),ocek,"všechny skutečné noty a pomlky, právě jednou");
    for(const n of symboly){
      const p=cviceni[Number(n.attrs["data-rhythm-note"])];
      if(p.pomlka)assert.ok(vsechny(n).some(u=>String(u.attrs.class||"").split(" ").includes("rest-symbol")));
    }
    const cara=vse.filter(n=>n.attrs.class==="rhythm-read-line");
    assert.equal(cara.length,1);
    assert.ok(root.children.includes(cara[0]),"pevná čára musí být mimo posouvaný proud");
    assert.ok(!vsechny(proud).includes(cara[0]));
    assert.equal(proud.children.filter(n=>n.attrs["data-short-rest-page"]!==undefined).length,0);
    assert.equal(proud.children.filter(n=>n.attrs.class==="rhythm-onset-marker").length,ocek.length);
    assert.equal(proud.children.filter(n=>n.attrs["data-rhythm-note"]!==undefined).length,ocek.length);
    if(kratke){
      const body=JSON.parse(root.dataset.shortRestOffsets);
      for(const znacka of proud.children.filter(n=>n.attrs.class==="rhythm-onset-marker")){
        const i=Number(znacka.attrs["data-rhythm-onset"]);
        assert.equal(znacka.attrs.cx-cara[0].attrs.x1,body.find(p=>p.dilek===i).x);
      }
    }
  }
});
test("Pomlky: vypnutí nápovědy skryje čáru a značky, nepřemístí noty",()=>{
  const {ctx,rytmusStav}=okno();ctx.jeLekcePomlk=()=>true;
  ctx.pomlkyKrok=2;ctx.pomlkyNapoveda=funkce("pomlkyNapoveda",ctx);
  const atributy=[];const znacky=[{setAttribute:(k,v)=>atributy.push(v)}];
  let posun="";
  ctx.ui.rhythmHelpArea={style:{}};
  ctx.ui.svg={dataset:{rhythmStreamStep:"50"},querySelector:()=>({setAttribute:(k,v)=>posun=v}),querySelectorAll:()=>znacky};
  ctx.aktualizujNapoveduPomlk=funkce("aktualizujNapoveduPomlk",ctx);
  const proud=funkce("aktualizujProudRytmu",ctx);
  proud(2990);assert.equal(atributy.at(-1),"visible");assert.equal(posun,"translate(-99.50 0)");
  proud(3000);assert.equal(atributy.at(-1),"hidden");assert.equal(posun,"translate(-100.00 0)");assert.equal(ctx.ui.rhythmHelpArea.style.visibility,"hidden");
});

test("Lekce 29 čeká na vlastní start a nabízí poslech pouze ve druhém a třetím kroku",()=>{
  assert.match(js,/if \(!\(akademieAktivni && vybranaLekce === 28\)\) spustCviceni\(\)/);
  assert.match(js,/ui\.rhythmListen\.disabled = melodie && \(cteniMelodie \|\| lekceRezim === "exam"\)/);
  assert.match(js,/if \(typ === "demo" && typeof jeMelodieRytmu === "function" && jeMelodieRytmu\(\) && lekceRezim === "exam"\) return;/);
  assert.match(js,/if \(ui\.resultRepeatMelody\) ui\.resultRepeatMelody\.addEventListener/);
});
