// Brett: 64 Felder, Index 0 = a8. Großbuchstaben = Weiß. Ohne Rochade und en passant.
const Chess={
 parse(fen){const b=[];for(const r of fen.split(" ")[0].split("/"))for(const c of r)if(+c)for(let i=0;i<+c;i++)b.push("");else b.push(c);return b},
 white:p=>p!==""&&p===p.toUpperCase(),
 pseudo(b,i){const p=b[i],t=p.toLowerCase(),w=this.white(p),x=i%8,y=i>>3,out=[];
  const at=(x,y)=>x>=0&&x<8&&y>=0&&y<8?y*8+x:-1,own=j=>b[j]&&this.white(b[j])===w;
  const slide=(d,max)=>{for(const[dx,dy]of d)for(let k=1;k<=max;k++){const j=at(x+dx*k,y+dy*k);if(j<0||own(j))break;out.push(j);if(b[j])break}};
  const O=[[1,0],[-1,0],[0,1],[0,-1]],D=[[1,1],[1,-1],[-1,1],[-1,-1]];
  if(t==="r")slide(O,7);if(t==="b")slide(D,7);if(t==="q")slide(O.concat(D),7);if(t==="k")slide(O.concat(D),1);
  if(t==="n")slide([[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],1);
  if(t==="p"){const d=w?-1:1,f=at(x,y+d);if(f>=0&&!b[f]){out.push(f);const g=at(x,y+2*d);if(y===(w?6:1)&&!b[g])out.push(g)}
   for(const dx of[-1,1]){const j=at(x+dx,y+d);if(j>=0&&b[j]&&!own(j))out.push(j)}}
  return out},
 move(b,a,z){const n=b.slice();n[z]=n[a];n[a]="";if(n[z]==="P"&&z<8)n[z]="Q";if(n[z]==="p"&&z>55)n[z]="q";return n},
 inCheck(b,w){const k=b.indexOf(w?"K":"k");return k>=0&&b.some((p,i)=>p&&this.white(p)!==w&&this.pseudo(b,i).includes(k))},
 legal(b,i){const w=this.white(b[i]);return this.pseudo(b,i).filter(j=>!this.inCheck(this.move(b,i,j),w))},
 mated(b,w){return this.inCheck(b,w)&&!b.some((p,i)=>p&&this.white(p)===w&&this.legal(b,i).length)}
};
// Matt in 1 (Weiß am Zug)
const MATES=["6k1/5ppp/8/8/8/8/5PPP/3R2K1","7k/8/6K1/8/8/8/8/1Q6","k7/8/1K6/8/8/8/8/7R","6rk/6pp/8/6N1/8/8/8/6K1","r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR","6k1/4Rppp/8/8/8/8/8/4R1K1","7k/R7/8/8/8/8/8/1R4K1","6k1/8/6K1/8/8/8/8/Q7"];
if(typeof module!=="undefined")module.exports={Chess,MATES};
