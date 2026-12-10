import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const code=readFileSync(new URL("../dist/zaklady.js",import.meta.url),"utf8");
const ctx=vm.createContext({});vm.runInContext(code,ctx);
const Z=ctx.LubaZaklady;
test("Lekce 0 má nejprve klaviaturu, potom osnovu, klíč a samostatnou kontrolu",()=>{
  assert.equal(Z.STUPNE.length,13);
  assert.ok(Z.STUPNE[0].otazky.every(q=>q.typ==="key"&&q.navod));
  assert.equal(Z.STUPNE.at(-1).test,true);
  assert.ok(Z.STUPNE.at(-1).otazky.every(q=>q.typ==="note"&&!q.navod));
});
test("Lekce 0: každý úkol má správnou odpověď, bez ní nepostoupí",()=>{
  let p=Z.prazdny(),pocet=0;
  while(!p.hotovo&&pocet++<200){
    const q=Z.STUPNE[p.stupen].otazky[p.otazka];
    const spatne=Z.odpovez(p,-999);
    assert.equal(spatne.spravne,false);assert.equal(spatne.stav.stupen,p.stupen);assert.equal(spatne.stav.otazka,p.otazka);
    p=Z.odpovez(p,q.cil).stav;
  }
  assert.equal(p.hotovo,true);
});
test("Lekce 0: závěrečná chyba vyžaduje nový samostatný blok",()=>{
  let p={stupen:12,otazka:0,chyba:false,hotovo:false};
  p=Z.odpovez(p,-1).stav;
  for(const q of Z.STUPNE[12].otazky)p=Z.odpovez(p,q.cil).stav;
  assert.equal(p.hotovo,false);assert.equal(p.otazka,0);assert.equal(p.chyba,false);
  for(const q of Z.STUPNE[12].otazky)p=Z.odpovez(p,q.cil).stav;
  assert.equal(p.hotovo,true);
});
test("Lekce 0: rozpracovaný stav přežije restart, neplatná data bezpečně začnou od začátku",()=>{
  let data="";const store={getItem:()=>data,setItem:(k,v)=>{data=v;}};
  const p={stupen:4,otazka:3,chyba:true,hotovo:false};
  assert.equal(Z.uloz(store,p),true);
  assert.equal(Z.nacti(store).otazka,3);
  data='{"stupen":999}';assert.equal(Z.nacti(store).stupen,0);
});
test("Lekce 0: noty jsou bílé klávesy v zobrazeném rozsahu, linky a mezery mají správné tóny",()=>{
  for(const k of Z.STUPNE)for(const q of k.otazky)if(q.typ==="key"||q.typ==="note"){
    assert.ok(q.cil>=60&&q.cil<=83);if(!q.posuvka)assert.ok([0,2,4,5,7,9,11].includes(q.cil%12));
  }
  assert.equal(Z.STUPNE[7].memo.n.join(""),"EGHDF");
  assert.equal(Z.STUPNE[8].memo.n.join(""),"FACE");
});
test("Lekce 0: offline modul, samostatný panel a reset bez přečíslování Akademie",()=>{
  const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
  const app=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
  const sw=readFileSync(new URL("../dist/sw.js",import.meta.url),"utf8");
  const u=readFileSync(new URL("../dist/ucitel.js",import.meta.url),"utf8");
  const zakladyPozice=html.search(/src="\.\/zaklady\.js\?v=[^"]+"/),aplikacePozice=html.search(/src="\.\/app\.js\?v=[^"]+"/);assert.ok(zakladyPozice>=0&&aplikacePozice>zakladyPozice);
  assert.ok(html.includes('id="introPanel"'));
  assert.ok(sw.includes('"./zaklady.js"'));
  assert.ok(u.includes('"lubapiano-lekce0-dotyk-01"'));
  assert.ok(app.includes('!postupAkademie.zkousky.some(n=>n>0)'));
  assert.ok(app.includes('if(typeof zakladyPovinne==="function"&&zakladyPovinne())'));
});

test("Domů: začátek, rozpracování a dokončená lekce mají různé texty",()=>{
  assert.equal(Z.textZacatku(Z.prazdny(),false,false),"▶ Začít se učit");
  assert.equal(Z.textZacatku({...Z.prazdny(),otazka:1},false,false),"▶ Pokračovat v učení");
  assert.equal(Z.textZacatku({...Z.prazdny(),hotovo:true},false,false),"▶ Pokračovat další lekcí");
  assert.equal(Z.textZacatku(Z.prazdny(),true,true),"▶ Pokračovat další lekcí");
});
test("Průvodce: čtyři kroky a nezávislé uložení zobrazení",()=>{
  const hodnoty=new Map();const store={getItem:k=>hodnoty.get(k),setItem:(k,v)=>hodnoty.set(k,v)};
  assert.equal(Z.videlPruvodce(store),false);
  assert.equal(Z.PRUVODCE.length,4);assert.ok(Z.PRUVODCE[1].nadpis.includes("Akademie"));
  assert.equal(Z.ulozPruvodce(store),true);assert.equal(Z.videlPruvodce(store),true);
  assert.equal(Z.nacti(store).stupen,0);
});
test("Oktávy: odpověď je přímo název tónu C, A nebo H",()=>{
  assert.equal(Z.STUPNE[3].otazky[0].moznosti.join(","),"C,A,H");
  assert.equal(Z.STUPNE[3].otazky[0].cil,0);
});
test("Lekce 0: nové zadání odstraní úspěch a klaviatura je mimo panel úkolu",()=>{
  assert.ok(code.includes('ceka=false;zprava="";kresli();'));
  assert.ok(code.includes("if(klaviatura)panel.append(klaviatura);"));
  assert.ok(code.includes("return {aktualizuj,pozastav,midi(m)"));
  const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
  assert.ok(css.includes(".intro-explanation { min-height:0; overflow-y:auto;"));
  assert.ok(css.includes(".intro-panel>.intro-keyboard,.intro-panel>.intro-feedback { grid-column:1/-1; }"));
});
test("Lekce 0: popisky not mimo pomocné linky, dvojitá osnova s oddělenými popisky",()=>{
  assert.ok(code.includes('viewBox:memo?"0 0 340 160":"0 0 240 160"'));
  assert.ok(code.includes('{x,y:153,"text-anchor":"middle"'));
  assert.ok(code.includes('viewBox:"0 0 340 210"'));
  assert.ok(code.includes('cx:155,cy:151'));
});

test("Lekce 0: bez miniaturního piana a výchozího popisku, zpětná vazba v úkolu",()=>{
  assert.ok(!code.includes("if(k.prehled)guide.append(celePiano());"));
  assert.ok(!code.includes("Zkus to, máš dost času."));
  assert.ok(code.includes("task.append(feedback);"));
  assert.ok(code.includes("feedback.textContent=zprava;"));
  const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
  assert.ok(css.includes("--intro-key-height:clamp(100px,37dvh,240px)"));
  assert.ok(css.includes("grid-template-rows:auto 5px minmax(0,1fr) var(--intro-key-height)"));
  assert.ok(css.includes("min-height:var(--intro-key-height); max-height:var(--intro-key-height)"));
});

test("Lekce 0: všechny jednonotové úkoly mají společnou osnovu s vlastním sloupcem",()=>{
  assert.ok(code.includes('if(q.typ==="note")task.classList.add("intro-note-task");'));
  assert.ok(code.includes('if(q.typ==="staff")task.classList.add("intro-position-task");'));
  assert.ok(code.includes('x2:memo?326:226'));
  assert.ok(code.includes('kresli(i-2,145,q.navod?plne(q.cil):"")'));
  const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
  assert.ok(css.includes('grid-template-areas:"counter staff" "question staff" "range staff" "feedback staff"'));
  assert.ok(css.includes('grid-template-areas:"counter staff" "question staff" "options staff" "feedback staff"'));
  assert.ok(css.includes('grid-area:staff; align-self:stretch; width:100%; height:100%; min-height:0; max-height:none;'));
  assert.ok(css.includes('--intro-key-height:clamp(100px,37dvh,240px)'));
});

test("Lekce 0: výuka prstokladu a zachování dokončeného starého úvodu",()=>{
  assert.equal(Z.STUPNE[11].prstoklad,true);assert.equal(Z.STUPNE[11].otazky.length,4);
  const old={stupen:11,otazka:10,chyba:false,hotovo:true};
  let txt=JSON.stringify(old);const store={getItem:()=>txt,setItem:(k,v)=>txt=v};
  assert.equal(Z.nacti(store).stupen,12);assert.equal(Z.nacti(store).hotovo,true);
  Z.uloz(store,{stupen:11,otazka:1,chyba:false,hotovo:false});
  assert.equal(Z.nacti(store).stupen,11);
});

test("Lekce 0: posuvky a půltóny mají šest nových kontrolních otázek bez přečíslování",()=>{
 const k=Z.STUPNE[2],q=k.otazky.filter(x=>x.typ==="choice");
 assert.equal(Z.STUPNE.length,13);
 assert.match(k.text,/Cis a Des/);assert.match(k.text,/H snížené o půltón se česky jmenuje B/);
 assert.equal(q.map(x=>x.moznosti[x.cil]).join("|"),"Zvýší na Cis|Sníží na Des|Cis a Des|Zrušit změnu výšky|B|E–F");
 let p={stupen:2,otazka:k.otazky.indexOf(q[0]),chyba:false,hotovo:false};
 for(const ot of q){assert.equal(Z.odpovez(p,-1).spravne,false);p=Z.odpovez(p,ot.cil).stav;}
 assert.equal(p.stupen,2);assert.equal(k.otazky[p.otazka].posuvka,true);
 const old={stupen:12,otazka:10,chyba:false,hotovo:true,verze:2};
 assert.equal(Z.nacti({getItem:()=>JSON.stringify(old)}).hotovo,true);
});

test("Lekce 0: praktické posuvky ukazují černé klávesy i výjimky na bílých",()=>{
 const q=Z.STUPNE[2].otazky.filter(x=>x.posuvka);
 assert.equal(q.length,12);assert.equal(q[0].cil,61);assert.equal(q[1].cil,61);
 assert.equal(q.at(-2).cil,65);assert.equal(q.at(-1).cil,71);
 assert.equal(q.slice(0,6).every(x=>x.navod),true);assert.equal(q.slice(6).every(x=>!x.navod),true);
 assert.match(code,/m\+1===q.cil\)b.classList.add\("intro-key-hint"\)/);
});
