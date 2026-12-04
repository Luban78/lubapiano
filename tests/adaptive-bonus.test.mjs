import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(name,ctx={}){const a=js.indexOf("function "+name+"("),b=js.indexOf("\n}",a)+2;return vm.runInNewContext("("+js.slice(a,b)+")",ctx);}
test("Bonus: pět neúspěšných sérií, čtyři stejné chyby a žádný výrazný růst",()=>{
 const f=fn("bonusRozhodni"),p=(presnost,chyba="kratce",tempo=60)=>({presnost,chyba,tempo});
 assert.equal(f([p(60),p(62),p(63),p(64)]),null);
 assert.equal(f([p(60),p(62),p(63,"jine"),p(64),p(65)]),"kratce");
 assert.equal(f([p(50),p(55),p(65),p(78),p(85)]),null);
 assert.equal(f([p(60),p(62),p(100),p(64),p(65)]),null);
 assert.equal(f([p(60),p(62),p(63),p(64),p(65,"kratce",50)]),null);
});
test("Bonus: délky se počítají po notách a ne po opakovaných dobách",()=>{
 const f=fn("bonusTypChyby"),n=(delkaDoby,odchylkaDelky)=>({delkaDoby,odchylkaDelky,stav:"bad"});
 assert.equal(f([n(2,-500),n(0,-500),n(1,-500)],320),"kratce");
 assert.equal(f([n(2,-500),n(0,-500)],320),"jine");
 assert.equal(f([n(2,500),n(1,500)],320),"dlouze");
});
test("Bonus: návrat až po všech krocích a dvou bezchybných sériích",()=>{
 const f=fn("bonusPravidlo");let p={chyba:"kratce",krok:0,zkousky:0};
 p=f(p,89);assert.equal(p.krok,0);
 for(let i=1;i<=3;i++){p=f(p,90);assert.equal(p.krok,i);}
 p=f(p,100);assert.equal(p.zkousky,1);p=f(p,95);assert.equal(p.zkousky,0);
 p=f(p,100);assert.equal(f(p,100),null);
});
test("Bonus: každý rytmický vzor má 20 dob a žádná nota nepřekročí takt",()=>{
 const f=fn("bonusVzor");
 for(const cela of [false,true])for(const krok of [1,2,3])for(let i=0;i<30;i++){
 const a=f(krok,cela);assert.equal(a.reduce((s,n)=>s+n,0),20);assert.ok(a.includes(1)&&a.includes(2));let doba=0;for(const n of a){assert.ok(doba%4+n<=4);doba+=n;}
 }
});
test("Bonus: uložený stav je oddělený podle profilu a validovaný",()=>{
 const f=fn("nactiBonusy",{BONUS_KLIC:"x",localStorage:{getItem:()=>JSON.stringify({"dotyk:28":{plan:{chyba:"kratce",krok:3,zkousky:1}},"midi:29":{plan:{chyba:"dlouze",krok:1,zkousky:0}},"dotyk:27":{plan:{chyba:"kratce",krok:0}}})}});
 const d=f();assert.equal(d["dotyk:28"].plan.zkousky,1);assert.equal(d["midi:29"].plan.krok,1);assert.equal(d["dotyk:27"],undefined);
});
test("Bonus: běžné hodnocení je obejito před změnou pokroku",()=>{
 assert.match(js,/if\(typeof bonusAktivni!=="undefined"&&bonusAktivni\)\{bonusVyhodnot\(spravne,presnost\);return;\}/);
 assert.match(js,/if\(bonus\)\{spustBonus\(bonus\);return;\}/);
 assert.match(js,/if\(typ==="demo"&&bonusAktivni.plan.krok===3\)return;/);
 assert.match(js,/if\(aktualniObrazovka==="play"&&obrazovka!=="play"&&typeof bonusAktivni!=="undefined"&&bonusAktivni\)ukonciBonus\(\)/);
});

test("Bonus: změna tempa nepřenáší první bezchybné ověření",()=>{
 const f=fn("bonusPravidlo");const p=f({chyba:"kratce",krok:3,zkousky:0},100,60);
 assert.equal(p.zkousky,1);const q=f(p,100,50);assert.equal(q.zkousky,1);assert.equal(f(q,100,50),null);
});
test("Bonus: starší data rozpoznají trvalý problém bez smazání akademie",()=>{
 const z={historie:[],dokonceno:0,plan:null};const historie=Array.from({length:5},()=>({faze:"melodie-full",celkem:16,spravne:11,tempo:60}));
 const ctx={vybranaLekce:28,akademieAktivni:true,ucitelProfil:()=>"dotyk",bonusZaznam:()=>z,ucitelData:{profily:{dotyk:{lekce:{28:historie}}}},zaznamyTrenera:{lekce:{28:{rytmus:{kratce:87,dlouze:1}}}},ulozBonusy:()=>true};
 ctx.bonusRozhodni=fn("bonusRozhodni",ctx);const plan=fn("bonusProLekci",ctx)();
 assert.equal(plan.chyba,"kratce");assert.equal(plan.krok,0);
});
test("Bonus: výsledek zapíše pouze bonusový krok, návrat obnoví původní lekci",()=>{
 const plan={chyba:"kratce",krok:3,zkousky:1,tempo:60},z={plan,historie:[{}],dokonceno:0};
 const ui={resultTitle:{},resultSummary:{},resultAgain:{},resultRecord:{},resultRepeatMelody:{},resultAccuracy:{},resultCorrect:{},resultWrong:{},resultCorrectLabel:{},academyCoach:{}};
 const ctx={bonusAktivni:{puvodni:28,profil:"dotyk",plan,vyhodnoceno:false},bonusZaznam:()=>z,ulozBonusy:()=>true,ui,RYTMUS_TEMPO:60,cviceni:[{delkaDoby:2,stav:"ok"},{delkaDoby:0,stav:"ok"}],vybranaLekce:29,melodieKrok:"read",melodieVzor:[],lekceRezim:"exam",LEKCE:{28:{rada:"Původní výklad"}},nastavKlicAktualniLekce(){},pripravCviceni(){},vykresliAkademii(){}};
 ctx.bonusPravidlo=fn("bonusPravidlo",ctx);
 fn("bonusVyhodnot",ctx)(2,100);assert.equal(z.plan,null);assert.ok(z.dokonceno>0);assert.match(ui.resultAgain.textContent,/původní/);
 fn("ukonciBonus",ctx)();assert.equal(ctx.vybranaLekce,28);assert.equal(ctx.melodieKrok,"full");assert.equal(ctx.lekceRezim,"practice");assert.equal(ctx.bonusAktivni,null);
});

test("Bonus s celou notou zachová čtvrťovou i půlovou po doplnění posledního taktu",()=>{
 const f=fn("bonusVzor");let i=0;const a=f(3,true,()=>i++===4?0:.65);
 assert.ok(a.includes(1)&&a.includes(2)&&a.includes(4));assert.equal(a.reduce((s,n)=>s+n,0),20);
 i=0;const b=f(3,true,()=>i++===0?.95:.65);assert.ok(b.includes(1)&&b.includes(2)&&b.includes(4));
});
