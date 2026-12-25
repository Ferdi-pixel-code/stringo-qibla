// Statistik im Profil: Gebete, Dhikr, Fasten, Routinen, Aufgaben, Lernen, Geld.
let statRange=7; // Tage; 0 = gesamt
const RANGES=[[7,"7 Tage"],[30,"30 Tage"],[0,"Gesamt"]];
const inRange=d=>d<=day()&&(!statRange||d>=day(1-statRange));
const sum=a=>a.reduce((n,x)=>n+x,0);
const num=n=>n.toLocaleString("de-DE");
const dates_=(from,to)=>{const a=[];for(let d=from;d<=to;d=nextDay(d))a.push(d);return a};
// aktuelle Serie: zählt rückwärts, der heutige Tag darf noch offen sein
function streakNow(hit){let n=0;for(let o=hit(day())?0:-1;hit(day(o));o--)n++;return n}

/* Lern-XP pro Tag mitschreiben (vorher gab es nur die Summe) */
function xpLog(){if(!S.xplog)S.xplog=S.today&&S.todayXp?{[S.today]:S.todayXp}:{};return S.xplog}
const plainAddXp=addXp;
addXp=xp=>{if(!xp)return;const log=xpLog();plainAddXp(xp);log[day()]=(log[day()]||0)+xp};
const mergeStats=merge;
merge=o=>{mergeStats(o);if(!o?.xplog)return;const log=xpLog();for(const d in o.xplog)log[d]=Math.max(log[d]||0,o.xplog[d])};

/* ---- Bausteine ---- */
const tiles=list=>h("div",{class:"stats"},...list.map(([v,t])=>h("div",{},""+v,h("small",{},t))));
const meter=(name,part,whole,label)=>h("div",{class:"pstat"},h("span",{},name),h("div",{class:"bar"},h("i",{style:`width:${whole?Math.min(100,100*part/whole):0}%`})),h("small",{},label));
// Säulen für die letzten 7 Tage, jeder Wert steht über seiner Säule
function weekChart(title,value,max){const days=Array.from({length:7},(_,i)=>day(i-6)),vals=days.map(value),top=max||Math.max(1,...vals);
 const short=d=>new Date(d+"T12:00").toLocaleDateString("de-DE",{weekday:"short"}).slice(0,2);
 return h("figure",{class:"week7","aria-label":title+": "+days.map((d,i)=>short(d)+" "+vals[i]).join(", ")},h("figcaption",{},title),
  h("div",{},...days.map((d,i)=>h("span",{class:d===day()?"now":""},h("b",{},num(vals[i])),h("em",{},h("i",{style:`height:${100*Math.min(vals[i],top)/top}%`})),h("small",{},short(d))))))}

/* ---- Bereiche ---- */
function prayerPart(){const done=d=>S.items["pr-"+d]?.done||{},count=d=>five.filter(([k])=>done(d)[k]).length;
 const all=records("prayer").filter(r=>five.some(([k])=>r.done?.[k])).map(dayOf);
 if(!all.length)return[h("p",{class:"rom"},"Hake auf der Gebetsseite dein erstes Gebet ab, dann beginnt die Zählung.")];
 const days=dates_(all[0],day()).filter(inRange),total=sum(days.map(count)),full=all.filter(d=>count(d)===5);
 return[tiles([[days.length?Math.round(100*total/(days.length*5))+" %":"–","geschafft"],[num(total),"Gebete"],[num(days.filter(d=>count(d)===5).length),"volle Tage"],
   [streakNow(d=>count(d)===5),"Tage-Serie (alle 5)"],[longest(full),"beste Serie"],[num(sum(all.map(count))),"Gebete insgesamt"]]),
  weekChart("Gebete der letzten 7 Tage",count,5),
  ...five.map(([k,name])=>{const n=days.filter(d=>done(d)[k]).length;return meter(name,n,days.length,n+"/"+days.length)}),
  h("button",{class:"chip",onclick:()=>{prayView="stats";go("pray")}},"Gebetskalender öffnen")]}

function dhikrPart(){const s=dhikrState(),onDay_=d=>sum(Object.values(s.log[d]||{})),days=Object.keys(s.log).filter(d=>onDay_(d)>0);
 const chosen=days.filter(inRange),total=statRange?sum(chosen.map(onDay_)):s.total;
 const each=DHIKR.map((_,i)=>sum(chosen.map(d=>s.log[d][i]||0))),most=Math.max(1,...each);
 return[tiles([[num(onDay_(day())),"heute"],[num(total),statRange?"im Zeitraum":"insgesamt"],[num(chosen.length?Math.round(sum(chosen.map(onDay_))/chosen.length):0),"Schnitt pro aktivem Tag"],
   [streakNow(d=>onDay_(d)>0),"Tage-Serie"],[longest(days),"beste Serie"],[num(Math.max(0,...days.map(onDay_))),"bester Tag"]]),
  weekChart("Dhikr der letzten 7 Tage",onDay_),
  ...DHIKR.map(([name],i)=>meter(name,each[i],most,num(each[i]))),
  h("p",{class:"rom stnote"},"Einzelne Tage und Dhikr-Arten werden erst seit dieser Statistik mitgeschrieben. „Insgesamt“ enthält auch alles davor.")]}

function fastPart(){const fasted=records("fast").filter(r=>r.done).map(dayOf),ram=fasted.filter(d=>fastKind(d)?.[0]==="ramadan").length;
 return[tiles([[fasted.filter(inRange).length,statRange?"im Zeitraum":"Fastentage"],[ram,"davon Ramadan (gesamt)"],[longest(fasted),"beste Serie"]])]}

function habitPart(){const habits=items("habit");if(!habits.length)return[h("p",{class:"rom"},"Noch keine Gewohnheiten angelegt.")];
 return habits.map(x=>{const hit=Object.keys(x.days||{}).filter(d=>x.days[d]).sort(),days=hit.length?dates_(hit[0],day()).filter(inRange):[],n=days.filter(d=>x.days[d]).length,now=habitStreak(x);
  return h("div",{class:"sthabit"},h("b",{},x.name),h("small",{},"Serie "+now+" · beste "+longest(hit)+" · "+num(hit.length)+" mal insgesamt"),
   h("div",{class:"stline"},h("div",{class:"bar"},h("i",{style:`width:${days.length?100*n/days.length:0}%`})),h("small",{},days.length?Math.round(100*n/days.length)+" %":"–")))})}

function taskPart(){const tasks=items("task"),done=Math.max(S.cnt?.task||0,tasks.filter(x=>x.done).length),badges=badgeData();
 return[tiles([[num(done),"Aufgaben erledigt"],[tasks.filter(x=>!x.done).length,"Aufgaben offen"],[items("shop").filter(x=>!x.done).length,"Einkäufe offen"],
   [items("event").filter(e=>nextDate(e)>=day()).length,"Termine anstehend"],[items("note").length,"Notizen"],[badges.filter(b=>b.have>=b.need).length+"/"+badges.length,"Abzeichen"]])]}

function learnPart(){const log=xpLog(),days=Object.keys(log).filter(d=>log[d]>0),all=words(),lessons=sum(Object.values(S.done)),
 courses=[...Object.keys(LANG),"math","chess"].filter(id=>S.done[id]);
 return[tiles([[num(statRange?sum(days.filter(inRange).map(d=>log[d])):S.xp),statRange?"XP im Zeitraum":"Lern-XP"],[liveStreak(),"Tage-Serie"],[lessons,"Lektionen"],
   [num(all.length),"Vokabeln"],[num(all.filter(w=>w.reps>0).length),"davon geübt"],[islamDone()+"/"+ISLAM_ALL.length,"Islam-Lektionen"]]),
  weekChart("Lern-XP der letzten 7 Tage",d=>log[d]||0),
  ...courses.map(id=>{const c=course(id),total=c.units.length*PER,n=Math.min(S.done[id],total);return meter(c.n,n,total,n+"/"+total)})]}

function moneyPart(){const val=x=>parseFloat(String(x.amount).replace(",","."))||0,eur=n=>n.toLocaleString("de-DE",{style:"currency",currency:"EUR"}),all=items("money");
 const months=new Set(all.map(x=>x.date.slice(0,7))).size;
 return[tiles([[eur(sum(all.filter(x=>inRange(x.date)).map(val))),statRange?"im Zeitraum":"insgesamt"],[eur(sum(all.filter(x=>x.date.startsWith(day().slice(0,7))).map(val))),"diesen Monat"],[eur(months?sum(all.map(val))/months:0),"Schnitt pro Monat"]])]}

function statsView(){const life=S.life||0,part=(title,nodes)=>[h("h3",{},title),...nodes];
 const box=h("div",{class:"statview"});
 add(box,h("div",{class:"chips"},...RANGES.map(([v,t])=>h("button",{class:"chip"+(statRange===v?" on":""),onclick:()=>{statRange=v;home()}},t))),
  ...part("Überblick",[tiles([[levelOf(life),"Level"],[num(life),"Level-XP"],[fireDays(),"Flammen-Serie"]])]),
  ...part("Gebete",prayerPart()),...part("Dhikr",dhikrPart()),...part("Fasten",fastPart()),...part("Gewohnheiten",habitPart()),
  ...part("Aufgaben und Planer",taskPart()),...part("Lernen",learnPart()),...part("Ausgaben",moneyPart()));
 return box}
