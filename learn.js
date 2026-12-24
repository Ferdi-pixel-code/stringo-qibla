// Kurs von A1 bis C1 und Vokabeltrainer mit Wiederholung in Abständen.
// Die ersten 7 Einheiten sind fest eingebaut, alle weiteren erzeugt die KI beim ersten Öffnen und speichert sie.
const TOPICS={
 A1:["Uhrzeit & Wochentage","Farben & Kleidung","Wohnen","Körper","Wichtige Verben"],
 A2:["Tagesablauf","Einkaufen","Im Restaurant","Nach dem Weg fragen","Wetter & Jahreszeiten","Arbeit & Beruf","Freizeit","Von früher erzählen","Reisen","Pläne für die Zukunft"],
 B1:["Gefühle","Beim Arzt","Studium","Wohnungssuche","Medien","Umwelt","Meinung äußern","Bewerbung","Kultur & Feste","Beziehungen","Gründe & Bedingungen","Erlebnisse"],
 B2:["Politik","Wirtschaft","Technik","Wissenschaft","Gesellschaft","Argumentieren","Höflichkeit & Möglichkeitsform","Redewendungen","Nachrichten","Arbeitswelt","Literatur","Globalisierung"],
 C1:["Wissenschaftlich schreiben","Abstrakte Begriffe","Sprichwörter","Rhetorik","Recht","Psychologie","Ethik & Philosophie","Ironie & Nuancen","Fachsprache","Präsentieren","Debattieren","Sprachstile"]};
const FIXED=7; // eingebaute Einheiten
const PLAN=[...Array(FIXED).fill("A1"),...Object.entries(TOPICS).flatMap(([l,t])=>t.map(()=>l))];
const EXTRA=Object.values(TOPICS).flat().map(n=>[n,"book"]);
const langUnits=()=>UNITS.concat([["Sätze","chat"]],EXTRA);

/* ---- Einheiten erzeugen und speichern ---- */
const UKEY=(c,u)=>"fuxi-unit-"+c+"-"+u;
let unitCol=null,making=false;
const cached=(c,u)=>{try{return JSON.parse(localStorage.getItem(UKEY(c,u)))}catch(e){return null}};
const uniq=(a,k)=>a.filter((x,i)=>a.findIndex(y=>y[k]===x[k])===i);
function clean(d){const words=uniq(uniq((d?.words||[]).filter(w=>w&&typeof w.t==="string"&&typeof w.de==="string"&&w.t&&w.de).map(w=>({t:w.t.slice(0,60),r:String(w.r||"").slice(0,80),de:w.de.slice(0,80)})),"t"),"de");
 const sentences=(d?.sentences||[]).filter(s=>Array.isArray(s?.parts)&&s.parts.length>1&&s.parts.every(p=>typeof p==="string"&&p)&&typeof s.de==="string"&&s.de).map(s=>({parts:s.parts.slice(0,20),de:s.de.slice(0,200)}));
 if(words.length<8||sentences.length<3)throw{code:"invalid_json"};
 return{words,sentences,grammar:{title:String(d.grammar?.title||"").slice(0,80),text:String(d.grammar?.text||"").slice(0,700)}}}
async function loadUnit(c,u){let d=cached(c,u);if(d)return d;
 if(unitCol){try{const s=await unitCol.doc(c+"-"+u).get();if(s.exists)d=JSON.parse(JSON.stringify(s.data()))}catch(e){}}
 if(!d){if(!sample)throw{code:"not_granted"};
  d=clean(await sample.json(`Erstelle eine Lerneinheit für Deutschsprachige. Zielsprache: ${LANG[c].n}. Niveau nach GER: ${PLAN[u]}. Thema: ${langUnits()[u][0]}.
Antworte nur mit JSON: {"words":[{"t":"Wort in der Zielsprache","r":"Lautschrift in lateinischer Schrift, leer bei lateinischem Alphabet","de":"deutsche Bedeutung"}],"sentences":[{"parts":["Satz","in","Bausteinen"],"de":"deutsche Übersetzung ohne Satzzeichen"}],"grammar":{"title":"ein passendes Grammatikthema","text":"Erklärung auf Deutsch mit einem Beispiel, höchstens 70 Wörter"}}
Genau 12 Wörter (bei Nomen mit Artikel, falls die Sprache einen hat) und 8 Sätze, Schwierigkeit passend zu ${PLAN[u]}. Jedes Wort und jede Bedeutung nur einmal. "parts" in richtiger Reihenfolge und ohne Satzzeichen.`,{cache:false}));
  unitCol?.doc(c+"-"+u).set(d).catch(()=>{})}
 try{localStorage.setItem(UKEY(c,u),JSON.stringify(d))}catch(e){}
 return d}
function genTasks(c,d,step){const L_=LANG[c],w=d.words,half=Math.ceil(w.length/2);
 const pick=step===0?w.slice(0,half).slice(0,6):step===1?w.slice(half).slice(0,6):mix(w).slice(0,4);
 const others=x=>mix(w.filter(y=>y!==x)).slice(0,3),tasks=[];
 pick.forEach(x=>tasks.push({type:"choice",q:`Wie heißt „${x.de}“?`,lang:L_,opts:mix([x,...others(x)]).map(o=>({v:o.t,sub:o.r,say:o.t})),right:x.t,sol:x.t+(x.r?" ("+x.r+")":"")}));
 mix(pick).slice(0,2).forEach(x=>tasks.push({type:"choice",q:"Was bedeutet das?",show:x.t,sub:x.r,speak:x.t,lang:L_,opts:mix([x,...others(x)]).map(o=>({v:o.de})),right:x.de,sol:x.de}));
 const l=mix(pick)[0];tasks.push({type:"choice",q:"Was hörst du?",listen:l.t,lang:L_,opts:mix([l,...others(l)]).map(o=>({v:o.de})),right:l.de,sol:l.t+" = "+l.de});
 const builds=mix(d.sentences).slice(0,[1,2,5][step]).map((s,i)=>{const toDe=i%2===1,answer=toDe?s.de.split(" "):s.parts,target=s.parts.join(L_.v.startsWith("ja")||L_.v.startsWith("zh")?"":" ");
  const extra=mix([...new Set(d.sentences.flatMap(x=>toDe?x.de.split(" "):x.parts))].filter(x=>!answer.includes(x))).slice(0,3);
  return{type:"build",q:"Übersetze den Satz",show:toDe?target:s.de,speak:toDe?target:null,after:target,answer,bank:mix(answer.concat(extra)),lang:L_,rtl:L_.rtl&&!toDe}});
 return mix(tasks).concat([{type:"match",q:"Finde die Paare",pairs:mix(w).slice(0,4).map(x=>({t:x.t,r:x.r,label:x.de})),lang:L_}],builds)}

/* Bildschirm während die KI schreibt, und Grammatik vor der ersten Lektion */
function screen(...kids){app.replaceChildren(h("div",{class:"lbody"},h("div",{class:"done"},...kids)))}
async function startGen(u,step,index){if(making)return;making=true;const c=S.course,token={};L=token;
 const cancel=h("button",{class:"chip",onclick:()=>{L=null;home()}},"Abbrechen");
 screen(h("div",{class:"spinner"}),h("h2",{},"Deine Lektion wird vorbereitet"),h("p",{class:"rom"},langUnits()[u][0]+" · "+PLAN[u]),cancel);
 try{const d=await loadUnit(c,u);if(L!==token)return;
  const go_=()=>begin(u,step,index,genTasks(c,d,step),step===0?d.words.slice(0,6):step===1?d.words.slice(6):d.words);
  if(step===0&&d.grammar.text)screen(h("h2",{},d.grammar.title||"Grammatik"),h("p",{class:"gram"},d.grammar.text),h("button",{class:"btn",onclick:go_},"Los gehts"));else go_()}
 catch(e){if(L!==token)return;screen(icon("close",48),h("h2",{},"Das hat nicht geklappt"),h("p",{class:"rom"},WEB?"Neue Einheiten erstellt nur die KI im Claude-Stringo. Lerne sie dort und übertrage sie mit der Sicherung.":e.code==="not_granted"?"Für neue Einheiten muss die App Claude nutzen dürfen.":e.code==="rate_limited"?"Dein Nutzungslimit ist gerade erreicht. Versuch es später.":"Versuch es nochmal."),
   h("button",{class:"btn",onclick:()=>startGen(u,step,index)},"Nochmal"),h("button",{class:"chip",onclick:()=>{L=null;home()}},"Zurück"))}
 finally{making=false}}

/* ---- Vokabeln ---- */
const hash=s=>{let n=5381;for(const ch of s)n=(n*33^ch.codePointAt(0))>>>0;return n.toString(36)};
const vid=(c,t)=>"v-"+c+"-"+hash(t);
function addWords(c,words){let n=0;for(const w of words){const id=vid(c,w.t);if(S.items[id])continue;put({id,kind:"vocab",lang:c,t:w.t,r:w.r||"",de:w.de,name:w.t,iv:0,reps:0,ease:2.5,due:day()});n++}return n}
const fixedWords=(c,u)=>LANG[c].w[u].split(",").map((x,j)=>{const[t,r]=x.split("~");return{t,r,de:DE[u][j]}});
// Wörter aus schon geschafften Lektionen nachtragen
function backfill(){for(const c in LANG){const done=S.done[c]||0;for(let u=0;u<6&&done>u*3;u++)addWords(c,fixedWords(c,u))}}
const words=c=>items("vocab").filter(w=>!c||w.lang===c);
const dueWords=c=>words(c).filter(w=>w.due<=day());
function schedule(w,g){let{iv=0,reps=0,ease=2.5}=w;
 if(g===0){iv=0;reps=0;ease-=.2}
 else{if(g===1){iv=Math.max(1,Math.round(iv*1.2));ease-=.15}
  if(g===2)iv=reps===0?1:reps===1?3:Math.round(iv*ease);
  if(g===3){iv=reps===0?4:Math.round(Math.max(iv,1)*ease*1.3);ease+=.15}reps++}
 iv=Math.min(iv,365);return{...w,iv,reps,ease:Math.max(1.3,ease),due:day(iv)}}
let review=null,vlang="",vsearch="";
function startReview(){const q=mix(dueWords(vlang)).slice(0,30).map(w=>w.id);if(!q.length)return;review={queue:q,total:q.length,open:false,good:0};home()}
function card(body){const w=S.items[review.queue[0]];
 if(!w||w.del){review.queue.shift();if(!review.queue.length)return endReview(body);return card(body)}
 const lang=LANG[w.lang],back=w.reps%2===1; // abwechselnd in beide Richtungen
 const rate=(g,label,cls)=>h("button",{class:"rate "+cls,onclick:()=>{put(schedule(w,g));review.queue.shift();if(g===0)review.queue.push(w.id);else review.good++;review.open=false;home()}},h("b",{},label),h("small",{},g===0?"gleich":schedule(w,g).iv+" T"));
 add(body,h("div",{class:"head"},h("button",{class:"chip",onclick:()=>{review=null;home()}},"Beenden"),h("span",{class:"rom"},review.queue.length+" übrig")),
  h("div",{class:"flash"},h("small",{},lang.n),h("div",{class:"big",dir:"auto"},back?w.t:w.de),back&&w.r?h("div",{class:"rom"},w.r):null,
   review.open?h("div",{class:"answer"},h("div",{class:"big",dir:"auto"},back?w.de:w.t),!back&&w.r?h("div",{class:"rom"},w.r):null):null,
   back||review.open?h("button",{class:"say","aria-label":"Vorlesen",onclick:()=>say(w.t,lang.v)},icon("speaker",22)):null),
  review.open?h("div",{class:"rates"},rate(0,"Nochmal","r0"),rate(1,"Schwer","r1"),rate(2,"Gut","r2"),rate(3,"Leicht","r3")):h("button",{class:"btn",onclick:()=>{review.open=true;home()}},"Antwort zeigen"))}
function endReview(body){const xp=Math.min(20,review.good);review=null;addXp(xp);save();
 add(body,h("div",{class:"done",style:"padding-top:60px"},icon("check",56),h("h2",{},"Wiederholung geschafft"),h("p",{class:"rom"},"+"+xp+" XP"),h("button",{class:"btn",onclick:home},"Weiter")))}
function vocabView(body){
 if(review)return review.queue.length?card(body):endReview(body);
 const langs=[...new Set(words().map(w=>w.lang))];if(vlang&&!langs.includes(vlang))vlang="";
 const due=dueWords(vlang).length,list=h("div");
 const fill=()=>{const q=vsearch.toLowerCase(),found=words(vlang).filter(w=>(w.t+" "+w.de+" "+w.r).toLowerCase().includes(q)).sort((a,b)=>b.at-a.at);
  list.replaceChildren(...found.slice(0,100).map(w=>row(w.t,w.de+" · "+(w.due<=day()?"jetzt fällig":until(daysTo(w.due))),()=>openForm("vocab",w),flag(w.lang,24))),
   ...(found.length?[]:[empty("Noch keine Wörter. Sie kommen automatisch aus deinen Lektionen.")]),...(found.length>100?[empty("Nutze die Suche, um mehr zu finden.")]:[]))};
 const search=h("input",{id:"v-search",placeholder:"Suchen","aria-label":"Vokabeln suchen",oninput:()=>{vsearch=search.value;fill()}});search.value=vsearch;fill();
 add(body,h("div",{class:"head"},h("h1",{},"Vokabeln"),h("button",{class:"chip",onclick:()=>go("learn")},"Zum Kurs")),
  h("div",{class:"hero"},h("small",{},"Heute fällig"),h("b",{},""+due),h("small",{},words(vlang).length+" Wörter gesammelt")),
  due?h("button",{class:"btn",onclick:startReview},"Wiederholen"):null,
  addBtn("Eigenes Wort",()=>openForm("vocab",{lang:vlang||(LANG[S.course]?S.course:"en")})),
  langs.length>1?h("div",{class:"chips",style:"margin-bottom:10px"},...["",...langs].map(c=>h("button",{class:"chip"+(vlang===c?" on":""),onclick:()=>{vlang=c;home()}},c?LANG[c].n:"Alle"))):null,
  h("div",{class:"quickadd"},search),list)}

/* ---- Lernpfad mit Stufen ---- */
let openLevel=null;
async function moreWords(c,u,btn){if(!sample||btn.disabled)return;btn.disabled=true;btn.textContent="Wörter werden gesucht…";
 try{const have=words(c).map(w=>w.t).slice(-400).join(", ");
  const d=await sample.json(`Nenne 20 neue, nützliche Vokabeln in ${LANG[c].n} für Deutschsprachige, Niveau ${PLAN[u]}, Thema "${langUnits()[u][0]}". Nicht diese: ${have}
Antworte nur mit JSON: [{"t":"Wort","r":"Lautschrift oder leer","de":"deutsche Bedeutung"}]`,{cache:false});
  const n=addWords(c,(Array.isArray(d)?d:[]).filter(w=>typeof w?.t==="string"&&typeof w?.de==="string").map(w=>({t:w.t.slice(0,60),de:w.de.slice(0,80),r:String(w.r||"").slice(0,80)})));toast(n+" neue Wörter in deiner Liste");home()}
 catch(e){toast("Das hat nicht geklappt");btn.disabled=false;btn.textContent="+20 Wörter"}}
function talk(c,u){chat=[];web=false;go("ai");ask(`Übe mit mir ${LANG[c].n} auf Niveau ${PLAN[u]} zum Thema "${langUnits()[u][0]}". Führe ein Gespräch in der Sprache, stelle immer nur eine Frage und korrigiere meine Fehler kurz auf Deutsch.`)}
