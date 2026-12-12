"use strict";
const lessons = window.FACEMESH_LESSONS || [];
const $ = (s, root=document) => root.querySelector(s);
const $ = (s, root=document) => Array.from(root.querySelectorAll(s));
const projectFiles = {
 "01":"01_魔法貼紙.sb3",
 "02":"02_智慧眼鏡.sb3",
 "03":"03_魔法帽.sb3",
 "04":"04_微笑偵測.sb3",
 "05":"05_魔法火焰.sb3",
 "06":"06_動態臉譜.sb3",
 "07":"07_無按鈕選單.sb3",
 "08":"08_頭部動作實驗室.sb3",
 "09":"09_頭部動作導航器.sb3"
};
function projectLinks(id){
 const file=projectFiles[id];
 if(!file) return "";
 const path="facemesh/projects/"+encodeURIComponent(file);
 const raw="https://raw.githubusercontent.com/candyc817-yses/scratch-ai-vision-lab/main/"+path;
 const blob="https://github.com/candyc817-yses/scratch-ai-vision-lab/blob/main/"+path;
 return '<div class="project-actions"><a class="button project-download" href="'+raw+'" download="'+esc(file)+'">下載 Scratch 專案（SB3）</a><a class="button project-source" href="'+blob+'" target="_blank" rel="noopener">在 GitHub 查看檔案</a></div>';
}
const commonChecks = [
"人臉進入畫面：是否能正確取得資料並顯示角色？",
"人臉離開畫面：是否隱藏角色、停止使用舊座標或重設動作狀態？",
"單人與多人：是否清楚知道程式目前選取第幾位人物？",
"遮擋與頭髮：關鍵特徵點被遮住時，是否能辨認是資料品質問題？",
"頭部轉動與歪斜：是否清楚知道 2D Facemesh 特徵點的使用限制？",
"距離改變：是否使用眼距或其他尺度作比例正規化？",
"門檻邊界：剛好等於、略低於、略高於門檻時，程式反應是否符合條件式？",
"狀態切換：是否會因目標改變、追蹤中斷或逾時而重設計時／連續計數？",
"觀察數值：D 模式顯示的數值是否能對應程式實際使用的變數？"
];
let active = "01";
let completed = new Set();
try { const saved=JSON.parse(localStorage.getItem("facemesh-v615-progress")||"[]"); if(Array.isArray(saved)) completed=new Set(saved); } catch {}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function nav(){
 const q=($("#lesson-search").value||"").trim().toLowerCase();
 const filtered=lessons.filter(l=>(l.id+" "+l.name+" "+l.tagline+" "+l.concepts.join(" ")+" "+l.principles.join(" ")+" "+l.design.join(" ")).toLowerCase().includes(q));
 $("#lesson-nav").innerHTML=filtered.map(l=>'<a href="#lesson-'+l.id+'" data-id="'+l.id+'" '+(l.id===active?'aria-current="page"':'')+' class="'+(completed.has(l.id)?'done':'')+'"><span class="num">'+l.id+'</span><span>'+esc(l.name)+'</span></a>').join("") || '<div class="empty-state">找不到符合的專案。</div>';
 $$("#lesson-nav a").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();show(a.dataset.id);$("#lessons").scrollIntoView({behavior:"smooth",block:"start"});$("#sidebar").classList.remove("open");$("#menu-toggle").setAttribute("aria-expanded","false");}));
}
function section(title,mark,content){return '<section class="lesson-section"><h3><span class="section-mark">'+mark+'</span>'+title+'</h3>'+content+'</section>';}
function list(items,ordered=false){const tag=ordered?"ol":"ul";return '<'+tag+'>'+items.map(x=>'<li>'+esc(x)+'</li>').join("")+'</'+tag+'>';}
function renderFlow(flow){return '<div class="flow">'+flow.map((n,i)=>{const type=n[0],cl=type==="start"?"start":type==="end"?"end":type==="decision"?"decision":type==="action"?"action":"";return (i?'<div class="flow-arrow" aria-hidden="true">↓</div>':'')+'<div class="flow-node '+cl+'">'+esc(n[1])+'</div>';}).join("")+'</div><p class="flow-note">教學流程示意：依手冊所列程式資料流與主要判斷整理。</p>';}
function renderBlocks(blocks){return '<div class="block-stack">'+blocks.map(b=>'<div class="block-row"><span class="block-kind '+esc(b[2])+'">'+esc(b[0])+'</span><span class="block-text">'+esc(b[1])+'</span></div>').join("")+'</div><p class="flow-note">積木結構為依 SB3 程式邏輯整理的教學示意，不是 Scratch 編輯器原始截圖。</p>';}
function renderScenario(rows){return '<div style="overflow-x:auto"><table class="scenario-table"><thead><tr><th>測試情境</th><th>預期結果／觀察重點</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join("")+'</tbody></table></div>';}
function show(id){
 const l=lessons.find(x=>x.id===id); if(!l)return; active=id;
 const idx=lessons.indexOf(l);
 $("#lesson-content").innerHTML='<div class="lesson-tabs" role="tablist" aria-label="選擇專案">'+lessons.map(x=>'<button class="lesson-tab" role="tab" aria-selected="'+(x.id===id)+'" data-tab="'+x.id+'">'+x.id+' '+esc(x.name)+'</button>').join("")+'</div>'+
 '<article class="lesson-panel" id="lesson-'+l.id+'"><header class="lesson-head"><div class="lesson-kicker">'+l.id+' / 09　·　'+esc(l.phase)+'</div><h2>'+esc(l.name)+'</h2><p>'+esc(l.tagline)+'</p><div class="lesson-head-meta">'+l.concepts.map(c=>'<span class="chip">'+esc(c)+'</span>').join("")+(l.sourceFile?'<span class="chip">修改版 SB3：'+esc(l.sourceFile)+'</span>':'')+'</div>'+projectLinks(l.id)+'</header><div class="lesson-body"><div class="lesson-grid"><div>'+
 section("教學定位","01",'<p>'+esc(l.purpose)+'</p><p style="margin-top:.7rem"><strong>使用資料／操作：</strong>'+esc(l.data)+'</p>')+
 section("原理說明","02",list(l.principles)+'<div class="formula"><strong>核心公式</strong><br>'+esc(l.formula)+'</div>')+
 section("核心積木結構","03",renderBlocks(l.blocks))+
 section("設計想法","04",list(l.design))+
 '</div><div>'+
 section("程式流程圖","05",renderFlow(l.flow))+
 section("邏輯思考","06",list(l.thinking,true))+
 section("情境考量與測試","07",renderScenario(l.scenarios))+
 section("教師示範順序","08",'<p>'+esc(l.teach)+'</p>')+
 section("引導提問","09",'<div class="question-list">'+l.questions.map((q,i)=>'<div class="question">'+(i+1)+'. '+esc(q)+'</div>').join("")+'</div>')+
 section("限制與教學提醒","10",'<p>'+esc(l.limits)+'</p>')+
 '</div></div><p class="source-note">教學內容已依本次提供的修改版 SB3 重新核對。'+(l.sourceFile?'程式檔：'+esc(l.sourceFile)+'；':'')+(l.revisionNote?esc(l.revisionNote)+'。':'')+'</p></div><footer class="lesson-footer"><label class="complete-label"><input type="checkbox" id="complete-'+l.id+'" '+(completed.has(id)?"checked":"")+'> 我已完成閱讀與實作驗收</label><button class="button next" id="next-lesson">'+(idx===lessons.length-1?"回到第一個專案":"下一個專案 →")+'</button></footer></article>';
 $$("#lesson-content [data-tab]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.tab)));
 $("#complete-"+id).addEventListener("change",e=>{if(e.target.checked)completed.add(id);else completed.delete(id);saveProgress();nav();});
 $("#next-lesson").addEventListener("click",()=>{const next=lessons[(idx+1)%lessons.length];show(next.id);$("#lesson-"+next.id).scrollIntoView({behavior:"smooth",block:"start"});});
 nav();
}
function saveProgress(){try{localStorage.setItem("facemesh-v615-progress",JSON.stringify([...completed]));}catch{} $("#progress-count").textContent=completed.size+" / 9";$("#progress").value=completed.size;}
function setupChecklist(){$("#common-checklist").innerHTML=commonChecks.map((x,i)=>'<label class="check-item"><input type="checkbox" data-common-check="'+i+'"><span>'+esc(x)+'</span></label>').join("");}
function init(){
 nav();show("01");setupChecklist();saveProgress();
 $("#lesson-search").addEventListener("input",nav);
 $("#reset-progress").addEventListener("click",()=>{if(!confirm("確定清除九個專案的完成紀錄？"))return;completed.clear();saveProgress();nav();if($("#complete-"+active))$("#complete-"+active).checked=false;});
 $("#menu-toggle").addEventListener("click",()=>{const open=$("#sidebar").classList.toggle("open");$("#menu-toggle").setAttribute("aria-expanded",String(open));});
}
document.addEventListener("DOMContentLoaded",init);