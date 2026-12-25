// Alltag: Heute, Kalender, Listen. Jeder Eintrag liegt in S.items und online als eigenes Dokument.
const add=(box,...k)=>box.append(...k.filter(Boolean));
const uid=()=>Date.now().toString(36)+rnd(1e6).toString(36);
const items=kind=>Object.values(S.items).filter(x=>x.kind===kind&&!x.del);
function put(x){x={...x,id:x.id||uid(),at:Date.now()};S.items[x.id]=x;store();push(x);return x}
const drop=x=>put({id:x.id,kind:x.kind,del:true});
const chains={};
function push(x){if(!itemsRef)return;const copy=JSON.parse(JSON.stringify(x));chains[x.id]=(chains[x.id]||Promise.resolve()).then(()=>itemsRef.doc(x.id).set(copy)).catch(()=>{cloud="Speichern online fehlgeschlagen"})}
function migrate(exams){for(const k in exams||{}){const e=exams[k],id="x"+k;if(!S.items[id]||e.at>S.items[id].at)S.items[id]={...e,id,kind:"event",type:"Klausur",place:e.room||"",at:e.at||1}}}

const daysTo=d=>Math.round((Date.parse(d)-Date.parse(day()))/864e5);
const nice=d=>new Date(d+"T12:00").toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"long"});
const until=n=>n===0?"Heute":n===1?"Morgen":n>1?"in "+n+" Tagen":n===-1?"Gestern":"vor "+-n+" Tagen";
const byTime=(a,b)=>((a.date||"9999")+(a.time||"")).localeCompare((b.date||"9999")+(b.time||""));
const TYPES={Termin:"#1cb0f6",Klausur:"#ff4b4b",Geburtstag:"#ce82ff"};
// Geburtstage wiederholen sich jedes Jahr
const endOf=e=>e.dateEnd>e.date?e.dateEnd:e.date;
const span_=e=>e.time?e.time+(e.timeEnd?"–"+e.timeEnd:"")+" Uhr":"";
const onDay=(e,d)=>(d>=e.date&&d<=endOf(e))||(e.type==="Geburtstag"&&e.date<=d&&e.date.slice(5)===d.slice(5));
function nextDate(e){const t=day();if(e.type!=="Geburtstag")return e.date<t&&endOf(e)>=t?t:e.date;if(e.date>=t)return e.date;const y=+t.slice(0,4);const d=y+e.date.slice(4);return d>=t?d:(y+1)+e.date.slice(4)}

/* ---- Formulare ---- */
const FORMS={
 event:{title:"Termin",fields:[["name","Titel","text"],["type","Art","select",Object.keys(TYPES)],["date","Beginn","date"],["time","Von (optional)","time"],["dateEnd","Ende (optional)","date"],["timeEnd","Bis (optional)","time"],["place","Ort (optional)","text"],["remind","Vorher erinnern","select",[["","Nein"],["1","1 Tag vorher"],["2","2 Tage vorher"],["3","3 Tage vorher"]]]],need:["name","date"]},
 task:{title:"Aufgabe",fields:[["name","Was ist zu tun?","text"],["date","Fällig am (optional)","date"],["time","Uhrzeit (optional)","time"],["remind","Vorher erinnern","select",[["","Nein"],["1","1 Tag vorher"],["2","2 Tage vorher"],["3","3 Tage vorher"]]]],need:["name"]},
 note:{title:"Notiz",fields:[["name","Überschrift","text"],["text","Notiz","area"]],need:["name"]},
 habit:{title:"Gewohnheit",fields:[["name","Was willst du jeden Tag tun?","text"]],need:["name"]},
 money:{title:"Ausgabe",fields:[["amount","Betrag in Euro","decimal"],["name","Wofür?","text"],["date","Datum","date"]],need:["amount","name","date"]}};
FORMS.vocab={title:"Wort",fields:[["lang","Sprache","select",Object.entries(LANG).map(([v,l])=>[v,l.n])],["t","In der Fremdsprache","text"],["de","Auf Deutsch","text"],["r","Aussprache (optional)","text"]],need:["t","de"]};
let draft=null;
function openForm(kind,x={}){document.querySelector(".sheet")?.remove();const F=FORMS[kind],old=x.id&&S.items[x.id];
 const d=draft={...x,kind};if(kind==="event"&&!d.type)d.type="Termin";if(kind==="money"){d.date=d.date||day()}
 const close=()=>{draft=null;sheet.remove()},err=h("div",{class:"err",role:"alert"});let sure=false;
 const fields=F.fields.map(([k,label,type,opts])=>{const i=type==="select"?h("select",{},...opts.map(o=>Array.isArray(o)?h("option",{value:o[0]},o[1]):h("option",{},o))):type==="area"?h("textarea",{rows:"9",maxlength:"5000"}):h("input",type==="decimal"?{type:"text",inputmode:"decimal",maxlength:"10"}:{type,maxlength:"100"});
  i.id="f-"+k;const half=["date","time","dateEnd","timeEnd"].includes(k)&&(kind==="event"||kind==="task");i.value=d[k]??"";i.oninput=i.onchange=()=>d[k]=i.value;return h("label",half?{class:"half"}:{},label,i)});
 const form=h("form",{class:"pairs",onsubmit:ev=>{ev.preventDefault();
   if(F.need.some(k=>!String(d[k]??"").trim())){err.textContent="Bitte fülle die Pflichtfelder aus.";return}
   if(kind==="money"&&!(parseFloat(String(d.amount).replace(",","."))>0)){err.textContent="Bitte einen Betrag wie 12,50 eingeben.";return}
   const entry={...d,name:(d.name??"").trim()};
   if(kind==="vocab")Object.assign(entry,{t:d.t.trim(),de:d.de.trim(),name:d.t.trim(),id:d.id||vid(d.lang,d.t.trim()),due:d.due||day(),iv:d.iv||0,reps:d.reps||0,ease:d.ease||2.5});
   if(kind==="event"&&entry.dateEnd&&(entry.dateEnd<entry.date||(entry.dateEnd===entry.date&&entry.time&&entry.timeEnd&&entry.timeEnd<entry.time))){err.textContent="Das Ende liegt vor dem Beginn.";return}
   if(kind==="event"&&!entry.dateEnd&&entry.time&&entry.timeEnd&&entry.timeEnd<entry.time){err.textContent="Das Ende liegt vor dem Beginn.";return}
   const saved=put(entry);close();yes();burst(document.querySelector(".nav .on"));home();if(+saved.remind&&saved.date&&(!old||old.remind!==saved.remind||old.date!==saved.date||old.time!==saved.time))offerPhone(saved)}},
  h("h2",{},(old?"Bearbeiten: ":"Neu: ")+F.title),...fields,err,h("button",{class:"btn",type:"submit"},"Speichern"),
  old&&(kind==="event"||(kind==="task"&&d.date))?icsButton(d,err):null,
  old?h("button",{class:"opt",type:"button",onclick:ev=>{if(!sure){sure=true;ev.target.textContent="Wirklich löschen?";return}drop(old);close();home()}},"Löschen"):null,
  h("button",{class:"opt",type:"button",onclick:close},"Abbrechen"));
 const sheet=h("div",{class:"sheet"},form);document.body.append(sheet)}

/* ---- Handy-Kalender: .ics mit Alarm, damit das Handy auch bei geschlossener App erinnert ---- */
let downloads=null;(async()=>{try{downloads=await window.claude?.use?.("downloads")}catch(e){}})();
function offerPhone(x){const err=h("div",{class:"err",role:"alert"}),close=()=>sheet.remove();
 const sheet=h("div",{class:"sheet"},h("form",{onsubmit:e=>e.preventDefault()},h("h2",{},"Nachricht aufs Handy?"),h("p",{class:"rom",style:"text-align:left"},"Füge den Eintrag deinem Handy-Kalender hinzu. Dann meldet sich dein Handy "+x.remind+(x.remind==="1"?" Tag":" Tage")+" vorher, auch wenn Stringo zu ist."),err,icsButton(x,err),h("button",{class:"opt",type:"button",onclick:close},"Fertig")));
 document.body.append(sheet)}
function ics(e){const esc=s=>String(s||"").replace(/[\\;,]/g,"\\$&").replace(/\r?\n/g,"\\n"),d=e.date.replace(/-/g,""),t=e.time?e.time.replace(":","")+"00":"";
 const alarm=tr=>["BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+esc(e.name),"TRIGGER:"+tr,"END:VALARM"];
 const endD=(e.dateEnd>e.date?e.dateEnd:e.date),next=new Date(Date.parse(endD)+864e5).toISOString().slice(0,10).replace(/-/g,""),n=+e.remind||(e.type==="Klausur"?1:0);
 const end=t?(e.timeEnd||e.dateEnd>e.date?"DTEND:"+endD.replace(/-/g,"")+"T"+(e.timeEnd||e.time).replace(":","")+"00":"DURATION:PT1H"):"DTEND;VALUE=DATE:"+next;
 return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Stringo//DE","BEGIN:VEVENT","UID:"+(e.id||uid())+"@fuxi","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),
  t?"DTSTART:"+d+"T"+t:"DTSTART;VALUE=DATE:"+d,end,e.type==="Geburtstag"?"RRULE:FREQ=YEARLY":null,"SUMMARY:"+esc(e.name),e.place?"LOCATION:"+esc(e.place):null,
  ...alarm(t?"-PT30M":"PT9H"),...(n?alarm(t?"-P"+n+"D":"-PT"+(24*n-9)+"H"):[]),"END:VEVENT","END:VCALENDAR"].filter(Boolean).join("\r\n")}
function icsButton(d,err){return h("button",{class:"opt",type:"button",onclick:async()=>{if(!d.date)return;
  if(!downloads){err.textContent="Export ist in dieser Ansicht nicht möglich.";return}
  try{await downloads.save({filename:"stringo-erinnerung.ics",data:ics(d)})}catch(e){if(e.code!=="declined")err.textContent="Export hat nicht geklappt."}}},"In Handy-Kalender (mit Alarm)")}

/* ---- Bausteine ---- */
const empty=t=>h("p",{class:"rom",style:"padding:14px 0"},t);
function row(main,sub,onTap,left,right){return h("div",{class:"row"},left,h("button",{class:"main",onclick:onTap},h("div",{},main),sub?h("small",{},sub):null),right)}
const tick=(on,label,fn)=>h("button",{class:"tick"+(on?" on":""),role:"checkbox","aria-checked":String(!!on),"aria-label":label,onclick:e=>{if(on){fn();home()}else checkOff(e.currentTarget,fn,allDone)}},on?icon("check",18):"");
function allDone(){const t=day(),habits=items("habit"),tasks=items("task").filter(x=>x.date===t),all=habits.length+tasks.length;
 if(all>1&&habits.every(x=>x.days?.[t])&&tasks.every(x=>x.done))celebrate("Alles für heute geschafft")}
const taskRow=t=>row(t.name,t.date?until(daysTo(t.date))+" · "+nice(t.date)+(t.time?" "+t.time:""):null,()=>openForm("task",t),tick(t.done,t.name,()=>put({...t,done:!t.done})));
const eventRow=(e,d=nextDate(e))=>row(e.name,[until(daysTo(d)),nice(d)+(endOf(e)>e.date?" bis "+nice(endOf(e)):""),span_(e),e.place].filter(Boolean).join(" · "),()=>openForm("event",e),h("i",{class:"dot",style:"background:"+TYPES[e.type||"Termin"]}));
function habitStreak(x){let n=0;for(let o=x.days?.[day()]?0:-1;x.days?.[day(o)];o--)n++;return n}
const habitRow=x=>habitClass(row(x.name,habitStreak(x)+(habitStreak(x)===1?" Tag":" Tage")+" in Folge",()=>openForm("habit",x),tick(x.days?.[day()],x.name,()=>{const days={...x.days};days[day()]?delete days[day()]:days[day()]=1;put({...x,days})}),icon("flame")));
const habitClass=r=>(r.classList.add("habit"),r);
const addBtn=(label,fn)=>h("button",{class:"btn",style:"margin:12px 0",onclick:fn},"+ "+label);

/* ---- Heute ---- */
function progress(t){const habits=items("habit"),tasks=items("task").filter(x=>x.date===t);
 const total=habits.length+tasks.length,done=habits.filter(x=>x.days?.[t]).length+tasks.filter(x=>x.done).length;
 if(!total)return null;
 return h("div",{class:"progress"},ring(done,total),h("div",{},h("b",{},done===total?"Alles geschafft":done+" von "+total+" erledigt"),h("small",{},done===total?"Starker Tag.":"Dein Tag bisher")))}
const sec=(id,...nodes)=>nodes.filter(Boolean).map(n=>(n.dataset.s=id,n));
function today(body){const t=day(),hour=new Date().getHours();
 const events=items("event"),exam=events.filter(e=>e.type==="Klausur"&&e.date>=t).sort(byTime)[0];
 const todays=events.filter(e=>onDay(e,t)).sort(byTime),soon=events.filter(e=>{const n=daysTo(nextDate(e));return n>0&&n<=7}).sort((a,b)=>(nextDate(a)).localeCompare(nextDate(b)));
 const due=items("task").filter(x=>x.date&&x.date<=t&&(!x.done||new Date(x.at).toLocaleDateString("sv")===t)).sort(byTime),habits=items("habit"),shop=items("shop").filter(x=>!x.done).length;
 const early=events.concat(items("task").filter(x=>!x.done)).filter(e=>e.date&&+e.remind&&daysTo(e.date)>0&&daysTo(e.date)<=+e.remind).sort(byTime);
 const quick=(ic,label,fn)=>h("button",{class:"quick",onclick:fn},icon(ic,30),h("small",{},label));
 add(body,h("div",{class:"head"},h("div",{},h("div",{class:"rom",style:"text-align:left"},new Date().toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"})),h("h1",{},(hour<11?"Guten Morgen":hour<18?"Hallo":"Guten Abend")+(S.name?", "+S.name:""))),h("button",{class:"avatar","aria-label":"Profil und Einstellungen",onclick:()=>go("me")},frameEl(levelOf(S.life||0),"mini"))),
  ...sec("quick",h("div",{class:"quicks"},quick("calendar","Termin",()=>openForm("event",{date:t})),quick("bell","Aufgabe",()=>openForm("task",{date:t})),quick("cart","Einkauf",()=>{list="shop";go("lists")}),quick("note","Notiz",()=>openForm("note")))),
  ...sec("timer",...timers.map(timerCard)),
  ...sec("hadith",hadithCard("home")),
  ...sec("progress",progress(t)),
  ...sec("prayer",S.city?(n=>row("Nächstes Gebet: "+n.name,n.time+" · in "+n.in,()=>go("pray"),icon("moon",24)))(nextPrayer()):null),
  ...sec("exam",exam?h("div",{class:"hero"},h("small",{},"Nächste Klausur"),h("div",{},exam.name),h("b",{},until(daysTo(exam.date)))):null),
  ...sec("remind",early.length?h("h3",{},"Erinnerung"):null,...early.map(e=>{const r=row(e.name,until(daysTo(e.date))+" · "+nice(e.date)+(e.time?" · "+e.time:""),()=>openForm(e.kind,e),icon("bell",24));r.classList.add("soon");return r})),
  ...sec("today",h("h3",{},"Heute"),...(todays.length+due.length?[...todays.map(e=>eventRow(e,t)),...due.map(taskRow)]:[empty("Heute steht nichts an.")])),
  ...sec("habits",h("h3",{},"Gewohnheiten"),...(habits.length?habits.map(habitRow):[addBtn("Erste Gewohnheit",()=>openForm("habit"))])),
  ...sec("week",soon.length?h("h3",{},"Nächste 7 Tage"):null,...soon.map(e=>eventRow(e))),
  ...sec("more",shop||dueWords().length?h("h3",{},"Außerdem"):null,dueWords().length?row("Vokabeln wiederholen",dueWords().length+" fällig",()=>{vlang="";go("vocab")},icon("book",24)):null,shop?row("Einkaufsliste",shop+" offen",()=>{list="shop";go("lists")},icon("cart",28)):null))}

/* ---- Kalender ---- */
let month=null,picked=null;
function calendar(body){if(!month)month=day().slice(0,7);
 const[y,m]=month.split("-").map(Number),first=(new Date(y,m-1,1).getDay()+6)%7,len=new Date(y,m,0).getDate(),events=items("event"),tasks=items("task").filter(x=>x.date&&!x.done);
 const step=d=>{month=new Date(y,m-1+d,1).toLocaleDateString("sv").slice(0,7);picked=null;home()};
 const cal=h("div",{class:"cal"},...["Mo","Di","Mi","Do","Fr","Sa","So"].map(d=>h("small",{},d)),...Array.from({length:first},()=>h("span")),
  ...Array.from({length:len},(_,i)=>{const d=month+"-"+String(i+1).padStart(2,"0"),dots=events.filter(e=>onDay(e,d)).map(e=>TYPES[e.type]).concat(tasks.filter(x=>x.date===d).map(()=>"#ffc800"));
   return h("button",{class:(d===day()?"today ":"")+(d===picked?"sel":""),"aria-label":nice(d)+(dots.length?", "+dots.length+" Einträge":""),onclick:()=>{picked=d===picked?null:d;home()}},""+(i+1),h("span",{class:"dots"},...[...new Set(dots)].map(c=>h("i",{style:"background:"+c}))))}));
 add(body,h("div",{class:"mhead"},h("button",{onclick:()=>step(-1),"aria-label":"Voriger Monat"},"‹"),h("div",{},new Date(y,m-1,1).toLocaleDateString("de-DE",{month:"long",year:"numeric"})),h("button",{onclick:()=>step(1),"aria-label":"Nächster Monat"},"›")),cal,
  addBtn("Termin eintragen",()=>openForm("event",{date:picked||day()})));
 if(picked){const a=events.filter(e=>onDay(e,picked)).sort(byTime),b=tasks.filter(x=>x.date===picked);
  add(body,h("h3",{},nice(picked)),...(a.length+b.length?[...a.map(e=>eventRow(e,picked)),...b.map(taskRow)]:[empty("Nichts eingetragen.")]))}
 else{const a=events.filter(e=>nextDate(e)>=day()).sort((a,b)=>(nextDate(a)+(a.time||"")).localeCompare(nextDate(b)+(b.time||"")));
  add(body,h("h3",{},"Anstehend"),...(a.length?a.map(e=>eventRow(e)):[empty("Noch keine Termine.")]))}}

/* ---- Listen ---- */
let list="cal",shopText="";
const LISTS=[["cal","calendar","Kalender"],["task","bell","Aufgaben"],["habit","flame","Routinen"],["timer","clock","Timer"],["shop","cart","Einkauf"],["note","note","Notizen"],["money","euro","Geld"]];
function lists(body){
 add(body,h("h1",{style:"margin-bottom:12px"},"Planer"),h("div",{class:"seg"},...LISTS.map(([id,ic,t])=>h("button",{class:list===id?"on":"",onclick:()=>{list=id;home()}},icon(ic,18),t))));
 if(list==="cal"){calendar(body);return}
 const all=items(list);
 if(list==="task"){const open=all.filter(x=>!x.done).sort(byTime),done=all.filter(x=>x.done);
  add(body,addBtn("Aufgabe",()=>openForm("task")),...(open.length?open.map(taskRow):[empty("Alles erledigt.")]),done.length?h("h3",{},"Erledigt"):null,...done.map(taskRow))}
 if(list==="shop"){const input=h("input",{id:"shop-in",placeholder:"z. B. Milch",maxlength:"80","aria-label":"Artikel",enterkeyhint:"done",oninput:()=>shopText=input.value});input.value=shopText;
  const done=all.filter(x=>x.done);
  const shopRow=x=>row(x.name,null,()=>{put({...x,done:!x.done});home()},tick(x.done,x.name,()=>put({...x,done:!x.done})),h("button",{class:"x","aria-label":x.name+" entfernen",onclick:e=>{e.currentTarget.closest(".row").classList.add("leaving");setTimeout(()=>{drop(x);home()},230)}},icon("close",16)));
  add(body,h("form",{class:"quickadd",onsubmit:e=>{e.preventDefault();const n=shopText.trim();if(!n)return;put({kind:"shop",name:n});shopText="";home();$("#shop-in").focus()}},input,h("button",{class:"btn",type:"submit","aria-label":"Hinzufügen"},"+")),
   ...(all.length?all.filter(x=>!x.done).map(shopRow):[empty("Deine Einkaufsliste ist leer.")]),done.length?h("h3",{},"Im Wagen"):null,...done.map(shopRow),done.length?h("button",{class:"opt",onclick:()=>{done.forEach(drop);home()}},"Erledigte entfernen"):null)}
 if(list==="note")add(body,addBtn("Notiz",()=>openForm("note")),...(all.length?all.sort((a,b)=>b.at-a.at).map(n=>h("button",{class:"note",onclick:()=>openForm("note",n)},h("b",{},n.name),h("div",{},(n.text||"").slice(0,140)))):[empty("Noch keine Notizen.")]));
 if(list==="habit")add(body,addBtn("Gewohnheit",()=>openForm("habit")),...(all.length?all.map(habitRow):[empty("Zum Beispiel: Wasser trinken, Sport, Lesen.")]));
 if(list==="money")money(body,all);
 if(list==="timer")timerView(body)}

/* ---- Ausgaben: jeder Monat fängt bei 0 an, alte Monate bleiben erhalten ---- */
let moneyMonth=null;
function money(body,all){const now=day().slice(0,7),sel=moneyMonth||now;
 const val=x=>parseFloat(String(x.amount).replace(",","."))||0,eur=n=>n.toLocaleString("de-DE",{style:"currency",currency:"EUR"});
 const label=m=>new Date(m+"-15T12:00").toLocaleDateString("de-DE",{month:"long",year:"numeric"});
 const sums={[now]:0};for(const x of all){const m=x.date.slice(0,7);sums[m]=(sums[m]||0)+val(x)}
 const months=Object.keys(sums).sort().reverse(),max=Math.max(...Object.values(sums),1),shownList=all.filter(x=>x.date.startsWith(sel)).sort((a,b)=>b.date.localeCompare(a.date));
 add(body,h("div",{class:"hero"},h("small",{},sel===now?"Ausgaben diesen Monat":"Ausgaben im "+label(sel)),h("b",{},eur(sums[sel]||0))),
  addBtn("Ausgabe",()=>openForm("money")),
  ...(shownList.length?shownList.map(x=>row(x.name,nice(x.date),()=>openForm("money",x),icon("euro",24),h("b",{},eur(val(x))))):[empty(sel===now?"Diesen Monat noch keine Ausgaben.":"Keine Ausgaben in diesem Monat.")]),
  h("h3",{},"Monate"),h("div",{class:"months"},...months.map(m=>h("button",{class:m===sel?"on":"",onclick:()=>{moneyMonth=m===now?null:m;home()}},h("span",{},label(m)),h("b",{},eur(sums[m])),h("i",{style:`--w:${100*sums[m]/max}%`})))))}

/* ---- Erinnerung, solange die App offen ist ---- */
const rung=new Set();
setInterval(()=>{const d=day(),now=new Date().toTimeString().slice(0,5);
 for(const x of items("task").concat(items("event")))if(!x.done&&x.time&&onDay(x,d)&&x.time===now&&!rung.has(x.id)){rung.add(x.id);yes();toast("Erinnerung: "+x.name)}},15000);
window.claude?.hot?.snapshot(()=>({draft,tab,list,shopText}));
function restore(d){if(!d?.tab||!TABS.some(t=>t[0]===d.tab))return;list=d.list;shopText=d.shopText;tab=d.tab;home();if(d.draft)openForm(d.draft.kind,d.draft)}
addEventListener("DOMContentLoaded",()=>window.claude?.hot?.ready?window.claude.hot.ready(restore):restore(window.claude?.hot?.data));
