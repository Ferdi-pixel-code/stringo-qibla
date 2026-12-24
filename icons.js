// Eigene SVG-Icons, Flaggen und Schachfiguren
const P=d=>`<path d="${d}"/>`,C=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`,R=(x,y,w,h,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const ICONS={
 clock:C(12,13,8)+P("M12 9v4l3 2M9 2h6"),
 moon:P("M20 14a8.500 8.500 0 01-10-10 8.500 8.500 0 1010 10zM17 3v5M14.500 5.500h5"),
 home:P("M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"),calendar:R(3,5,18,16,3)+P("M3 10h18M8 3v4M16 3v4"),
 ai:P("M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4"),list:P("M10 6h11M10 12h11M10 18h11M3 6l1.500 1.500L7 5M3 12l1.500 1.500L7 11M3 18l1.500 1.500L7 17"),
 book:P("M2 4h6a4 4 0 014 4v13a3 3 0 00-3-3H2zM22 4h-6a4 4 0 00-4 4v13a3 3 0 013-3h7z"),user:C(12,8,4)+P("M4 21c0-8 16-8 16 0"),
 bell:P("M6 9a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4"),cart:P("M2 3h3l3 12h11l3-9H6")+C(9,20,1.5)+C(18,20,1.5),
 note:P("M5 3h10l5 5v13H5zM15 3v5h5M9 13h7M9 17h5"),euro:P("M17 6a7 7 0 100 12M4 10h9M4 14h9"),
 flame:P("M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 3-6 0 2 1 3 2 3 1-2 2-5 1-8z"),xp:P("M13 2L4 14h7l-1 8 10-12h-7z"),
 target:C(12,12,9)+C(12,12,5)+C(12,12,1),heart:P("M12 20C5 15 3 12 3 8.500a4.500 4.500 0 019-1 4.500 4.500 0 019 1c0 3.500-2 6.500-9 11.500z"),
 globe:C(12,12,9)+P("M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"),badge:C(12,9,6)+P("M9 14l-2 7 5-3 5 3-2-7"),
 speaker:P("M4 9h4l5-4v14l-5-4H4zM17 9c2 2 2 4 0 6"),mic:R(9,3,6,11,3)+P("M5 11a7 7 0 0014 0M12 18v3"),
 up:P("M12 19V5M6 11l6-6 6 6"),stop:R(7,7,10,10,2),image:R(3,4,18,16,3)+P("M3 17l5-5 4 4 3-3 6 6")+C(15,9,1.5),
 close:P("M6 6l12 12M18 6L6 18"),check:P("M5 12l5 5L20 7"),lock:R(5,11,14,10,2)+P("M8 11V8a4 4 0 018 0v3"),
 trophy:P("M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 4 2 5 4 5M17 6h3c0 4-2 5-4 5M12 14v5M8 20h8"),
 wave:P("M4 5h16v11H9l-5 4z"),food:P("M7 3v18M4 3v5a3 3 0 006 0V3M17 3c-3 2-3 10 0 10v8"),family:C(9,8,3.500)+P("M2 20c0-7 14-7 14 0M16 5a3.500 3.500 0 010 6M18 15c3 1 4 3 4 5"),
 numbers:P("M9 4L7 20M17 4l-2 16M4 9h16M3 15h16"),paw:C(5,11,2)+C(9,6,2)+C(15,6,2)+C(19,11,2)+P("M8 18c0-3 2-6 4-6s4 3 4 6c0 2-2 1-4 1s-4 1-4-1z"),
 train:R(6,3,12,14,3)+P("M6 10h12M9 21l1-4M15 21l-1-4M9 14h0M15 14h0"),chat:P("M21 12a8 8 0 01-12 7l-5 2 1-5a8 8 0 1116-4z"),
 plus:P("M12 5v14M5 12h14"),minus:P("M5 12h14"),times:P("M7 7l10 10M17 7L7 17"),divide:P("M5 12h14M12 6h0M12 18h0"),percent:P("M19 5L5 19")+C(7,7,2.500)+C(17,17,2.500),
 fraction:P("M12 3a9 9 0 109 9h-9zM16 3v5h5"),equal:P("M5 9h14M5 15h14"),math:P("M5 4v6M2 7h6M15 7h6M3 15l5 5M8 15l-5 5M15 16h6M15 20h6"),
 chess:P("M9 8a3 3 0 116 0c0 1-1 2-2 3l2 7H9l2-7c-1-1-2-2-2-3zM6 21h12")
};
const svg=(body,vb,w,h,label)=>{const d=document.createElement("span");d.className="ic";d.innerHTML=`<svg viewBox="${vb}" width="${w}" height="${h}" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${body}</svg>`;return d};
const icon=(n,s=22)=>svg(`<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</g>`,"0 0 24 24",s,s);

const F={p:(d,f)=>`<path d="${d}" fill="${f}"/>`,c:(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,r:(x,y,w,h,f,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`,l:(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`};
const star=(x,y,r,f)=>F.p("M"+Array.from({length:10},(_,i)=>{const a=Math.PI*(i/5-.5),q=i%2?r*.45:r;return(x+q*Math.cos(a)).toFixed(1)+" "+(y+q*Math.sin(a)).toFixed(1)}).join("L")+"Z",f);
const bars=(c,v)=>c.map((f,i)=>v?F.r(i*10,0,10,20,f):F.r(0,i*20/c.length,30,20/c.length+.1,f)).join("");
const FLAGS={
 tr:F.r(0,0,30,20,"#e30a17")+F.c(11,10,5,"#fff")+F.c(12.4,10,4,"#e30a17")+star(18,10,2.8,"#fff"),
 en:F.r(0,0,30,20,"#012169")+F.l("M0 0l30 20M30 0L0 20","#fff",4)+F.l("M0 0l30 20M30 0L0 20","#c8102e",1.5)+F.r(12,0,6,20,"#fff")+F.r(0,7,30,6,"#fff")+F.r(13.5,0,3,20,"#c8102e")+F.r(0,8.5,30,3,"#c8102e"),
 es:F.r(0,0,30,20,"#aa151b")+F.r(0,5,30,10,"#f1bf00")+F.r(7,7.5,4,5,"#aa151b",1),
 ja:F.r(0,0,30,20,"#fff")+F.c(15,10,6,"#bc002d"),
 fr:bars(["#0055a4","#fff","#ef4135"],true),
 zh:F.r(0,0,30,20,"#de2910")+star(6,6,4,"#ffde00")+star(12,2.5,1.3,"#ffde00")+star(14,5,1.3,"#ffde00")+star(14,8.5,1.3,"#ffde00")+star(12,11,1.3,"#ffde00"),
 ko:F.r(0,0,30,20,"#fff")+F.p("M10 10a5 5 0 0110 0z","#cd2e3a")+F.p("M10 10a5 5 0 0010 0z","#0047a0")+F.c(12.5,10,2.5,"#cd2e3a")+F.c(17.5,10,2.5,"#0047a0")+F.l("M4 6l4-3M22 3l4 3M4 14l4 3M22 17l4-3","#000",2),
 ar:F.r(0,0,30,20,"#006c35")+F.l("M8 7q2-3 3 0t4 0 3 0 4 0M8 13.5h14M20 12v3","#fff",1.3),
 ru:bars(["#fff","#0039a6","#d52b1e"]),
 pl:bars(["#fff","#dc143c"])
};
const flag=(id,w=30)=>FLAGS[id]?svg(FLAGS[id],"0 0 30 20",w,w*2/3):icon(id==="chess"?"chess":"math",w*.8);

const PIECES={
 p:"M22.5 8a6 6 0 00-3.500 10.900c-3 1.600-4 4.100-4 5.100h4c0 5-4 8-7 11h21c-3-3-7-6-7-11h4c0-1-1-3.500-4-5.100A6 6 0 0022.500 8z",
 r:"M11 8h5v4h4V8h5v4h4V8h5v9l-4 3v11l4 4H11l4-4V20l-4-3z",
 b:"M22.500 4a3 3 0 011.800 5.400C29 13 32 18 31 23c-.8 4-3 5-3.500 7l2 5h-14l2-5c-.5-2-2.700-3-3.500-7-1-5 2-10 6.700-13.600A3 3 0 0122.500 4zM21 16v4h-4v3h4v5h3v-5h4v-3h-4v-4z",
 n:"M13 35c0-9 8-11 8-17-2 2-6 6-10 5-3-1-3-4-1-6l8-9 1-4 4 4c9 1 13 10 12 27z",
 q:"M6 13l7 8 2-13 5 12 2.500-14 2.500 14 5-12 2 13 7-8-5 17 2 5H9l2-5z",
 k:"M21 3h3v4h4v3h-4v5c3-4 15-3 13 6-1 4-5 7-6 9l2 5H12l2-5c-1-2-5-5-6-9-2-9 10-10 13-6v-5h-4V7h4z"
};
function piece(p,size="88%"){const w=p===p.toUpperCase(),t=p.toLowerCase();
 return svg(`<path d="${PIECES[t]}" fill-rule="evenodd" fill="${w?"#fff":"#333"}" stroke="${w?"#333":"#111"}" stroke-width="1.6" stroke-linejoin="round"/><rect x="9" y="36" width="27" height="5" rx="2" fill="${w?"#fff":"#333"}" stroke="${w?"#333":"#111"}" stroke-width="1.6"/>`,"0 0 45 45",size,size,({p:"Bauer",r:"Turm",b:"Läufer",n:"Springer",q:"Dame",k:"König"})[t])}
