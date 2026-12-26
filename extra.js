// Abzeichen, Serien-Flamme, Gebets-Statistik, Dhikr-Zähler, Ramadan-Modus.
const five=PRAYERS.filter(p=>p[0]!=="sunrise");
const records=kind=>items(kind).sort((a,b)=>a.id.localeCompare(b.id));
const dayOf=r=>r.id.slice(3);
const nextDay=d=>new Date(Date.parse(d)+864e5).toISOString().slice(0,10);
// längste Folge aufeinanderfolgender Tage
function longest(dates){let best=0,n=0,prev="";for(const d of [...new Set(dates)].sort()){n=prev&&nextDay(prev)===d?n+1:1;prev=d;best=Math.max(best,n)}return best}

/* ---- Serien-Flamme ---- */
const fireDays=()=>S.fire&&(S.fire.last===day()||S.fire.last===day(-1))?S.fire.n:0;
const FLAMES=[[0,"#5b606d","#3a3f49"],[1,"#ffb347","#ff6a00"],[3,"#ffd166","#ff5400"],[7,"#ffe066","#ff2d55"],[14,"#ff9ee5","#b5179e"],[30,"#9ad1ff","#3a0ca3"],[100,"#aaffe0","#00a878"],[365,"#ffffff","#ffd000"]];
function flameEl(size){const n=fireDays();let t=0;while(t+1<FLAMES.length&&n>=FLAMES[t+1][0])t++;const[,a,b]=FLAMES[t],px=Math.round(size*(.7+t*.07)),id="fl"+rnd(1e9);
 const el=h("div",{class:"flame"+(n?" lit":""),style:`--glow:${a};--g:${t*3}px`,"aria-label":"Serie "+n+" Tage"});
 el.innerHTML=`<svg viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path fill="url(#${id})" d="M13 1c1 4-1 5.500-3 8-1 1.300-2 2.500-2 4-1.200-.6-1.800-1.800-2-3-1.500 1.700-2.500 4-2.500 6 0 4 3.800 7 8.500 7s8.500-3 8.500-7.500c0-6.500-6-9-7.500-14.5z"/>${n?'<path fill="#fff7d6" opacity=".85" d="M12.300 13c.3 2-2.800 3-2.800 5.700 0 1.600 1.200 2.800 2.800 2.800s2.900-1.200 2.900-2.900c0-2.600-2.400-3.400-2.900-5.600z"/>':""}</svg>`;
 el.append(h("b",{},""+n));return el}

/* ---- Abzeichen ---- */
function badgeData(){const prayers=records("prayer"),done=r=>five.filter(([k])=>r.done?.[k]).length,full=prayers.filter(r=>done(r)===5).map(dayOf),
 count=prayers.reduce((n,r)=>n+done(r),0),row_=longest(full),habit=Math.max(0,...items("habit").map(x=>longest(Object.keys(x.days||{}).filter(d=>x.days[d])))),
 tasks=Math.max(S.cnt?.task||0,items("task").filter(x=>x.done).length),dh=S.dhikr?.total||0,fire=Math.max(S.fire?.best||0,0),fast=records("fast").filter(r=>r.done).length;
 return[["moon","Erstes Gebet","1 Gebet abgehakt",count,1],["moon","Voller Tag","Alle 5 Gebete an einem Tag",full.length,1],["moon","Standhaft","7 Tage in Folge alle 5 Gebete",row_,7],["moon","Unerschütterlich","30 Tage in Folge alle 5 Gebete",row_,30],["moon","1000 Gebete","1000 Gebete abgehakt",count,1000],
  ["check","Losgelegt","1 Aufgabe erledigt",tasks,1],["check","Fleißig","25 Aufgaben erledigt",tasks,25],["check","Macher","100 Aufgaben erledigt",tasks,100],["check","Maschine","500 Aufgaben erledigt",tasks,500],
  ["bell","Eine Woche dran","Eine Routine 7 Tage in Folge",habit,7],["bell","Gewohnheitstier","Eine Routine 30 Tage in Folge",habit,30],["bell","Eiserner Wille","Eine Routine 100 Tage in Folge",habit,100],
  ["flame","Funke","7 Tage in Folge etwas geschafft",fire,7],["flame","Feuer","30 Tage in Folge etwas geschafft",fire,30],["flame","Ewige Flamme","365 Tage in Folge etwas geschafft",fire,365],
  ["xp","Dhikr 1000","1000 mal Dhikr",dh,1000],["xp","Dhikr 10.000","10.000 mal Dhikr",dh,10000],
  ["badge","Fastenbeginn","1 Tag gefastet",fast,1],["badge","Ramadan geschafft","29 Tage gefastet",fast,29]].map(([ic,name,text,have,need])=>({ic,name,text,have:Math.min(have,need),need}))}
function badgeList(){const all=badgeData(),got=all.filter(b=>b.have>=b.need).length;
 return h("div",{},h("p",{class:"rom",style:"margin-bottom:12px"},got+" von "+all.length+" freigeschaltet"),h("div",{class:"badges"},...all.map(b=>h("div",{class:"medal"+(b.have>=b.need?" won_":"")},h("i",{},icon(b.ic,28)),h("b",{},b.name),h("small",{},b.text),
   b.have>=b.need?h("em",{},"Geschafft"):h("div",{class:"bar"},h("i",{style:`width:${100*b.have/b.need}%`}))))))}
function checkBadges(){const names=badgeData().filter(b=>b.have>=b.need).map(b=>b.name);if(!S.badges){S.badges=names;store();return}
 const fresh=names.filter(n=>!S.badges.includes(n));if(!fresh.length)return;S.badges=[...S.badges,...fresh];save();
 const show=()=>celebrate("Abzeichen: "+fresh[0]);setTimeout(()=>document.querySelector(".party")?setTimeout(show,2000):show(),500)}
const putBefore=put;
put=x=>{const saved=putBefore(x);if(["task","habit","prayer","fast"].includes(x.kind))checkBadges();return saved};

/* ---- Gebets-Statistik ---- */
let statMonth=null,statDay=null;
// Islamisches Datum (Umm al-Qura) und was es fürs Fasten bedeutet
function fastKind(d){try{const p=Object.fromEntries(new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{day:"numeric",month:"numeric",timeZone:"UTC"}).formatToParts(new Date(d+"T12:00Z")).map(x=>[x.type,parseInt(x.value)]));
  if(p.month===9)return["ramadan","Ramadan, Tag "+p.day];
  if(p.month===10&&p.day===1)return["eid","Eid al-Fitr, kein Fasten"];
  if(p.month===12&&p.day>=10&&p.day<=13)return["eid",p.day===10?"Eid al-Adha, kein Fasten":"Tashriq-Tag, kein Fasten"];
  if(p.month===12&&p.day===9)return["sunnah","Tag von Arafah, empfohlen"];
  if(p.month===1&&p.day===10)return["sunnah","Ashura, empfohlen"];
  if(p.day>=13&&p.day<=15)return["sunnah","Weißer Tag, empfohlen"]}catch(e){}
 return null}
function nextRamadan(){let d=day();for(let i=0;i<400;i++,d=nextDay(d))if(fastKind(d)?.[0]==="ramadan")return d;return null}
function dayInfo(d){const k=fastKind(d),fasted=S.items["fa-"+d]?.done,n=five.filter(([p])=>S.items["pr-"+d]?.done?.[p]).length,t=S.city?timesFor(d):null;
 return h("div",{class:"dayinfo"},h("b",{},new Date(d+"T12:00").toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"})),
  h("span",{},k?k[1]:"Kein besonderer Fastentag"),t?h("span",{},k?.[0]==="eid"?"":"Sahur bis "+t.fajr+" · Iftar "+t.maghrib):h("span",{},"Stell deinen Standort ein, um die Zeiten zu sehen."),
  d<=day()?h("small",{},n+" von 5 Gebeten"+(fasted?" · gefastet":"")):null)}
function prayerStats(){if(!statMonth)statMonth=day().slice(0,7);
 const[y,m]=statMonth.split("-").map(Number),len=new Date(y,m,0).getDate(),recs=records("prayer"),first=recs.find(r=>five.some(([k])=>r.done?.[k])),start=first?dayOf(first):day();
 const dates=Array.from({length:len},(_,i)=>statMonth+"-"+String(i+1).padStart(2,"0")),counted=dates.filter(d=>d>=start&&d<=day()),done=d=>S.items["pr-"+d]?.done||{};
 const total=counted.reduce((n,d)=>n+five.filter(([k])=>done(d)[k]).length,0),possible=counted.length*5,pct=possible?Math.round(100*total/possible):0;
 const step=d=>{statMonth=new Date(y,m-1+d,1).toLocaleDateString("sv").slice(0,7);statDay=null;home()},lead=(new Date(y,m-1,1).getDay()+6)%7;
 return h("div",{},h("div",{class:"mhead"},h("button",{onclick:()=>step(-1),"aria-label":"Voriger Monat"},"‹"),h("div",{},new Date(y,m-1,1).toLocaleDateString("de-DE",{month:"long",year:"numeric"})),h("button",{onclick:()=>step(1),"aria-label":"Nächster Monat"},"›")),
  h("div",{class:"hero"},h("small",{},"Geschafft"),h("b",{},possible?pct+" %":"–"),h("small",{},total+" von "+possible+" Gebeten")),
  h("div",{class:"cal stat"},...["Mo","Di","Mi","Do","Fr","Sa","So"].map(d=>h("small",{},d)),...Array.from({length:lead},()=>h("span")),
   ...dates.map((d,i)=>{const n=five.filter(([k])=>done(d)[k]).length,past=d>=start&&d<=day(),k=fastKind(d)?.[0],fasted=S.items["fa-"+d]?.done;
    return h("button",{class:"day"+(n===5?" full":n?" some":past&&d<day()?" miss":"")+(d===day()?" now":"")+(d===statDay?" sel":"")+(k&&k!=="eid"?" d-"+k:"")+(fasted?" fasted":""),"aria-label":(i+1)+": "+n+" von 5 Gebeten"+(k==="ramadan"?", Ramadan":k==="sunnah"?", Fasten empfohlen":""),
     onclick:()=>{statDay=d;home()}},""+(i+1),h("small",{},past?n+"/5":""))})),
  h("div",{class:"legend"},h("span",{},h("i",{class:"l-r"}),"Ramadan"),h("span",{},h("i",{class:"l-s"}),"Fasten empfohlen"),h("span",{},h("i",{class:"l-f"}),"Alle 5 Gebete")),
  dayInfo(statDay||(dates.includes(day())?day():dates[0])),
  (r=>r?h("p",{class:"rom",style:"margin-top:8px"},r===day()?"Heute ist Ramadan.":"Nächster Ramadan ab etwa "+new Date(r+"T12:00").toLocaleDateString("de-DE",{day:"numeric",month:"long",year:"numeric"})+" (kann je nach Mondsichtung um einen Tag abweichen)."):null)(nextRamadan())||"",
  h("h3",{},"Je Gebet"),...five.map(([k,name])=>{const n=counted.filter(d=>done(d)[k]).length;return h("div",{class:"pstat"},h("span",{},name),h("div",{class:"bar"},h("i",{style:`width:${counted.length?100*n/counted.length:0}%`})),h("small",{},n+"/"+counted.length))}),
  h("p",{class:"rom",style:"margin-top:12px"},"Gezählt wird ab deinem ersten abgehakten Gebet."))}

/* ---- Dhikr ---- */
const DHIKR=[["SubhanAllah",33],["Alhamdulillah",33],["Allahu akbar",34],["La ilaha illallah",100],["Astaghfirullah",100]];
let dhikrSave=null,beadPos=null,beadFrame=0;
// Tesbih aus Bernstein: 33 Perlen, nach je 11 ein Trenner, die Imam-Perle mit Quaste.
// Gezählte Perlen wandern wie in der Hand über die Lücke unten auf die andere Seite.
function tesbih(start){const NS="http://www.w3.org/2000/svg",u="t"+rnd(1e9),CX=170,CY=132,RX=140,RY=100,GAP=1.7;
 // Reihenfolge auf der Schnur mit Platzbedarf
 const parts=[["imam",1.5]];for(let n=1;n<=33;n++){parts.push(["bead",1,n]);if(n===11||n===22)parts.push(["sep",.55])}
 let L=0;const end=[];for(const p of parts){p.c=L+p[1]/2;L+=p[1];if(p[0]==="bead")end[p[2]]=L}end[0]=parts[0][1];
 // gleichmäßige Abstände auf der Ellipse (nach Bogenlänge)
 const table=[0];let len=0,px=CX+RX,py=CY;for(let i=1;i<=360;i++){const a=i*Math.PI/180,x=CX+RX*Math.cos(a),y=CY+RY*Math.sin(a);len+=Math.hypot(x-px,y-py);px=x;py=y;table.push(len)}
 const angleAt=s_=>{s_=((s_%len)+len)%len;let lo=0,hi=360;while(hi-lo>1){const m=(lo+hi)>>1;table[m]<s_?lo=m:hi=m}return(lo+(s_-table[lo])/(table[hi]-table[lo]))*Math.PI/180};
 const svg=document.createElementNS(NS,"svg");svg.setAttribute("viewBox","0 0 340 335");svg.setAttribute("aria-hidden","true");
 const grad=(id,stops,extra='cx=".36" cy=".3" r=".78"')=>`<radialGradient id="${u+id}" ${extra}>${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</radialGradient>`;
 svg.innerHTML=`<defs>${grad("a",[[0,"#ffe9a8"],[.3,"#f0a32c"],[.72,"#a14d08"],[1,"#3d1700"]])}${grad("g",[[0,"#fff3c4"],[.45,"#d7a234"],[1,"#5c3a05"]])}
  <linearGradient id="${u}s" x1="0" x2="1"><stop stop-color="#7a4f0c"/><stop offset=".4" stop-color="#ffe28a"/><stop offset="1" stop-color="#7a4f0c"/></linearGradient></defs>
  <ellipse cx="${CX}" cy="${CY}" rx="${RX}" ry="${RY}" fill="none" stroke="#8a6a34" stroke-width="1.6"/><g></g>`;
 const layer=svg.lastChild;
 const bead=`<g class="turn"><ellipse rx="11.6" ry="10.8" fill="url(#${u}a)"/><path d="M-7 3Q-1 7 7 2" stroke="#ffd070" stroke-width="1.3" opacity=".35" fill="none"/><path d="M-5-2Q1 1 8-3" stroke="#5a2600" stroke-width="1" opacity=".3" fill="none"/></g>
  <ellipse cx="-3.8" cy="-4.4" rx="3.6" ry="2.5" fill="#fff" opacity=".75" transform="rotate(-35 -3.8 -4.4)"/><path d="M-6 8Q1 11.500 8 6" stroke="#ffcf6e" stroke-width="1.4" fill="none" opacity=".55" stroke-linecap="round"/>`;
 const sep=`<g class="turn"><rect x="-3.5" y="-10" width="7" height="20" rx="3.5" fill="url(#${u}g)"/><path d="M0-8v16" stroke="#fff0b8" stroke-width="1" opacity=".6"/></g>`;
 // Quaste aus vielen Seidenfäden
 const tassel=Array.from({length:23},(_,i)=>{const k=(i-11)/11,x=k*17+(i%3-1),y=88-Math.abs(k)*8+(i%4)*2;return`<path d="M${k*4} 50Q${k*8} 66 ${x} ${y}" stroke="${["#d9a62e","#f4cf6a","#a9761a"][i%3]}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`}).join("");
 const imam=`${tassel}<ellipse cy="0" rx="11" ry="10" fill="url(#${u}a)"/><path d="M-5 8h10l-1.500 5h-7z" fill="url(#${u}s)"/><path d="M-4 13C-9 22-8 30-3 36h6c5-6 6-14 1-23z" fill="url(#${u}a)"/><rect x="-5" y="35" width="10" height="5" rx="2" fill="url(#${u}s)"/><circle cy="45" r="6.500" fill="url(#${u}a)"/><path d="M-6 49h12l1 6h-14z" fill="url(#${u}s)"/><ellipse cx="-3.500" cy="-4" rx="3" ry="2" fill="#fff" opacity=".7"/><ellipse cx="-3" cy="21" rx="1.500" ry="6" fill="#fff" opacity=".45"/>`;
 for(const p of parts){const g=document.createElementNS(NS,"g");g.innerHTML=p[0]==="bead"?bead:p[0]==="sep"?sep:imam;p.g=g;p.turn=g.querySelector(".turn")}
 function draw(pos){const unit=len/(L+GAP),front=table[90]; // Bogenlänge bis ganz unten
  parts.map(p=>{const d=(((p.c-pos+L/2)%L)+L)%L-L/2,a=angleAt(front+(d+GAP*Math.max(-.5,Math.min(.5,d)))*unit),depth=Math.sin(a);
     return{p,depth,x:CX+RX*Math.cos(a),y:CY+RY*depth,tilt:Math.atan2(RY*Math.cos(a),-RX*Math.sin(a))*180/Math.PI}}).sort((m,n)=>m.depth-n.depth)
   .forEach(({p,depth,x,y,tilt})=>{p.g.setAttribute("transform",`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(.98+depth*.17).toFixed(3)})`);p.turn?.setAttribute("transform",`rotate(${tilt.toFixed(1)})`);p.g.style.filter=depth<0?`brightness(${(1+depth*.3).toFixed(2)})`:"";layer.append(p.g)})}
 const slot=n=>n<1?0:(n-1)%33+1;
 function move(n){const to=end[slot(n)],from=beadPos??to,d=(((to-from+L/2)%L)+L)%L-L/2,t0=performance.now(),id=++beadFrame;
  const f=now=>{if(id!==beadFrame)return;const k=calm()?1:Math.min(1,(now-t0)/240);beadPos=from+d*(1-(1-k)**3);draw(beadPos);if(k<1)requestAnimationFrame(f);else beadPos=to};
  draw(from);requestAnimationFrame(f)}
 beadPos=null;move(start);return{el:svg,move}}
function dhikrState(){S.dhikr=S.dhikr||{total:0,p:0,cur:0};
 // Zählungen pro Tag und Art; „x“ ist der Stand von vor der Aufzeichnung
 if(!S.dhikr.log)S.dhikr.log=S.dhikr.d&&S.dhikr.today?{[S.dhikr.d]:{x:S.dhikr.today}}:{};if(S.dhikr.d!==day()){S.dhikr.d=day();S.dhikr.today=0}return S.dhikr}
function dhikrView(){const s=dhikrState(),goal=()=>DHIKR[s.p][1],num=h("b",{},""+s.cur),sub_=h("small",{},"von "+goal()),today_=h("p",{class:"rom"}),chain=tesbih(s.cur),ringEl=h("div",{class:"tesbih"});
 const paint=()=>{num.textContent=s.cur;sub_.textContent="von "+goal();today_.textContent="Heute "+s.today+" · Gesamt "+s.total};
 const tap=fromSwitch=>{if(s.cur>=goal())s.cur=0;s.cur++;s.today++;s.total++;const log=s.log[day()]||(s.log[day()]={});log[s.p]=(log[s.p]||0)+1;const full=s.cur===goal();
  if(full){tone([659,988,1319]);feel("round");burst(ringEl,true)}else{tone([1750]);if(!fromSwitch)feel("bead")}
  paint();chain.move(s.cur);store();clearTimeout(dhikrSave);dhikrSave=setTimeout(()=>{save();checkBadges()},1200)};
 add(ringEl,chain.el,h("button",{class:"dbtn",onclick:()=>tap(),"aria-label":"Zählen"},h("span",{},num,sub_)),hapOverlay(tap));paint();
 return h("div",{class:"dhikr"},h("div",{class:"chips"},...DHIKR.map(([name],i)=>h("button",{class:"chip"+(s.p===i?" on":""),onclick:()=>{s.p=i;s.cur=0;store();home()}},name))),
  h("h2",{},DHIKR[s.p][0]),ringEl,today_,h("button",{class:"chip",onclick:()=>{s.cur=0;store();paint();chain.move(0)}},"Zähler auf 0"))}

/* ---- Gebetsseite mit drei Reitern ---- */
const plainNamaz=namaz;
namaz=body=>{const tabs=()=>h("div",{class:"switch four"},...[["today","Heute"],["stats","Kalender"],["dhikr","Dhikr"],["suren","Suren"]].map(([k,t])=>h("button",{class:prayView===k?"on":"",onclick:()=>{prayView=k;home()}},t)));
 if(prayView==="today"){plainNamaz(body);const head=body.querySelector(".head");if(head)body.prepend(head,tabs());return}
 add(body,h("div",{class:"head"},h("h1",{},"Gebet")),tabs(),prayView==="stats"?prayerStats():prayView==="suren"?surenView():dhikrView())};

/* ---- Ramadan ---- */
const ramadanNow=()=>hijri().ramadan,ramadanOn=()=>S.ramadan===true||ramadanNow();
function ramadanCard(){const fid="fa-"+day(),fasted=!!S.items[fid]?.done&&!S.items[fid].del,count=records("fast").filter(r=>r.done).length,hj=hijri();
 const card=h("div",{class:"ramadan"},h("div",{class:"rhead"},icon("moon",28),h("div",{},h("b",{},"Ramadan Mubarak"),h("small",{},ramadanNow()?hj.text:"Vorschau · es ist gerade nicht Ramadan"))));
 if(S.city){const t=timesFor(nowAt(S.city).date),[label,val]=fastState();
  add(card,h("small",{id:"ram-label"},label),h("strong",{id:"ram-left"},val),h("div",{class:"rtimes"},h("span",{},"Sahur bis ",h("b",{},t.fajr)),h("span",{},"Iftar ",h("b",{},t.maghrib))))}
 else add(card,h("button",{class:"chip",onclick:()=>go("pray")},"Standort einstellen für die Iftar-Zeit"));
 add(card,h("button",{class:"btn"+(fasted?" fasted":""),onclick:e=>{put({id:fid,kind:"fast",done:!fasted});if(!fasted){award("fast:"+day(),10);yes();burst(e.currentTarget,true)}home()}},fasted?"✓ Heute gefastet":"Heute gefastet"),h("small",{},count+(count===1?" Tag":" Tage")+" gefastet"));
 return card}
setInterval(()=>{if(!S.city||!$("#ram-left"))return;const[label,val]=fastState();$("#ram-label").textContent=label;$("#ram-left").textContent=val},1000);
const todayBefore=today;
today=body=>{todayBefore(body);if(ramadanOn())body.querySelector(".lvrow")?.after(ramadanCard())};

const mergeBefore=merge;
merge=o=>{mergeBefore(o);if(!o)return;if((o.cnt?.task||0)>(S.cnt?.task||0))S.cnt=o.cnt;if(o.fire&&(!S.fire||o.fire.last>S.fire.last))S.fire=o.fire;if((o.dhikr?.total||0)>(S.dhikr?.total||0))S.dhikr=o.dhikr;if(o.ramadan)S.ramadan=true};
addEventListener("DOMContentLoaded",checkBadges);

/* ---- Geschichten aus dem Leben des Propheten ﷺ (nacherzählt, aus Bukhari und Muslim) ---- */
const STORIES=[
["Die erste Offenbarung","Der Prophet ﷺ zog sich oft in die Höhle Hira zurück. Dort kam der Engel Dschibril zu ihm und sagte: „Lies!“ Er antwortete: „Ich kann nicht lesen.“ Nach dem dritten Mal hörte er die ersten Verse der Sure Al-Alaq.\n\nZitternd kam er nach Hause zu Khadidscha und bat: „Hüllt mich ein!“ Sie beruhigte ihn: „Niemals wird Allah dich im Stich lassen. Du pflegst die Verwandtschaft, hilfst den Schwachen, gibst den Bedürftigen, ehrst den Gast und stehst den Menschen in der Not bei.“","Bukhari, Muslim"],
["In der Höhle Thawr","Auf der Auswanderung nach Medina versteckten sich der Prophet ﷺ und Abu Bakr in einer Höhle. Die Verfolger kamen so nah, dass Abu Bakr sagte: „Wenn einer von ihnen auf seine Füße schaut, sieht er uns.“\n\nDer Prophet ﷺ antwortete ruhig: „Was denkst du von zweien, deren Dritter Allah ist?“","Bukhari, Muslim"],
["Der Tag in Taif","Aischa fragte ihn, ob er einen schwereren Tag als Uhud erlebt habe. Er erzählte, wie ihn die Menschen damals abwiesen und er tief bedrückt fortging. Da bot ihm der Engel der Berge an, die beiden Berge über seinen Gegnern zusammenstürzen zu lassen.\n\nDer Prophet ﷺ lehnte ab: „Nein. Ich hoffe, dass Allah aus ihren Nachkommen Menschen hervorbringt, die Ihn allein anbeten.“","Bukhari, Muslim"],
["Der Beduine in der Moschee","Ein Beduine verrichtete seine Notdurft in der Moschee. Die Leute wollten auf ihn losgehen, doch der Prophet ﷺ sagte: „Lasst ihn, und gießt einen Eimer Wasser darüber. Ihr seid gesandt worden, um es leicht zu machen, nicht um es schwer zu machen.“\n\nDanach erklärte er dem Mann in Ruhe, wofür die Moschee da ist.","Bukhari, Muslim"],
["Zehn Jahre mit Anas","Anas diente dem Propheten ﷺ zehn Jahre lang. Er erzählte: „In all der Zeit hat er nicht einmal ‚Uff‘ zu mir gesagt. Nie fragte er mich: ‚Warum hast du das getan?‘ oder ‚Warum hast du das nicht getan?‘“","Bukhari, Muslim"],
["Der kleine Vogel","Ein kleiner Junge namens Abu Umair hatte einen Vogel, mit dem er spielte. Als der Prophet ﷺ ihn besuchte, fragte er freundlich: „Abu Umair, was macht denn der kleine Vogel?“\n\nEr nahm sich Zeit, auch für die Freuden und Sorgen eines Kindes.","Bukhari, Muslim"],
["Mit der Enkelin im Gebet","Der Prophet ﷺ betete, während er seine kleine Enkelin Umama trug. Wenn er sich niederwarf, setzte er sie ab, und wenn er aufstand, hob er sie wieder hoch.","Bukhari, Muslim"],
["Der Besuch am Krankenbett","Ein jüdischer Junge, der dem Propheten ﷺ geholfen hatte, wurde krank. Der Prophet ﷺ besuchte ihn, setzte sich an sein Bett und lud ihn zum Islam ein. Der Junge sah seinen Vater an, und dieser sagte: „Gehorche Abul-Qasim.“ Da nahm er den Islam an.","Bukhari"],
["„Ist er nicht eine Seele?“","Ein Trauerzug zog vorbei, und der Prophet ﷺ stand auf. Man sagte ihm: „Es war ein Jude.“ Er antwortete: „Ist er nicht auch eine Seele?“","Bukhari, Muslim"],
["Die Frau, die die Moschee fegte","Eine Frau hielt die Moschee sauber. Eines Tages vermisste sie der Prophet ﷺ und fragte nach ihr. Man sagte, sie sei gestorben, und hatte es offenbar nicht für wichtig gehalten, ihn zu wecken.\n\nEr ließ sich ihr Grab zeigen und betete dort für sie.","Bukhari, Muslim"],
["Der grobe Griff","Ein Beduine zog den Propheten ﷺ so heftig am Umhang, dass am Hals ein Abdruck blieb, und verlangte etwas vom Besitz Allahs. Der Prophet ﷺ wandte sich ihm zu, lächelte und ließ ihm etwas geben.","Bukhari, Muslim"],
["Zu Hause","Aischa wurde gefragt, was der Prophet ﷺ zu Hause tat. Sie sagte: „Er half seiner Familie bei der Arbeit, und wenn die Gebetszeit kam, ging er zum Gebet.“","Bukhari"],
["Ein dankbarer Diener","Der Prophet ﷺ stand nachts so lange im Gebet, dass seine Füße anschwollen. Als man ihn fragte, warum er sich so anstrenge, obwohl ihm vergeben sei, sagte er: „Soll ich kein dankbarer Diener sein?“","Bukhari, Muslim"],
["Tränen um Ibrahim","Als sein kleiner Sohn Ibrahim starb, weinte der Prophet ﷺ. Er sagte: „Das Auge vergießt Tränen und das Herz ist traurig, doch wir sagen nur, was unserem Herrn gefällt. Wir sind traurig über den Abschied von dir, Ibrahim.“","Bukhari"]];
// Erklärungen in derselben Reihenfolge wie STORIES: [einfach erklärt, Bedeutung, das kannst du lernen]
const STORY_HELP=[
["Der Prophet ﷺ war allein in einer Höhle, um nachzudenken und Allah anzubeten. Da kam der Engel Dschibril mit der ersten Botschaft von Allah. Der Prophet ﷺ erschrak sehr, ging nach Hause, und seine Frau Khadidscha tröstete ihn.","Hier beginnt die Offenbarung des Quran. Das erste Wort ist „Lies“ (auch: „Trag vor“). Das zeigt, wie wichtig Wissen im Islam ist.",["Lernen ist wertvoll, auch wenn der Anfang schwer ist.","Wer Angst hat, darf sich Trost bei vertrauten Menschen holen.","Gute Taten wie helfen und geben zeichnen einen Menschen aus."]],
["Der Prophet ﷺ und sein Freund Abu Bakr mussten Mekka verlassen und versteckten sich vor Verfolgern. Abu Bakr hatte Angst, entdeckt zu werden. Der Prophet ﷺ erinnerte ihn daran, dass Allah bei ihnen ist.","„Deren Dritter Allah ist“ heißt: Die beiden sind nicht allein, Allah hilft und beschützt sie. Der Quran erwähnt diesen Moment in Sure 9:40.",["Vertrau auf Allah, auch wenn die Lage aussichtslos wirkt.","Vertrauen heißt auch handeln: Sie hatten die Reise geplant und sich versteckt.","Ein guter Freund macht dem anderen Mut."]],
["In der Stadt Taif lud der Prophet ﷺ die Menschen zum Islam ein. Sie wiesen ihn hart ab. Obwohl ihm angeboten wurde, seine Gegner zu bestrafen, wollte er das nicht.","Er wünschte sich keine Rache, sondern dass spätere Generationen zum Glauben finden. Das zeigt seine große Barmherzigkeit.",["Vergeben ist stärker als sich zu rächen.","Gib Menschen nicht zu schnell auf.","Auch nach einem sehr schlechten Tag kann man gütig bleiben."]],
["Ein Mann vom Land wusste nicht, wie man sich in der Moschee verhält, und machte dort sein Geschäft. Die anderen wurden wütend. Der Prophet ﷺ ließ die Stelle mit Wasser reinigen und erklärte es ihm freundlich.","Wer etwas aus Unwissenheit falsch macht, braucht Erklärung und keine Beschimpfung. Die Religion soll den Menschen nicht unnötig schwer gemacht werden.",["Bleib ruhig, wenn jemand einen Fehler macht.","Erst erklären, dann urteilen.","Ein Problem lösen ist besser als jemanden bloßstellen."]],
["Anas war als Junge zehn Jahre lang beim Propheten ﷺ und half ihm. In dieser ganzen Zeit hat der Prophet ﷺ ihn nie angemeckert.","„Uff“ ist schon das kleinste Zeichen von Genervtheit. Selbst das hat Anas nicht von ihm gehört.",["Sei geduldig, besonders mit Jüngeren und mit Menschen, die für dich arbeiten.","Ständige Vorwürfe helfen selten.","Guter Charakter zeigt sich im Alltag."]],
["Ein kleiner Junge hatte einen Vogel als Spielkameraden. Der Prophet ﷺ fragte ihn freundlich danach.","Auch als Anführer mit vielen Aufgaben nahm er ein Kind und das, was ihm wichtig war, ernst.",["Hör Kindern zu.","Was für dich klein ist, kann für andere groß sein.","Eine freundliche Frage kann viel Freude machen."]],
["Der Prophet ﷺ trug beim Beten seine Enkelin Umama. Beim Niederwerfen setzte er sie ab, danach nahm er sie wieder hoch.","Liebe zu Kindern und Gebet gehören zusammen. Kinder dürfen in der Nähe sein, wenn man betet.",["Sei zärtlich zu Kindern.","Sei nicht zu streng, wenn Kinder beim Gebet dabei sind.","Familie und Glaube müssen kein Gegensatz sein."]],
["Ein jüdischer Junge, der dem Propheten ﷺ geholfen hatte, war krank. Der Prophet ﷺ besuchte ihn und lud ihn zum Islam ein. Mit Zustimmung seines Vaters nahm der Junge ihn an. „Abul-Qasim“ ist ein Beiname des Propheten ﷺ.","Er kümmerte sich um den Jungen, obwohl dieser eine andere Religion hatte.",["Besuche Kranke.","Sei dankbar gegenüber Menschen, die dir geholfen haben.","Sei gut zu Menschen, egal welchen Glauben sie haben."]],
["Ein Toter wurde vorbeigetragen, und der Prophet ﷺ stand aus Respekt auf. Als man sagte, es sei ein Jude, erinnerte er daran, dass auch dieser ein Mensch ist.","Jeder Mensch hat eine Würde, die man achten soll, unabhängig von seiner Religion.",["Behandle alle Menschen mit Respekt.","Teile Menschen nicht in wichtig und unwichtig ein.","Der Tod erinnert alle daran, dass wir Menschen sind."]],
["Eine Frau putzte die Moschee. Als sie starb, sagte man dem Propheten ﷺ nichts. Er fragte nach ihr, ging zu ihrem Grab und betete für sie.","Auch eine stille Arbeit, die viele übersehen, ist wertvoll. Er hatte die Frau bemerkt und vermisste sie.",["Schätze Menschen, die im Hintergrund helfen.","Frag nach, wenn jemand fehlt.","Kein guter Dienst ist zu klein."]],
["Ein Mann zog den Propheten ﷺ grob am Umhang und forderte etwas. Statt wütend zu werden, lächelte der Prophet ﷺ und gab ihm etwas.","Er beantwortete grobes Verhalten mit Geduld und Großzügigkeit.",["Lass dich nicht provozieren.","Ein Lächeln kann einen Streit verhindern.","Stärke ist, sich selbst zu beherrschen."]],
["Jemand wollte wissen, wie der Prophet ﷺ zu Hause war. Aischa sagte: Er half bei der Hausarbeit und ging beten, wenn es Zeit war.","Hausarbeit war für ihn nicht unter seiner Würde.",["Hilf zu Hause mit, ohne dass man dich bitten muss.","Verantwortung in der Familie betrifft alle.","Plane deinen Tag so, dass das Gebet seinen Platz hat."]],
["Der Prophet ﷺ betete nachts sehr lange. Man fragte ihn, warum, obwohl Allah ihm schon vergeben hatte. Er sagte, er wolle sich bedanken.","Man betet nicht nur, um um Vergebung zu bitten, sondern auch aus Dankbarkeit.",["Sag Allah Danke, auch wenn es dir gut geht.","Dankbarkeit zeigt man durch Taten.","Fang klein an und bleib beständig."]],
["Der kleine Sohn des Propheten ﷺ starb. Er weinte und war traurig, sagte aber nichts gegen Allahs Willen.","Weinen und Trauern sind erlaubt und menschlich. Gleichzeitig vertraut man auf Allah.",["Du darfst deine Gefühle zeigen.","Traurig sein heißt nicht, wenig Glauben zu haben.","Steh anderen in ihrer Trauer bei."]]];
function storyHelp(i){const[easy,meaning,lessons]=STORY_HELP[i];return h("div",{class:"storyhelp"},
 h("h3",{},"Einfach erklärt"),h("p",{},easy),h("h3",{},"Was bedeutet das?"),h("p",{},meaning),
 h("h3",{},"Das kannst du daraus lernen"),h("ul",{},...lessons.map(t=>h("li",{},t))),h("cite",{},"Vereinfachte Erklärung. Bei Fragen hilft dir der Imam deiner Moschee."))}
// Mehr Hintergrund und ein passender Hadith, in derselben Reihenfolge wie STORIES: [Absätze, Hadith, Quelle]
const STORY_MORE=[
[["Der Prophet ﷺ war damals etwa 40 Jahre alt. Die ersten Verse kamen im Monat Ramadan, in der Nacht, die der Quran Laylat al-Qadr nennt.","Khadidscha brachte ihn danach zu ihrem Verwandten Waraqa, der die früheren Schriften kannte. Waraqa sagte, das sei derselbe Engel, der auch zu Musa gekommen war. Er warnte ihn aber auch: Sein Volk werde ihn eines Tages vertreiben."],"Die Besten unter euch sind jene, die den Quran lernen und ihn lehren.","Sahih Bukhari"],
[["Die Auswanderung nach Medina (Hidschra) war im Jahr 622. Die beiden blieben drei Nächte in der Höhle.","Abu Bakrs Familie half heimlich: Sein Sohn Abdullah brachte Neuigkeiten aus Mekka, und seine Tochter Asma bereitete Proviant für die Reise vor. Mit der Hidschra beginnt die islamische Zeitrechnung."],"Allah sagt: „Ich bin so, wie Mein Diener von Mir denkt, und Ich bin bei ihm, wenn er Meiner gedenkt.“","Sahih Bukhari, Muslim"],
[["Es war eine sehr schwere Zeit: Kurz davor waren seine Frau Khadidscha und sein Onkel Abu Talib gestorben, die ihm immer beigestanden hatten. In Taif hoffte er auf Hilfe, wurde aber abgewiesen.","Seine Hoffnung erfüllte sich: Jahre später nahmen die Menschen von Taif den Islam an."],"Allah ist sanft und liebt die Sanftmut in allen Angelegenheiten.","Sahih Bukhari, Muslim"],
[["Die Gefährten wollten den Mann sofort aufhalten. Der Prophet ﷺ ließ ihn aber in Ruhe fertig werden, damit es nicht noch schlimmer wurde.","Dann sagte er ihm ohne zu schimpfen, dass Moscheen nicht für Schmutz da sind, sondern für das Gedenken an Allah, das Gebet und das Lesen des Quran."],"Macht es leicht und nicht schwer, bringt frohe Botschaft und schreckt nicht ab.","Sahih Bukhari, Muslim"],
[["Als der Prophet ﷺ nach Medina kam, brachte Umm Sulaim ihren etwa zehnjährigen Sohn Anas zu ihm, damit er ihm dient und von ihm lernt.","Der Prophet ﷺ betete für ihn um Besitz, Kinder und Segen. Anas wurde sehr alt und gab viel von dem weiter, was er bei ihm gesehen hatte."],"Zu den Besten unter euch gehören jene mit dem besten Charakter.","Sahih Bukhari, Muslim"],
[["Abu Umair war der kleine Bruder von Anas. Sein Vogel war gestorben, und der Junge war deshalb traurig.","Der Prophet ﷺ besuchte die Familie und sprach den Jungen selbst an. So tröstete er ihn auf eine leichte, liebevolle Art."],"Wer nicht barmherzig ist, dem wird keine Barmherzigkeit erwiesen.","Sahih Bukhari, Muslim"],
[["Umama war die Tochter seiner Tochter Zainab. Der Prophet ﷺ trug sie sogar, während er als Vorbeter die Menschen im Gebet leitete.","So sahen alle, dass Zuneigung zu Kindern nichts ist, wofür man sich schämen muss, auch nicht für Mädchen, die damals oft wenig geachtet wurden."],"Ich beginne das Gebet und möchte es lang machen. Dann höre ich ein Kind weinen und kürze es, weil ich weiß, wie schwer das für seine Mutter ist.","Sahih Bukhari, Muslim"],
[["Anas erzählte diese Begebenheit. Der Prophet ﷺ wartete nicht, bis der Junge zu ihm kam, sondern ging selbst zu ihm nach Hause.","Als er das Haus verließ, freute er sich und lobte Allah dafür, dass Er den Jungen vor dem Feuer gerettet hatte."],"Besucht den Kranken, gebt dem Hungrigen zu essen und befreit den Gefangenen.","Sahih Bukhari"],
[["Zwei Gefährten, Sahl ibn Hunaif und Qais ibn Sad, erzählten das später, als auch sie bei einem Trauerzug aufstanden und man sie fragte, warum.","Sie hatten sich die kurze Antwort des Propheten ﷺ gemerkt und lebten danach."],"Wer zu den Menschen nicht barmherzig ist, zu dem ist Allah nicht barmherzig.","Sahih Bukhari, Muslim"],
[["In manchen Überlieferungen ist sich der Erzähler nicht sicher, ob es eine Frau oder ein Mann war. Sicher ist: Es war ein einfacher Mensch, der die Moschee sauber hielt.","Der Prophet ﷺ sagte am Grab, dass Allah die Gräber durch sein Gebet für die Verstorbenen erhellt."],"Verachte keine gute Tat, auch wenn es nur ist, deinem Bruder mit freundlichem Gesicht zu begegnen.","Sahih Muslim"],
[["Anas ging gerade neben ihm. Der Prophet ﷺ trug einen Umhang aus Nadschran mit einem dicken Rand, deshalb tat der Ruck besonders weh.","Trotzdem schimpfte er nicht und schickte den Mann nicht weg."],"Stark ist nicht, wer andere niederringt, sondern wer sich im Zorn beherrscht.","Sahih Bukhari, Muslim"],
[["Aus anderen Überlieferungen von Aischa wissen wir mehr: Er flickte seine Kleidung, molk sein Schaf und erledigte seine Sachen selbst (Al-Adab al-Mufrad).","Obwohl er der Gesandte Allahs war, ließ er sich zu Hause nicht einfach bedienen."],"Der Beste von euch ist, wer am besten zu seiner Familie ist. Und ich bin der Beste von euch zu meiner Familie.","Sunan at-Tirmidhi"],
[["Aischa und Al-Mughira berichten davon. Seine Antwort zeigt: Gerade wer viel bekommen hat, hat viel Grund zu danken.","Gleichzeitig riet er anderen, sich nicht zu überfordern, sondern nur so viel zu tun, wie sie dauerhaft schaffen."],"Die Allah liebsten Taten sind die beständigen, auch wenn sie klein sind.","Sahih Bukhari, Muslim"],
[["Ibrahim starb als kleines Kind. Ein Gefährte wunderte sich über die Tränen, und der Prophet ﷺ erklärte ihm, dass sie Barmherzigkeit sind.","An diesem Tag gab es eine Sonnenfinsternis, und manche sagten, sie sei wegen Ibrahim. Der Prophet ﷺ widersprach: Sonne und Mond sind Zeichen Allahs und verfinstern sich nicht wegen des Todes oder Lebens eines Menschen."],"Erstaunlich ist die Lage des Gläubigen: Trifft ihn Freude, dankt er, trifft ihn Leid, ist er geduldig. Beides ist gut für ihn.","Sahih Muslim"]];
function openStory(){const i=Math.floor(Date.parse(day())/864e5)%STORIES.length,[title,text,source]=STORIES[i],close=()=>sheet.remove();
 const sheet=h("div",{class:"sheet",onclick:e=>{if(e.target===sheet)close()}},h("form",{class:"story",onsubmit:e=>e.preventDefault()},h("small",{},"Geschichte des Tages · Prophet Muhammad ﷺ"),h("h2",{},title),...text.split("\n\n").concat(STORY_MORE[i][0]).map(p=>h("p",{},p)),h("cite",{},"Sahih "+source+" · nacherzählt"),
  h("div",{class:"storyhadith"},h("small",{},"Hadith dazu · Prophet Muhammad ﷺ"),h("p",{},"„"+STORY_MORE[i][1].replace(/„/g,"‚").replace(/“/g,"‘")+"“"),h("cite",{},STORY_MORE[i][2]+" · sinngemäß")),
  storyHelp(i),h("button",{class:"btn",type:"button",onclick:close},"Fertig")));
 document.body.append(sheet)}
const todayWithStory=today;
today=body=>{todayWithStory(body);const card=body.querySelector(".hadith.home");if(!card)return;card.onclick=openStory;card.setAttribute("role","button");card.tabIndex=0;card.append(h("span",{class:"readmore"},"Geschichte lesen ›"))};
