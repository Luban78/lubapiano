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
