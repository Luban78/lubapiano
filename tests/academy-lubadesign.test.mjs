import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=f=>readFileSync(new URL("../dist/"+f,import.meta.url),"utf8");
const html=read("index.html"),js=read("app.js"),css=read("style.css");
const rules=css.split("/* 0.1.8.185 – LubaDesign")[1];
function fn(ctx){const a=js.indexOf("function presunFiltryAkademie("),b=js.indexOf("\n}",a)+2;return new Function("ctx","with(ctx){return ("+js.slice(a,b)+")}")(ctx);}
test("Akademie LubaDesign: stejná navigace při otočení a odchodu",()=>{
 const make=()=>({children:[],hidden:false,append(n){if(n.parentElement)n.parentElement.children=n.parentElement.children.filter(x=>x!==n);this.children.push(n);n.parentElement=this;}});
 const panel=make(),host=make(),nav={buttons:[{pressed:true},{pressed:false},{pressed:false},{}]};
 const buttons=nav.buttons;panel.append(nav);
 let wide=false;
 const ctx={ui:{academyFilterNav:nav,academyFilterHost:host,academyPanel:panel},aktualniObrazovka:"academy",window:{matchMedia:q=>({matches:wide&&q.includes("600px")})}};
 const move=fn(ctx);
 move();assert.equal(nav.parentElement,panel);assert.equal(host.hidden,true);
 wide=true;move();assert.equal(nav.parentElement,host);assert.equal(host.hidden,false);assert.equal(panel.children.length,0);
 buttons[0].pressed=false;buttons[1].pressed=true;
 move();assert.equal(host.children.length,1);assert.equal(nav.buttons,buttons);
 move("lesson");assert.equal(nav.parentElement,panel);assert.equal(host.hidden,true);
 move("academy");assert.equal(nav.parentElement,host);assert.equal(buttons[1].pressed,true);
 wide=false;move();assert.equal(nav.parentElement,panel);assert.equal(host.children.length,0);
 assert.equal(panel.children.length,1);assert.equal(nav.buttons,buttons);
});
test("Akademie LubaDesign: bez duplikace ovladačů, landscape pravidla oddělená",()=>{
 assert.match(html,/<header class="topbar">[\s\S]*?id="academyFilterHost"[^>]*hidden[\s\S]*?<\/header>/);
 assert.equal((html.match(/id="academyFilterNav"/g)||[]).length,1);
 for(const f of ["all","favorites","weak"])assert.equal((html.match(new RegExp('data-lesson-filter="'+f+'"','g'))||[]).length,1);
 assert.equal((html.match(/id="academyFooterSettings"/g)||[]).length,1);
 assert.match(js,/presunFiltryAkademie\(obrazovka\)/);
 assert.match(js,/if\(aktualniObrazovka==="academy"\)presunFiltryAkademie\(\)/);
 assert.match(rules,/@media \(orientation:landscape\) and \(min-width:600px\)/);
 assert.match(rules,/\.academy-filter-host\[hidden\]\{display:none!important;\}/);
});
