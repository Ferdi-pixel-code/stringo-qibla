// Gebetszeiten und Qibla, komplett auf dem Gerät berechnet.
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
