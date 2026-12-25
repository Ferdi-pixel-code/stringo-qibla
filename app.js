const $=s=>document.querySelector(s), app=$("#app");
const h=(tag,attr={},...kids)=>{const e=document.createElement(tag);for(const k in attr){if(k.startsWith("on"))e[k]=attr[k];else if(k==="class")e.className=attr[k];else e.setAttribute(k,attr[k])}e.append(...kids.filter(k=>k!=null&&k!==false));return e};
const rnd=n=>Math.floor(Math.random()*n), mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const day=(off=0)=>{const d=new Date();d.setDate(d.getDate()+off);return d.toLocaleDateString("sv")};

/* ---- Speicher ---- */
const KEY="fuxi-v1";
let S={xp:0,streak:0,last:"",today:"",todayXp:0,done:{},items:{},name:"",course:null,sound:true,vib:true,goal:30};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
let itemsRef=null,doc=null,cloud="nur auf diesem Gerät",writing=Promise.resolve();
function merge(o){if(!o)return;const done={...S.done};for(const k in o.done||{})done[k]=Math.max(done[k]||0,o.done[k]);
 const newer=(o.last||"")>S.last||o.xp>S.xp;
 if(newer)Object.assign(S,{streak:o.streak,last:o.last,today:o.today,todayXp:o.todayXp});
 if(!S.name)S.name=o.name||"";
 if(!S.city&&o.city)Object.assign(S,{city:o.city,method:o.method,asr:o.asr});
 S.xp=Math.max(S.xp,o.xp||0);if(o.life>(S.life||0)){S.life=o.life;S.lv=o.lv}S.done=done;if(!S.course)S.course=o.course||null}
function store(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function save(){store();if(doc){const{items,exams,...copy}=JSON.parse(JSON.stringify(S));writing=writing.then(()=>doc.set(copy)).catch(()=>{cloud="Speichern online fehlgeschlagen"})}}
async function connect(){try{if(!window.claude?.use)return;const user=await claude.use("user"),db=await claude.use("db");if(!user||!db)return;
 const ref=db.doc("data/users/"+await user.id()+"/progress"),col=ref.collection("items");
 const snap=await ref.get(),list=await col.orderBy("at","desc").limit(1000).get();
 // ältere Einträge (z. B. Ausgaben früherer Monate) seitenweise nachladen
 const docs=[...list.docs];for(let page=list;page.docs.length===1000;){page=await col.where("at","<",page.docs[999].data().at).orderBy("at","desc").limit(1000).get();docs.push(...page.docs)}
 if((!snap.exists&&snap.metadata?.fromCache)||(list.empty&&list.metadata?.fromCache))return;
 if(snap.exists){merge(snap.data());migrate(snap.data().exams)}
 const remote={};for(const d of docs){const x=JSON.parse(JSON.stringify(d.data()));remote[x.id]=x;if(!S.items[x.id]||x.at>S.items[x.id].at)S.items[x.id]=x}
 doc=ref;itemsRef=col;cloud="in deinem Konto gesichert";save();
 for(const x of Object.values(S.items))if(!remote[x.id]||x.at>remote[x.id].at)push(x);
 unitCol=ref.collection("units");backfill();if(!L&&$(".nav"))home()}catch(e){}}

/* ---- Vibration, Ton, Sprache ---- */
let ac;
// Muster: [an, Pause, an, …] in Millisekunden
const FEEL={tab:[8],bead:[14],done:[25,45,55],habit:[20,40,20,40,45],shop:[18,50,18],prayer:[55,90,55,90,120],round:[60,50,60,50,160],qibla:[90,60,140],right:[30,40,50],wrong:[110,70,110],party:[40,40,40,40,40,60,180]};
let feelTimers=[];
function feel(kind){if(!S.vib)return;const p=FEEL[kind]||FEEL.done;let ok=false;try{ok=navigator.vibrate?.(p)}catch(e){}
 if(ok)return;
 // iPhone: nur ein Ticken pro Signal, der Rhythmus entsteht durch mehrere (je nach iOS-Version)
 feelTimers.forEach(clearTimeout);let at=0;feelTimers=p.flatMap((ms,i)=>{const start=at;at+=ms;return i%2?[]:[setTimeout(()=>{try{$("#hapl").click()}catch(e){}},start)]})}
function tone(freqs){if(!S.sound)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();freqs.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.frequency.value=f;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.26)})}catch(e){}}
const yes=()=>{feel("right");tone([660,880,1320])}, nope=()=>{feel("wrong");tone([220,160])};
function say(text,lang){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=.85;speechSynthesis.speak(u)}catch(e){}}

/* ---- Kurse ---- */
const PIECE={k:["König"],q:["Dame"],r:["Turm"],b:["Läufer"],n:["Springer"],p:["Bauer"]};
const MATH=[["Plus","plus"],["Minus","minus"],["Mal","times"],["Geteilt","divide"],["Prozent","percent"],["Brüche","fraction"],["Gleichungen","equal"]];
const SCHACH=[["Die Figuren","p"],["Turm","r"],["Läufer","b"],["Springer","n"],["Dame & König","q"],["Matt in 1 Zug","trophy"]];
const course=id=>id==="math"?{n:"Mathe",units:MATH}:id==="chess"?{n:"Schach",units:SCHACH}:{...LANG[id],units:langUnits()};
const PER=3;

/* ---- Aufgaben ---- */
function langTasks(id,u,step){
 const L_=LANG[id];const split=s=>{const[t,r]=s.split("~");return{t,r}};
 const all=L_.w.flatMap((s,i)=>s.split(",").map((x,j)=>({...split(x),de:DE[i][j],u:i})));
 const sents=L_.s.split("|").map((s,i)=>({parts:s.split("_"),de:DES[i]}));
 const word=t=>({t:t.t,r:t.r,label:t.de});
 if(u===6){const ds=mix(sents).slice(0,6);return ds.map((s,i)=>{
   const toDe=(i+step)%3===2;const answer=toDe?s.de.split(" "):s.parts;
   const extra=mix([...new Set(sents.flatMap(x=>toDe?x.de.split(" "):x.parts))].filter(x=>!answer.includes(x))).slice(0,3);
   return{type:"build",q:"Übersetze den Satz",show:toDe?s.parts.join(" "):s.de,speak:toDe?s.parts.join(" "):null,after:s.parts.join(" "),answer,bank:mix(answer.concat(extra)),lang:L_,rtl:L_.rtl&&!toDe}})}
 const mine=all.filter(w=>w.u===u);const pick=step===0?mine.slice(0,4):step===1?mine.slice(4):mix(mine).slice(0,5);
 const others=w=>mix(mine.filter(x=>x!==w)).slice(0,3);
 const tasks=[];
 pick.forEach(w=>tasks.push({type:"choice",q:`Wie heißt „${w.de}“?`,lang:L_,opts:mix([w,...others(w)]).map(o=>({v:o.t,sub:o.r,say:o.t})),right:w.t,sol:w.t+(w.r?" ("+w.r+")":"")}));
 mix(pick).slice(0,3).forEach(w=>tasks.push({type:"choice",q:"Was bedeutet das?",show:w.t,sub:w.r,speak:w.t,lang:L_,opts:mix([w,...others(w)]).map(o=>({v:o.de})),right:w.de,sol:w.de}));
 const l=mix(pick)[0];tasks.push({type:"choice",q:"Was hörst du?",listen:l.t,lang:L_,opts:mix([l,...others(l)]).map(o=>({v:o.de})),right:l.de,sol:l.t+" = "+l.de});
 const m=mix(mine).slice(0,4).map(word);
 return mix(tasks).concat([{type:"match",q:"Finde die Paare",pairs:m,lang:L_}])}

function mathTask(u,step){
 const r=(a,b)=>a+rnd(b-a+1),k=step+1;let q,a,choices;
 if(u===0){const x=r(2,15*k*k),y=r(2,15*k*k);q=`${x} + ${y}`;a=x+y}
 if(u===1){const x=r(5,20*k*k),y=r(1,x);q=`${x} − ${y}`;a=x-y}
 if(u===2){const x=r(2,4+3*k),y=r(2,10);q=`${x} · ${y}`;a=x*y}
 if(u===3){const x=r(2,4+3*k),y=r(2,10);q=`${x*y} : ${x}`;a=y}
 if(u===4){const p=[[10,25,50],[20,5,75],[15,30,40]][step][rnd(3)],n=20*r(1,15);q=`${p} % von ${n}`;a=p*n/100}
 if(u===5){const d=[4,6,10][step]+rnd(3),x=r(1,d-2),y=r(1,d-1-x);q=`${x}/${d} + ${y}/${d}`;a=`${x+y}/${d}`;choices=[a,`${x+y}/${d*2}`,`${x+y+1}/${d}`,`${Math.max(1,x+y-1)===x+y?x+y+2:Math.max(1,x+y-1)}/${d}`]}
 if(u===6){const x=r(2,6+4*k),m=step?r(2,5):1,b=r(1,10*k);q=`${m>1?m:""}x + ${b} = ${m*x+b}`;a=x}
 const ask=u===6?"Wie groß ist x?":"Rechne aus";
 if(choices)return{type:"choice",q:ask,show:q,opts:mix(choices).map(v=>({v})),right:a,sol:a};
 if(Math.random()<.5){const set=new Set([a]);while(set.size<4){const v=a+(rnd(2)?1:-1)*r(1,Math.max(3,Math.ceil(a/8)));if(v>=0)set.add(v)}
  return{type:"choice",q:ask,show:q,opts:mix([...set]).map(v=>({v:String(v)})),right:String(a),sol:String(a)}}
 return{type:"num",q:ask,show:q,right:String(a),sol:String(a)}}

function capture(type){ // weiße Figur soll die schwarze schlagen
 for(;;){const b=Array(64).fill("");const from=type==="p"?32+rnd(24):rnd(64);b[from]=type.toUpperCase();
  const to=Chess.pseudo(b,from);let targets=to;
  if(type==="p")targets=[from-9,from-7].filter(j=>Math.abs(j%8-from%8)===1);
  if(!targets.length)continue;const t=targets[rnd(targets.length)];b[t]="pnbr"[rnd(4)];
  for(let n=0,tries=0;n<3&&tries<50;tries++){const j=rnd(64);if(!b[j]){const c=b.slice();c[j]="P";if(Chess.pseudo(c,from).includes(t)){c[j]="p";if(!Chess.pseudo(c,from).includes(j)){b[j]="p";n++}}}}
  if(!Chess.legal(b,from).includes(t))continue;
  return{type:"board",q:`Schlage die markierte Figur mit dem ${PIECE[type][0]}${type==="q"?" (Dame)":""}!`.replace("dem Dame (Dame)","der Dame"),b,target:t,sol:PIECE[type][0]+" auf das markierte Feld"}}}
const RULES={r:"gerade: vor, zurück und zur Seite",b:"nur diagonal",n:"in L-Form und darf springen",q:"gerade und diagonal, beliebig weit",k:"ein Feld in jede Richtung",p:"vorwärts und schlägt diagonal"};
function chessTasks(u,step){
 const nameQ=()=>{const k=mix(Object.keys(PIECE));return{type:"choice",q:"Wie heißt diese Figur?",show:piece(k[0].toUpperCase()),opts:mix(k.slice(0,4)).map(x=>({v:PIECE[x][0]})),right:PIECE[k[0]][0],sol:PIECE[k[0]][0]}};
 const ruleQ=only=>{const k=only||mix(Object.keys(RULES))[0];return{type:"choice",q:`Wie zieht diese Figur: ${PIECE[k][0]}?`,show:piece(k.toUpperCase()),opts:mix([k,...mix(Object.keys(RULES).filter(x=>x!==k)).slice(0,2)]).map(x=>({v:RULES[x]})),right:RULES[k],sol:RULES[k]}};
 if(u===0)return[nameQ(),nameQ(),nameQ(),ruleQ(),ruleQ(),capture("p"),capture("p")];
 if(u===5)return mix(MATES.slice(step*2,step*2+4).concat(MATES).filter((v,i,a)=>a.indexOf(v)===i).slice(0,4)).map(f=>({type:"board",mate:true,q:"Weiß am Zug: Setze Schachmatt!",b:Chess.parse(f),sol:"Such einen Zug, nach dem der König nicht mehr entkommt."}));
 const ks=u===1?["r"]:u===2?["b"]:u===3?["n"]:["q","k"];
 return[ruleQ(ks[0]),...Array.from({length:5},(_,i)=>capture(ks[i%ks.length]))]}

const makeTasks=(c,u,step)=>c==="math"?Array.from({length:8},()=>mathTask(u,step)):c==="chess"?chessTasks(u,step):langTasks(c,u,step);

/* ---- Oberfläche ---- */
let tab="today",L=null,shown="";
const liveStreak=()=>S.last===day()||S.last===day(-1)?S.streak:0;
const todayXp=()=>S.today===day()?S.todayXp:0;
const unitIcon=(n,s)=>n.length===1?piece(n.toUpperCase(),s+6):icon(n,s);
function path(body,c){const id=S.course,lang=!!LANG[id],done=S.done[id]||0;
 body.append(h("div",{class:"head"},h("h1",{},c.n),h("button",{class:"chip",onclick:()=>go("courses")},"Kurs wechseln")));
 if(lang){const due=dueWords(id).length;body.append(row("Vokabeln",due?due+" zum Wiederholen":words(id).length+" gesammelt",()=>{vlang=id;go("vocab")},icon("book",24),h("span",{class:"badge"+(due?" hot":"")},""+due)))}
 const unitBox=([name,ic],u)=>{const rowEl=h("div",{class:"lessons"}),count=Math.max(0,Math.min(PER,done-u*PER)),reached=done>=u*PER;
  for(let s=0;s<PER;s++){const i=u*PER+s,lock=i>done;
   rowEl.append(h("button",{class:"lesson "+(i<done?"done":i===done?"cur":"lock"),"aria-label":`${name}, Lektion ${s+1}${lock?", gesperrt":""}`,onclick:()=>lock?toast("Mach zuerst die Lektionen davor"):start(u,s,i)},lock?icon("lock",16):i<done?icon("check",18):"Start"))}
  return h("div",{class:"unit"},h("div",{class:"uh"},unitIcon(ic,24),h("div",{},name,h("small",{},count+" von "+PER+" Lektionen"))),rowEl,
   lang&&reached&&!WEB?h("div",{class:"extra"},h("button",{class:"chip",onclick:e=>moreWords(id,u,e.currentTarget)},"+20 Wörter")):null)};
 if(!lang){c.units.forEach((x,u)=>body.append(unitBox(x,u)));return}
 const current=PLAN[Math.min(PLAN.length-1,Math.floor(done/PER))],shownLevel=openLevel??current;
 for(const level of["A1","A2","B1","B2","C1"]){const idx_=PLAN.map((l,u)=>l===level?u:-1).filter(u=>u>=0),first=idx_[0]*PER,total=idx_.length*PER,got=Math.max(0,Math.min(total,done-first)),open=shownLevel===level;
  body.append(h("button",{class:"level"+(open?" open":""),"aria-expanded":String(open),onclick:()=>{openLevel=open?"":level;home()}},h("b",{},level),h("div",{class:"bar"},h("i",{style:`width:${100*got/total}%`})),h("small",{},Math.round(100*got/total)+" %")));
  if(!open)continue;
  if(first>done){let sure=false;body.append(h("button",{class:"chip skip",onclick:e=>{if(!sure){sure=true;e.currentTarget.textContent="Sicher? Alles davor gilt als geschafft";return}S.done[id]=first;save();backfill();home()}},"Ich kann das schon: ab "+level+" starten"))}
  idx_.forEach(u=>body.append(unitBox(c.units[u],u)))}}
function courses(body){const card=id=>{const c=course(id),total=c.units.length*PER;return h("button",{class:"opt"+(S.course===id?" sel":""),onclick:()=>{S.course=id;save();go("learn")}},flag(id,54),h("div",{},c.n),h("small",{},`${Math.min(S.done[id]||0,total)}/${total} Lektionen`))};
 body.append(h("h2",{},"Was willst du lernen?"),h("h3",{},"Islam"),h("button",{class:"opt islamcard",onclick:()=>go("islam")},icon("moon",36),h("div",{},"Islam lernen"),h("small",{},islamDone()+"/"+ISLAM_ALL.length+" Lektionen")),h("h3",{},"Sprachen"),h("div",{class:"courses"},...Object.keys(LANG).map(card)),h("h3",{},"Mehr"),h("div",{class:"courses"},card("math"),card("chess")))}
function profile(body){const total=Object.values(S.done).reduce((a,b)=>a+b,0);
 const toggle=(k,t,d)=>h("button",{class:"setrow",role:"switch","aria-checked":String(!!S[k]),onclick:()=>{S[k]=!S[k];save();home()}},h("span",{},t,d?h("small",{},d):null),h("span",{class:"toggle"+(S[k]?" on":"")},h("i")));
 const name=h("input",{id:"myname",maxlength:"30",placeholder:"Wie heißt du?","aria-label":"Dein Name",onchange:()=>{S.name=name.value.trim();save()}});name.value=S.name;
 const group=(title,...nodes)=>[h("h3",{},title),h("div",{class:"group"},...nodes)];
 body.append(h("h1",{style:"margin-bottom:14px"},"Profil"),
  ...group("Du",h("div",{class:"quickadd"},name),h("div",{class:"stats"},...[["flame",liveStreak(),"Tage-Serie"],["xp",S.xp,"Lern-XP"],["book",total,"Lektionen"]].map(([i,v,t])=>h("div",{},icon(i,28),""+v,h("small",{},t))))),
  ...group("Tagesziel beim Lernen",h("div",{class:"chips"},...[10,30,50,100].map(g=>h("button",{class:"opt"+(S.goal===g?" sel":""),onclick:()=>{S.goal=g;save();home()}},g+" XP")))),
  ...group("Ton und Vibration",h("div",{class:"setlist"},toggle("vib","Vibration"),toggle("sound","Töne"),h("div",{class:"wrap"},h("button",{class:"setrow",onclick:()=>{feel("party");tone([523,659,784,1047])}},h("span",{},"Ausprobieren")),hapOverlay(()=>feel("party"))))),
  ...group("Fasten",h("div",{class:"setlist"},toggle("ramadan","Ramadan-Modus immer an","Sonst erscheint er automatisch im Ramadan"))),
  ...group("Darstellung",h("div",{class:"list"},h("button",{class:"opt",onclick:()=>{go("today");editHome()}},"Startseite anpassen")),
   h("details",{class:"more"},h("summary",{},"Leiste unten höher setzen"),h("div",{class:"chips"},...[[0,"Normal"],[20,"Etwas"],[40,"Mehr"],[60,"Viel"]].map(([v,t])=>h("button",{class:"chip"+((S.lift||0)===v?" on":""),onclick:()=>{S.lift=v;save();applyLift();home()}},t))))),
  ...group("Sicherung",backupBox()),
  h("p",{class:"rom"},"Spielstand: "+cloud),...(WEB?[]:[h("claude-share",{})]))}
// Einträge als Datei sichern und wieder einlesen (auch zum Umziehen in die Offline-Version)
function backupData(){const units={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith("fuxi-unit-"))units[k]=localStorage.getItem(k)}return JSON.stringify({app:"stringo",state:S,units})}
function restoreData(text){const d=JSON.parse(text);if(d?.app!=="stringo"||!d.state)throw 0;const o=d.state;merge(o);
 for(const x of Object.values(o.items||{}))if(x?.id&&(!S.items[x.id]||x.at>S.items[x.id].at)){S.items[x.id]=x;push(x)}
 for(const[k,v]of Object.entries(d.units||{}))if(k.startsWith("fuxi-unit-"))try{localStorage.setItem(k,v)}catch(e){}
 save();return Object.values(o.items||{}).filter(x=>!x.del).length}
async function saveBackup(){if(!downloads){toast("Speichern geht in dieser Ansicht nicht");return}
 try{await downloads.save({filename:"stringo-sicherung.json",data:backupData()});S.backupAt=Date.now();save();home()}catch(e){if(e.code!=="declined")toast("Speichern hat nicht geklappt")}}
function backupBox(){const file=h("input",{type:"file",accept:".json,application/json",style:"display:none",onchange:async()=>{try{const n=restoreData(await file.files[0].text());home();toast(n+" Einträge übernommen")}catch(e){toast("Das ist keine Stringo-Sicherung")}}});
 return h("div",{class:"list"},h("p",{class:"rom"},S.backupAt?"Letzte Sicherung: "+new Date(S.backupAt).toLocaleDateString("de-DE",{day:"numeric",month:"long",year:"numeric"}):"Noch nie gesichert"),h("button",{class:"opt",onclick:saveBackup},"Einträge als Datei speichern"),
  h("button",{class:"opt",onclick:()=>file.click()},"Sicherung einlesen"),file)}
function toast(t){const e=h("div",{class:"toast",role:"status"},t);document.body.append(e);setTimeout(()=>e.remove(),1800)}

/* iPhone: ein echter Tipp auf einen (unsichtbaren) Schalter löst Haptik aus */
const isIOS=!navigator.vibrate&&/iP(hone|ad|od)|Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
function hapOverlay(fn){if(!isIOS||!S.vib)return null;const i=h("input",{type:"checkbox",switch:"",onchange:()=>fn(true)});return h("label",{class:"hap"},i)}

/* ---- Lektion ---- */
function start(u,step,index){if(LANG[S.course]&&u>=FIXED)return startGen(u,step,index);
 begin(u,step,index,makeTasks(S.course,u,step),LANG[S.course]&&u<6?fixedWords(S.course,u):[])}
function begin(u,step,index,queue,vocab){L={vocab,u,step,index,queue,hearts:5,good:0,wrong:0,combo:0,best:0,t0:Date.now(),pct:0};L.total=L.queue.length;show()}
function show(){const t=L.queue[0];app.replaceChildren();
 let value=null,checked=false,right=()=>false,happed=false;
 const body=h("div",{class:"lbody"}),foot=h("div",{class:"foot"}),btn=h("button",{class:"btn",onclick:()=>check()},"Prüfen");btn.disabled=true;
 const wrap=h("div",{class:"wrap"},btn);let over=null;
 const set=(v)=>{value=v;btn.disabled=v==null;over?.remove();over=null;
  if(v!=null&&!checked&&right()){over=hapOverlay(()=>{happed=true;check()});if(over)wrap.append(over)}};
 const fill=h("i",{style:`width:${L.pct}%`}),hearts=h("span",{class:"hearts",style:"display:flex;gap:5px;align-items:center"},icon("heart",26),""+L.hearts);
 app.append(h("div",{class:"lhead"},h("button",{onclick:home,"aria-label":"Lektion beenden"},icon("close")),h("div",{class:"bar",style:"position:relative"},fill),hearts),body,foot);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{L&&(fill.style.width=(L.pct=100*L.good/L.total)+"%")}));
 foot.append(wrap);
 body.append(h("h2",{},t.q));
 if(t.listen){body.append(h("button",{class:"say",onclick:()=>say(t.listen,t.lang.v),"aria-label":"Anhören"},icon("speaker",40)),h("button",{class:"rom",onclick:e=>{e.target.textContent=t.listen}},"Kein Ton? Wort zeigen"));say(t.listen,t.lang.v)}
 if(t.show!=null)body.append(h("div",{class:"big",dir:"auto"},t.show));
 if(t.sub)body.append(h("div",{class:"rom"},t.sub));
 if(t.speak)body.append(h("button",{class:"say",onclick:()=>say(t.speak,t.lang.v),"aria-label":"Vorlesen"},icon("speaker",28)));

 function result(ok){checked=true;over?.remove();over=null;
  if(ok){if(!happed)yes();else tone([660,880,1320]);L.good++;L.queue.shift();L.combo++;L.best=Math.max(L.best,L.combo);
    fill.style.width=(L.pct=100*L.good/L.total)+"%";burst(t.type==="choice"?body.querySelector(".opt.good"):foot.firstChild)}
  else{nope();L.wrong++;L.combo=0;L.hearts--;L.queue.push(L.queue.shift());hearts.lastChild.textContent=L.hearts}
  if(t.after&&ok)say(t.after,t.lang.v);
  foot.className="foot "+(ok?"good":"bad");
  foot.replaceChildren(h("div",{class:"fb",role:"status"},ok?"Richtig":"Nicht ganz",ok?null:h("small",{dir:"auto"},"Lösung: "+(t.type==="build"?t.answer.join(" "):t.sol))),
   h("button",{class:"btn"+(ok?"":" red"),onclick:()=>{if(L.hearts<=0)fail();else if(!L.queue.length)finish();else show()}},"Weiter"))}
 function check(){if(checked||value==null)return;const ok=right();body.querySelector(".opt.sel")?.classList.add(ok?"good":"bad");result(ok)}

 if(t.type==="choice"){right=()=>value===t.right;const box=h("div",{class:"list"});
  t.opts.forEach(o=>box.append(h("button",{class:"opt",dir:"auto",onclick:e=>{if(checked)return;box.querySelectorAll(".opt").forEach(x=>x.classList.remove("sel"));e.currentTarget.classList.add("sel");if(o.say)say(o.say,t.lang.v);set(o.v)}},o.v,o.sub?h("small",{dir:"ltr"},o.sub):null)));body.append(box)}
 if(t.type==="num"){right=()=>value===t.right;let s="";const out=h("div",{class:"opt big"},"?");
  body.append(out,h("div",{class:"pad"},...["1","2","3","4","5","6","7","8","9","C","0","⌫"].map(k=>h("button",{class:"opt",onclick:()=>{if(checked)return;s=k==="C"?"":k==="⌫"?s.slice(0,-1):(s+k).slice(0,6);out.textContent=s||"?";set(s||null)}},k))))}
 if(t.type==="build"){let used=[];right=()=>value===t.answer.join(" ");const line=h("div",{class:"line chips",dir:t.rtl?"rtl":"ltr",style:"justify-content:flex-start"}),bank=h("div",{class:"chips",dir:t.rtl?"rtl":"ltr"});
  const draw=()=>{line.replaceChildren(...used.map(i=>h("button",{class:"opt",onclick:()=>{if(checked)return;used=used.filter(x=>x!==i);draw()}},t.bank[i])));
   bank.replaceChildren(...t.bank.map((w,i)=>h("button",{class:"opt"+(used.includes(i)?" gone":""),onclick:()=>{if(checked)return;used.push(i);draw()}},w)));
   set(used.length?used.map(i=>t.bank[i]).join(" "):null)};body.append(line,bank);draw()}
 if(t.type==="match"){wrap.remove();let first=null,left=t.pairs.length;
  const tile=(p,side)=>h("button",{class:"opt",dir:"auto",onclick:e=>{const el=e.currentTarget;if(checked)return;if(side==="t")say(p.t,t.lang.v);
    if(!first||first.side===side){first?.el.classList.remove("sel");first={p,side,el};el.classList.add("sel");return}
    const a=first;first=null;a.el.classList.remove("sel");
    if(a.p===p){yes();[a.el,el].forEach(x=>x.classList.add("good","gone"));if(!--left)result(true)}
    else{nope();[a.el,el].forEach(x=>{x.classList.add("bad");setTimeout(()=>x.classList.remove("bad"),400)})}}},side==="t"?p.t:p.label);
  const A=mix(t.pairs),B=mix(t.pairs),g=h("div",{class:"grid"});A.forEach((p,i)=>g.append(tile(B[i],"de"),tile(p,"t")));body.append(g)}
 if(t.type==="board"){wrap.remove();let sel=null;const g=h("div",{class:"board"});
  const draw=(b)=>{const dots=sel==null?[]:Chess.legal(b,sel);g.replaceChildren(...b.map((p,i)=>h("button",{class:"sq"+(((i>>3)+i)%2?" d":"")+(p?Chess.white(p)?" w":" k":"")+(i===sel?" sel":"")+(dots.includes(i)||i===t.target?" dot":""),"aria-label":"abcdefgh"[i%8]+(8-(i>>3))+(p?" "+PIECE[p.toLowerCase()][0]:""),onclick:()=>{if(checked)return;
     if(Chess.white(p)){sel=i;draw(b);return}
     if(sel==null||!Chess.legal(b,sel).includes(i))return;
     const n=Chess.move(b,sel,i),ok=t.mate?Chess.mated(n,false):i===t.target;sel=null;t.target=ok?undefined:t.target;draw(n);result(ok)}},p?piece(p):"")))};
  draw(t.b);body.append(g,h("div",{class:"rom"},"Tippe auf deine weiße Figur und dann auf das Zielfeld."))}
}
function fail(){app.replaceChildren(h("div",{class:"lbody"},h("div",{class:"done"},icon("heart",56),h("h2",{},"Keine Herzen mehr"),h("div",{class:"rom"},"Versuch es gleich nochmal."))),h("div",{class:"foot list"},h("button",{class:"btn",onclick:()=>start(L.u,L.step,L.index)},"Nochmal"),h("button",{class:"opt",onclick:home},"Zurück")))}
function addXp(xp){if(!xp)return;
 if(S.last!==day()){S.streak=S.last===day(-1)?S.streak+1:1;S.last=day()}
 if(S.today!==day()){S.today=day();S.todayXp=0}
 S.todayXp+=xp;S.xp+=xp}
function finish(){const xp=10+(L.wrong?0:5);
 const firstToday=S.last!==day(),before=todayXp();addXp(xp);
 if(L.index===(S.done[S.course]||0))S.done[S.course]=L.index+1;save();yes();
 if(LANG[S.course])addWords(S.course,L.vocab);
 const acc=Math.round(100*L.total/(L.total+L.wrong)),sec=Math.round((Date.now()-L.t0)/1000),goal=before<S.goal&&S.todayXp>=S.goal;L=null;
 const xpEl=h("div",{},"+0");countUp(xpEl,xp,v=>"+"+Math.round(v));setTimeout(()=>burst(document.querySelector(".done>.ic"),true),250);
 const card=(t,v,d)=>h("div",{class:"card",style:`animation-delay:${d}s`},h("b",{},t),typeof v==="string"?h("div",{},v):v);
 app.replaceChildren(h("div",{class:"lbody"},h("div",{class:"done",style:"width:100%"},icon("check",56),h("h2",{},"Lektion geschafft"),h("div",{},acc===100?"Fehlerfrei: +5 Bonus!":"Gut gemacht!"),
   h("div",{class:"cards"},card("XP",xpEl,.1),card("Genau",acc+" %",.16),card("Zeit",Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0"),.22)),
   goal?h("div",{style:"display:flex;gap:6px;align-items:center"},icon("target",26),"Tagesziel erreicht!"):null)),
  h("div",{class:"foot"},h("button",{class:"btn",onclick:()=>firstToday?streakScreen():go("learn")},"Weiter")))}
function streakScreen(){const names=["So","Mo","Di","Mi","Do","Fr","Sa"];yes();
 const week=Array.from({length:7},(_,i)=>{const off=i-6,d=new Date();d.setDate(d.getDate()+off);const hit=-off<S.streak;return h("div",{class:hit?"hit":""},names[d.getDay()],h("i",{},hit?icon("check",18):""))});
 const flame=icon("flame",72);
 app.replaceChildren(h("div",{class:"lbody"},h("div",{class:"done"},flame,h("div",{class:"num"},""+S.streak),h("h2",{},S.streak===1?"Tag in Folge!":"Tage in Folge!"),h("div",{class:"week"},...week),h("div",{},"Lerne morgen wieder, damit die Flamme brennt."))),
  h("div",{class:"foot"},h("button",{class:"btn",onclick:()=>go("learn")},"Weiter")))}
const applyLift=()=>document.documentElement.style.setProperty("--lift",(S.lift||0)+"px");
addEventListener("DOMContentLoaded",()=>{applyLift();migrate(S.exams);delete S.exams;store();backfill();home();connect()});
