// Level 1 bis 1000 mit Rahmen, die immer aufwendiger werden.
const MAXLV=1000,CHECK_CAP=100; // höchstens so viele XP pro Tag fürs Abhaken
// Insgesamt nötige XP für Level l: am Anfang schnell, später Jahre (Level 1000 ≈ 473.000 XP)
const xpFor=l=>Math.round(15*Math.pow(l-1,1.5));
function levelOf(xp){let a=1,b=MAXLV;while(a<b){const m=Math.ceil((a+b)/2);if(xpFor(m)<=xp)a=m;else b=m-1}return a}
// [ab Level, Name, Farbe 1, Farbe 2]
const RANKS=[[1,"Neuling","#5b606d","#5b606d"],[5,"Bronze","#c57b45","#7a4522"],[10,"Silber","#e8edf5","#8c95a5"],[25,"Gold","#ffd96b","#b57b0d"],[50,"Platin","#d8fbff","#62b6c4"],
 [75,"Smaragd","#6dffc0","#0b8f5c"],[100,"Saphir","#7ab6ff","#2a3fd0"],[150,"Rubin","#ff8a9b","#b3123b"],[200,"Amethyst","#e0a2ff","#6a1fc2"],[300,"Diamant","#ffffff","#6fd6ff"],
 [400,"Meister","#ffb46b","#ff2d55"],[500,"Großmeister","#ff5fd2","#5b5bff"],[650,"Legende","#fff0a8","#ff7a00"],[800,"Mythisch","#8dfff0","#b84dff"],[1000,"Unsterblich","#fff6c2","#ff3df0"]];
const rankIndex=l=>{let i=0;while(i+1<RANKS.length&&l>=RANKS[i+1][0])i++;return i};
// Jede Stufe legt eine Schicht dazu: Schein, Drehung, Funken, zweiter Ring, Strahlen, Halbmond
function frameEl(level,size,tier=rankIndex(level)){const[,,c1,c2]=RANKS[tier],mini=size==="mini",letter=(S.name||"").trim().charAt(0).toUpperCase();
 const f=h("div",{class:"frame "+(size||"")+(tier>=5?" spinning":"")+(tier>=3?" glowing":"")+(tier===14?" rainbow":""),style:`--c1:${c1};--c2:${c2};--w:${3+Math.min(tier,12)*.45};--g:${tier<3?0:8+tier*2.2}px`},
  tier>=9&&!mini?h("i",{class:"rays"}):null,h("i",{class:"rim"}),tier>=8?h("i",{class:"rim2"}):null,
  h("div",{class:"face"},letter||icon("user",mini?20:44)));
 if(tier>=6&&!mini){const n=Math.min(12,(tier-5)*2);for(let i=0;i<n;i++)f.append(h("i",{class:"orb",style:`--a:${360*i/n}deg;--d:${(i%3)*.4}s`}))}
 if(tier>=11&&!mini){const c=h("span",{class:"crown"});c.innerHTML='<svg viewBox="0 0 40 40" width="34" height="34"><path d="M27 6a15 15 0 1 0 7 22A12.5 12.5 0 0 1 27 6z"/></svg>';f.append(c)}
 return f}
function levelCard(){const lv=levelOf(S.life||0),t=rankIndex(lv),from=xpFor(lv),to=xpFor(lv+1),next=RANKS[t+1];
 return h("div",{class:"lvcard",style:`--c1:${RANKS[t][2]};--c2:${RANKS[t][3]}`},frameEl(lv,"big"),h("h2",{},RANKS[t][1]),h("b",{class:"lv"},"Level "+lv),
  h("div",{class:"bar"},h("i",{style:`width:${lv>=MAXLV?100:100*((S.life||0)-from)/(to-from)}%`})),
  h("small",{},lv>=MAXLV?"Höchstes Level erreicht":((S.life||0)-from)+" / "+(to-from)+" XP bis Level "+(lv+1)),
  next?h("small",{},"Nächster Rahmen: "+next[1]+" ab Level "+next[0]):null,
  h("details",{class:"more",...(ranksOpen?{open:""}:{}),ontoggle:e=>ranksOpen=e.target.open},h("summary",{},"Alle Rahmen ansehen"),
   h("div",{class:"ranks"},...RANKS.map(([min,name],i)=>h("div",{class:lv>=min?"":"locked"},frameEl(min,"small",i),h("small",{},name),h("small",{},"ab "+min))))),
  h("p",{class:"rom"},"Level-XP: Aufgabe, Routine, Gebet je 10, Einkauf 2, höchstens "+CHECK_CAP+" pro Tag. Lernen hat eigene XP und zählt hier nicht."))}
let ranksOpen=false;
function checkLevel(){const lv=levelOf(S.life||0);if(S.lv==null){S.lv=lv;save();return}
 if(lv<=S.lv)return;const rankUp=rankIndex(lv)>rankIndex(S.lv);S.lv=lv;save();
 const show=()=>celebrate(rankUp?"Neuer Rahmen: "+RANKS[rankIndex(lv)][1]:"Level "+lv);document.querySelector(".party")?setTimeout(show,2000):show()}
// XP fürs Abhaken: jede Sache zählt nur einmal
function award(key,xp){if(S.got?.d!==day())S.got={d:day(),k:[],n:0};if(S.got.k.includes(key))return;S.got.k.push(key);
 const gain=Math.min(xp,CHECK_CAP-S.got.n);if(gain<=0){save();return}S.got.n+=gain;S.life=(S.life||0)+gain;save();toast("+"+gain+" XP");checkLevel()}
const plainPut=put;
put=x=>{const old=x.id?S.items[x.id]:null;
 // Aufgaben und Einkäufe merken sich, dass es dafür schon XP gab
 const once=(x.kind==="task"||x.kind==="shop")&&x.done&&old&&!old.done&&!x.got;if(once)x={...x,got:1};
 const saved=plainPut(x),today=day();
 if(once)award(x.kind+":"+saved.id,x.kind==="task"?10:2);
 if(x.kind==="habit"&&x.days?.[today]&&!old?.days?.[today])award("habit:"+saved.id,10);
 if(x.kind==="prayer"&&!x.del)for(const k in x.done||{})if(x.done[k]&&!old?.done?.[k])award(saved.id+":"+k,10);
 return saved};
const plainProfile=profile;
profile=body=>{plainProfile(body);body.querySelector("h1").after(levelCard())};
addEventListener("DOMContentLoaded",checkLevel);
