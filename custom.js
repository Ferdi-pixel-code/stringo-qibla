// Startseite selbst zusammenstellen und an die Sicherung erinnern.
const SECTIONS=[["ramadan","Ramadan"],["level","Level-Karte"],["hadith","Hadith und Geschichte"],["wissen","Wusstest du?"],["mut","Mentale Stärke"],["prayer","Nächstes Gebet"],["quick","Schnellknöpfe"],["timer","Laufende Timer"],["progress","Tagesfortschritt"],["today","Heute"],["habits","Gewohnheiten"],["remind","Erinnerungen"],["exam","Nächste Klausur"],["week","Nächste 7 Tage"],["more","Außerdem (Einkauf, Vokabeln)"]];
const homeOrder=()=>{const known=SECTIONS.map(s=>s[0]),saved=(S.home?.order||[]).filter(id=>known.includes(id));
 // neue Abschnitte an ihrem Standardplatz einfügen
 known.forEach((id,i)=>{if(!saved.includes(id))saved.splice(i,0,id)});return saved};
function editHome(){const list=h("div",{class:"editlist"}),close=()=>sheet.remove();
 const change=fn=>{S.home={order:homeOrder(),off:{...S.home?.off}};fn(S.home);save();home();paint()};
 const move=(i,d)=>change(c=>{const[x]=c.order.splice(i,1);c.order.splice(i+d,0,x)});
 function paint(){const order=homeOrder();list.replaceChildren(...order.map((id,i)=>{const name=SECTIONS.find(s=>s[0]===id)[1],on=!S.home?.off?.[id];
  return h("div",{class:"editrow"+(on?"":" off")},h("span",{},name),
   h("button",{type:"button",class:"arrow","aria-label":name+" nach oben",...(i?{}:{disabled:""}),onclick:()=>move(i,-1)},"↑"),
   h("button",{type:"button",class:"arrow","aria-label":name+" nach unten",...(i<order.length-1?{}:{disabled:""}),onclick:()=>move(i,1)},"↓"),
   h("button",{type:"button",class:"toggle"+(on?" on":""),role:"switch","aria-checked":String(on),"aria-label":name+" anzeigen",onclick:()=>change(c=>c.off[id]=on)},h("i")))}))}
 const sheet=h("div",{class:"sheet",onclick:e=>{if(e.target===sheet)close()}},h("form",{onsubmit:e=>e.preventDefault()},h("h2",{},"Startseite anpassen"),list,
  h("button",{class:"btn",type:"button",onclick:close},"Fertig"),h("button",{class:"opt",type:"button",onclick:()=>{delete S.home;save();home();paint()}},"Zurücksetzen")));
 paint();document.body.append(sheet)}

// Nur in der Version ohne Konto: dort liegen die Einträge allein auf dem Handy
function backupDue(){if(!WEB)return false;const DAY=864e5,now=Date.now();if(!S.since){S.since=now;store()}
 if(now<(S.backupSnooze||0)||Object.values(S.items).filter(x=>!x.del).length<3)return false;
 return now-(S.backupAt||S.since)>(S.backupAt?30:7)*DAY}
const backupCard=()=>h("div",{class:"remindcard"},h("b",{},"Zeit für eine Sicherung"),h("small",{},"Deine Einträge liegen nur auf diesem Handy. Speichere eine Kopie, damit nichts verloren geht."),
 h("div",{},h("button",{class:"btn",onclick:saveBackup},"Jetzt speichern"),h("button",{class:"chip",onclick:()=>{S.backupSnooze=Date.now()+7*864e5;save();home()}},"In einer Woche")));

const todayFinal=today;
today=body=>{todayFinal(body);const head=body.querySelector(".head"),groups={};
 for(const el of[...body.children]){if(el===head)continue;const id=el.dataset.s||(el.classList.contains("lvrow")?"level":el.classList.contains("ramadan")?"ramadan":"more");(groups[id]=groups[id]||[]).push(el);el.remove()}
 if(backupDue())body.append(backupCard());
 for(const id of homeOrder())if(!S.home?.off?.[id])body.append(...groups[id]||[]);
 body.append(h("button",{class:"chip customize",onclick:editHome},"Startseite anpassen"))};
const mergeHome=merge;
merge=o=>{mergeHome(o);if(o?.home&&!S.home)S.home=o.home};
