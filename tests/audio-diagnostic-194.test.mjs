import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Diagnostika: obnoví starý kontext a spustí zvuk přímo v kliknutí",()=>{
 let closed=0,resumed=0,clicks=0,tones=0;const messages=[],timers=[],fresh={state:"suspended",currentTime:0,resume(){resumed++;this.state="running";return Promise.resolve();}};
 const ctx={audioTestToken:0,zastavTestMedia(){},zvukZapnuty:true,zvukovyKontext:{state:"running",close(){closed++;return Promise.resolve();}},ziskejZvukovyKontext:()=>fresh,zastavDoprovodUkazku(){},uvolniVsechnyZvuky(){},stavTestuZvuku:m=>messages.push(m),zahrajKlikRytmu(){clicks++;},vytvorZvukovyHlas(){tones++;},setTimeout:f=>timers.push(f)};
 fn("testZvukuAplikace",ctx)("web");assert.equal(closed,1);assert.equal(resumed,1);assert.equal(clicks,1);fresh.currentTime=.9;timers.forEach(f=>f());assert.equal(tones,1);assert.ok(messages.at(-1).includes("900 ms"));
});
test("Diagnostika: média používají samostatný HTMLAudio výstup",async()=>{
 let played=0;const messages=[],ctx={audioTestToken:0,audioTestMedia:null,zastavTestMedia(){},stavTestuZvuku:m=>messages.push(m),cestaKlavirnihoVzorku:()=>"e4.ogg",Audio:class{constructor(path){assert.equal(path,"e4.ogg");}addEventListener(){}play(){played++;return Promise.resolve();}}};
 fn("testZvukuAplikace",ctx)("media");await Promise.resolve();assert.equal(played,1);assert.ok(messages.at(-1).includes("spuštěno"));
});
