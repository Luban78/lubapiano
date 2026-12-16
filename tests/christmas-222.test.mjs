import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
const css=readFileSync(new URL("../dist/style.css",import.meta.url),"utf8");
const api=new Function(js.slice(js.indexOf("function vanocniRepertoar(){"),js.indexOf("function vytvorVanocniPredlohu("))+";return {vanocniRepertoar,vanocniNoty,vanocniRozlozeni};")();
test("Koledy: deset skladeb a úplné melodické takty",()=>{
 const songs=api.vanocniRepertoar();
 assert.deepEqual(songs.map(s=>s.fifths),[0,2,0,-1,-2,2,0,2,0,-1]);
 assert.deepEqual(songs.map(s=>s.rows.length),[8,8,8,12,20,26,15,11,32,32]);
 for(const s of songs){
  assert.equal(s.systems.reduce((a,b)=>a+b,0),s.rows.length);
  for(const row of s.rows){const n=api.vanocniNoty(s,row);assert.equal(n.reduce((a,b)=>a+b.d,0),s.beats*4);assert.ok(n.every(n=>n.s===0));}
 }
 assert.equal(api.vanocniNoty(songs[3],songs[3].rows[2])[0].sign,"♮");
 assert.equal(api.vanocniNoty(songs[4],songs[4].rows[0])[0].m,65);
});
test("Koledy: jedna karta, čtecí režim, žádný generovaný doprovod",()=>{
 assert.match(js,/cil=vanocni\?"vanoce-zpevnik"/);
 assert.match(js,/panel\.studovny\[cil\]=vanocni\?vytvorVanocniPredlohu\(\)/);
 assert.ok(!js.includes("function vanocniOktavovyDoprovod"));
 assert.ok(!js.includes("vanocniDotyk"));
 assert.match(js,/nastavOrientaci\("portrait",true\)/);
 assert.match(css,/scroll-snap-type:x mandatory/);
 assert.equal((js.match(/pridejVanocniKarty\(cilKaret\)/g)||[]).length,2);
});
test("Koledy: původní 2/4, 3/4, posuvky, pomlky a repetice",()=>{
 const s=api.vanocniRepertoar();assert.deepEqual(s.map(x=>x.beats),[2,3,2,2,3,4,4,4,4,3]);
 assert.ok(s[1].rows[3].repeatEnd&&s[1].rows[4].repeatStart);
 assert.ok(s[4].rows[8].repeatStart&&s[4].rows[11].repeatEnd);
 assert.ok(api.vanocniNoty(s[3],s[3].rows.at(-1)).some(n=>n.rest));
 assert.ok(api.vanocniNoty(s[3],s[3].rows[2]).every(n=>n.k==="16th"));
});
test("Koledy: dynamické rozestupy nepřekrývají nožičky a pomocné linky",()=>{
 for(const s of api.vanocniRepertoar()){
  let i=0,fifths=s.fifths;
  for(const size of s.systems){const rows=s.rows.slice(i,i+size);fifths=rows[0].fifths??fifths;
   const notes=rows.map(row=>api.vanocniNoty({...s,fifths},row));
   const l=api.vanocniRozlozeni(notes,13,rows.some(r=>r.lyric2),rows.some(r=>r.endingLine),rows.some(r=>r.slur||r.slurNext));
   assert.ok(l.top+l.min>=l.chordY+24);
   assert.ok(l.lyricY>=l.top+l.max+30);
   assert.ok(l.height>l.lyricY);
   assert.ok(notes.flat().every(n=>!!n.k));
   i+=size;
  }
 }
 assert.ok(!js.includes('page.append(h,sub)'));
 assert.match(js,/txt\(cx,lyricY,words\[k\]/);
});
test("Koledy: nové předlohy, celé noty a změna tóniny",()=>{
 const s=api.vanocniRepertoar();assert.equal(s.length,10);
 assert.equal(api.vanocniNoty(s[7],s[7].rows[2])[0].k,"whole");
 assert.equal(s[8].rows[16].fifths,1);assert.equal(s[9].incomplete,true);
 assert.equal(api.vanocniNoty(s[9],s[9].rows[3])[1].sign,"♯");
});
