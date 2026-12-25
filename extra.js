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
// Gebetskette in 3D: 33 Perlen und die große Imam-Perle auf einem gekippten Kreis. Jeder Tipp zieht eine Perle weiter.
function tesbih(start){const NS="http://www.w3.org/2000/svg",SLOTS=34,STEP=2*Math.PI/SLOTS,uid_="t"+rnd(1e9);
 const svg=document.createElementNS(NS,"svg");svg.setAttribute("viewBox","0 0 340 325");svg.setAttribute("aria-hidden","true");
 const ball=(id,a,b,c)=>`<radialGradient id="${uid_+id}" cx=".34" cy=".3" r=".75"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
 svg.innerHTML=`<defs>${ball("w","#ffe3b8","#b7712e","#3a1c06")}${ball("g","#d6fff0","#2fc990","#064a33")}${ball("i","#fff6cf","#e0a92a","#5a3a00")}</defs><ellipse cx="170" cy="140" rx="140" ry="102" fill="none" stroke="#6b5434" stroke-width="2.5"/><g></g>`;
 const layer=svg.lastChild;
 const beads=Array.from({length:SLOTS},(_,i)=>{const g=document.createElementNS(NS,"g"),imam=i===33;
  g.innerHTML=imam?`<path d="M-3 14l-9 44M0 14v48M3 14l9 44M-1.500 14l-4 48M1.500 14l4 48" stroke="#d9a62e" stroke-width="1.800" stroke-linecap="round" fill="none"/><rect x="-5" y="9" width="10" height="12" rx="4" fill="url(#${uid_}i)"/><circle r="15" fill="url(#${uid_}i)"/>`
   :`<ellipse cx="3" cy="13" rx="10" ry="4" fill="#000" opacity=".35"/><circle r="12" fill="url(#${uid_}w)"/>`;return{g,i,imam,ball:g.lastChild}});
 function draw(pos){beads.map(b=>{const a=Math.PI/2+(b.i+.5-pos)*STEP,depth=Math.sin(a);return{b,depth,x:170+140*Math.cos(a),y:140+102*depth}}).sort((p,q)=>p.depth-q.depth)
   .forEach(({b,depth,x,y})=>{b.g.setAttribute("transform",`translate(${x} ${y}) scale(${1+depth*.22})`);b.g.style.opacity=.72+.28*(depth+1)/2;layer.append(b.g)})}
 const slot=n=>n<1?0:(n-1)%33+1;
 function move(n){const from=beadPos??slot(n),d=((slot(n)-from)%SLOTS+SLOTS*1.5)%SLOTS-SLOTS/2,to=from+d,t0=performance.now(),id=++beadFrame;
  // gezählte Perlen leuchten grün
  beads.forEach(b=>{if(!b.imam)b.ball.setAttribute("fill",`url(#${uid_}${b.i<slot(n)?"g":"w"})`)});
  const f=now=>{if(id!==beadFrame)return;const k=calm()?1:Math.min(1,(now-t0)/260);beadPos=from+d*(1-(1-k)**3);draw(beadPos);if(k<1)requestAnimationFrame(f);else beadPos=(to%SLOTS+SLOTS)%SLOTS};
  draw(from);requestAnimationFrame(f)}
 beadPos=null;move(start);return{el:svg,move}}
function dhikrState(){S.dhikr=S.dhikr||{total:0,p:0,cur:0};if(S.dhikr.d!==day()){S.dhikr.d=day();S.dhikr.today=0}return S.dhikr}
function dhikrView(){const s=dhikrState(),goal=()=>DHIKR[s.p][1],num=h("b",{},""+s.cur),sub_=h("small",{},"von "+goal()),today_=h("p",{class:"rom"}),chain=tesbih(s.cur),ringEl=h("div",{class:"tesbih"});
 const paint=()=>{num.textContent=s.cur;sub_.textContent="von "+goal();today_.textContent="Heute "+s.today+" · Gesamt "+s.total};
 const tap=fromSwitch=>{if(s.cur>=goal())s.cur=0;s.cur++;s.today++;s.total++;const full=s.cur===goal();
  if(full){tone([659,988]);if(S.vib)try{navigator.vibrate?.([80,60,80])}catch(e){}burst(ringEl,true)}else if(!fromSwitch&&S.vib)try{navigator.vibrate?.(15)}catch(e){}
  paint();chain.move(s.cur);store();clearTimeout(dhikrSave);dhikrSave=setTimeout(()=>{save();checkBadges()},1200)};
 add(ringEl,chain.el,h("button",{class:"dbtn",onclick:()=>tap(),"aria-label":"Zählen"},h("span",{},num,sub_)),hapOverlay(tap));paint();
 return h("div",{class:"dhikr"},h("div",{class:"chips"},...DHIKR.map(([name],i)=>h("button",{class:"chip"+(s.p===i?" on":""),onclick:()=>{s.p=i;s.cur=0;store();home()}},name))),
  h("h2",{},DHIKR[s.p][0]),ringEl,today_,h("button",{class:"chip",onclick:()=>{s.cur=0;store();paint();chain.move(0)}},"Zähler auf 0"))}

/* ---- Gebetsseite mit drei Reitern ---- */
const plainNamaz=namaz;
namaz=body=>{const tabs=()=>h("div",{class:"switch three"},...[["today","Heute"],["stats","Kalender"],["dhikr","Dhikr"]].map(([k,t])=>h("button",{class:prayView===k?"on":"",onclick:()=>{prayView=k;home()}},t)));
 if(prayView==="today"){plainNamaz(body);body.querySelector(".head")?.after(tabs());return}
 add(body,h("div",{class:"head"},h("h1",{},"Gebet")),tabs(),prayView==="stats"?prayerStats():dhikrView())};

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
function openStory(){const[title,text,source]=STORIES[Math.floor(Date.parse(day())/864e5)%STORIES.length],close=()=>sheet.remove();
 const sheet=h("div",{class:"sheet",onclick:e=>{if(e.target===sheet)close()}},h("form",{class:"story",onsubmit:e=>e.preventDefault()},h("small",{},"Geschichte des Tages · Prophet Muhammad ﷺ"),h("h2",{},title),...text.split("\n\n").map(p=>h("p",{},p)),h("cite",{},"Sahih "+source+" · nacherzählt"),h("button",{class:"btn",type:"button",onclick:close},"Fertig")));
 document.body.append(sheet)}
const todayWithStory=today;
today=body=>{todayWithStory(body);const card=body.querySelector(".hadith.home");if(!card)return;card.onclick=openStory;card.setAttribute("role","button");card.tabIndex=0;card.append(h("span",{class:"readmore"},"Geschichte lesen ›"))};
