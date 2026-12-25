// Choc des Potes en pixels : tout ce qui se voit et s'entend pendant le combat (héros animés, éclats, projectiles, caméra).
import {borne,melange,lisse} from './outils.js';
import {PPM,Toile,aplat,rond,anneau,mele,rvb} from './pixel.js';
import {heros,base,dessin,T0,MI} from './choc_sprites.js';
import {POSES,OBJETS,TIRAGE} from './choc_heros.js';
const PI=Math.PI,H=Math.random,V=(a,b)=>a+H()*(b-a);
export const CJ=['#ffd21f','#4fb8ff','#6bea6b','#ff7ac0']; // couleur de chaque joueur
const doux=k=>k<=0?0:k>=1?1:k*k*(3-2*k),calme=matchMedia('(prefers-reduced-motion:reduce)').matches?.25:1;
const CLE=['dx','gx','dz','gz','cd','cg','jd','jg','nd','ng','tx','ty','tz','ex','ey','hy'],NEUTRE={dz:-.12,gz:.12,cd:-.2,cg:-.2,nd:.05,ng:.05};
const vers=(q,P,w,Q=null,k=0)=>{if(w<=.001)return;for(const n of CLE){const a=P[n]??NEUTRE[n]??0,b=Q?a+((Q[n]??NEUTRE[n]??0)-a)*k:a;q[n]+=(b-q[n])*w}};
/** début et fin de la partie qui frappe, pour caler le geste dessus */
const temps=m=>{if(m.t1===undefined){const t=m.touche;m.t1=m.f1??(t.length?t[0].de:m.tirs?m.tirs[0].f:m.jet||m.objet||8);m.t2=m.f2??(t.length?t[t.length-1].a:m.t1+5)}return m};
/** membre qui frappe, allongé pendant le coup */
const membre=n=>/^(marteau|grosHaut|tir|prend|appel|fusee)/.test(n)?'DG':/^gauche/.test(n)?'G':/^pietine/.test(n)?'dg':/^(pied|ruade|salto|glisse|retourne|bas)/.test(n)?'d':/^(poing|haut|gros|arme|lance|contre)/.test(n)?'D':'';

// ---------- Éclats dessinés en aplats ----------
const ARC=[[1.25,-2.5],[-1.25,2.5],[.05,3.05],[-1.35,1.7],[0,6.2],[2.3,-3.1],[1.85,2.6],[-2.9,2.6],[3.2,3.1]];
const etoile=(x,y,r,n,a,c=.45)=>{const l=[];for(let i=0;i<n*2;i++){const q=a+i/n*PI,k=i%2?r*c:r*(i%4?1:.78);l.push([x+Math.cos(q)*k,y+Math.sin(q)*k])}return l};
const FX={
 etoile(g,q,x,y,p){const r=q.s*PPM*(.45+.55*Math.min(1,p*3.4)),k=1-p,a=q.a0||0;aplat(g,etoile(x,y,r,7,a,.36*k+.1),q.c);if(p<.8)aplat(g,etoile(x,y,r*.66,7,a,.4*k+.08),mele(q.c,'#ffffff',.55));if(p<.55)aplat(g,etoile(x,y,r*.4,6,a+.3,.5),'#ffffff')},
 onde(g,q,x,y,p){const u=1-(1-p)*(1-p),r=q.s*PPM*(.25+.75*u),e=Math.max(1,(1-p)*q.s*PPM*.2),k=q.plat?.24:1;aplat(g,anneau(x,y,r,e,r*k),q.c);if(p<.6)aplat(g,anneau(x,y,r-e*.3,Math.max(1,e*.45),(r-e*.3)*k),'#ffffff')},
 arc(g,q,x,y,p){const R=q.s*PPM,m=q.mir,a1=q.a0+q.sw*Math.min(1,p*2.3),a0=q.a0+q.sw*doux((p-.25)*1.5),n=12;if(q.suit){x+=(q.suit.x-q.sx)*PPM;y-=(q.suit.y-q.sy)*PPM}const f=(r,e,c)=>{const l=[],b=[];for(let i=0;i<=n;i++){const t=i/n,a=a0+(a1-a0)*t,d=e*Math.sin(PI*Math.min(1,t*1.05))*(.35+t*.65);l.push([x+Math.cos(a)*r*m,y-Math.sin(a)*r]);b.push([x+Math.cos(a)*(r-d)*m,y-Math.sin(a)*(r-d)])}aplat(g,[...l,...b.reverse()],c)};const e=R*.52*(1-p*.6);f(R,e,q.c);f(R*.97,e*.62,mele(q.c,'#ffffff',.6));f(R*.94,e*.28,'#ffffff')},
 colonne(g,q,x,y,p){const L=q.sy*2*PPM,w=q.s*PPM*(p<.12?p/.12:Math.pow(1-p,.7)),a=q.b,ux=Math.cos(a),uy=-Math.sin(a),nx=-uy,ny=ux,f=(k,c)=>{const l=[],r=[];for(let i=0;i<=10;i++){const t=i/10,d=w*k*(1-t*.55)*(i%2?1:.8+.2*Math.sin(q.t*40+i));l.push([x+ux*L*t+nx*d,y+uy*L*t+ny*d]);r.push([x+ux*L*t-nx*d,y+uy*L*t-ny*d])}aplat(g,[...l,...r.reverse()],c)};f(1,q.c);f(.68,mele(q.c,'#ffffff',.5));f(.36,'#ffffff')}
};
class Eclats{constructor(){this.l=[]}pose(k,x,y,z,s,d,c,o={}){if(this.l.length<36)this.l.push({k,x,y,z,s,d,c,t:0,...o})}maj(dt){for(const q of this.l)q.t+=dt;this.l=this.l.filter(q=>q.t<q.d)}
 peint(g,v,dev){for(const q of this.l)if((q.z>=.5)===dev)FX[q.k](g,q,q.x*PPM-v.x,-q.y*PPM-v.y,q.t/q.d)}}

// ---------- Un combattant ----------
const F=new Toile(T0,T0);
class Corps{
 constructor(vue,c,moi){this.F=vue;this.c=c;this.moi=moi;this.cv=null;this.q={};for(const n of CLE)this.q[n]=NEUTRE[n]??0;this.t=H()*5;this.ph=0;this.yaw=c.dir*1.05;this.rz=0;this.sq=0;this.wg=0;this.wb=0;this.pc='tenu';this.arc=-1;this.pos={x:c.x,y:c.y};this.pas=0;this.vis=false;this.ecl=0;this.ec='#ffffff';this.pts=[];this.tr=null;this.cl='';this.dess=9;this.of=0;this.clin=2}
 eclair(f,c='#ffffff'){if(f>=this.ecl){this.ecl=f;this.ec=c;if(f>.3)this.dess=9}}
 maj(dt,al,joue){const c=this.c,F2=this.F,M=F2.M,m=c.m&&temps(c.m),st=c.st,q=this.q,x=c.px+(c.x-c.px)*al,y=c.py+(c.y-c.py)*al,vit=Math.hypot(c.kx,c.ky);
  const vis=this.vis=c.vies>0&&st!=='mort'&&!c.absent;this.pos.x=x;this.pos.y=y;if(!vis){this.pts.length=0;return}
  const g=c.gel>0,d=g?0:dt;this.t+=d;this.trem=g&&(st==='touche'||st==='tenu')?(c.gel%2?2:-2):c.cha&&c.ch>.02&&st==='coup'?Math.round((H()-.5)*3*c.ch):0;this.ecl=Math.max(0,this.ecl-dt*4.5);
  const roi=F2.fini&&F2.gagnant===c;
  // orientation
  const face=st==='renait'||roi?0:c.dir*(st==='coup'?1.35:st==='lib'&&c.sol&&Math.abs(c.vx)<.5?.95:1.2);this.yaw+=(face-this.yaw)*(1-Math.exp(-24*dt));let yaw=this.yaw;if(st==='coup'&&m.tourneY)yaw+=doux((c.f-m.tourneY[0])/(m.tourneY[1]-m.tourneY[0]))*PI*6*c.dir;
  // bascule du corps
  if(st==='coup'&&m.tourne){const u=doux((c.f-m.t1+3)/(m.t2-m.t1+7));this.rz=-c.dir*m.tourne*2*PI*(m.tourne===3?(c.f-m.t1)/(m.t2-m.t1)*.98:u);if(u>=1&&Math.abs(m.tourne)<3)this.rz=0}
  else if(st==='esq'&&c.eg!=='s'&&c.eg!=='m')this.rz=-c.dir*2*PI*Math.min(1,c.f/22);
  else if(c.vrille&&!c.sol&&vit>4&&(st==='touche'||st==='lib')){if(!g)this.rz+=dt*(c.kx>0?-1:1)*(5+vit*.45)}
  else{this.rz=((this.rz+PI)%(2*PI)+2*PI)%(2*PI)-PI;const b=st==='touche'?c.dir*.42:st==='tenu'?c.dir*.2:st==='couche'?c.dir*1.5:st==='tombe'?Math.sin(this.t*9)*.18:0;this.rz=lisse(this.rz,b,st==='touche'||st==='couche'?24:14,dt)}
  this.sq=lisse(this.sq,0,11,dt);const e=1+borne(this.sq,-.36,.36);
  // animation de base
  let an='repos',v=0;const V0=Math.abs(c.local?c.vx:c.nvx||0);if(st==='couche')an='ko';else if(roi&&c.sol)an='victoire';else if(st!=='renait'&&!c.sol&&st!=='bord'&&st!=='tenu')an=(c.local?c.vy:c.nvy)+c.ky>1.5?'saut':'chute';else if(st==='lib'&&c.sol){v=V0>.35?V0:0;if(v)an='course';if(c.local&&c.e.y<-.55&&V0<1.5)an='accroupi'}
  this.ph+=v*d*2;const P=base(an,this.t,this.ph,Math.min(1,v/7.5),c.h);this.sauteV=P.sauteV||0;vers(q,P,1-Math.exp(-(an==='course'?26:18)*d));
  // garde de combat, bouclier, accroche…
  const cible=st==='bord'?'bord':st==='tient'?'tient':st==='tenu'||st==='touche'||st==='etourdi'?'tenu':st==='bou'?'bouclier':st==='esq'?(c.eg==='s'||c.eg==='m'?'contreF':'bouleF'):null;if(cible)this.pc=cible;
  const s={...q};this.wg=lisse(this.wg,(st==='lib'||st==='attr')&&c.sol&&an==='repos'&&!F2.fini?.85:0,13,dt);vers(s,POSES.garde,this.wg*(.92+.08*Math.sin(this.t*3.1)));this.wb=lisse(this.wb,cible?1:0,cible?30:15,dt);vers(s,POSES[this.pc],this.wb);
  let coup='',force=0,yeux='n';if((this.clin-=dt)<0){yeux='c';if(this.clin<-.12)this.clin=V(1.5,4)}if(st==='touche'||st==='tenu'||st==='etourdi'||st==='couche')yeux='x';
  if(st==='etourdi'){s.tz=Math.sin(this.t*7)*.25;if(joue&&H()<dt*9)M.part.jet(x+Math.cos(this.t*6)*.45,y+1.95,0,{n:1,c:'#ffe25a',v:.2,t:.5,s:.2,g:0})}
  if(st==='coup'){yeux='f';const f=c.f+(g||c.cha&&c.ch>0?0:al),t1=m.t1,t2=m.t2,A=POSES[m.pa]||POSES.garde,B=POSES[m.pf]||POSES.poingF;let w=1,k=0;if(f<t1){w=doux(f/Math.max(2,t1*.45));k=doux((f-(t1-2.6))/2.6)}else{k=1;const fin=t2+(m.d-t2)*.3;if(f>fin)w=1-doux((f-fin)/(m.d-fin))}vers(s,A,w,B,k);if(f>=t1-1&&f<=t2+4){coup=membre(m.pf);force=(m.gros?1.25:1)*(f<=t2+1?1:1-(f-t2-1)/3)}
   if(this.arc!==c.na&&f>=t1-1&&m.arc){this.arc=c.na;const[ax,ay,ar,ty]=m.arc,Q=ARC[ty],gros=m.gros?1+c.ch*.25:1,sx=x+c.dir*ax*.35,sy=y+ay;F2.ec.pose('arc',sx,sy,.55,ar*1.25*gros,m.gros?.28:.2,m.spe||m.gros?c.H.c:mele(c.H.c2,'#ffffff',.25),{mir:c.dir,a0:Q[0],sw:Q[1],suit:this.pos,sx:x,sy:y});M.son(m.spe?m.son:'souffle',m.gros?.4:.2,this.pos,m.gros?.8:1.25+H()*.2)}
   else if(this.arc!==c.na&&f>=t1-1){this.arc=c.na;M.son(m.son||'souffle',m.spe?.42:.2,this.pos,1+H()*.15)}
   if(c.cha&&c.ch>0&&joue){if(H()<.6)M.part.jet(x+V(-.8,.8),y+V(.1,1.8),0,{n:1,c:[c.H.c,c.H.c2],v:.3,haut:1.5+c.ch*2,t:.35,s:.14+c.ch*.12,g:-2,lum:1.8});this.eclair(.12+c.ch*.35*(.6+.4*Math.sin(F2.M.t*30)),c.H.c)}
   if(m.vol&&f>=m.vol.de&&f<=m.vol.a&&joue&&!g)M.part.jet(x,y+.1,0,{n:c.h==='waytoto'?3:1,c:[c.H.c2,c.H.c],v:1.6,haut:-3,t:.45,s:.26,g:0,rayon:.9});
   if(m.pousse&&f>=t1&&f<=t2&&m.spe&&joue&&!g&&(m.pousse[0].a||m.tombe))M.part.jet(x-c.dir*.4,y+.7,0,{n:2,c:[c.H.c,c.H.c2],v:.8,t:.38,s:.2,g:0,rayon:.8,lum:1.4});
   if(joue&&!g){if(m.ski&&f>=m.ski[0]&&f<=m.ski[1]&&c.sol)M.part.jet(x-c.dir*.7,y+.1,0,{n:2,c:['#ffffff','#bfe4ff'],v:1.8,haut:1.5,t:.4,s:.2,g:5});if(m.fusee&&f>=m.fusee[0]&&f<=m.fusee[1])M.part.jet(x-c.dir*1,y+.42,0,{n:3,c:['#ffe25a','#ff8a2a','#b8ff4a'],v:2,t:.3,s:.34,g:0,lum:2,dir:{x:-c.dir,y:0},cone:.4})}}
  const f=c.f,sp=st==='coup'&&m,en=k=>sp&&m[k]&&f>=m[k][0]&&f<=m[k][1];this.aide=en('cube')?'cube':en('ski')?'ski':en('fusee')?'fusee':en('tapis')?'tapis':st==='renait'?'halo':'';this.cache=this.aide==='cube'||en('cache');
  // états visibles
  if(c.inv>0||st==='renait')this.eclair(.2+.18*Math.sin(M.t*22),'#ffffff');if(c.turbo>0&&joue){this.eclair(.22+.1*Math.sin(M.t*14),'#ff8a2a');if(H()<dt*22)M.part.jet(x-c.dir*.2,y+V(.1,1.4),0,{n:1,c:['#ff8a2a','#ffe25a'],v:.6,haut:1.4,t:.45,s:.22,g:-1,lum:1.7})}if(c.ral>0&&joue){this.eclair(.25,'#7fc8ff');if(H()<dt*9)M.part.jet(x,y+V(.2,1.6),0,{n:1,c:['#ffffff','#bfe4ff'],v:.4,t:.5,s:.12,g:1,rayon:.8})}
  if(c.pct>=100&&joue&&H()<dt*(c.pct>150?11:5))M.part.jet(x,y+1.3,0,{n:1,c:['#ffffff','#d9d4e0'],v:.4,haut:1.2,t:.6,s:.24,g:-.6,rayon:.6});
  if(joue&&v>5&&(this.pas+=dt*v)>2.4){this.pas=0;M.part.jet(x-c.dir*.25,y+.06,0,{n:2,c:F2.sol,v:.7,haut:.7,t:.35,s:.19,g:2})}
  // traînée de fantômes
  const fuse=st==='touche'&&vit>13||c.rapide||sp&&m.spe&&f>=m.t1&&f<=m.t2+2&&Math.hypot(c.x-c.px,c.y-c.py)>.12;this.tc=st==='touche'?this.ct||c.H.c:c.H.c;if(!g&&dt>0){this.of+=dt;if(this.of>.028){this.of=0;if(fuse)this.pts.unshift([x,y]);else this.pts.pop();if(this.pts.length>5)this.pts.length=5}}
  // le dessin n'est refait que 24 fois par seconde (30 pendant un coup) : c'est ce qui donne l'allure pixel
  const cl=st+an+c.dir+(m?c.na:'')+(g?1:0)+yeux+coup+this.cache;this.dess+=dt;if(this.dess>=(st==='coup'?.03:.041)||cl!==this.cl||!this.cv){this.dess=0;this.cl=cl;if(!this.cache){const ob=c.obj?OBJETS[c.obj.k].id:null;this.r=heros(F,c.h,s,{yaw,rz:this.rz,ex:1+(1-e)*.6,ey:e,sol:!!c.sol&&st!=='coup'&&!this.sauteV||st==='bou'||sp&&!m.pousse&&!!c.sol&&!m.tourne,t:this.t,dir:Math.sin(yaw)<0?-1:1,vx:(c.local?c.vx:c.nvx||0)*c.dir+c.kx*c.dir,vy:(c.local?c.vy:c.nvy||0)+c.ky,yeux,chap:c.k,coup,force,teinte:c.teinte});this.ob=ob;this.cv=F.pose(this.cv,this.ecl>.03?[this.ec,Math.min(.92,this.ecl)]:null);this.sale=true}}
  this.decY=st==='couche'?14:0}
 fantome(){if(!this.sale&&this.tr&&this.trc===this.tc)return this.tr;const c=this.tr||(this.tr=Object.assign(document.createElement('canvas'),{width:T0,height:T0})),g=c.g||(c.g=c.getContext('2d'));g.globalCompositeOperation='copy';g.drawImage(this.cv,0,0);g.globalCompositeOperation='source-in';g.fillStyle=this.tc;g.fillRect(0,0,T0,T0);this.sale=false;this.trc=this.tc;return c}
 ombre(g,v){if(!this.vis||!this.cv)return;const A=this.F.A,{x,y}=this.pos;let s=-99;const B=A.bloc;if(x>B.x0&&x<B.x1&&y>-.1)s=0;for(const p of A.plats)if(Math.abs(x-p.x)<p.w/2&&p.y<=y+.12&&p.y>s)s=p.y;if(s<-50)return;const h=y-s,r=Math.round((.42-Math.min(.26,h*.05))*PPM);const X=Math.round(x*PPM-v.x),Y=Math.round(-s*PPM-v.y);g.globalAlpha=.32;g.fillStyle='#120c20';g.fillRect(X-r,Y,r*2,2);g.fillRect(X-r+3,Y-1,r*2-6,4);g.globalAlpha=1}
 peint(g,v){if(!this.vis||!this.cv)return;const c=this.c,X=Math.round(this.pos.x*PPM-v.x)+(this.trem||0),Y=Math.round(-this.pos.y*PPM-v.y),ox=X-MI,oy=Y-MI-Math.round(.9*PPM)+Math.round(this.decY||0)-Math.round((this.sauteV||0)*8),a=this.aide;
  if(this.pts.length>1&&!this.cache){const f=this.fantome();for(let i=this.pts.length-1;i>0;i--){g.globalAlpha=.5*(1-i/this.pts.length);g.drawImage(f,Math.round(this.pts[i][0]*PPM-v.x)-MI,Math.round(-this.pts[i][1]*PPM-v.y)-MI-Math.round(.9*PPM))}g.globalAlpha=1}
  const im=(n,i,dx,dy,mir)=>{const s=dessin(n,i);if(mir){g.save();g.translate(X+dx,Y+dy);g.scale(-1,1);g.drawImage(s,-(s.width>>1),-(s.height>>1));g.restore()}else g.drawImage(s,X+dx-(s.width>>1),Y+dy-(s.height>>1))},t=this.F.M.t,mir=c.dir<0;
  if(a==='tapis')im(a,t*9,0,1);else if(a==='halo')im(a,t*8,0,4);else if(a==='fusee')im(a,t*12,c.dir*8,-13,mir);
  if(!this.cache)g.drawImage(this.cv,ox,oy);if(a==='cube')im(a,0,0,-24);if(a==='ski')im(a,0,0,-1,mir);
  if(this.ob&&!this.cache&&this.r){const m=this.r.main,n=this.ob,s=dessin(n,0),hx=Math.round(ox+m[0]),hy=Math.round(oy+m[1]);g.save();g.translate(hx,hy);if(mir)g.scale(-1,1);if(n==='gong')g.drawImage(s,-6,-s.height+8);else g.drawImage(s,-(s.width>>1)+3,-(s.height>>1)-4);g.restore()}
  // bouclier
  if(c.st==='bou'){const k=.62+.5*c.bou/100,r=k*PPM*1.12,y=Y-26,q=mele('#ff2a1a',c.H.c,Math.min(1,c.bou/45));g.globalAlpha=.34;aplat(g,rond(X,y,r),q);g.globalAlpha=1;aplat(g,anneau(X,y,r,2.4),q);aplat(g,anneau(X,y,r-2,1.2),mele(q,'#ffffff',.6));g.fillStyle='#ffffff';g.fillRect(X-(r*.55|0),y-(r*.6|0),5,2);g.fillRect(X-(r*.66|0),y-(r*.45|0),2,5);if(this.bf>0){g.globalAlpha=this.bf*.7;aplat(g,rond(X,y,r),'#ffffff');g.globalAlpha=1}}this.bf=Math.max(0,(this.bf||0)-.12);
  if(this.moi&&this.F.noms){const y=Y-(c.k?78:70)+Math.round(Math.sin(t*5)*2),k=CJ[c.i];aplat(g,[[X-7,y-6],[X+7,y-6],[X,y+4]],'#120c20');aplat(g,[[X-5,y-5],[X+5,y-5],[X,y+2]],k)}}
}

// ---------- La scène de combat ----------
const POUSSIERE=[['#d8f0b8','#ffffff'],['#a59fd0','#d8d2ff'],['#ff9a4a','#8a7078']],HALO={gong:-14,buche:-10,grosse:-14,ressort:-18,sirop:-16};
const TRA={pixel:['#b04dff','#ff9be6'],neige:['#ffffff','#bfe4ff'],vague:['#ffffff','#9fd6ff'],lame:['#ff8a2a','#ffd25a'],petard:['#ffe25a','#ff8a2a'],ballon:['#ff9a5a','#ffffff'],bballon:['#ff6a2a','#ffe25a'],carte:['#cfd9ff'],grosse:['#ffffff']};
export class Vue{
 constructor(M,A,te,o={}){this.M=M;this.A=A;this.te=te;this.moi=o.moi??-1;this.cmd=o.cmd;this.D=o.decor;this.ec=new Eclats();this.C=[];this.mots=[];this.tra=[];this.ray=[];this.noms=true;this.sol=POUSSIERE[te];this.fini=false;this.gagnant=null;this.cx=0;this.cy=2.6;this.ch=13;this.ralenti=0;this.zoom=null;this.tac=false;this.flash=0;this.al=1;this.nc=new Map();this.surFil=o.fil||(()=>{});M.peint=(g,v)=>this.peint(g,v);M.dessus=(g,e)=>this.pseudos(g,e)}
 equipe(){this.C=this.A.c.map(c=>new Corps(this,c,c.i===this.moi))}
 mot(t,x,y,c='#ffd21f',g=1){if(this.mots.length>9)return;const e=this.M.el('div','choc-mot',t);e.style.color=c;e.style.fontSize=`calc(clamp(17px,3.6vmin,30px)*${g})`;this.mots.push({e,x,y,t:0})}
 secoue(v){this.M.secousse=Math.min(.75,Math.max(this.M.secousse,v*calme))}
 // ---------- événements du combat ----------
 joue(e){const M=this.M,P=M.part,ec=this.ec,p=(x,y)=>({x,y}),C=c=>c&&this.C[c.i];const c=e.c,k=C(c);
  switch(e.t){
   case'saut':k.sq=.24;P.jet(c.x,c.y+.05,0,{n:6,c:this.sol,v:1.8,t:.35,s:.2,g:1});M.son('souffle',.16,k.pos,1.5);break;
   case'double':k.sq=.28;ec.pose('onde',c.x,c.y+.1,0,1.1,.3,c.H.c,{plat:1,sw:.9});P.jet(c.x,c.y+.1,0,{n:7,c:[c.H.c,'#ffffff'],v:1.6,haut:-1,t:.35,s:.18,g:0});M.son('souffle',.2,k.pos,1.75);break;
   case'sol':if(e.v>5){k.sq=-Math.min(.3,e.v*.018);P.jet(c.x,c.y+.05,0,{n:Math.min(9,e.v*.5|0),c:this.sol,v:2,haut:.4,t:.35,s:.2,g:2});if(e.v>10)M.son('chute',.14,k.pos,1.3)}break;
   case'rapide':P.jet(c.x,c.y+1,.2,{n:4,c:'#ffffff',v:.5,t:.22,s:.28,g:0});break;
   case'esquive':P.jet(c.x,c.y+.5,0,{n:5,c:['#ffffff',c.H.c],v:1.4,t:.3,s:.18,g:0});M.son('souffle',.15,k.pos,1.35);break;
   case'leve':M.son('verre',.06,k.pos,2);break;
   case'bord':P.jet(c.x-c.bs*.3,-.05,.3,{n:7,c:this.sol,v:1.3,t:.35,s:.16,g:3});M.son('bois',.22,k.pos,1.4);break;
   case'plein':ec.pose('etoile',c.x,c.y+1,.6,1.5,.25,c.H.c2);M.son('grelots',.16,k.pos,1.6);break;
   case'lache':k.sq=.14;break;
   case'tp':for(const[x,y]of[[e.x0,e.y0],[e.x1,e.y1]]){P.jet(x,y+.9,0,{n:16,c:[c.H.c,c.H.c2],v:2.6,t:.42,s:.24,g:0,rayon:.7,lum:1.7});ec.pose('onde',x,y+.9,.3,1.5,.3,c.H.c)}break;
   case'bloc':this.trace('bloc',c.x,c.y-.15,.55);P.jet(c.x,c.y,0,{n:9,c:[c.H.c,c.H.c2],v:2.4,t:.4,s:.2,g:5});M.son('touche',.28,k.pos,1+H()*.4);break;
   case'choc':ec.pose('onde',e.x,e.y+.08,0,3.1,.42,c.H.c,{plat:1,sw:1});P.jet(e.x,e.y+.1,0,{n:22,c:[...this.sol,c.H.c],v:5,haut:2.2,t:.55,s:.28,g:9});M.son('gros',.4,k.pos,1.05);this.secoue(.2);break;
   case'onde':ec.pose('onde',e.x,e.y,.4,2.5,.35,c.H.c);ec.pose('onde',e.x,e.y,.4,1.7,.3,'#ffffff');break;
   case'rayon':this.rayon(e);break;
   case'boum':{const x=e.x,y=e.y;ec.pose('etoile',x,y,.8,e.r*1.25,.24,'#ffb52e',{a0:H()*6});ec.pose('onde',x,y,.6,e.r*1.5,.42,'#ff8a2a');P.jet(x,y,0,{n:30,c:['#ffe25a','#ff8a2a','#ff4a1f',c?c.H.c:'#fff'],v:7,t:.5,s:.42,g:3,freine:3,lum:1.8});P.jet(x,y,0,{n:10,c:['#6a6472','#8d8796'],v:2.4,haut:1.4,t:.95,s:.7,g:-1,freine:2});M.son('boum',.6,p(x,y),.9+H()*.2);this.secoue(.3);break}
   case'tirage':{const q=TIRAGE[e.n];this.mot(['♣ ','♥ ','♦ ','♠ '][e.n]+q.nom,c.x,c.y+2.4,e.n===1||e.n===2?'#ff6a7a':'#cfd9ff',1.1);ec.pose('etoile',c.x,c.y+1.9,.6,1,.3,c.H.c2);M.son('carte',.5,k.pos);break}
   case'soin':this.mot('−'+Math.round(e.v)+' %',c.x,c.y+2.2,'#7dff8a',1.1);P.jet(c.x,c.y+.8,.1,{n:16,c:['#7dff8a','#e4ffd9'],v:1.2,haut:2,t:.8,s:.22,g:-1,rayon:.8});M.son('grelots',.3,k.pos,1.3);break;
   case'touche':this.impact(e);break;
   case'garde':{const v=C(e.v);v.bf=1;P.jet(e.x,e.y,.4,{n:7,c:['#ffffff',e.v.H.c],v:4,t:.25,s:.16,g:0});ec.pose('onde',e.x,e.y,.6,.9,.22,e.v.H.c);M.son('bois',.34,v.pos,.9+H()*.2);break}
   case'parade':{const v=C(e.v);ec.pose('etoile',e.x,e.y,.7,1.7,.32,'#9ff0ff',{a0:H()});ec.pose('onde',e.v.x,e.v.y+.9,.6,2.2,.35,'#ffffff');this.mot('PARADE !',e.v.x,e.v.y+2.4,'#9ff0ff',1.15);M.son('fer',.55,v.pos,1.25);v.eclair(.9);break}
   case'contre':{const v=C(e.v);ec.pose('etoile',e.x,e.y,.7,2,.36,'#ffb03a');this.mot('RIPOSTE !',e.v.x,e.v.y+2.4,'#ff7a4a',1.2);M.son('lame',.6,v.pos,.85);this.secoue(.16);break}
   case'brise':P.jet(c.x,c.y+.9,.2,{n:26,c:[c.H.c,'#ffffff'],v:6,t:.6,s:.26,g:8,lum:1.4});ec.pose('onde',c.x,c.y+.9,.5,2.4,.4,c.H.c);this.mot('BRISÉ !',c.x,c.y+2.3,'#ff6a5a',1.2);M.son('verre',.6,k.pos);this.secoue(.2);break;
   case'rebond':k.sq=-.3;P.jet(c.x,c.y+.1,0,{n:10,c:this.sol,v:3,haut:1.5,t:.4,s:.24,g:6});ec.pose('onde',c.x,c.y+.1,0,1.4,.28,'#ffffff',{plat:Math.abs(c.ky)>3?1:0});M.son('chute',.35,k.pos,.9);this.secoue(.1);break;
   case'rattrape':this.mot('RATTRAPÉ',c.x,c.y+2.2,'#ffffff',.85);P.jet(c.x,c.y+.1,0,{n:8,c:['#ffffff',c.H.c],v:2,t:.3,s:.18,g:0});break;
   case'prise':M.son('mache',.25,C(e.v).pos,1.2);P.jet(e.v.x,e.v.y+1,.3,{n:5,c:'#ffffff',v:1.6,t:.22,s:.16,g:0});break;
   case'ko':this.ko(e);break;
   case'renait':k.pts.length=0;k.rz=0;break;
   case'quitte':P.jet(c.x,c.y,0,{n:14,c:['#eaf4ff','#ffd98a'],v:2.6,t:.5,s:.2,g:4});break;
   case'tir':{const t=e.p;M.son({ballon:'ballon',bballon:'ballon',neige:'neige',vague:'neige',lame:'epee',carte:'carte',petard:'touche',mine:'bois',grosse:'neige',ressort:'bois'}[t.ty]||'touche',.24,p(t.x,t.y),1+H()*.15);if(t.ty==='ballon'||t.ty==='lame')ec.pose('onde',t.x,t.y,.4,.9+t.ch,.25,this.A.c[t.f]?.H.c||'#fff');break}
   case'poseTir':M.son('bois',.2,p(e.p.x,e.p.y),1.2);break;
   case'rebTir':P.jet(e.p.x,e.p.y-.2,0,{n:4,c:this.sol,v:1.5,t:.25,s:.16,g:3});M.son(e.p.ty==='petard'?'bois':'ballon',.2,p(e.p.x,e.p.y),1.2);break;
   case'finTir':{const t=e.p,n={neige:['#ffffff','#bfe4ff'],pixel:['#b04dff','#ff9be6'],carte:['#ffffff','#8fa8ff'],ballon:['#ffffff','#ff7a3c'],grosse:['#ffffff','#dcefff'],lame:['#ff6a2a','#ffd25a']}[t.ty];if(n)P.jet(t.x,t.y,.1,{n:t.ty==='grosse'?26:9,c:n,v:t.ty==='grosse'?5:3,t:.4,s:t.ty==='grosse'?.32:.2,g:5});if(e.quoi&&t.ty==='neige'||t.ty==='grosse')M.son('neige',.3,p(t.x,t.y));break}
   case'ressort':{e.p.bond=1;P.jet(e.p.x,e.p.y+.3,0,{n:12,c:['#ffd21f','#4fb8ff'],v:3,haut:4,t:.45,s:.2,g:6});M.son('ballon',.45,p(e.p.x,e.p.y),.7);break}
   case'objet':M.son('grelots',.22,null,1.2);break;
   case'prend':P.jet(e.o.x,e.o.y+.5,.2,{n:12,c:['#ffe25a','#ffffff'],v:2.4,t:.45,s:.18,g:0});M.son({buche:'mache',sirop:'avale'}[OBJETS[e.o.k].id]||'jeton',.4,p(e.o.x,e.o.y));this.mot(OBJETS[e.o.k].nom,e.c.x,e.c.y+2.5,'#fff3b0',.8);break;
   case'perd':P.jet(c.x,c.y+1,.2,{n:8,c:['#ffc23a','#3c4152'],v:4,haut:3,t:.6,s:.2,g:9});break}}
 impact(e){const M=this.M,P=M.part,v=this.C[e.v.i],a=e.a,V=e.V||0,dg=e.dg,c=a?a.H.c:'#ffffff',c2=a?a.H.c2:'#fff3c8',gr=dg+V*.28,pos=v.pos,moi=e.v.i===this.moi||a&&a.i===this.moi;v.eclair(Math.min(1,.4+dg*.05));v.sq=-.2;v.ct=a?a.H.c:'#ff8a2a';
  this.ec.pose('etoile',e.x,e.y,.75,borne(.42+gr*.075,.5,2.5),.16+gr*.007,c,{a0:H()*6});if(gr>11)this.ec.pose('etoile',e.x,e.y,.8,borne(.25+gr*.045,.4,1.6),.14+gr*.006,'#ffffff',{a0:H()*6});if(V>17)this.ec.pose('onde',e.x,e.y,.6,borne(V*.085,1.2,3.6),.38,c2);
  const d=e.ang!==undefined?{x:Math.cos(e.ang),y:Math.sin(e.ang)}:null;P.jet(e.x,e.y,.3,{n:Math.min(34,5+gr*1.1|0),c:e.fx==='lave'?['#ffe25a','#ff6a1f']:e.fx==='neige'||e.fx==='vague'?['#ffffff','#9fd6ff']:[c,c2,'#ffffff'],v:3+V*.22,t:.32+gr*.008,s:.13+Math.min(.2,gr*.006),g:4,dir:V>14?d:null,cone:.55,lum:1.6});
  const s=dg<4?'coup1':dg<8?'coup2':dg<13?'coup3':'gros';M.son(s,borne(.22+dg*.028,.2,.72),pos,.92+H()*.16);if(e.fx==='gong')M.son('cloche',.4,pos,.8);else if(e.fx==='lave'){M.son('souffle',.5,pos,.7);M.son('fer',.15,pos,.6)}else if(e.fx==='neige'||e.fx==='vague'||e.fx==='grosse')M.son('neige',.4,pos);else if(e.fx==='carte')M.son('carte',.35,pos);if(V>24)M.son('choc',borne(V*.012,.2,.6),pos);
  if(gr>7)this.secoue(borne(gr*.012,.03,.42));if(moi&&this.cmd&&dg>3)this.cmd.vibre(Math.min(140,30+gr*4),Math.min(1,.25+gr*.03));
  // coup final : si ça sort et que c'est la dernière vie d'un combat qui se termine
  if(e.sort&&V>18){const viv=this.A.vivants();if(e.v.vies<=1&&viv.length<=2&&!this.zoom){this.zoom={c:e.v,t:0,d:1.15,x:e.v.x,y:e.v.y+1};this.ralenti=1;this.ec.pose('onde',e.x,e.y,.7,5,.7,'#ffffff');M.son('gros',.7,null,.8);this.secoue(.5)}else if(e.v.vies<=1||V>32){this.M.secousse=Math.max(this.M.secousse,.3*calme)}}}
 ko(e){const M=this.M,L=this.A.te.lim,c=e.c,x=borne(e.x,L.g,L.d),y=borne(e.y,L.b,L.h),a=Math.atan2((L.h+L.b)/2-y,-x),haut=e.y>=L.h-.3,b=haut?-PI/2:e.y<=L.b+.3?PI/2:x>0?PI:0,col=c.H.c;this.C[c.i].pts.length=0;
  this.flash=e.fini?.9:.6;this.fc=col;this.ec.pose('colonne',x-Math.cos(b)*1.5,y-Math.sin(b)*1.5,.9,1.9,.85,col,{sy:9,b});this.ec.pose('onde',x,y,.8,7,.75,col);this.ec.pose('onde',x,y,.8,4.5,.5,'#ffffff');
  M.part.jet(x,y,0,{n:70,c:[col,c.H.c2,'#ffffff','#ffd21f'],v:17,t:1.05,s:.42,g:6,freine:1.6,dir:{x:Math.cos(b),y:Math.sin(b)},cone:.75,lum:1.7});M.son('boum',.62,null,.75);M.son('choc',.5);this.secoue(e.fini?.62:.45);if(c.i===this.moi&&this.cmd)this.cmd.vibre(260,1);this.surFil(e)}
 rayon(e){const c=e.c;this.ray.push({x:e.x+e.d*.4,y:e.y+.98,d:e.d,l:8.8,e:.3+.38*e.ch,t:0});this.ec.pose('etoile',e.x+e.d*.6,e.y+.98,.7,1.1+e.ch,.25,'#ffe25a');for(let i=0;i<9;i++)this.M.part.jet(e.x+e.d*(1+i),e.y+.98,0,{n:2,c:['#ffe25a','#ffffff'],v:2,t:.35,s:.18,g:0,lum:2});this.M.son('brise',.4,{x:e.x,y:e.y},1.5-e.ch*.5);this.secoue(.06+e.ch*.16)}
 trace(n,x,y,d){this.tra.push({n,x,y,t:0,d})}
 // ---------- chaque image ----------
 maj(dt,al,joue=true){const M=this.M,A=this.A;this.al=al;this.flash=Math.max(0,this.flash-dt*5);for(const q of this.C)q.maj(dt,al,joue);this.ec.maj(dt);for(const q of this.ray)q.t+=dt;this.ray=this.ray.filter(q=>q.t<.24);for(const q of this.tra)q.t+=dt;this.tra=this.tra.filter(q=>q.t<q.d);
  if(joue){for(const p of A.tirs){p.bond=lisse(p.bond||0,0,6,dt);const c=TRA[p.ty];if(c&&(!p.sol||p.ty==='grosse')&&H()<dt*34)M.part.jet(p.x,p.y+(p.ty==='petard'?.35:p.ty==='vague'?.5:0),0,{n:1,c,v:.7,t:.35,s:p.ty==='vague'?.3:.2,g:p.ty==='vague'?3:0,lum:1.5})}for(const o of A.objs)if(!o.sol&&o.dem<=0&&H()<dt*20)M.part.jet(o.x,o.y+.8,0,{n:1,c:['#ffe25a','#ffffff'],v:.4,t:.5,s:.16,g:0})}
  this.camera(dt,al);
  this.mots=this.mots.filter(m=>{m.t+=dt;if(m.t>1.05){m.e.remove();return false}const s=M.ecran({x:m.x,y:m.y+m.t*.9});m.e.style.transform=`translate(${borne(s.x,50,M.w-50)|0}px,${borne(s.y,30,M.h-30)|0}px) translate(-50%,-50%) scale(${m.t<.12?.5+m.t*6:Math.max(.8,1.22-(m.t-.12)*1.2)})`;m.e.style.opacity=m.t>.75?1-(m.t-.75)/.3:1;return true})}
 peint(g,v){const A=this.A,al=this.al,t=this.M.t,D=this.D,X=x=>Math.round(x*PPM-v.x),Y=y=>Math.round(-y*PPM-v.y);D.fond(g,v);
  // coup final : tout s'assombrit, des traits filent vers le choc
  if(this.zoom){const z=this.zoom,k=Math.min(1,z.t*9)*(1-doux((z.t-.6)/.5)),cx=X(z.x),cy=Y(z.y);if(k>.05){g.globalAlpha=.72*k;g.fillStyle='#120c20';g.fillRect(0,0,v.w,v.h);g.globalAlpha=k;const R=Math.hypot(v.w,v.h);for(let i=0;i<26;i++){const a=i*2.39996+(t*20|0)*.7,r=R*(.16+.12*((i*7)%5)/5),w=.012+.02*((i*3)%4)/4;aplat(g,[[cx+Math.cos(a)*r,cy+Math.sin(a)*r],[cx+Math.cos(a-w)*R,cy+Math.sin(a-w)*R],[cx+Math.cos(a+w)*R,cy+Math.sin(a+w)*R]],i%3?z.c.H.c:'#ffffff')}g.globalAlpha=1}}
  D.scene(g,v,al);for(const q of this.C)q.ombre(g,v);this.ec.peint(g,v,false);
  for(const q of this.tra){const s=dessin(q.n,0),k=q.t/q.d;if(k<.75||(t*30|0)%2)g.drawImage(s,X(q.x)-(s.width>>1),Y(q.y)-(s.height>>1))}
  for(const o of A.objs){if(o.dem>0||o.t>=860&&o.t%10>=6)continue;const id=OBJETS[o.k].id,s=dessin(id,0),x=X(o.px+(o.x-o.px)*al),y=Y(o.py+(o.y-o.py)*al),r=15+Math.sin(t*6)*2;aplat(g,anneau(x,y-1,r,2.4,r*.26),'#ffe25a');g.drawImage(s,x-(s.width>>1),y+HALO[id]-(s.height>>1)-3+Math.round(Math.sin(o.t*.08)*2.5))}
  const l=[...this.C].sort((a,b)=>(a.moi?1:0)-(b.moi?1:0)||(a.c.st==='coup'?1:0)-(b.c.st==='coup'?1:0));for(const q of l)q.peint(g,v);
  for(const p of A.tirs){if(p.mort)continue;const x=X(p.px+(p.x-p.px)*al),y=Y(p.py+(p.y-p.py)*al),n=p.t+al,s=p.r/p.D.r,ty=p.ty,mir=p.vx<0;let i=0,dy=0;if(ty==='pixel')i=n*.7;else if(ty==='carte')i=n*.6;else if(ty==='lame')i=n*.4;else if(ty==='vague'){i=n*.25;dy=-10}else if(ty==='mine'){i=p.t%(p.t<42?6:36)<(p.t<42?3:12)?1:0;dy=-2}else if(ty==='petard')i=n*.4;else if(ty==='ressort'){i=p.bond>.6?2:p.bond>.2?1:0;dy=-4}else i=(mir?-1:1)*n*.38;
   const im=dessin(ty,i),q=s*(p.D.vie-p.t<12?Math.max(.2,(p.D.vie-p.t)/12):1),w=im.width*q,h=im.height*q;g.save();g.translate(x,y+dy);if(mir&&(ty==='lame'||ty==='vague'))g.scale(-1,1);g.drawImage(im,-Math.round(w/2),-Math.round(h/2),Math.round(w),Math.round(h));g.restore()}
  for(const q of this.ray){const k=1-q.t/.24,e=q.e*PPM*(k>.8?1.25:Math.pow(k,.6)),x=X(q.x),y=Y(q.y),L=q.l*PPM*q.d;for(const[f,c]of[[1,'#ffb52e'],[.7,'#ffe25a'],[.36,'#ffffff']]){const a=Math.max(1,Math.round(e*f));g.fillStyle=c;g.fillRect(Math.min(x,x+L),y-a,Math.abs(L),a*2);aplat(g,rond(x+L,y,a),c)}}
  D.devant(g,v);this.ec.peint(g,v,true);this.M.part.peint(g,v);if(this.flash>.05){g.globalAlpha=this.flash*.55*calme;g.fillStyle=this.flash>.5?'#ffffff':this.fc;g.fillRect(0,0,v.w,v.h);g.globalAlpha=1}}
 /** pseudos nets, posés sur l'image agrandie */
 pseudos(g,e){if(!this.noms||this.fini)return;const M=this.M,h=Math.round(borne(Math.min(M.w,M.h)*.026,12,19)*M.d);for(const q of this.C){if(!q.vis)continue;const c=q.c,k=c.n+h;let s=this.nc.get(k);if(!s){s=document.createElement('canvas');const f='900 '+h+'px "Trebuchet MS",sans-serif';let x=s.getContext('2d');x.font=f;s.width=Math.ceil(x.measureText(c.n).width)+h;s.height=Math.ceil(h*1.6);x=s.getContext('2d');x.font=f;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=h*.34;x.strokeStyle='#120c20';x.strokeText(c.n,s.width/2,s.height/2);x.fillStyle=CJ[c.i];x.fillText(c.n,s.width/2,s.height/2);this.nc.set(k,s)}g.drawImage(s,Math.round((q.pos.x*PPM-M.X)*e-s.width/2),Math.round((-q.pos.y*PPM-M.Y+5)*e))}}
 camera(dt,al){const M=this.M,A=this.A,L=A.te.lim,w=M.w||1,h=M.h||1,asp=w/h,port=asp<.85,bas=this.basPx||0,haut=this.hautPx||0,ut=Math.max(.45,(h-bas-haut)/h);
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,n=0;const moi=A.c[this.moi];for(const c of A.c){if(c.vies<=0||c.absent||c.st==='mort')continue;const x=borne(c.x,L.g+2,L.d-2),y=borne(c.y,L.b+2,L.h-2.5);if(c.st==='renait'&&c!==moi)continue;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);n++}
  if(!n){x0=-4;x1=4;y0=0;y1=3}let lw=x1-x0+(port?4.2:6.4),lh=y1-y0+(port?5.4:5.2),mn=port?0:8.2,Hh=Math.max(lh,lw/asp,mn,port?8.6/asp*ut:0),mx=port?15.5/asp*ut:16.8;let cx=(x0+x1)/2,cy=(y0+y1)/2+.9;if(Hh>mx){Hh=mx;const c=moi&&moi.vies>0&&moi.st!=='mort'?moi:null;if(c){const dx=Hh*asp/2-2.2,dy=Hh/2-2.4;cx=borne(cx,c.x-dx,c.x+dx);cy=borne(cy,c.y+1-dy,c.y+1+dy)}}
  if(this.vise){cx=this.vise.x;cy=this.vise.y;Hh=this.vise.h}
  Hh/=ut;const ka=this.vise?6:3.6;this.cx=lisse(this.cx,cx,ka,dt);this.cy=lisse(this.cy,cy,ka,dt);this.ch=lisse(this.ch,Hh,Hh>this.ch?5:2.2,dt);let X=this.cx,Y=this.cy,Z=this.ch;
  if(this.zoom){const z=this.zoom,c=z.c;z.t+=dt;if(c.st!=='mort'){z.x=c.px+(c.x-c.px)*al;z.y=c.py+(c.y-c.py)*al+.9}const k=doux(z.t/.12)*(1-doux((z.t-.55)/.5));X=melange(X,borne(z.x,L.g+3,L.d-3),k);Y=melange(Y,borne(z.y,-3,L.h-3),k);Z=melange(Z,(port?9:6.4)/ut,k);if(z.t>z.d)this.zoom=null}
  Y-=(bas-haut)/2/h*Z;M.cx=X;M.cy=Y;M.ch=Z}
 /** à faire avant un nouveau combat dans la même partie */
 vide(){this.C=[]}
 detruit(){this.vide();this.nc.clear()}
}
