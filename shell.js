// Gerüst: vier Seiten nebeneinander, mit dem Finger wischen. Die Leiste unten folgt mit.
const TABS=[["today","home","Heute"],["pray","moon","Gebet"],["lists","calendar","Planer"],["learn","book","Lernen"]];
const sub={today:null,learn:null}; // Unterseiten: Profil bzw. Kurswahl
let shell=null,pager,pill,navBtns,target=null,settle=null;
const idx=id=>Math.max(0,TABS.findIndex(t=>t[0]===id));
function buildShell(){
 pager=h("div",{class:"pager"},...TABS.map(([id])=>h("section",{class:"page",id:"p-"+id,"aria-label":id})));
 pill=h("i",{class:"pill"});
 navBtns=TABS.map(([id,i,t])=>h("button",{onclick:()=>go(id)},icon(i,28),h("small",{},t)));
 shell=[pager,h("div",{class:"nav"},pill,...navBtns)];
 pager.addEventListener("scroll",onScroll,{passive:true});
 pager.addEventListener("touchstart",()=>target=null,{passive:true});
 app.replaceChildren(...shell)}
function renderPage(id){const page=$("#p-"+id),old=page.querySelector(".scroll"),keep=old?.scrollTop||0;
 const view=id==="today"?(sub.today?profile:today):id==="learn"?(sub.learn==="vocab"?vocabView:sub.learn==="islam"?islamView:sub.learn||!S.course?courses:b=>path(b,course(S.course))):{pray:namaz,lists}[id];
 const body=h("div",{class:"scroll"});const focused=page.contains(document.activeElement)?document.activeElement.id:null;
 page.replaceChildren();
 if(id==="learn"&&S.course&&!sub.learn)page.append(h("div",{class:"top"},h("button",{onclick:()=>go("courses"),"aria-label":"Kurs wechseln"},flag(S.course,28)),h("span",{},icon("flame",18),""+liveStreak()),h("span",{},icon("xp",18),S.xp+" XP"),h("span",{},icon("target",18),Math.min(todayXp(),S.goal)+"/"+S.goal)));
 page.append(body);view(body);
 body.scrollTop=keep;if(focused)document.getElementById(focused)?.focus({preventScroll:true})}
function home(){L=null;const fresh=!shell||!app.contains(pager);if(fresh)buildShell();
 TABS.forEach(([id])=>renderPage(id));
 const at=idx(tab);if(fresh||target==null&&Math.abs(pager.scrollLeft-at*pager.clientWidth)>2){pager.scrollLeft=at*pager.clientWidth}
 mark(at);if(shown!==tab)arrive(tab);shown=tab}
function mark(at){navBtns.forEach((b,n)=>{b.classList.toggle("on",n===at);b.setAttribute("aria-current",n===at?"page":"false")});move()}
// Markierung und Seiten folgen dem Finger
function move(){const w=pager.clientWidth||1,pos=pager.scrollLeft/w;pill.style.transform=`translateX(${pos*100}%)`;
 [...pager.children].forEach((p,n)=>{let d=Math.min(1,Math.abs(n-pos));if(d<.02)d=0;p.style.opacity=d?1-d*.6:"";p.style.transform=d?`scale(${1-d*.06})`:""})}
function arrive(id){const s=$("#p-"+id+" .scroll");if(!s)return;s.classList.remove("enter");void s.offsetWidth;s.classList.add("enter");setTimeout(()=>s.classList.remove("enter"),900)}
function onScroll(){move();const w=pager.clientWidth;if(!w)return;
 const at=Math.round(pager.scrollLeft/w);
 if(target!=null){if(Math.abs(pager.scrollLeft-target*w)<2)target=null}
 else if(TABS[at]&&TABS[at][0]!==tab){const left=tab;tab=TABS[at][0];shown=tab;mark(at);arrive(tab);tick_();
  // verlassene Unterseite zurücksetzen
  clearTimeout(settle);settle=setTimeout(()=>{if(sub[left]&&tab!==left){sub[left]=null;renderPage(left);move()}},350)}}
const tick_=()=>feel("tab");
function go(t){if(t==="cal"){list="cal";t="lists"}const id=t==="me"?"today":t==="courses"||t==="vocab"||t==="islam"?"learn":t;
 if(id in sub)sub[id]=t==="me"||t==="courses"||t==="vocab"||t==="islam"?t:null;
 const same=shell&&app.contains(pager),from=idx(tab);tab=id;
 if(!same){home();return}
 renderPage(id);const at=idx(id);
 if(at===from){mark(at);arrive(id);return}
 target=at;shown=id;navBtns.forEach((b,n)=>b.classList.toggle("on",n===at));arrive(id);
 pager.scrollTo({left:at*pager.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
addEventListener("resize",()=>{if(shell&&app.contains(pager)){pager.scrollLeft=idx(tab)*pager.clientWidth;move()}});

/* Zahlen zählen beim Ankommen hoch, Ring füllt sich */
function ring(done,total){const p=total?done/total:0,d=h("div",{class:"ring"});
 d.innerHTML=`<svg viewBox="0 0 44 44" width="56" height="56" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle class="fill" cx="22" cy="22" r="18" pathLength="100" stroke-dasharray="100" style="--to:${100-p*100}"/></svg>`;return d}

// Nach Seitenwechsel oder Abhaken darf nichts ein paar Pixel seitlich versetzt bleiben (iPhone)
let finger=false,aligning=0;
function align(){if(finger||!pager?.isConnected)return;const x=idx(tab)*pager.clientWidth,off=pager.scrollLeft-x;
 // weit daneben heißt: die Seite wird gerade gewechselt
 if(off&&Math.abs(off)<pager.clientWidth*.2){pager.scrollLeft=x;target=null;move()}
 for(const e of[document.documentElement,document.body,app,...app.querySelectorAll(".page,.scroll,.tickwrap,.hap,.row,.list")])if(e.scrollLeft)e.scrollLeft=0}
const alignSoon=(ms=180)=>{clearTimeout(aligning);aligning=setTimeout(align,ms)};
addEventListener("touchstart",()=>{finger=true;clearTimeout(aligning)},{passive:true,capture:true});
for(const t of["touchend","touchcancel"])addEventListener(t,()=>{finger=false;alignSoon(350)},{passive:true,capture:true});
addEventListener("scroll",()=>alignSoon(),{passive:true,capture:true});
for(const t of["change","click"])addEventListener(t,()=>{alignSoon(60);setTimeout(align,700)},{capture:true});
