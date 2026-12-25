// Belohnungsgefühl beim Abhaken: Funken, Ton, Vibration und bei "alles geschafft" eine kleine Feier.
const WEB=!window.claude;
const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function burst(el,big){if(calm()||!el?.isConnected)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,n=big?26:12,cols=["#7c8cff","#34d399","#fbbf24","#f2f3f5"];
 const ring_=document.createElement("i");ring_.className="ripple";ring_.style.cssText=`left:${x}px;top:${y}px`;document.body.append(ring_);ring_.addEventListener("animationend",()=>ring_.remove());
 for(let i=0;i<n;i++){const p=document.createElement("i"),a=Math.PI*2*i/n+Math.random()*.4,d=(big?70:30)+Math.random()*(big?60:18);p.className="spark";p.style.cssText=`left:${x}px;top:${y}px;background:${cols[i%4]}`;document.body.append(p);
  p.animate([{transform:"translate(-50%,-50%) scale(1)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(0)`,opacity:0}],{duration:550+Math.random()*250,easing:"cubic-bezier(.15,.8,.3,1)"}).onfinish=()=>p.remove()}}
function celebrate(title){document.querySelector(".party")?.remove();const c=h("div",{class:"party-check"},icon("check",56)),e=h("div",{class:"party",role:"status"},c,h("b",{},title));
 document.body.append(e);setTimeout(()=>feel("party"),200);tone([523,659,784,1047]);setTimeout(()=>burst(c,true),250);setTimeout(()=>e.remove(),1900)}
function countUp(el,to,format){if(calm()){el.textContent=format(to);return}const t0=performance.now();
 const f=now=>{const k=Math.min(1,(now-t0)/800);el.textContent=format(to*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
// Erst die Animation zeigen, dann die Ansicht neu zeichnen
function checkOff(btn,fn,after){if(btn.dataset.busy)return;btn.dataset.busy=1;btn.classList.add("on");btn.replaceChildren(icon("check",18));const row_=btn.closest(".row");row_?.classList.add("won");
 const kind=row_?.classList.contains("pray")?"prayer":tab==="lists"&&list==="shop"?"shop":row_?.classList.contains("habit")?"habit":"done";
 feel(kind);tone({prayer:[523,784,1047],shop:[988,1319],habit:[587,740,988],done:[660,880,1320]}[kind]);burst(btn,kind==="prayer");
 setTimeout(()=>{fn();if(!L)home();after?.()},calm()?0:420)}
// Startbildschirm nach der Animation entfernen
document.getElementById("splash")?.addEventListener("animationend",e=>{if(e.animationName==="splashout")e.currentTarget.remove()});
