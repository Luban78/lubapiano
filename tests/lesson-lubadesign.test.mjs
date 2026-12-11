import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=f=>readFileSync(new URL("../dist/"+f,import.meta.url),"utf8");
const html=read("index.html"),js=read("app.js"),css=read("style.css");
const rules=css.split("/* 0.1.8.184 – LubaDesign")[1];
test("LubaDesign: společný název před lekcí je v záhlaví, portrait beze změny",()=>{
 assert.match(html,/<header class="topbar">[\s\S]*?id="lessonHeaderTitle"[\s\S]*?<\/header>/);
 assert.match(html,/id="academyLessonTitle"/);
 assert.match(js,/ui\.lessonHeaderTitle\.textContent=ui\.academyLessonTitle\.textContent/g);
 assert.equal((js.match(/ui\.lessonHeaderTitle\.textContent=ui\.academyLessonTitle\.textContent/g)||[]).length,2);
 assert.match(rules,/\.lesson-header-title,\.pair-study-status\{display:none;\}/);
 assert.match(rules,/@media \(orientation:landscape\) and \(min-width:600px\)/);
 assert.match(rules,/#lessonPanel\{grid-template-rows:minmax\(0,1fr\) auto/);
});
test("LubaDesign: osnova vlevo, výklad vpravo, poslech vedle stavu",()=>{
 assert.match(html,/id="pairStudy"[\s\S]*?id="pairStudyStatus"[\s\S]*?data-souhra-listen/);
 assert.equal((js.match(/ui\.pairStudyStatus\.textContent=ui\.lessonMasteryCompact\.textContent/g)||[]).length,2);
 assert.match(rules,/grid-template-columns:minmax\(0,19fr\) minmax\(0,19fr\) minmax\(0,62fr\)/);
 assert.match(rules,/#pairStudy > svg\{grid-column:1\/3;grid-row:1\/4/);
 assert.match(rules,/#pairStudy > p\{\s*grid-column:3;grid-row:3\/5/);
 assert.match(rules,/\.pair-study-status\{\s*display:flex;grid-column:1;grid-row:4/);
 assert.match(rules,/\[data-souhra-listen\]\{\s*grid-column:2;grid-row:4/);
 assert.match(rules,/#lessonExam\[hidden\]\{display:none!important/);
});
