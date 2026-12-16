import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Koledy: úplné takty, obě osnovy, unikátní nástupy a správné délky",()=>{
 const songs=fn("vanocniRepertoar",{vanocniAranz:fn("vanocniAranz")})();assert.equal(songs.length,2);
 for(const song of songs){const bars=song.data();assert.equal(bars.length,song.beats===2?8:23);
  for(const bar of bars){for(const staff of [0,1]){let t=0;for(const n of bar.notes.filter(n=>n.s===staff)){assert.equal(n.t,t);t+=n.d;}assert.equal(t,song.beats*4);}
   for(const e of bar.events){assert.equal(e.notes.length,new Set(e.notes.map(n=>n.m)).size);assert.ok(e.notes.every(n=>n.m>=36&&n.m<=83));}
  }
 }
 assert.deepEqual(songs[0].data()[0].notes.filter(n=>n.s===0).map(n=>n.m),[72,67,67,65]);
});
test("Koledy: dvě čtvrťové doby se používají pro poslech i pohyb osnovy",()=>{
 assert.match(js,/moon\?bar\*unitsPerBar\+/);assert.match(js,/\(\(b-od\)\*unitsPerBar\+event\.t\)/);
 assert.match(js,/unitsPerBar=moon\?\(meta\.beats\?meta\.beats\*4:12\)/);
 assert.match(js,/line\(\(units-\.1\)\*gap/);
 assert.match(js,/vanocni\?vytvorStudovnuBach\(vanocni\.data\(\),false,vanocni\)/);
});