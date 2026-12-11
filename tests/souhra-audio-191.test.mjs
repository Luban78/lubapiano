import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const js=readFileSync(new URL("../dist/app.js",import.meta.url),"utf8");
function fn(n,ctx={}){const a=js.indexOf("function "+n+"("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Souhra: pouze lekce s metronomem odemkne audio při startu a zahraje kontrolní klik",async()=>{
 let res=0,klik=0;const logs=[],audio={state:"suspended",resume(){res++;this.state="running";return Promise.resolve();}};
 const ctx={jeCasovanaSouhra:()=>true,zvukZapnuty:true,ziskejZvukovyKontext:()=>audio,zapisDebug:(...v)=>logs.push(v),zahrajKlikRytmu:d=>{assert.equal(d,true);klik++;}};
 const f=fn("pripravZvukSouhry",ctx);f();assert.equal(res,1);assert.equal(klik,1);await Promise.resolve();assert.equal(logs.length,2);
 ctx.jeCasovanaSouhra=()=>false;f();assert.equal(klik,1);
 ctx.jeCasovanaSouhra=()=>true;ctx.zvukZapnuty=false;f();assert.equal(klik,1);assert.equal(res,1);
});
test("Souhra: odemčení zvuku je ve startu a metronom se měří od prvního souzvuku",()=>{
 assert.ok(js.includes('if(typeof pripravZvukSouhry==="function")pripravZvukSouhry();'));
 assert.ok(js.includes('zacniCasSouhry(index,cas)'));
});
