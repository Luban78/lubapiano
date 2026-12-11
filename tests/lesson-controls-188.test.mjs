import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8"),html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8"),css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf((n==="nastavOrientaci"?"async ":"")+"function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Souhra: tempo 20–60 BPM mění čas osmin i toleranci",()=>{
 const p=fn("parametryCasovaneSouhry"),f=fn("posudCasSouhry");
 for(const bpm of [20,30,40,50,60]){const v=p(bpm),s={...v,od:0,zacatek:1000};assert.equal(v.krok,30000/bpm);assert.equal(f(1000+v.krok,s,1).ok,true);assert.equal(f(1000+v.krok+v.tolerance+1,s,1).ok,false);}
 assert.equal(p(60).tolerance,200);assert.equal(p(30).krok,1000);
});
test("Souhra: 30 BPM opravdu kliká po dvou sekundách",()=>{
 const klik=[],f=[],ctx={casSouhry:null,cviceni:Array(24).fill({}),index:1,bezi:true,hotovo:false,aktualniObrazovka:"play",performance:{now:()=>2000},setInterval:cb=>{f.push(cb);return 1},clearInterval(){},zahrajKlikRytmu:x=>klik.push(x),chybaCasSouhry(){throw Error("nečekaná chyba");},parametryCasovaneSouhry:fn("parametryCasovaneSouhry"),tempoSouhry:()=>30};
 ctx.zastavCasSouhry=fn("zastavCasSouhry",ctx);fn("zacniCasSouhry",ctx)(0,1000);
 f[0]();assert.deepEqual(klik,[true]);ctx.index=2;ctx.performance.now=()=>2999;f[0]();assert.deepEqual(klik,[true]);ctx.performance.now=()=>3000;f[0]();assert.deepEqual(klik,[true,false]);
});
test("Znovu bezpečně ukončí starý pokus a spustí nový",()=>{
 const a=[],ctx={aktualniObrazovka:"play",bezi:true,spusteno:true,uvolniVsechnyZvuky(){assert.equal(ctx.bezi,false);a.push("uvolnit");},pripravCviceni(){a.push("pripravit");},nastavPanelSoustredeni(x,y){assert.equal(x,false);assert.equal(y,false);a.push("zavrit");},spustCviceni(){a.push("spustit");}};
 fn("znovuCviceni",ctx)();assert.deepEqual(a,["uvolnit","pripravit","zavrit","spustit"]);assert.equal(ctx.spusteno,false);
});
test("Nastavení lekce má samostatný rozsah, ukončení dvě stejné volby",()=>{
 assert.match(js,/lessonSettingsButton"\)\.addEventListener\("click",\(\)=>otevriNastaveni\(true\)\)/);
 assert.match(css,/lesson-settings-only #settingsProgressReset\{display:none!important/);
 assert.match(css,/#exitOverlay \.result-actions\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(html,/id="pauseButton"[\s\S]*?id="restartButton"/);
 assert.match(js,/try\{window.close\?\.\(\);\}catch\{\}/);
});
test("Otočení: nedokončený lock nezablokuje další pokus",async()=>{
 const ctx={window:{innerWidth:834,innerHeight:375,matchMedia:()=>({matches:true})},screen:{orientation:{lock:()=>new Promise(()=>{}),unlock(){}}},document:{},volba:{orientation:"auto"},bezi:false,vyberTlacitko(){},zpetnaVazba(){},aktualizujTlacitkoOtoceni(){},requestAnimationFrame:cb=>cb(),vykresliOsnovu(){},vytvorKlaviaturu(){},prepniOdpoved(){},ui:{shell:{classList:{contains:()=>false}}},setTimeout:f=>{Promise.resolve().then(f);return 1;},clearTimeout(){}};
 assert.equal(await fn("nastavOrientaci",ctx)("landscape",true),true);
 ctx.window.innerWidth=375;ctx.window.innerHeight=834;ctx.screen.orientation.lock=async()=>{};
 assert.equal(await fn("nastavOrientaci",ctx)("portrait",true),true);
});

test("Nastavení souhry: zobrazuje tempo a hlasitost, nezmění tempo ostatních lekcí",()=>{
 const btn=()=>({dataset:{},firstChild:{},querySelector:()=>({}),setAttribute(k,v){this[k]=v;}});
 const tl=Array.from({length:5},btn),label={},hlas={hidden:true,querySelectorAll:()=>[]};
 const ctx={ui:{lessonRhythmTempo:{hidden:true,querySelector:()=>label},lessonMetronomeVolume:hlas},jeRytmickaLekce:()=>false,jeCasovanaSouhra:()=>true,tempoSouhry:()=>30,TEMPA_RYTMU_AKADEMIE:[20,30,40,50,60],akademieVolby:{rytmusTempo:60,souhraTempo:30},document:{querySelectorAll:()=>tl}};
 fn("vykresliTempoVyukyDelek",ctx)();
 assert.equal(ctx.ui.lessonRhythmTempo.hidden,false);assert.equal(hlas.hidden,false);assert.match(label.textContent,/30 BPM/);assert.equal(tl[1]["aria-pressed"],"true");assert.equal(ctx.akademieVolby.rytmusTempo,60);
 ctx.jeCasovanaSouhra=()=>false;fn("vykresliTempoVyukyDelek",ctx)();assert.equal(ctx.ui.lessonRhythmTempo.hidden,true);
});
test("Souhra: poslech v 30 BPM opravdu přehrává osminy po sekundě",()=>{
 const a=fn("serieRytmuRukou")(8,"metronom-prava",()=>0),timers=new Map(),played=[],released=[],b={};let id=0;
 const ctx={tempoSouhry:()=>30,doprovodCasovac:null,doprovodTlacitko:null,doprovodHlasy:new Set(),aktualniObrazovka:"lesson",zvukZapnuty:true,setTimeout:(f,ms)=>{assert.equal(ms,1000);timers.set(++id,f);return id},clearTimeout:id=>timers.delete(id),vytvorZvukovyHlas:m=>{played.push(m);return {m}},ukonciDrzenyZvuk:h=>released.push(h.m)};
 ctx.zastavDoprovodUkazku=fn("zastavDoprovodUkazku",ctx);fn("poslechNezavislosti",ctx)(a,b);
 for(let i=0;i<8;i++){const [key,cb]=timers.entries().next().value;timers.delete(key);cb();}
 assert.equal(played.filter(m=>m>=60).length,4);assert.equal(played.filter(m=>m<60).length,8);assert.equal(released.length,12);
});
