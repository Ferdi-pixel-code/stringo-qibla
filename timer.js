// Timer: Endzeit wird gespeichert, läuft also auch nach Neuladen richtig weiter.
const TKEY="fuxi-timer";let timers=[],tName="",tMin="",tSec="",alarmLoop=null;
try{timers=JSON.parse(localStorage.getItem(TKEY)||"[]")}catch(e){}
const keepT=()=>{try{localStorage.setItem(TKEY,JSON.stringify(timers))}catch(e){}};
const left=t=>t.paused!=null?t.paused:Math.max(0,t.end-Date.now());
const clock=ms=>{const s=Math.ceil(ms/1000),h_=Math.floor(s/3600),m=Math.floor(s%3600/60),r=String(s%60).padStart(2,"0");return h_?h_+":"+String(m).padStart(2,"0")+":"+r:m+":"+r};
function startTimer(sec,name){if(!(sec>0))return;tone([]);timers.push({id:uid(),name:name||clock(sec*1000),dur:sec*1000,end:Date.now()+sec*1000});keepT();home()}
function timerCard(t){const done=left(t)<=0;
 const r=ring(1,1);r.classList.add("tring");r.dataset.id=t.id;r.firstChild.querySelector(".fill").style.setProperty("--to",100-100*left(t)/t.dur);
 const btn=(label,fn)=>h("button",{class:"chip",onclick:()=>{fn();keepT();home()}},label);
 return h("div",{class:"timer"+(done?" over":"")},r,h("div",{class:"tmain"},h("div",{class:"time","data-id":t.id},done?"Fertig":clock(left(t))),h("small",{},t.name)),
  done?null:btn(t.paused!=null?"Weiter":"Pause",()=>{if(t.paused!=null){t.end=Date.now()+t.paused;delete t.paused}else t.paused=left(t)}),
  h("button",{class:"x","aria-label":t.name+" löschen",onclick:()=>{timers=timers.filter(x=>x!==t);keepT();quiet();home()}},icon("close",16)))}
function timerView(body){
 const field=(id,ph,val,set)=>{const i=h("input",{id,type:"text",inputmode:"numeric",maxlength:"3",placeholder:ph,"aria-label":ph,oninput:()=>set(i.value)});i.value=val;return i};
 const name=h("input",{id:"t-name",placeholder:"Name (optional)",maxlength:"40","aria-label":"Name des Timers",oninput:()=>tName=name.value});name.value=tName;
 add(body,...timers.map(timerCard),h("h3",{},"Schnellstart"),
  h("div",{class:"presets"},...[[1,"1"],[5,"5"],[10,"10"],[15,"15"],[25,"25"],[45,"45"]].map(([m,t])=>h("button",{onclick:()=>startTimer(m*60,tName.trim()||m+" Minuten")},h("b",{},t),h("small",{},"Min")))),
  h("h3",{},"Eigene Zeit"),h("form",{onsubmit:e=>{e.preventDefault();const sec=(+tMin||0)*60+(+tSec||0);if(!(sec>0)){toast("Gib Minuten oder Sekunden ein");return}startTimer(sec,tName.trim());tName=tMin=tSec=""}},
   h("div",{class:"quickadd"},field("t-min","Minuten",tMin,v=>tMin=v),field("t-sec","Sekunden",tSec,v=>tSec=v)),name,h("button",{class:"btn",type:"submit",style:"margin-top:10px"},"Starten")),
  h("p",{class:"rom",style:"margin-top:14px"},"Der Timer klingelt nur, solange die App offen und der Bildschirm an ist."))}
function quiet(){if(!timers.some(t=>t.ringing)){clearInterval(alarmLoop);alarmLoop=null;$(".alarm")?.remove()}}
function ringNow(t){t.ringing=true;const beep=()=>{tone([880,1100,880,1100]);if(S.vib)try{navigator.vibrate?.([300,150,300])}catch(e){}};
 if(!alarmLoop){beep();alarmLoop=setInterval(beep,1600)}
 $(".alarm")?.remove();document.body.append(h("div",{class:"alarm",role:"alertdialog"},icon("bell",64),h("h1",{},"Zeit ist um"),h("p",{class:"rom"},t.name),
  h("button",{class:"btn",onclick:()=>{timers=timers.filter(x=>!x.ringing);keepT();quiet();if(!L)home()}},"Stopp")))}
setInterval(()=>{for(const t of timers){const ms=left(t);
  if(ms<=0&&!t.ringing&&t.paused==null){ringNow(t);if(!L)home();return}
  document.querySelectorAll(`.time[data-id="${t.id}"]`).forEach(e=>{if(ms>0)e.textContent=clock(ms)});
  document.querySelectorAll(`.tring[data-id="${t.id}"] .fill`).forEach(e=>e.style.setProperty("--to",100-100*ms/t.dur))}},250);
// Nach dem Neuladen nicht gespeichert lassen, dass er schon klingelt
timers.forEach(t=>delete t.ringing);
