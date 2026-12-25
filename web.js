// Eigene Seite (ohne Claude): GPS, Dateien, offline.
if(WEB){
 document.documentElement.classList.add("web");
 downloads={save:async({filename,data})=>{
  if(filename.endsWith(".json")){const file=new File([data],filename,{type:"application/json"});
   if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==="AbortError")throw{code:"declined"}}}}const url=URL.createObjectURL(new Blob([data],{type:filename.endsWith(".ics")?"text/calendar":"application/json"})),a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}};

 // Standort und Kompass laufen nur, solange die Gebetsseite offen ist
 let gpsError="",watch=null,active=false;
 const refresh=()=>{if(!L&&$(".nav")){renderPage("today");renderPage("pray")}};
 const options={enableHighAccuracy:true,timeout:20000,maximumAge:0};
 function found(p,force){const lat=+p.coords.latitude.toFixed(4),lon=+p.coords.longitude.toFixed(4),c=S.city,tz=Intl.DateTimeFormat().resolvedOptions().timeZone,
   moved=!c||c.name!=="Mein Standort"||c.tz!==tz||Math.abs(c.lat-lat)>.01||Math.abs(c.lon-lon)>.015;
  gpsError="";if(force)picking=false;if(moved){S.city={name:"Mein Standort",lat,lon,tz};save()}if(moved||force)refresh()}
 function failed(err,force){const was=gpsError;gpsError=err.code===1?"Standort nicht erlaubt. iPhone: Einstellungen → Datenschutz & Sicherheit → Ortungsdienste.":"Standort gerade nicht gefunden.";if(force)toast(gpsError);if(was!==gpsError)refresh()}
 function locate(){S.manual=false;save();navigator.geolocation?.getCurrentPosition(p=>found(p,true),e=>failed(e,true),options)}
 function sync(){const on=tab==="pray"&&!L&&!document.hidden;
  if(on&&!S.manual&&watch==null&&navigator.geolocation)watch=navigator.geolocation.watchPosition(p=>found(p),e=>failed(e),options);
  if((!on||S.manual)&&watch!=null){navigator.geolocation.clearWatch(watch);watch=null}
  if(on===active)return;active=on;
  if(on)listen();else{removeEventListener("deviceorientationabsolute",onTilt);removeEventListener("deviceorientation",onTilt);aligned=false;$("#p-pray")?.classList.remove("facing")}}
 removeEventListener("deviceorientationabsolute",onTilt);removeEventListener("deviceorientation",onTilt);
 setInterval(sync,400);document.addEventListener("visibilitychange",sync);
 const pick=cityPicker;
 cityPicker=body=>{add(body,h("button",{class:"btn",style:"margin-bottom:14px",onclick:locate},"Meinen Standort verwenden"),gpsError?h("p",{class:"rom"},gpsError):null);pick(body);
  // Ortssuche per KI gibt es hier nicht
  body.querySelectorAll("button").forEach(b=>{if(b.textContent==="Diesen Ort suchen")b.remove()});
  body.querySelectorAll("p").forEach(p=>{if(p.textContent.startsWith("Gib deinen Ort ein"))p.textContent="Normalerweise wird dein Standort automatisch per GPS bestimmt. Hier kannst du auch eine Stadt wählen."})};
 const choose=setCity;setCity=c=>{S.manual=true;choose(c)};

 addEventListener("DOMContentLoaded",()=>{if(location.hash==="#gebet")go("pray");sync();navigator.storage?.persist?.().catch(()=>{});
  cloud="nur auf diesem Gerät · offline noch nicht bereit";
  // erst melden, wenn wirklich alle Dateien gespeichert sind
  // neue Version sofort anzeigen
  if(navigator.serviceWorker?.controller)navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!L&&!document.querySelector(".sheet"))location.reload()},{once:true});
  navigator.serviceWorker?.register("sw.js").then(r=>document.addEventListener("visibilitychange",()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
  navigator.serviceWorker?.ready.then(()=>caches.match("index.html")).then(hit=>{if(!hit)return;cloud="nur auf diesem Gerät · offline bereit ✓";if(!localStorage.getItem("stringo-offline")){localStorage.setItem("stringo-offline","1");toast("Bereit für offline ✓")}if(!L&&sub.today)renderPage("today")}).catch(()=>{})})}
// Kompass startet beim ersten Antippen von „Gebet“ von selbst (das iPhone verlangt dafür einen Tipp)
if(WEB)addEventListener("click",()=>{if(tab==="pray"&&prayView==="today"&&S.city&&!picking&&!L&&compass!=="an"&&compass!=="start"&&compass!=="fehlt")startCompass()});
