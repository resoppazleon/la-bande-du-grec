// Bagarre de Bâtons : cerveau des bots. Ils essaient dans leur tête plusieurs mouvements avec la vraie physique, puis choisissent.
import {pasCoeur,rayon} from './batons_corps.js';
import {ARMES} from './batons_armes.js';
const NIV=[{dec:.34,bruit:.36,reac:.55,garde:.05,cad:2.3,err:.2,vite:5},{dec:.19,bruit:.16,reac:.3,garde:.3,cad:1.4,err:.07,vite:9},{dec:.11,bruit:.065,reac:.15,garde:.65,cad:1.05,err:.015,vite:15}];
const h0=1/30,E={x:0,saut:false,tient:false,bas:false};
const ec=(a,b)=>{let d=(b-a)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;return d};
/** angle de tir vers (x,y) en tenant compte de la chute et du déplacement */
export function visee(A,ox,oy,c,avance=1){let tx=c.x,ty=c.y+.85;if(!A.v)return Math.atan2(ty-oy,tx-ox);let v=A.v+(A.acc?7:0),t=Math.min(1.1,Math.hypot(tx-ox,ty-oy)/v);tx+=c.vx*t*avance*.8;ty+=(c.auSol?0:c.vy*.35)*t*avance+.5*(A.g||0)*t*t;return Math.atan2(ty-oy,tx-ox)}
export class Cerveau{
 constructor(niv){this.n=NIV[niv]||NIV[1];this.tc=Math.random()*.2;this.plan={x:0,j:0,b:0};this.ta=.4+Math.random()*.5;this.tb=0;this.br=0;this.vu=0;this.tg=0;this.juge=new Set();this.errT=0;this.px=0;this.pt=0;this.but=null;this.al=null;this.hy=0}
 essai(f,ar,x,j,b,g){const q={...f.c},o={sol:ar.act,vent:ar.ventF,simu:1};let rk=0,dbl=j===2,i=0,dm=1e9;for(;i<34;i++){E.x=x;E.bas=!!b&&i<9;E.tient=j>0;E.saut=j>0&&(i===0||dbl&&q.vy<1.5&&i>6||q.tMur>.05&&i>5&&q.vy<3&&g.y>q.y+.8);if(E.saut&&i&&q.tMur<=0)dbl=false;pasCoeur(q,E,h0,o);if(i%3===0)rk+=ar.risque(q.x,q.y)*(1-i*.015);const d=Math.hypot(q.x-g.x,(q.y-g.y)*1.2);if(d<dm)dm=d;if(j&&q.auSol&&i>9)break;if(!j&&!b&&i>19&&q.auSol)break}
  const d=Math.hypot(q.x-g.x,(q.y-g.y)*1.25);let s=-(d*.75+dm*.25)-rk*.5-(j?.3:0)-(b?.25:0);if(!q.auSol)s-=ar.fond(q.x,q.y)===null?50:1;if(Math.abs(q.x)>15)s-=40;return s}
 choisit(f,J){const n=this.n,c=f.c,ar=J.ar;let g=null,cible=null,m=1e9;for(const e of J.F)if(e!==f&&e.vivant){const d=Math.hypot(e.c.x-c.x,(e.c.y-c.y)*1.3)-(e===this.cible?1.5:0)+(e.bulle>0||e.gel>0?-1:0);if(d<m){m=d;cible=e}}this.cible=cible;const A=ARMES[f.arme];
  if(!f.arme){let o=null,b=1e9;for(const q of J.objets){const d=Math.hypot(q.x-c.x,(Math.min(q.y,c.y+3)-c.y)*1.3);if(d<b){b=d;o=q}}if(o&&b<m+5)g={x:o.x,y:o.pose?o.y:Math.min(o.y,c.y+2),t:.25}}
  if(!g&&cible){const e=cible.c,s=Math.sign(c.x-e.x)||1;if(!f.arme||A.type==='melee')g={x:e.x+s*Math.min(1,A.portee*.6),y:e.y,t:.25};else{const D=A.dist||5,d=Math.abs(c.x-e.x);g=d<D*.45?{x:c.x+s*3,y:c.y,t:.4}:d>D*1.35||!this.voit?{x:e.x+s*D*.8,y:e.y,t:.6}:{x:c.x,y:c.y,t:1}}}
  if(!g)g={x:0,y:1,t:1};if(this.al){if((this.alT-=n.dec)<0)this.al=null;else g=this.al}
  this.pt+=n.dec;if(this.pt>1.6){if(Math.hypot(c.x-this.px,c.y-this.hy)<.6&&Math.hypot(g.x-c.x,g.y-c.y)>2.2){this.al={x:c.x+(Math.random()-.5)*12,y:c.y+(Math.random()-.4)*4,t:.4};this.alT=.9}this.px=c.x;this.hy=c.y;this.pt=0}
  this.but=g;let best=-1e9,P=null;const es=[[0,0,0],[-1,0,0],[1,0,0],[-1,1,0],[1,1,0],[0,1,0],[-1,2,0],[1,2,0]];if(c.auSol&&c.sur&&c.sur.passe&&g.y<c.y-.6)es.push([0,0,1]);if(!c.auSol&&c.saut2<1&&c.tMur<=0)es.length=3;
  for(const[x,j,b]of es){let s=this.essai(f,ar,x,j,b,g)+Math.random()*n.err*6;if(x===this.plan.x&&j===this.plan.j)s+=.25;if(s>best){best=s;P={x,j,b}}}
  if(Math.random()<n.err*.3)P={x:Math.sign(Math.random()-.5),j:0,b:0};P.neuf=true;P.dbl=P.j===2;P.t=0;this.plan=P}
 /** remplit f.e (entrées du bonhomme) */
 pense(f,dt,J){const n=this.n,e=f.e,c=f.c;e.saut=e.tire=e.garde=e.jette=false;this.tc-=dt;if(this.tc<=0){this.tc=n.dec*(.75+Math.random()*.5);this.choisit(f,J)}
  const P=this.plan,g=this.but;P.t+=dt;e.x=P.x;if(g&&!P.j&&Math.abs(g.x-c.x)<g.t&&Math.abs(g.y-c.y)<1.6)e.x=0;e.tient=P.j>0;e.bas=!!P.b&&P.t<.28;if(P.j){if(P.neuf){e.saut=true;P.neuf=false}else if(P.dbl&&c.vy<1.5&&P.t>.2){e.saut=true;P.dbl=false}else if(c.tMur>.05&&P.t>.17&&c.vy<3&&g&&g.y>c.y+.8)e.saut=true}
  // visée
  const t=this.cible;this.tb-=dt;if(this.tb<=0){this.tb=.45;this.br=(Math.random()+Math.random()-1)*n.bruit}if(!t||!t.vivant){this.vu=0;return}
  const A=ARMES[f.arme],ox=c.x,oy=c.y+1.15,a=visee(A,ox,oy,t.c,this.n.vite>8?1:.3)+this.br;f.vise+=ec(f.vise,a)*Math.min(1,dt*n.vite);
  const dx=t.c.x-c.x,dy=t.c.y-c.y,d=Math.hypot(dx,dy);const R=rayon(J.ar.act,ox,oy,(t.c.x-ox)/(d||1),(t.c.y+.85-oy)/(d||1),d);this.voit=R.d>d-.6;
  let ok=false;const T=A.type;if(T==='poing'||T==='melee')ok=d<A.portee+.45&&Math.abs(dy)<1.5;else if(T==='mine')ok=c.auSol&&d<6;else if(T==='ciel'){const s=J.ar.sous(t.c.x,11);ok=!s||s.y<t.c.y+1}else ok=this.voit&&d<({eclat:4,corde:11,rayon:8.6}[T]||(A.bulle?8:13));
  if(ok&&Math.abs(ec(f.vise,a))<.3)this.vu+=dt;else this.vu=Math.max(0,this.vu-dt*2);this.ta-=dt;if(this.vu>n.reac&&this.ta<=0&&!c.mou0){e.tire=true;this.ta=(T==='rayon'?.02:A.cad||.22)*n.cad+Math.random()*.1*n.cad}
  if(f.arme&&f.mun<=0)e.tire=ok&&this.ta<=0;
  // garde : une seule décision par menace
  this.tg-=dt;if(this.tg<-.3){for(const p of J.proj)if(p.o!==f.i&&!this.juge.has(p)&&Math.hypot(p.x-c.x,p.y-c.y-.8)<3.4&&(p.x-c.x)*p.vx+(p.y-c.y-.8)*p.vy<0){this.juge.add(p);if(Math.random()<n.garde)this.tg=.34}if(t.att&&!this.juge.has(t.att)&&d<2.5){this.juge.add(t.att);if(Math.random()<n.garde*.7)this.tg=.3}if(this.juge.size>60)this.juge.clear()}if(this.tg>0&&f.endu>.2){e.garde=true;e.tire=false}}
}
