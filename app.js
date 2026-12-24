const $=s=>document.querySelector(s);
let here=null,heading=null,spin=0,aligned=false,audio=null,listening=false,compassError="";
try{here=JSON.parse(localStorage.getItem("qibla-ort"))}catch(e){}
$("#ticks").innerHTML=Array.from({length:36},(_,i)=>`<path class="tick" d="M100 10v${i%9?5:10}" transform="rotate(${i*10} 100 100)"/>`).join("");

function show(){
 if(!here)return;
 const c={lat:here.lat,lon:here.lon,tz:Intl.DateTimeFormat().resolvedOptions().timeZone},q=qibla(c),n=nowAt(c),t=prayerTimes(n.date,c);
 $("#mecca").removeAttribute("hidden");$("#mecca").setAttribute("transform",`rotate(${q} 100 100)`);
 $("#deg").textContent=`Mekka: ${Math.round(q)}° von Norden`;
 $("#place").textContent=`Dein Standort: ${c.lat.toFixed(3)}, ${c.lon.toFixed(3)}`+(here.acc?` (±${Math.round(here.acc)} m)`:"");
 const next=PRAYERS.find(([k])=>k!=="sunrise"&&t[k]>n.time);
 $("#times").replaceChildren(...PRAYERS.map(([k,name])=>{const li=document.createElement("li");if(next&&next[0]===k)li.className="next";
  const a=document.createElement("span"),b=document.createElement("b");a.textContent=name;b.textContent=t[k];li.append(a,b);return li}));
 $("#note").hidden=false;turn()}

function beep(){try{[784,1047].forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+i*.09;o.frequency.value=f;g.gain.setValueAtTime(.12,at);g.gain.exponentialRampToValueAtTime(.001,at+.2);o.connect(g).connect(audio.destination);o.start(at);o.stop(at+.2)})}catch(e){}}

function turn(){
 if(heading==null){$("#hint").textContent=compassError;return}
 spin+=((-heading-spin)%360+540)%360-180;$("#dial").style.transform=`rotate(${spin}deg)`;
 if(!here){$("#hint").textContent="Suche deinen Standort…";return}
 const q=qibla(here),d=((q-heading)%360+540)%360-180,was=aligned;
 aligned=Math.abs(d)<(was?9:5);
 document.body.classList.toggle("facing",aligned);
 $("#hint").textContent=aligned?"Du stehst Richtung Mekka":d>0?"Dreh dich nach rechts":"Dreh dich nach links";
 if(aligned&&!was){navigator.vibrate?.([30,60,30]);beep()}}

function onTilt(e){
 let h=e.webkitCompassHeading;
 if(h==null&&e.absolute&&e.alpha!=null)h=360-e.alpha;
 if(h==null)return;
 heading=(h+(screen.orientation?.angle||0)+360)%360;turn()}

async function start(){
 try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume()}catch(e){}
 // iPhone: die Kompass-Abfrage muss direkt aus dem Antippen kommen, also zuerst
 const ask=window.DeviceOrientationEvent?.requestPermission?.bind(window.DeviceOrientationEvent);
 compassError="";
 try{if(ask&&await ask()!=="granted")compassError="Kompass nicht erlaubt. Schließe Safari ganz und versuche es erneut."}catch(e){compassError="Kompass nicht erlaubt. Schließe Safari ganz und versuche es erneut."}
 if(!listening){listening=true;addEventListener("deviceorientationabsolute",onTilt);addEventListener("deviceorientation",onTilt)}
 if(!compassError)setTimeout(()=>{if(heading==null){compassError="Dieses Gerät liefert keine Kompassdaten.";turn()}},2500);
 locate();turn();$("#start").textContent="Standort neu bestimmen"}

function locate(){
 if(!navigator.geolocation){$("#place").textContent="Dieser Browser kann den Standort nicht bestimmen.";return}
 $("#place").textContent="Suche deinen Standort…";
 navigator.geolocation.getCurrentPosition(p=>{here={lat:p.coords.latitude,lon:p.coords.longitude,acc:p.coords.accuracy};try{localStorage.setItem("qibla-ort",JSON.stringify(here))}catch(e){}show()},
  err=>{show();$("#place").textContent=(err.code===1?"Standort nicht erlaubt. iPhone: Einstellungen → Datenschutz & Sicherheit → Ortungsdienste → Safari-Websites.":"Standort gerade nicht gefunden.")+(here?" Zeige den letzten Ort.":"")},
  {enableHighAccuracy:true,timeout:15000,maximumAge:6e4})}

$("#start").addEventListener("click",start);
show();setInterval(show,30000);

// einmal online geöffnet, danach auch ohne Internet
if("serviceWorker" in navigator&&location.protocol==="https:"||location.hostname==="localhost")navigator.serviceWorker?.register("sw.js").then(()=>navigator.serviceWorker.ready).then(()=>{$("#offline").hidden=false}).catch(()=>{});
