import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const teacher=readFileSync(new URL("../dist/ucitel.js",import.meta.url),"utf8");
const a=js.indexOf("const LEKCE = ["), b=js.indexOf("\n];",a)+3;
const LEKCE=vm.runInNewContext(js.slice(a,b)+"\nLEKCE");
function fn(name,ctx={}) {
  const start=js.indexOf("function "+name+"("),end=js.indexOf("\n}",start)+2;
  return vm.runInNewContext("("+js.slice(start,end)+")",ctx);
}
test("Samostatné držení nezdvojuje pokyny; u linky zůstává pokyn uvolnění",()=>{
  assert.ok(!js.includes("🔊 můžeš vypnout"));
  assert.ok(js.includes('zpetnaVazba("Začátek si určuješ sám.")'));
  assert.ok(js.includes('zpetnaVazba("Počítej pravidelně.")'));
  assert.ok(js.includes('"ZVEDNI PRST"'));
  assert.ok(js.includes('"DRŽ DO ORANŽOVÉ"'));
  assert.ok(js.includes('zapisDebug("DÉLKA"'));
});
test("Učitel ukládá dokončenou půlovou lekci zvlášť pro dotyk a MIDI; nemění plán čtení",()=>{
  const root={};vm.runInNewContext(teacher,{globalThis:root});const U=root.LubaUcitel;
  const data=U.prazdna(),uloziste=new Map();
  const storage={getItem:k=>uloziste.get(k)||null,setItem:(k,v)=>uloziste.set(k,v)};
  for(const profil of ["dotyk","midi"]){
    const meta={profil,lekce:14,rezim:"practice",faze:"half-only",pomoc:"plna",odpoved:profil==="midi"?"midi":"klaviatura",tempo:60,metronom:true};
    const pokus=U.novyPokus(meta);
    assert.ok(U.prijmiVstup(pokus,profil));
    const polozky=[{midi:64,stav:"ok",odchylkaDelky:10},{midi:64,stav:"bad",odchylkaDelky:-600},{midi:64,stav:"bad",odchylkaDelky:650}];
    const ctx={ucitelPokus:pokus,ucitelData:data,ucitelPodminky:()=>meta,cviceni:polozky,LubaUcitel:U,localStorage:storage};
    fn("dokoncPokusUcitel",ctx)();
    assert.equal(pokus.dokonceny,true);
    assert.equal(U.prehled(data,profil,14).posledni.spravne,1);
    assert.equal(U.prehled(data,profil,14).posledni.celkem,3);
  }
  const obnoveno=U.nacti(storage);
  assert.equal(U.prehled(obnoveno,"dotyk",14).pocet,1);
  assert.equal(U.prehled(obnoveno,"midi",14).pocet,1);
  assert.equal(U.prehled(obnoveno,"dotyk",13).pocet,0);
  assert.equal(Object.keys(obnoveno.profily.dotyk.cteni).length,0);
});
test("Trenér půlové noty rozlišuje krátké a dlouhé držení, nikoli chybné tóny",()=>{
  const zaznamyTrenera={lekce:LEKCE.map(()=>({pocet:0,posledni:null,noty:{},rytmus:{brzy:0,pozde:0,zmeskane:0,kratce:0,dlouze:0}}))};
  const ctx={LEKCE,zaznamyTrenera,ulozZaznamyTrenera:()=>true};
  const uloz=fn("ulozVysledekTrenera",ctx);
  assert.equal(LEKCE[14].krok,"half-only");
  uloz(14,[{midi:64,stav:"bad",odchylkaDelky:-600},{midi:64,stav:"bad",odchylkaDelky:650},{midi:64,stav:"ok",odchylkaDelky:10}],"practice",33);
  const r=zaznamyTrenera.lekce[14].rytmus;
  assert.equal(r.kratce,1);assert.equal(r.dlouze,1);assert.equal(r.brzy,0);assert.equal(r.pozde,0);
  assert.equal(zaznamyTrenera.lekce[14].pocet,1);
});
