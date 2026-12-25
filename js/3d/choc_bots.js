// Choc des Potes : adversaires simulés. Ils n'ont que les mêmes commandes qu'un joueur, avec un temps de réaction et des erreurs.
import {bo,vide} from './choc_combat.js';
import {OBJETS} from './choc_heros.js';
const si=v=>v<0?-1:1,R=Math.random;
// réaction (images), adresse, pause entre deux attaques, défense, chasse au bord
const NIV=[{re:25,ad:.42,pa:46,de:.16,ch:0,rate:.34},{re:16,ad:.66,pa:26,de:.4,ch:.15,rate:.14},{re:10,ad:.85,pa:14,de:.66,ch:.5,rate:.04},{re:6,ad:.97,pa:7,de:.84,ch:.8,rate:0}];
// coup -> commandes à envoyer
const TOUCHE={j1:{b:'frappe',x:.3},co:{b:'frappe',x:1},ha:{b:'frappe',x:.3,y:1},ba:{b:'frappe',x:.3,y:-1},sc:{b:'fort',x:1},sh:{b:'fort',x:.3,y:1},sb:{b:'fort',x:.3,y:-1},pr:{b:'prise',x:.3},an:{b:'frappe'},aa:{b:'frappe',x:1},ar:{b:'frappe',x:-1},au:{b:'frappe',y:1},ad:{b:'frappe',y:-1},n:{b:'spe',x:.3},s:{b:'spe',x:1},h:{b:'spe',x:.3,y:1},b:{b:'spe',x:.3,y:-1}};
const SOLS=['j1','co','ha','ba','sc','sh','sb','pr','s','b'],AIRS=['an','aa','ar','au','ad','s','b'];
export class Bot{
 constructor(A,c,niv=1){this.A=A;this.c=c;this.N=NIV[bo(niv|0,0,3)];this.niv=bo(niv|0,0,3);this.h=[];this.cd=30+R()*40;this.cible=null;this.tc=0;this.tn={};this.vu={};this.act=null;this.def=null;this.hum=R();this.th=0;this.bord=0;this.ret=null;this.pas_=0}
 /** l'ennemi tel que le bot le perçoit, avec un petit retard */
 voit(o){const i=Math.max(0,this.h.length-1-this.N.re),q=this.h[i];return q&&q[o.i]||{x:o.x,y:o.y,vx:0,vy:0,st:o.st,f:o.f,k:o.k_,m:o.m,na:o.na,dir:o.dir,sol:!!o.sol,inv:o.inv>0}}
 appuie(k,n=4){this.tn[k]=Math.max(this.tn[k]||0,n);if(!this.dn[k])this.e.p[k]=true}
 entree(){const c=this.c,A=this.A,e=this.e=vide(),N=this.N;this.dn=this.av||{};this.pas_++;
  this.h.push(A.c.map(o=>({x:o.x,y:o.y,vx:o.vx+o.kx,vy:o.vy+o.ky,st:o.st,f:o.f,k:o.k_,m:o.m,na:o.na,dir:o.dir,sol:!!o.sol,inv:o.inv>0})));if(this.h.length>30)this.h.shift();
  for(const k in this.tn)if(this.tn[k]>0)this.tn[k]--;
  if(c.vies>0&&A.T>=0)this.pense(e);
  for(const k in this.tn)if(this.tn[k]>0){e.t[k]=true}for(const k in e.p)e.t[k]=true;this.av=e.t;return e}
 choisit(){const c=this.c;let m=1e9,r=null;for(const o of this.A.c){if(o===c||o.vies<=0||o.absent||o.st==='mort')continue;let d=Math.hypot(o.x-c.x,(o.y-c.y)*1.3)+R()*3;for(const b of this.A.c)if(b!==c&&b.cb===o.i)d+=3.5;if(o.st==='renait'||o.inv>40)d+=9;if(o===this.cible)d-=1.5;if(c.par&&c.par.i===o.i)d-=1.5;if(d<m){m=d;r=o}}this.cible=r;c.cb=r?r.i:-1}
 pense(e){const c=this.c,A=this.A,N=this.N,B=A.bloc,st=c.st;
  if(--this.tc<=0||!this.cible||this.cible.vies<=0||this.cible.st==='mort'){this.tc=40+R()*50;this.choisit()}
  if(this.cd>0)this.cd--;
  if(st==='mort')return;
  if(st==='renait'){if(c.f>60+this.hum*60)e.x=this.cible?si(this.cible.x-c.x):1;return}
  if(st==='touche'){e.x=-si(c.x);e.y=c.ky>12?-.4:.7;if(c.vrille&&c.vy+c.ky<-3&&c.y<1.6&&R()<N.de*.12)this.appuie('garde',2);return}
  if(st==='tenu'||st==='etourdi'){if(R()<.05+N.ad*.13)this.appuie('frappe',1);return}
  if(st==='bord'){if(c.f===1)this.bord=14+(1-N.ad)*40+R()*20;if(c.f>this.bord){const r=R();if(r<.36){e.y=1}else if(r<.6)this.appuie('saut',10);else if(r<.8)this.appuie('frappe',2);else this.appuie('garde',2)}return}
  if(st==='tient'){if(c.f===18+(this.hum*10|0)){const s=si(c.x),l=c.dir===s;const g=c.pct;if(Math.abs(c.x)>4.5)e.x=s;else{const r=R();if(r<.4)e.y=-1;else if(r<.62)e.y=1;else e.x=r<.8?1:-1}}else if(c.f===9&&R()<N.ad)this.appuie('frappe',2);return}
  const dehors=!c.sol&&(c.x<B.x0-.1||c.x>B.x1+.1);
  if(dehors||!c.sol&&c.y<-.2){this.revient(e);return}this.ret=null;
  if(st==='coup'){this.dansCoup(e);return}
  if(this.fuitLave(e))return;
  if(this.def){this.defend(e);if(this.def)return}
  if(st==='bou'){return}
  if(st!=='lib'){if(st==='couche'&&c.f>12&&R()<.1)this.appuie('garde',2);if(st==='tombe'&&this.cible)e.x=si(-c.x)*.6;return}
  const o=this.cible;if(!o){e.x=Math.abs(c.x)>2?-si(c.x)*.6:0;return}
  if(this.danger(e))return;
  const v=this.voit(o);if(this.cd<=0&&!v.inv&&this.attaque(e,o,v))return;
  this.bouge(e,o,v)}
 // ---------- revenir sur le terrain ----------
 revient(e){const c=this.c,A=this.A,N=this.N,B=A.bloc,s=si(c.x),X=s<0?B.x0:B.x1,d=(c.x-X)*s;if(!this.ret)this.ret={rate:R()<N.rate,h:-1.2-R()*1.6-(N.ad<.6?R()*2.2:0)};const q=this.ret;
  e.x=d>-.3?-s:c.y<-.2?s:-s*.3;if(d<.9&&d>0&&c.y<-2.4)e.x=-s*.2;if(c.st==='coup'){if(c.m&&c.m.vol)e.y=0;return}if(c.st!=='lib')return;
  const vy=c.vy+c.ky;if(vy>1)return;
  if(c.y>1.5&&d<4.5&&c.nb>0)return;
  if(d>5&&c.y>-1.5&&!c.sU&&!q.rate&&['resop','waytoto','mitzer','purple','wotoz','joker'].includes(c.h)&&R()<.25){e.x=-s;e.y=0;this.appuie('spe',2);return}
  if(c.nb>0){if(c.y<(q.rate?-3.2:-.4)||d>4.5&&c.y<2.5){this.appuie('saut',12)}return}
  if(!c.hU&&(c.y<(q.rate?-5.6:q.h)||d>4&&c.y<1)){if(c.y>-1.2&&d<1.2)return;e.y=1;e.x=c.h==='wotoz'?-s*bo(d*.35,.15,1):-s*(d>.6?1:.2);this.appuie('spe',3);if(c.h==='wotoz'){this.vis={x:e.x,y:1,t:14}}}}
 dansCoup(e){const c=this.c,m=c.m,o=this.cible;if(!m)return;
  if(this.vis&&this.vis.t-->0){e.x=this.vis.x;e.y=this.vis.y}
  if(c.cha){if(this.charge>0){this.charge--;e.t[m.charge.b==='spe'?'spe':'frappe']=true;this.tn[m.charge.b==='spe'?'spe':'frappe']=2}else{this.tn.frappe=this.tn.fort=this.tn.spe=0}return}
  if(m.suite&&c.aT&&c.f>7&&R()<N1(this))this.appuie('frappe',2);
  if(m.ann&&c.aT&&c.f>=m.ann&&this.niv>0&&R()<this.N.ad*.3)this.appuie('saut',9);
  if(o&&!c.sol){e.x=bo((o.x-c.x)*.6,-1,1);const B=this.A.bloc;if(c.x<B.x0+.5&&e.x<0||c.x>B.x1-.5&&e.x>0)e.x=-e.x}}
 // ---------- lave ----------
 fuitLave(e){const l=this.A.lv,c=this.c;if(!l||!l.alerte||l.alerte===1&&l.u<.4+(1-this.N.ad)*2)return false;if(c.y>2&&c.sol&&!c.sol.bloc){return this.hum<.4&&l.alerte===1?true:false}
  let m=1e9,p=null;for(const q of this.A.plats){const d=Math.abs(q.x-c.x)+(q.y>4?2.5:0);if(d<m){m=d;p=q}}const d=p.x-c.x;e.x=Math.abs(d)>.7?bo(d,-1,1):d*.4;if(Math.abs(d)<p.w/2+1.2){if(c.sol)this.appuie('saut',14);else if(c.vy<1.5&&c.nb>0&&c.y<p.y)this.appuie('saut',14);else if(c.vy<0&&c.nb<=0&&c.y<p.y-.2&&!c.hU&&c.st==='lib'){e.y=1;this.appuie('spe',2)}}return true}
 // ---------- se protéger ----------
 danger(e){const c=this.c,A=this.A,N=this.N;
  for(const o of A.c){if(o===c||o.vies<=0||o.absent)continue;const v=this.voit(o);if(v.st!=='coup'||!v.m||!v.m.touche.length)continue;const cle=o.i+'/'+v.na;if(this.vu[o.i]===cle)continue;const dx=c.x-v.x,al=v.m.gros?2.7:v.m.spe?4:2.2;if(Math.abs(dx)>al||Math.abs(c.y-v.y)>2.3||dx*v.dir<-1.1)continue;this.vu[o.i]=cle;const fin=v.m.touche[v.m.touche.length-1].a;if(v.f>fin||R()>N.de)continue;return this.pare(e,dx)}
  for(const p of A.tirs){if(p.f===c.i||p.D.pose)continue;const dx=c.x-p.x;if(Math.abs(dx)>3.6||dx*p.vx<=0||Math.abs(p.y-c.y-.8)>1.7||this.vu['t'+p.id])continue;this.vu['t'+p.id]=1;if(R()>N.de*.9)continue;if(R()<.4&&c.sol){this.appuie('saut',9);return true}return this.pare(e,dx)}
  for(const p of A.tirs)if(p.D.pose&&p.t>20&&p.f!==c.i&&c.sol&&Math.abs(p.x-c.x)<1.7&&Math.abs(p.y-c.y)<1&&(p.x-c.x)*c.vx>0&&R()<N.ad*.3){this.appuie('saut',12);return false}
  return false}
 pare(e,dx){const c=this.c;if(!c.sol){if(R()<.35&&!c.esqAir){this.appuie('garde',2);return true}return false}
  if(c.h==='mitzer'&&R()<.3){e.y=-1;this.appuie('spe',2);return true}
  const r=R();if(r<.68&&c.bou>35){this.def={k:'g',t:15+R()*10|0};this.appuie('garde',4);return true}if(r<.86){this.def={k:'r',t:8,s:R()<.5?si(dx):-si(dx)};this.appuie('garde',4);return true}this.appuie('saut',10);e.x=si(dx);return true}
 defend(e){const d=this.def,c=this.c;d.t--;if(c.st!=='bou'&&d.t<6||d.t<=0){this.def=null;this.tn.garde=0;if(c.st==='bou'&&d.k==='g'&&this.cible&&Math.abs(this.cible.x-c.x)<1.5&&R()<this.N.ad*.8){this.appuie('frappe',2);this.cd=4}else this.cd=Math.min(this.cd,3);return}
  this.tn.garde=2;if(c.st==='bou'&&c.f>2&&d.k==='r'){e.x=d.s;this.def=null}}
 // ---------- attaquer ----------
 attaque(e,o,v){const c=this.c,A=this.A,N=this.N,air=!c.sol,L=air?AIRS:SOLS,dx=v.x-c.x,dy=v.y-c.y,B=A.bloc;if(Math.abs(dx)>11)return false;
  if(c.obj){const g=OBJETS[c.obj.k].id;if(g!=='gong'){if(g==='grosse'&&Math.abs(dx)<6&&Math.abs(dy)<1.6||g==='ressort'&&Math.abs(dx)<3){e.x=si(dx)*.3;this.appuie('frappe',2);this.cd=N.pa;return true}}
   else if(Math.abs(dx)<2.5&&Math.abs(dy)<1.5){e.x=si(dx)*.3;this.appuie('frappe',2);this.cd=N.pa*.7;return true}else return false}
  const mou=['etourdi','couche','attr','tombe'].includes(v.st)||v.st==='coup'&&v.m&&v.f>(v.m.touche[0]?v.m.touche[v.m.touche.length-1].a:10),cou=v.st==='bou',bruit=(1-N.ad)*1.1;let best=0,bk=null,bd=si(dx);
  for(const k of L){const m=c.H.coups[k],q=TOUCHE[k];if(!m||!m.touche.length||m.air1&&air&&c.sU)continue;const dir=air&&k!=='s'&&k!=='b'?c.dir:si(dx);
   if(k==='s'&&(Math.abs(c.x+dir*5)>B.x1&&R()<.9))continue;if(m.plonge&&(air&&Math.abs(c.x)>B.x1-1))continue;
   for(const t of m.touche){if(t.sol&&air||t.air&&!air)continue;const n=t.de+(m.charge?2:0),T=n/60,g=v.sol||v.st==='bou'?0:18,px=v.x+bo(v.vx,-9,9)*T*.75+(R()-.5)*bruit,py=v.sol?v.y:Math.max(v.y>=-.1&&Math.abs(v.x)<B.x1?0:-9,v.y+v.vy*T-g*T*T)+(R()-.5)*bruit*.6;let mx=c.x+c.vx*T*(air?.9:.35),my=c.y+(air?c.vy*T-18*T*T:0);
    if(m.pousse&&m.pousse[0].a)mx+=dir*m.pousse[0].vx*Math.max(0,(t.a-m.pousse[0].f)/60)*.55;else if(m.pousse&&m.pousse[0].vx)mx+=dir*.35;if(m.tp&&m.tp.x)mx+=dir*m.tp.x;if(air&&my<0&&Math.abs(c.x)<B.x1)my=0;
    let ok;if(t.bx){const a=mx+(dir>0?t.bx[0]:-t.bx[2]),b=mx+(dir>0?t.bx[2]:-t.bx[0]);ok=px+.36>a&&px-.36<b&&py+1.6>my+t.bx[1]&&py+.1<my+t.bx[3]}else{const X=mx+dir*t.x,Y=my+t.y,ex=bo(X,px-.36,px+.36)-X,ey=bo(Y,py+.1,py+1.6)-Y,r=t.r+(t.a-t.de>8?.35:.05);ok=ex*ex+ey*ey<r*r}
    if(!ok)continue;const V=t.b+t.g*o.pct/100;let s=t.dg+Math.max(0,V-20)*1.1-n*(mou?.15:.55)+R()*5*(1.3-N.ad);if(m.gros)s+=mou?9:o.pct>75?5:-5;if(k==='pr')s=cou?20:mou?3:R()*7;else if(cou)s-=7;if(k==='s'||k==='b')s-=3.5;if(k==='ad'&&Math.abs(v.x)>B.x1)s+=8;if(k==='ha'&&dy>.7)s+=3;if(s>best){best=s;bk=k;bd=dir}break}}
  if(bk&&R()<N.ad*.55+.12){const q=TOUCHE[bk];e.x=air&&(bk!=='s'&&bk!=='b')?(q.x||0)*c.dir:(q.x||0)*bd;e.y=q.y||0;this.appuie(q.b,3);this.charge=c.H.coups[bk].charge?(mou&&v.st==='etourdi'?35:R()<.25?R()*22|0:0):0;this.cd=N.pa*(.5+R());return true}
  // à distance : tir ou coup neutre spécial
  const ad=Math.abs(dx);if(!bk&&ad>3&&ad<10&&Math.abs(dy)<(c.h==='purple'||c.h==='resop'?3:1.4)&&R()<.012+N.ad*.014&&(c.sol||R()<.4)){e.x=si(dx)*.3;this.appuie('spe',3);this.charge=c.H.coups.n.charge?R()*35|0:0;this.cd=N.pa*1.5;return true}
  if(c.sol&&ad>5&&R()<.002+N.ad*.004&&(c.h==='purple'||c.h==='joker')){e.x=0;e.y=-1;this.appuie('spe',3);this.cd=N.pa;return true}
  return false}
 // ---------- se déplacer ----------
 bouge(e,o,v){const c=this.c,A=this.A,N=this.N,B=A.bloc,M=B.x1-.7;let tx=v.x,ty=v.y;
  // objet intéressant
  let ob=null;if(!c.obj)for(const q of A.objs){const d=Math.hypot(q.x-c.x,(q.y-c.y)*1.4),k=OBJETS[q.k].id;if(q.sol&&d<4+N.ad*4&&d<Math.hypot(v.x-c.x,v.y-c.y)+2.5&&!(k==='buche'&&c.pct<20)&&(!ob||d<ob.d))ob={d,q}}if(ob){tx=ob.q.x;ty=ob.q.y}
  else if(o.st==='renait'||o.inv>30){tx=c.x+(c.x>v.x?3:-3);ty=0}
  const loin=Math.abs(v.x)>B.x1+.2&&!ob;if(loin){const s=si(v.x);if(c.sol&&R()<N.ch*.02&&c.nb>0&&v.y>-2.8&&Math.abs(v.x)<B.x1+4&&v.st!=='bord'){this.chasse=26}if(this.chasse>0){this.chasse--;e.x=s;if(c.sol)this.appuie('saut',10);if(Math.abs(c.x)>B.x1+1.5)this.chasse=0;return}tx=s*(B.x1-1.6);ty=0}
  const dx=tx-c.x,dy=ty-c.y,ad=Math.abs(dx);if(--this.th<=0){this.th=14+R()*34;this.pl=R()}const pr=ob?.2:loin?.3:c.obj&&OBJETS[c.obj.k].id==='gong'?1.6:.95;
  if(ad>pr)e.x=si(dx)*(ad<1.6||N.ad<.5&&this.pl<.3?.6:1);else if(!ob&&dx*c.dir<0&&c.sol)e.x=si(dx)*.3;
  if(!ob&&!loin&&c.sol){if(this.pl<.1&&ad<3.2)e.x=-si(dx);else if(this.pl<.1+(1-N.ad)*.3&&ad>1.5)e.x*=.35;else if(this.pl>.93-N.ad*.08&&ad>1.4&&ad<4.5)this.appuie('saut',this.pl>.94?12:3)}
  if(c.sol){if(dy>1.5&&ad<3.4&&R()<.09)this.appuie('saut',14);else if(dy<-1.4&&!c.sol.bloc&&ad<3.6)e.y=-1,e.x*=.4;if(e.y<0)e.x=bo(e.x,-.4,.4)}
  else{if(dy>1.2&&c.vy<1&&c.nb>0&&Math.abs(c.x)<M&&R()<.12)this.appuie('saut',14);if(dy<-1.5&&c.vy<0&&R()<.03&&Math.abs(c.x)<M)e.y=-1}
  // ne pas tomber bêtement
  if(c.x+c.vx*.18>M&&e.x>0&&!(c.sol&&!c.sol.bloc&&c.y>1&&c.x<M))e.x=c.x>M?-.7:0;if(c.x+c.vx*.18<-M&&e.x<0&&!(c.sol&&!c.sol.bloc&&c.y>1&&c.x>-M))e.x=c.x<-M?.7:0}
}
const N1=b=>b.N.ad*.35;
