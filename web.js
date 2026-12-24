// Eigene Seite (ohne Claude): GPS, Dateien, Chat-Hinweis, offline.
if(WEB){
 document.documentElement.classList.add("web");
 downloads={save:async({filename,data})=>{const url=URL.createObjectURL(new Blob([data],{type:filename.endsWith(".ics")?"text/calendar":"application/json"})),a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}};

 ai=body=>{const off=!navigator.onLine;
  add(body,h("div",{class:"head"},h("h1",{},"KI")),h("div",{class:"hello"},icon("ai",40),h("h2",{},off?"Keine Internetverbindung":"Chat nur im Claude-Stringo"),
   h("p",{class:"rom"},off?"Der Chat ist gerade nicht verfügbar. Alles andere funktioniert weiter.":"Diese Offline-Version hat keinen KI-Chat. Deine Einträge kannst du unter Profil → Sicherung übertragen."),
   off?null:h("a",{class:"btn link",href:"https://claude.ai/artifact/VicQuERngu4WxVdttJTSyA",target:"_blank",rel:"noopener"},"Claude-Stringo öffnen")))};
 composer=()=>null;
 addEventListener("online",()=>{if(!L)home()});addEventListener("offline",()=>{if(!L)home()});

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
  navigator.serviceWorker?.register("sw.js").catch(()=>{})})}
// Kompass startet beim ersten Antippen von „Gebet“ von selbst (das iPhone verlangt dafür einen Tipp)
if(WEB)addEventListener("click",()=>{if(tab==="pray"&&S.city&&!picking&&!L&&compass!=="an"&&compass!=="start"&&compass!=="fehlt")startCompass()});
