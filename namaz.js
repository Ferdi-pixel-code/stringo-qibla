// Gebet: Zeiten werden auf dem Gerät berechnet (Sonnenstand), Qibla-Richtung und ein Hadith pro Tag.
const CITIES=[["Berlin",52.52,13.405,"Europe/Berlin"],["Hamburg",53.551,9.994,"Europe/Berlin"],["München",48.137,11.575,"Europe/Berlin"],["Köln",50.938,6.96,"Europe/Berlin"],["Frankfurt am Main",50.11,8.682,"Europe/Berlin"],["Stuttgart",48.776,9.183,"Europe/Berlin"],["Düsseldorf",51.228,6.773,"Europe/Berlin"],["Dortmund",51.514,7.466,"Europe/Berlin"],["Essen",51.456,7.012,"Europe/Berlin"],["Duisburg",51.434,6.762,"Europe/Berlin"],["Bremen",53.079,8.802,"Europe/Berlin"],["Hannover",52.376,9.732,"Europe/Berlin"],["Nürnberg",49.452,11.077,"Europe/Berlin"],["Leipzig",51.34,12.375,"Europe/Berlin"],["Dresden",51.05,13.737,"Europe/Berlin"],["Mannheim",49.487,8.466,"Europe/Berlin"],["Karlsruhe",49.007,8.404,"Europe/Berlin"],["Darmstadt",49.873,8.651,"Europe/Berlin"],["Aachen",50.776,6.084,"Europe/Berlin"],["Bochum",51.482,7.216,"Europe/Berlin"],["Wuppertal",51.256,7.151,"Europe/Berlin"],["Bonn",50.737,7.098,"Europe/Berlin"],["Münster",51.961,7.626,"Europe/Berlin"],["Augsburg",48.371,10.898,"Europe/Berlin"],["Kiel",54.323,10.123,"Europe/Berlin"],["Freiburg",47.999,7.842,"Europe/Berlin"],["Wien",48.208,16.374,"Europe/Vienna"],["Zürich",47.377,8.542,"Europe/Zurich"],["Istanbul",41.008,28.978,"Europe/Istanbul"],["Ankara",39.933,32.86,"Europe/Istanbul"],["Izmir",38.423,27.143,"Europe/Istanbul"],["London",51.507,-.128,"Europe/London"],["Paris",48.857,2.352,"Europe/Paris"],["Amsterdam",52.368,4.904,"Europe/Amsterdam"],["Sarajevo",43.856,18.413,"Europe/Sarajevo"],["Kairo",30.044,31.236,"Africa/Cairo"],["Mekka",21.423,39.826,"Asia/Riyadh"],["Medina",24.47,39.611,"Asia/Riyadh"],["Dubai",25.205,55.271,"Asia/Dubai"],["New York",40.713,-74.006,"America/New_York"]];
const PRAYERS=[["fajr","Fajr (Morgen)"],["sunrise","Sonnenaufgang"],["dhuhr","Dhuhr (Mittag)"],["asr","Asr (Nachmittag)"],["maghrib","Maghrib (Abend)"],["isha","Isha (Nacht)"]];
// Winkel für Fajr/Isha und Zuschläge in Minuten
const METHODS={diyanet:["Diyanet (Türkei)",18,17,{sunrise:-7,dhuhr:5,asr:4,maghrib:7}],mwl:["Islamische Weltliga",18,17,{}],isna:["ISNA (15°)",15,15,{}]};
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
function tzHours(tz,date){try{const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}).formatToParts(date).map(x=>[x.type,+x.value]));
  return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-date.getTime())/9e5)/4}catch(e){return-date.getTimezoneOffset()/60}}
function prayerTimes(dateStr,c,method="diyanet",asrFactor=1){
 const noonUTC=new Date(dateStr+"T12:00:00Z"),d=noonUTC.getTime()/864e5+2440587.5-2451545-c.lon/360;
 const g=rad(357.529+.98560028*d),q=280.459+.98564736*d,L=rad(q+1.915*Math.sin(g)+.02*Math.sin(2*g)),e=rad(23.439-36e-8*d);
 const ra=deg(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)))/15,eqt=((q/15-ra)%24+36)%24-12,decl=Math.asin(Math.sin(e)*Math.sin(L)),lat=rad(c.lat);
 const noon=12-eqt-c.lon/15+tzHours(c.tz,noonUTC);
 const hourAngle=alt=>deg(Math.acos((Math.sin(alt)-Math.sin(decl)*Math.sin(lat))/(Math.cos(decl)*Math.cos(lat))))/15;
 const[,fa,ia,off]=METHODS[method],sunrise=noon-hourAngle(rad(-.833)),maghrib=noon+hourAngle(rad(-.833)),night=24-(maghrib-sunrise);
 let fajr=noon-hourAngle(rad(-fa)),isha=noon+hourAngle(rad(-ia));
 // hohe Breiten im Sommer: Anteil der Nacht
 if(!(sunrise-fajr<=night*fa/60))fajr=sunrise-night*fa/60;if(!(isha-maghrib<=night*ia/60))isha=maghrib+night*ia/60;
 const t={fajr,sunrise,dhuhr:noon,asr:noon+hourAngle(Math.atan(1/(asrFactor+Math.tan(Math.abs(lat-decl))))),maghrib,isha};
 for(const k in t){const m=Math.round(t[k]*60+(off[k]||0));t[k]=isFinite(m)?String(Math.floor(((m%1440)+1440)%1440/60)).padStart(2,"0")+":"+String(((m%60)+60)%60).padStart(2,"0"):"–"}
 return t}
function qibla(c){const a=rad(c.lat),dl=rad(39.8262-c.lon),b=rad(21.4225);return(deg(Math.atan2(Math.sin(dl),Math.cos(a)*Math.tan(b)-Math.sin(a)*Math.cos(dl)))+360)%360}
// Uhrzeit am gewählten Ort
function nowAt(c){const n=new Date(),x=new Date(n.getTime()+tzHours(c.tz,n)*36e5);return{date:x.toISOString().slice(0,10),time:x.toISOString().slice(11,16)}}
const timesFor=(date)=>prayerTimes(date,S.city,S.method||"diyanet",S.asr||1);
function nextPrayer(){const n=nowAt(S.city),t=timesFor(n.date),list=PRAYERS.filter(p=>p[0]!=="sunrise");
 let hit=list.find(([k])=>t[k]>n.time),time,tomorrow=false;
 if(hit)time=t[hit[0]];else{hit=list[0];tomorrow=true;time=timesFor(new Date(Date.parse(n.date)+864e5).toISOString().slice(0,10)).fajr}
 const mins=s=>+s.slice(0,2)*60+ +s.slice(3),diff=(mins(time)-mins(n.time)+(tomorrow?1440:0));
 return{key:hit[0],name:hit[1],time,in:diff>=60?Math.floor(diff/60)+" Std. "+diff%60+" Min.":diff+" Min."}}

const HADITHS=[["Die Taten werden nach den Absichten beurteilt, und jedem steht zu, was er beabsichtigt hat.","Bukhari, Muslim"],["Keiner von euch glaubt wirklich, bis er für seinen Bruder wünscht, was er für sich selbst wünscht.","Bukhari, Muslim"],["Wer an Allah und den Jüngsten Tag glaubt, soll Gutes sprechen oder schweigen.","Bukhari, Muslim"],["Ein Muslim ist, wer andere Muslime mit seiner Zunge und seiner Hand nicht verletzt.","Bukhari, Muslim"],["Macht es leicht und nicht schwer, bringt frohe Botschaft und schreckt nicht ab.","Bukhari, Muslim"],["Die Besten unter euch sind jene, die den Koran lernen und ihn lehren.","Bukhari"],["Stark ist nicht, wer andere niederringt, sondern wer sich im Zorn beherrscht.","Bukhari, Muslim"],["Reinheit ist die Hälfte des Glaubens.","Muslim"],["Ein gutes Wort ist eine Sadaqa.","Bukhari, Muslim"],["Die Allah liebsten Taten sind die beständigen, auch wenn sie klein sind.","Bukhari, Muslim"],["Wer einen Weg geht, um Wissen zu suchen, dem erleichtert Allah den Weg ins Paradies.","Muslim"],["Allah schaut nicht auf euer Äußeres und euren Besitz, sondern auf eure Herzen und Taten.","Muslim"],["Sadaqa verringert den Besitz nicht.","Muslim"],["Ein Mann bat um Rat. Der Prophet sagte: Werde nicht zornig.","Bukhari"],["Um zwei Gaben werden viele Menschen betrogen: Gesundheit und freie Zeit.","Bukhari"],["Sei in dieser Welt wie ein Fremder oder ein Reisender.","Bukhari"],["Reichtum ist nicht viel Besitz. Wahrer Reichtum ist die Genügsamkeit der Seele.","Bukhari, Muslim"],["Hütet euch vor Verdächtigungen, denn Verdacht ist die verlogenste Rede.","Bukhari, Muslim"],["Beneidet einander nicht, hasst einander nicht und seid als Diener Allahs Geschwister.","Muslim"],["Wer einem Gläubigen eine Not nimmt, dem nimmt Allah eine Not am Tag der Auferstehung.","Muslim"],["Allah hilft Seinem Diener, solange der Diener seinem Bruder hilft.","Muslim"],["Wer nicht barmherzig ist, dem wird keine Barmherzigkeit erwiesen.","Bukhari, Muslim"],["Wahrhaftigkeit führt zur Güte, und Güte führt ins Paradies.","Bukhari, Muslim"],["Etwas Schädliches vom Weg zu räumen ist eine Sadaqa.","Bukhari, Muslim"],["Allah ist schön und liebt die Schönheit.","Muslim"],["Allah ist sanft und liebt die Sanftmut in allen Angelegenheiten.","Bukhari, Muslim"],["Ein Gläubiger lässt sich nicht zweimal aus demselben Loch beißen.","Bukhari, Muslim"],["Die Religion ist aufrichtiger Rat.","Muslim"],["Erstaunlich ist die Lage des Gläubigen: Trifft ihn Freude, dankt er, trifft ihn Leid, ist er geduldig. Beides ist gut für ihn.","Muslim"],["Zwei Worte sind leicht auf der Zunge und schwer auf der Waage: SubhanAllahi wa bihamdihi, SubhanAllahil-Azim.","Bukhari, Muslim"],["Am nächsten ist der Diener seinem Herrn in der Niederwerfung, darum macht dort viel Dua.","Muslim"],["Wer an Allah und den Jüngsten Tag glaubt, soll seinen Gast ehren.","Bukhari, Muslim"],["Verachte keine gute Tat, auch wenn es nur ist, deinem Bruder mit freundlichem Gesicht zu begegnen.","Muslim"],["Zu den Besten unter euch gehören jene mit dem besten Charakter.","Bukhari, Muslim"],["Der starke Gläubige ist besser und Allah lieber als der schwache, und in beiden ist Gutes.","Muslim"],["Wer zu etwas Gutem anleitet, erhält den gleichen Lohn wie der, der es tut.","Muslim"],["Die gebende Hand ist besser als die nehmende.","Bukhari, Muslim"],["Wer möchte, dass sein Unterhalt vermehrt und sein Leben verlängert wird, soll die Verwandtschaftsbande pflegen.","Bukhari, Muslim"],["Der Muslim ist der Bruder des Muslims. Er tut ihm kein Unrecht und lässt ihn nicht im Stich.","Bukhari, Muslim"],["Allah ist gut und nimmt nur Gutes an.","Muslim"]];
const hadithToday=()=>HADITHS[Math.round(Date.parse(day())/864e5)%HADITHS.length];
const hadithCard=cls=>{const[text,source]=hadithToday();return h("div",{class:"hadith "+(cls||"")},h("small",{},"Hadith des Tages · Prophet Muhammad ﷺ"),h("p",{},"„"+text+"“"),h("cite",{},"Sahih "+source+" · sinngemäß"))};

/* ---- Uhr und Fastenzeiten ---- */
const secsAt=c=>{const d=new Date(),x=new Date(d.getTime()+tzHours(c.tz,d)*36e5);return x.getUTCHours()*3600+x.getUTCMinutes()*60+x.getUTCSeconds()};
const hm=s=>+s.slice(0,2)*3600+ +s.slice(3)*60,dur=s=>Math.floor(s/3600)+":"+String(Math.floor(s%3600/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0");
function fastState(){const n=nowAt(S.city),t=timesFor(n.date),now=secsAt(S.city),from=hm(t.fajr),to=hm(t.maghrib);
 if(now<from)return["Sahur endet in",dur(from-now)];if(now<to)return["Iftar in",dur(to-now)];
 const next=timesFor(new Date(Date.parse(n.date)+864e5).toISOString().slice(0,10));return["Nächster Sahur endet in",dur(86400-now+hm(next.fajr))]}
function hijri(){try{const d=new Date(nowAt(S.city).date+"T12:00Z"),f=o=>new Intl.DateTimeFormat("de-DE-u-ca-islamic-umalqura",{...o,timeZone:"UTC"}).format(d);
  return{text:f({day:"numeric",month:"long",year:"numeric"}),ramadan:+new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{month:"numeric",timeZone:"UTC"}).format(d)===9}}catch(e){return{text:"",ramadan:false}}}
function fastBox(t){const[label,val]=fastState(),hj=hijri(),len=hm(t.maghrib)-hm(t.fajr);
 return[h("h3",{},hj.ramadan?"Fasten · Ramadan":"Fastenzeit"),h("div",{class:"fast"},h("div",{},h("small",{},"Sahur bis (Imsak)"),h("b",{},t.fajr)),h("div",{},h("small",{},"Iftar (Maghrib)"),h("b",{},t.maghrib)),
  h("div",{class:"wide"},h("small",{id:"fast-label"},label),h("b",{id:"fast-left"},val),h("small",{},"Fastendauer heute: "+Math.floor(len/3600)+" Std. "+Math.floor(len%3600/60)+" Min."+(hj.text?" · "+hj.text:""))))]}
setInterval(()=>{if(!S.city||!$("#fast-left"))return;const[label,val]=fastState();$("#fast-label").textContent=label;$("#fast-left").textContent=val;const c=$("#live-clock");if(c)c.textContent=dur(secsAt(S.city)).padStart(8,"0")},1000);

/* ---- beliebigen Ort finden ---- */
async function findPlace(q,btn){q=q.trim();if(!q){toast("Gib einen Ort oder eine Postleitzahl ein");return}if(!sample){toast("Die Ortssuche geht in dieser Ansicht nicht");return}
 btn.disabled=true;btn.textContent="Suche…";
 try{const r=await sample.json(`Wo liegt "${q.slice(0,80)}"? Wenn unklar, nimm den Ort in Deutschland. Antworte nur mit JSON {"name":"Ortsname","lat":Breite,"lon":Länge,"tz":"IANA-Zeitzone"}. Unbekannt: {"name":""}.`,{cache:false});
  if(!r?.name||!(Math.abs(r.lat)<66)||!(Math.abs(r.lon)<=180))throw 0;new Intl.DateTimeFormat("de",{timeZone:r.tz});
  picking=false;setCity({name:String(r.name).slice(0,40),lat:+r.lat,lon:+r.lon,tz:r.tz})}
 catch(e){toast("Ort nicht gefunden");btn.disabled=false;btn.textContent="Diesen Ort suchen"}}

/* ---- Kompass ---- */
let heading=null,compass="aus";
// Läuft sofort mit, ohne zu fragen: Daten kommen nur, wenn der Kompass schon erlaubt ist
function onTilt(e){const h_=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?360-e.alpha:null);if(h_==null)return;heading=h_;if(compass!=="an"){compass="an";if(!L&&S.city)renderPage("pray")}turn()}
function listen(){addEventListener("deviceorientationabsolute",onTilt);addEventListener("deviceorientation",onTilt)}
listen();
const QIBLA_URL="https://ferdi-pixel-code.github.io/stringo-qibla/#gebet";
let perm=null,motionState=null;
(async()=>{try{perm=await window.claude?.use?.("permissions");motionState=await perm?.state("motion");if(motionState==="unavailable"){compass="fehlt";if(!L&&S.city&&$("#p-pray"))renderPage("pray")}}catch(e){}})();
async function startCompass(){tone([]);
 try{if(perm&&motionState!=="granted"){const r=await perm.request(["motion"]);motionState=await perm.state("motion");if(motionState!=="granted")throw r}
  // iPhone: diese Abfrage muss direkt aus dem Antippen kommen
  const ask_=window.DeviceOrientationEvent?.requestPermission?.bind(DeviceOrientationEvent);
  if(ask_&&await ask_()!=="granted")throw 0;
  compass="start";listen();home();setTimeout(()=>{if(compass==="start"){compass="fehlt";home()}},1500)}catch(e){compass="fehlt";home()}}
// Drehwinkel fortlaufend zählen, damit die Scheibe bei Norden nicht einmal herumspringt
let spin=0,aligned=false;
function turn(){const d=$(".dial");if(!d||heading==null||!S.city)return;
 spin+=((-heading-spin)%360+540)%360-180;d.style.transform=`rotate(${spin}deg)`;
 const off=Math.abs((qibla(S.city)-heading+540)%360-180),was=aligned;
 aligned=aligned?off<9:off<5;
 $(".compass")?.classList.toggle("hit",aligned);$("#p-pray")?.classList.toggle("facing",aligned);
 const l=$("#qibla-hint");if(l)l.textContent=aligned?"Du stehst Richtung Mekka":"Dreh dich, bis die Kaaba oben ist";
 if(aligned&&!was&&tab==="pray"&&!L){if(S.vib)buzz(true);tone([784,1047]);$(".compass")?.scrollIntoView({block:"nearest",behavior:"smooth"})}}
function compassView(){const q=qibla(S.city),el=h("div",{class:"compass"});
 el.innerHTML=`<svg viewBox="0 0 200 200" role="img" aria-label="Qibla ${Math.round(q)} Grad ab Norden"><g class="dial"><circle cx="100" cy="100" r="92"/>${Array.from({length:36},(_,i)=>`<path d="M100 10v${i%9?5:10}" transform="rotate(${i*10} 100 100)"/>`).join("")}<text x="100" y="34">N</text><text x="172" y="105">O</text><text x="100" y="177">S</text><text x="28" y="105">W</text><g transform="rotate(${q} 100 100)"><path class="needle" d="M100 30l11 30h-7v40h-8V60h-7z"/><rect class="kaaba" x="91" y="8" width="18" height="16" rx="2"/><path class="gold" d="M91 13h18"/></g><circle class="mid" cx="100" cy="100" r="5"/></g><path class="target" d="M100 12l-8-12h16z"/></svg>`;return el}

/* ---- Ansicht ---- */
let picking=false,citySearch="",prayOpen=false,prayView="today";
function setCity(c){S.city=c;picking=false;citySearch="";save();home()}
function cityPicker(body){const list=h("div"),own={lat:"",lon:""};
 const fill=()=>list.replaceChildren(...CITIES.filter(c=>c[0].toLowerCase().includes(citySearch.toLowerCase())).slice(0,40).map(([name,lat,lon,tz])=>row(name,null,()=>setCity({name,lat,lon,tz}))));
 const search=h("input",{id:"city",placeholder:"Stadt, Dorf oder Postleitzahl","aria-label":"Stadt suchen",oninput:()=>{citySearch=search.value;fill()}});search.value=citySearch;fill();
 const coord=(k,ph)=>{const i=h("input",{id:"co-"+k,placeholder:ph,"aria-label":ph,inputmode:"text",oninput:()=>own[k]=parseFloat(i.value.replace(",","."))});return i};
 add(body,h("div",{class:"head"},h("h1",{},"Dein Standort"),S.city?h("button",{class:"chip",onclick:()=>{picking=false;home()}},"Abbrechen"):null),
  h("p",{class:"rom",style:"text-align:left"},"Gib deinen Ort ein. Automatische Ortung per GPS ist in dieser App nicht möglich."),h("div",{class:"quickadd"},search),h("button",{class:"btn",style:"margin-bottom:12px",onclick:e=>findPlace(citySearch,e.currentTarget)},"Diesen Ort suchen"),list,
  h("h3",{},"Oder Koordinaten eingeben"),h("form",{onsubmit:e=>{e.preventDefault();if(!(Math.abs(own.lat)<66&&Math.abs(own.lon)<=180)){toast("Bitte Breite und Länge prüfen");return}setCity({name:"Eigener Ort",lat:own.lat,lon:own.lon,tz:Intl.DateTimeFormat().resolvedOptions().timeZone})}},
   h("div",{class:"quickadd"},coord("lat","Breite, z. B. 50,11"),coord("lon","Länge, z. B. 8,68")),h("button",{class:"btn",type:"submit"},"Übernehmen")))}
const prayedId=d=>"pr-"+d;
function namaz(body){
 const hadith=hadithCard();
 if(!S.city||picking){cityPicker(body);add(body,h("h3",{},"Heute"),hadith);return}
 const n=nowAt(S.city),t=timesFor(n.date),next=nextPrayer(),rec=S.items[prayedId(n.date)],done=rec&&!rec.del?rec.done:{};
 const chip=(label,on,fn)=>h("button",{class:"chip"+(on?" on":""),onclick:fn},label);
 add(body,h("div",{class:"head"},h("h1",{},"Gebet"),h("button",{class:"chip",onclick:()=>{picking=true;home()}},S.city.name)),
  h("div",{class:"hero"},h("small",{},"Nächstes Gebet · in "+next.in),h("div",{},next.name),h("b",{},next.time),h("div",{class:"clock"},"Jetzt: ",h("span",{id:"live-clock"},dur(secsAt(S.city)).padStart(8,"0")))),
  ...PRAYERS.map(([k,name])=>h("div",{class:"row pray"+(k===next.key?" next":"")},k==="sunrise"?h("span",{class:"gap"}):h("button",{class:"tick"+(done[k]?" on":""),role:"checkbox","aria-checked":String(!!done[k]),"aria-label":name+" gebetet",onclick:e=>{const save_=()=>put({id:prayedId(n.date),kind:"prayer",done:{...done,[k]:!done[k]}});if(done[k]){save_();home()}else checkOff(e.currentTarget,save_,()=>{const d=S.items[prayedId(n.date)].done;if(PRAYERS.every(([p])=>p==="sunrise"||d[p]))celebrate("Alle 5 Gebete – maschallah")})}},done[k]?icon("check",16):""),h("span",{class:"main"},name),h("b",{},t[k]))),
  ...fastBox(t),hadith,h("h3",{},"Qibla"),compassView(),h("p",{class:"rom"},Math.round(qibla(S.city))+"° von Norden (im Uhrzeigersinn)"),
  WEB?null:h("a",{class:"btn link",href:QIBLA_URL,target:"_blank",rel:"noopener"},"Live-Qibla öffnen"),
  compass==="an"?h("p",{class:"rom",id:"qibla-hint"},"Halte das Handy flach und dreh dich, bis die Kaaba oben ist"):
  compass==="fehlt"?h("p",{class:"rom"},WEB?"Der Kompass liefert keine Daten. Erlaube ihn oder nimm die Kompass-App und dreh dich auf "+Math.round(qibla(S.city))+"°.":"Hier in der App dreht sich der Kompass nicht. Tippe auf „Live-Qibla öffnen“."):
  motionState==="unavailable"?null:h("button",{class:WEB?"btn":"opt",onclick:startCompass},compass==="start"?"Kompass startet…":"Live-Kompass starten"),
  h("details",{class:"more",...(prayOpen?{open:""}:{}),ontoggle:e=>prayOpen=e.target.open},h("summary",{},"Berechnung einstellen"),h("div",{class:"chips"},...Object.entries(METHODS).map(([k,v])=>chip(v[0],(S.method||"diyanet")===k,()=>{S.method=k;save();home()}))),
  h("div",{class:"chips",style:"margin-top:8px"},chip("Asr normal",(S.asr||1)===1,()=>{S.asr=1;save();home()}),chip("Asr Hanafi",S.asr===2,()=>{S.asr=2;save();home()})),
  h("p",{class:"rom",style:"margin-top:12px"},"Berechnete Zeiten. Vergleiche sie einmal mit dem Kalender deiner Moschee.")));
 turn()}
let rang="";
setInterval(()=>{if(!S.city)return;const n=nowAt(S.city),t=timesFor(n.date),hit=PRAYERS.find(([k])=>k!=="sunrise"&&t[k]===n.time);
 if(hit&&rang!==n.date+hit[0]){rang=n.date+hit[0];yes();toast("Gebetszeit: "+hit[1])}},20000);
