// Choc des Potes : règles du combat, image par image (60 par seconde). Aucun affichage ici : tout ce qui se voit part dans `ev`.
import {HEROS,CLES,TIRS,OBJETS,TIRAGE} from './choc_heros.js';
export const DT=1/60,VIES=3,DUREE=300,TAMPON=8;
export const bo=(v,a,b)=>v<a?a:v>b?b:v;
const RAD=Math.PI/180,vers=(a,b,p)=>a<b?Math.min(b,a+p):Math.max(b,a-p),si=v=>v<0?-1:1;
export const ETATS=['lib','coup','touche','bou','esq','etourdi','tient','tenu','bord','mort','renait','couche','tombe','attr'];
export const vide=()=>({x:0,y:0,t:{},p:{}});
const VIDE=vide(),BOUT=['saut','frappe','spe','garde','prise','fort'];

// ---------- Terrains (la partie solide) ----------
export const TERRAINS=[
 {nom:'Îles du ciel',lim:{g:-17,d:17,h:13.6,b:-8.6},bloc:{x0:-9.5,x1:9.5,h:2.4},plats:[{x:-5.5,y:2.9,w:4.2},{x:5.5,y:2.9,w:4.2},{x:0,y:5.6,w:3.8,f:t=>[Math.sin(t*.55)*3.7,5.6]}],dep:[-6.4,6.4,-2.2,2.2]},
 {nom:'Toits de la ville',lim:{g:-17,d:17,h:13.6,b:-8.6},bloc:{x0:-9,x1:9,h:40},plats:[{x:-5,y:2.6,w:4.8},{x:.2,y:5.3,w:3.8},{x:5.9,y:3,w:3.4,f:t=>[5.9,3+Math.sin(t*.6)*1.9]}],dep:[-6.4,6.4,-2.2,2.2]},
 {nom:'Volcan',lim:{g:-16.5,d:16.5,h:13.6,b:-8.2},bloc:{x0:-8.6,x1:8.6,h:2.8},plats:[{x:-5.3,y:2.7,w:4},{x:5.3,y:2.7,w:4},{x:0,y:5.4,w:3.6,f:t=>[Math.sin(t*.5)*3.4,5.4+Math.sin(t*1)*.45]}],lave:1,dep:[-6,6,-2.1,2.1]}
];
/** Hauteur de la lave selon l'heure de la partie : identique chez tout le monde. */
export function lave(t){const B=-8;if(t<22)return{y:B,alerte:0,u:-1};const u=(t-22)%40;if(u<3)return{y:B+u*.8,alerte:1,u};if(u<5.5){const k=(u-3)/2.5;return{y:-5.6+6.15*k*k*(3-2*k),alerte:1,u}}if(u<11.5)return{y:.55+Math.sin(u*3)*.06,alerte:2,u};if(u<14.5){const k=(u-11.5)/3;return{y:.55-8.55*k*k,alerte:0,u}}return{y:B,alerte:0,u}}

export function combattant(i,h,o={}){const H=HEROS[h]||HEROS.resop;return{i,h:H.id,H,id:o.id||null,n:o.n||H.id,k:o.k||'',bot:!!o.bot,niv:o.niv||0,local:o.local!==false,absent:false,
 x:0,y:0,px:0,py:0,vx:0,vy:0,kx:0,ky:0,dir:1,sol:null,st:'lib',f:0,gel:0,hs:0,pct:0,vies:VIES,bou:100,inv:0,ral:0,turbo:0,nb:1,coy:0,trav:0,bas:0,ey:0,ex:0,tx:0,tenF:0,b:{},obj:null,tueurs:[],par:null,dg:0,na:0,u:0,ch:0,k_:'',m:null,deja:new Map(),hist:[],bordT:0,e:VIDE,nbCoups:0}}

export class Arene{
 /** o : {terrain, T, maitre, sur:{annonce,tir,boum,demande,donne}} — sur.* sert au jeu en ligne */
 constructor(o={}){this.te=TERRAINS[o.terrain]||TERRAINS[0];this.T=o.T??-3.4;this.c=[];this.tirs=[];this.objs=[];this.ev=[];this.maitre=o.maitre!==false;this.sur=o.sur||{};this.idT=0;this.idO=0;this.proch=7;this.lv=null;this.bloc={...this.te.bloc,y:0,bloc:1,dx:0,dy:0};this.plats=this.te.plats.map(p=>({...p,dx:0,dy:0}));this.place()}
 place(){for(const p of this.plats)if(p.f){const[x,y]=p.f(Math.max(0,this.T));p.x=x;p.y=y}}
 ajoute(c){const x=this.te.dep[c.i]??0;c.x=c.px=x;c.y=c.py=0;c.sol=this.bloc;c.dir=x>0?-1:1;c.nb=c.H.sauts-1;this.c.push(c);return c}
 emet(t,d){this.ev.push({t,...d})}
 gd(s){return s.bloc?[s.x0,s.x1]:[s.x-s.w/2,s.x+s.w/2]}
 vivants(){return this.c.filter(c=>c.vies>0&&!c.absent)}

 // ---------- Une image de jeu ----------
 pas(E={}){this.T+=DT;const t=Math.max(0,this.T);
  for(const p of this.plats)if(p.f){const[x,y]=p.f(t);p.dx=x-p.x;p.dy=y-p.y;p.x=x;p.y=y}
  this.lv=this.te.lave?lave(this.T):null;const joue=this.T>=0;
  for(const c of this.c)if(c.local)this.pasC(c,joue&&E[c.i]||VIDE);else this.pasDistant(c);
  for(const c of this.c)if(c.st==='tenu')this.suitTenu(c);
  this.corps();if(joue)this.frappes();this.pasTirs();this.pasObjets();
  for(const c of this.c)if(c.local&&c.vies>0&&c.st!=='mort'){this.brule(c);this.limites(c)}}

 pasC(c,e){c.px=c.x;c.py=c.y;c.e=e;if(c.vies<=0)return;
  if(c.st==='mort'){if(--c.hs<=0)this.renait(c);return}
  for(const k of BOUT){if(e.p[k])c.b[k]=TAMPON;else if(c.b[k]>0&&c.gel<=0)c.b[k]--}
  c.bas=e.y<-.55?c.bas+1:0;c.tx=Math.abs(e.x)>.6&&(Math.abs(c.ex)<.35||e.x*c.ex<0)?9:Math.max(0,c.tx-1);c.ex=e.x;c.tenF=e.t.frappe?c.tenF+1:0;
  if(c.gel>0){c.gel--;return}
  if(c.inv>0&&c.st!=='renait')c.inv--;if(c.ral>0)c.ral--;if(c.turbo>0)c.turbo--;if(c.bordT>0)c.bordT--;if(c.trav>0)c.trav--;if(c.coy>0)c.coy--;if(c.par&&--c.par.t<=0)c.par=null;if(c.st!=='bou')c.bou=Math.min(100,c.bou+.17);
  c.f++;this['e_'+c.st](c,e);this.bouge(c,e)}
 va(c,st){c.st=st;c.f=0}
 libere(c){this.va(c,'lib');c.m=null;c.k_='';c.vrille=false}

 // ---------- États ----------
 vm(c){return(c.sol?c.H.vit:c.H.air)*(c.ral>0?.58:1)*(c.turbo>0?1.28:1)}
 e_lib(c,e){if(c.vrille&&Math.hypot(c.kx,c.ky)<5)c.vrille=false;const vm=this.vm(c),x=Math.abs(e.x)>.22?e.x:0;
  if(c.sol){if(e.y<-.55&&Math.abs(e.x)<.6){c.vx=vers(c.vx,0,60*DT);if(c.bas===7&&!c.sol.bloc){c.trav=14;c.sol=null;c.vy=-3.5;c.nb=c.H.sauts-1}}
   else if(x){c.dir=si(x);c.vx=vers(c.vx,x*vm,(c.vx*x<0?120:78)*DT)}else c.vx=vers(c.vx,0,58*DT)}
  else{c.vx=vers(c.vx,x*vm,(x?36:9)*DT);if(c.bas===1&&c.vy<4&&!c.rapide&&c.trav<=0){c.rapide=true;c.vy=-c.H.chute*1.5;this.emet('rapide',{c})}}
  this.agit(c,e)}
 agit(c,e){if(this.T<0)return;const b=c.b;if(b.saut>0&&this.saute(c,e))return;
  if(b.prise>0){b.prise=0;if(c.sol){if(Math.abs(e.x)>.25)c.dir=si(e.x);return this.coup(c,'pr')}return this.frappe(c,e)}
  if(b.spe>0){b.spe=0;return this.special(c,e)}
  if(b.fort>0){b.fort=0;if(!c.sol)return this.frappe(c,e);if(Math.abs(e.x)>.25)c.dir=si(e.x);return this.coup(c,e.y>.5?'sh':e.y<-.5?'sb':'sc')}
  if(b.frappe>0){b.frappe=0;return this.frappe(c,e)}
  if(c.sol){if(e.t.garde&&c.bou>12){this.va(c,'bou');c.fb=0;c.vx*=.5;b.garde=0;this.emet('leve',{c})}}else if(b.garde>0&&!c.esqAir){b.garde=0;this.esquive(c,'a',e)}}
 frappe(c,e){const X=Math.abs(e.x)>.38;if(c.sol&&Math.abs(e.x)>.25)c.dir=si(e.x);
  if(c.obj){const o=OBJETS[c.obj.k].id;if(!c.sol&&Math.abs(e.x)>.25)c.dir=si(e.x);return this.coup(c,o==='gong'?'lp':'lo')}
  if(c.sol)return this.coup(c,e.y>.5?'ha':e.y<-.5?'ba':X?'co':'j1');
  this.coup(c,e.y>.5?'au':e.y<-.5?'ad':X?(e.x*c.dir>0?'aa':'ar'):'an')}
 special(c,e){let k=e.y>.5?'h':e.y<-.5?'b':Math.abs(e.x)>.38?'s':'n';if(Math.abs(e.x)>.25)c.dir=si(e.x);const m=c.H.coups[k];
  if(!c.sol){if(k==='h'&&c.hU)return;if(m.air1&&c.sU)return;if(k==='h')c.hU=true;if(m.air1)c.sU=true}else if(k==='h')c.hU=true;this.coup(c,k)}
 saute(c,e){if(c.sol||c.coy>0){c.vy=c.H.saut;c.sol=null;c.coy=0;c.sautT=9;this.emet('saut',{c})}
  else if(c.nb>0){c.nb--;c.vy=c.H.saut2;c.sautT=0;if(Math.abs(e.x)>.35){c.dir=si(e.x);c.vx=e.x*this.vm(c)*.9}c.kx*=.4;c.ky*=.3;this.emet('double',{c})}else return false;
  c.b.saut=0;c.rapide=false;this.libere(c);return true}
 esquive(c,g,e){this.va(c,'esq');c.eg=g;c.b.saut=0;c.ed=0;
  if(g==='r'){c.ed=si(e.x);c.dir=-c.ed}else if(g==='a'){c.esqAir=true;const l=Math.hypot(e.x,e.y);if(l>.4){c.vx=e.x/l*10;c.vy=e.y/l*9.5;c.ed=1}else c.vy=Math.max(c.vy,1.5);c.rapide=false}
  this.emet('esquive',{c})}
 get DE(){return{r:29,s:24,a:32,m:24}}
 e_esq(c){const g=c.eg,D=this.DE[g];c.invE=c.f>=3&&c.f<=(g==='a'?21:g==='m'?20:17);
  if(g==='r')c.vx=c.ed*11.5*(c.f<20?1:Math.max(0,1-(c.f-20)/9));else if(g==='s')c.vx=vers(c.vx,0,60*DT);else if(g==='a'){c.vx*=.95}
  else if(g==='m'){const k=bo(c.f/14,0,1),s=c.bs;c.vx=c.vy=0;c.y=-1.6+1.6*Math.min(1,k*1.5);c.x=(s<0?this.bloc.x0:this.bloc.x1)-s*(-.35+1.2*Math.max(0,k*1.6-.6)*(c.roule?2.6:1));if(k>=1&&!c.sol){c.y=0;this.pose(c,this.bloc)}}
  if(c.f>=D){c.invE=false;this.libere(c)}}
 e_bou(c,e){c.vx=vers(c.vx,0,40*DT);c.bou-=.36;if(c.bou<=0)return this.brise(c);if(c.fb>0){c.fb--;return}
  const b=c.b;if(b.saut>0&&this.saute(c,e))return;if(b.frappe>0||b.prise>0){b.frappe=b.prise=0;return this.coup(c,'pr')}
  if(c.tx>0&&Math.abs(e.x)>.6){c.tx=0;return this.esquive(c,'r',e)}if(c.bas===2)return this.esquive(c,'s',e);
  if(!e.t.garde&&c.f>7)this.libere(c)}
 brise(c){this.va(c,'etourdi');c.hs=135;c.bou=35;c.ky=0;c.vy=9;c.sol=null;this.emet('brise',{c})}
 e_etourdi(c,e){c.vx=vers(c.vx,0,30*DT);for(const k of BOUT)if(e.p[k])c.hs-=4;if(--c.hs<=0&&c.sol)this.libere(c)}
 e_touche(c,e){c.vx=vers(c.vx,e.x*3,10*DT);if(--c.hs<=0){this.libere(c);c.vrille=Math.hypot(c.kx,c.ky)>10}}
 e_couche(c,e){c.vx=vers(c.vx,0,50*DT);if(c.f>9){if(c.tx>0){this.esquive(c,'r',e);return}if(e.p.saut||e.p.garde||e.p.frappe||c.f>30){c.inv=16;c.b.saut=0;c.b.frappe=0;this.libere(c)}}}
 e_tombe(c,e){c.vx=vers(c.vx,e.x*this.vm(c)*.85,26*DT);if(c.bas===1&&c.vy<2){c.rapide=true;c.vy=-c.H.chute*1.4}}
 e_attr(c){c.vx=vers(c.vx,0,48*DT);if(c.f>=c.hs)this.libere(c)}
 e_renait(c,e){const v=[0,-3,3,1.5][c.i]||0;c.x=v;c.y=Math.max(6.9,12-c.f*.13);c.vx=c.vy=c.kx=c.ky=0;if(c.f>40&&(Math.abs(e.x)>.4||Math.abs(e.y)>.5||BOUT.some(k=>e.p[k]))||c.f>210){c.inv=100;c.sol=null;c.nb=c.H.sauts-1;this.libere(c);this.emet('quitte',{c})}}
 e_bord(c,e){const s=c.bs,X=s<0?this.bloc.x0:this.bloc.x1;c.x=X+s*.36;c.y=-1.6;c.dir=-s;c.vx=c.vy=c.kx=c.ky=0;if(c.f<9)return;const b=c.b;
  if(b.saut>0){b.saut=0;c.bordT=20;c.vy=c.H.saut;c.vx=-s*3;this.libere(c);this.emet('saut',{c});return}
  if(b.frappe>0||b.spe>0||b.fort>0){b.frappe=b.spe=b.fort=0;c.bordT=25;this.coup(c,'bo');return}
  if(b.garde>0){b.garde=0;c.roule=true;c.bordT=25;this.esquive(c,'m',e);return}
  if(e.y>.55||c.tx>0&&e.x*s<0){c.tx=0;c.roule=false;c.bordT=25;this.esquive(c,'m',e);return}
  if(c.bas===1||e.x*s>.6&&c.tx>0||c.f>210){c.bordT=35;c.tx=0;c.inv=0;this.libere(c);c.vy=-2}}
 e_tient(c,e){const v=this.c[c.prend];c.vx=vers(c.vx,0,60*DT);if(!v||v.st!=='tenu'&&(v.local||c.f>42)||v.vies<=0){this.libere(c);return}
  if(c.f<7)return;const d=e.x*c.dir;let k=null;if(d>.5)k='la';else if(d<-.5)k='lr';else if(e.y>.5)k='lh';else if(e.y<-.5)k='lb';else if(c.f>48)k='la';
  if(k){if(k==='lr')c.b.frappe=0;this.coup(c,k);return}
  if(c.b.frappe>0&&c.nPince<3){c.b.frappe=0;c.nPince++;c.f=Math.max(7,c.f-8);this.touche(c,v,{dg:1.6,ang:0,b:0,g:0,pince:1},v.x,v.y+1)}}
 suitTenu(v){const c=this.c[v.prisPar];if(!c||!['tient','coup'].includes(c.st)&&v.f>30){if(v.local){v.sol=null;v.vy=5;this.libere(v)}return}
  let a=.82,b=0;if(c.st==='coup'){const k=Math.min(1,c.f/(c.m.jet||9));if(c.k_==='lh')b=k*1.1;if(c.k_==='lr')a=.82-1.3*k;if(c.k_==='lb')b=.7*k}
  v.x=c.x+c.dir*a;v.y=c.y+b+.05;v.dir=-c.dir;v.vx=v.vy=v.kx=v.ky=0;v.sol=null}
 e_tenu(c,e){for(const k of BOUT)if(e.p[k])c.hs-=5;if(--c.hs<=0){const a=this.c[c.prisPar];this.libere(c);c.sol=null;c.vy=7;c.kx=-c.dir*7;if(a&&a.local&&a.st==='tient')this.libere(a)}}

 // ---------- Coups ----------
 coup(c,k){const m=c.H.coups[k];if(!m)return;if(!['la','lr','lh','lb'].includes(k)&&c.st==='tient')c.prend=-1;this.va(c,'coup');c.k_=k;c.m=m;c.ch=0;c.cha=!!m.charge;c.deja=new Map();c.na=c.na%900+1;c.aus=!c.sol;c.aT=false;c.arret=false;c.nbCoups++;c.rapide=false;c.vrille=false;c.invC=false;c.gm=1;c.plat=false;if(k==='bo'){c.bs=c.bs||1}this.emet('coup',{c,k,m})}
 e_coup(c,e){const m=c.m;let f=c.f;
  if(c.cha&&f>=m.charge.f){const B=m.charge.b,t=B==='spe'?e.t.spe:e.t.frappe||e.t.fort;if(t&&c.ch<1){c.ch=Math.min(1,c.ch+1/m.charge.max);c.f=f=m.charge.f;c.vx=vers(c.vx,0,40*DT);c.plat=false;c.gm=m.gr?m.gr[2]:1;if(c.ch>=1)this.emet('plein',{c});return}c.cha=false;if(c.ch>.05)this.emet('lache',{c})}
  const p0=m.pousse&&m.pousse.find(p=>f===p.f&&(!p.sol||c.sol)&&(!p.air||!c.sol));let tenuX=false,plat=false;
  if(m.pousse)for(const p of m.pousse)if(p.a&&f>=p.f&&f<=p.a&&!c.arret){c.vx=c.dir*p.vx*(c.ral>0?.7:1);tenuX=true;if(p.plat&&!c.sol){c.vy=0;plat=true}}
  if(p0){if(p0.vx!=null&&!p0.a)c.vx=c.dir*p0.vx;if(p0.dirige)c.vx=e.x*p0.dirige;if(p0.vy!=null){c.vy=p0.vy;c.sol=null;c.kx*=.3;c.ky=Math.max(0,c.ky*.2)}}
  if(m.vol&&f>=m.vol.de&&f<=m.vol.a){c.sol=null;c.vy=m.vol.vy*(f<m.vol.de+3?.7:1);c.vx=vers(c.vx,e.x*m.vol.vx,60*DT);c.kx*=.8;c.ky*=.5;plat=true;tenuX=true}
  if(m.tp&&f===m.tp.f){let dx,dy=0;if(m.tp.vise){const l=Math.hypot(e.x,e.y);if(l>.3){dx=e.x/l*m.tp.vise;dy=e.y/l*m.tp.vise}else{dx=0;dy=m.tp.vise}}else dx=c.dir*m.tp.x;this.emet('tp',{c,x0:c.x,y0:c.y,x1:c.x+dx,y1:c.y+dy});this.glisse(c,dx,dy);c.kx=c.ky=0;c.vx*=.3;c.vy=Math.min(2,Math.max(c.vy,0))}
  if(m.plonge&&!c.sol&&f>=m.plonge.f&&f<m.plonge.fin&&!c.arret){c.vy=m.plonge.vy;c.vx=vers(c.vx,e.x*3,30*DT);c.f=f=m.plonge.f;plat=true;tenuX=true;c.tpl=(c.tpl||0)+1;if(c.tpl>70||e.y>.5&&c.tpl>16){c.arret=true;c.f=m.plonge.fin+6}}else if(!m.plonge||f<m.plonge.f)c.tpl=0;
  if(m.plonge&&c.sol&&f>=m.plonge.f&&f<m.plonge.fin){c.f=f=m.plonge.fin;c.vx=0}
  if(m.monte){const k=bo(f/m.monte,0,1),s=c.bs;if(k<1){c.vx=c.vy=0;c.y=-1.6+1.6*k;c.x=(s<0?this.bloc.x0:this.bloc.x1)-s*(-.35+1.1*Math.max(0,k*2-1));plat=true}else if(!c.sol&&f===m.monte){c.y=0;this.pose(c,this.bloc)}}
  if(m.choc===f&&c.sol)this.emet('choc',{c,x:c.x,y:c.y});if(m.boum===f)this.emet('boum',{x:c.x+(k0(c)==='s'?c.dir*.6:0),y:c.y+.5,r:1.5,c});
  if(m.blocs&&m.blocs.includes(f))this.emet('bloc',{c,x:c.x,y:c.y});if(m.triangle===f)this.emet('onde',{c,x:c.x,y:c.y+.9});if(m.rayon&&m.rayon[0]===f)this.emet('rayon',{c,x:c.x,y:c.y,d:c.dir,ch:c.ch});
  if(m.tirs)for(const t of m.tirs)if(t.f===f&&(!t.sol||c.sol))this.tire(c,t);
  if(m.objet===f&&c.obj){const o=OBJETS[c.obj.k].id;this.tire(c,o==='grosse'?{ty:'grosse',x:.9,y:1.1,vx:9,vy:5}:{ty:'ressort',x:.9,y:.7,vx:2.5,vy:2});c.obj=null}
  if(m.jet===f){const v=this.c[c.prend];if(v&&v.st==='tenu')this.touche(c,v,{...m.lance,trav:1},v.x,v.y+.9);c.prend=-1}
  if(m.tirage===f)this.tirage(c);
  c.invC=!!(m.inv&&f>=m.inv[0]&&f<=m.inv[1]);
  // mouvement libre pendant le coup
  if(!tenuX){if(c.sol)c.vx=vers(c.vx,0,(m.spe?26:38)*DT);else c.vx=vers(c.vx,e.x*this.vm(c)*(m.spe?.7:1),(m.spe?16:26)*DT)}
  c.plat=plat;c.gm=m.gr&&f>=m.gr[0]&&f<=m.gr[1]?m.gr[2]:1;if(c.gm<1&&!plat){c.vy*=.9}
  if(!m.spe&&c.aus&&c.bas===1&&c.vy<2){c.rapide=true;c.vy=-c.H.chute*1.45}
  // enchaînements
  if(m.suite&&f>=8&&c.b.frappe>0&&Math.abs(e.y)<.5&&c.sol){c.b.frappe=0;if(Math.abs(e.x)>.25&&e.x*c.dir<0)c.dir=-c.dir;return this.coup(c,m.suite)}
  if(f===12&&c.sol&&!c.obj&&c.tenF>=13&&['j1','co','ha','ba'].includes(c.k_)){const k=c.k_==='ha'?'sh':c.k_==='ba'?'sb':'sc';if(Math.abs(e.x)>.25)c.dir=si(e.x);this.coup(c,k);c.f=3;return}
  if(m.ann&&c.aT&&f>=m.ann&&c.b.saut>0&&this.saute(c,e))return;
  if(c.f>=m.d){c.invC=false;c.plat=false;c.gm=1;if(m.tombe&&!c.sol){this.va(c,'tombe');c.m=null}else this.libere(c)}}
 tirage(c){const n=c.local?c.carte??Math.random()*4|0:c.carte||0,q=TIRAGE[n];c.carte=undefined;c.der=n;this.emet('tirage',{c,n});if(!c.local)return;
  if(q.soin){c.pct=Math.max(0,c.pct-q.soin);this.emet('soin',{c,v:q.soin})}if(q.tirs)for(const t of q.tirs)this.tire(c,t);if(q.boum)this.boum({f:c.i,x:c.x,y:c.y+.9,local:c.local,D:{boum:q.boum},id:'t'+c.i+c.na,deja:new Set()})}
 /** téléportation sans entrer dans le bloc */
 glisse(c,dx,dy){const B=this.bloc,n=Math.ceil(Math.hypot(dx,dy)/.25)||1,av=c.sol;let y=c.y;for(let i=0;i<n;i++){const x=c.x+dx/n,Y=y+dy/n,dans=(a,b)=>a>B.x0-.25&&a<B.x1+.25&&b<-.01&&b>-B.h-1.6;if(!dans(x,Y)){c.x=x;y=Y}else if(!dans(c.x,Y))y=Y;else if(!dans(x,y))c.x=x;else break}c.y=y;if(dy>0||av&&(c.x<this.gd(av)[0]-.25||c.x>this.gd(av)[1]+.25))c.sol=null}

 // ---------- Mouvement et collisions ----------
 bouge(c,e){const st=c.st;if(st==='tenu'||st==='bord'||st==='renait'||c.gel>0&&st!=='touche')return;
  if(c.sol){c.x+=c.sol.dx;c.y+=c.sol.dy;c.vy=0}
  else if(!(st==='coup'&&c.plat)&&!(st==='esq'&&(c.eg==='m'||c.eg==='a'&&c.ed&&c.f<14))){const g=36*c.H.gr*(st==='touche'?.55:st==='coup'?c.gm:1);c.vy=Math.max(c.vy-g*DT,c.rapide?-c.H.chute*1.5:-c.H.chute)}
  if(c.sautT>0){c.sautT--;if(!c.e.t.saut&&c.vy>7){c.vy*=.62;c.sautT=0}}
  const K=Math.hypot(c.kx,c.ky);if(K>0){const n=Math.max(0,K-(st==='touche'?30:c.sol?70:42)*DT)/K;c.kx*=n;c.ky*=n}
  if(c.sol&&c.ky>1.5)c.sol=null;
  const ox=c.x,oy=c.y;c.x+=(c.vx+c.kx)*DT;if(!c.sol)c.y+=(c.vy+c.ky)*DT;const vy=c.vy+c.ky;
  if(st==='esq'&&c.eg==='m')return;if(st==='coup'&&c.m.monte&&c.f<c.m.monte)return;
  if(c.sol){const[g,d]=this.gd(c.sol);if(c.x<g-.25||c.x>d+.25){if(st==='bou'||st==='esq'||st==='attr'||st==='couche'||st==='etourdi'||st==='coup'&&!c.m.spe){c.x=bo(c.x,g-.2,d+.2);c.vx=0;c.kx=0}else{c.sol=null;c.coy=7;c.vy=0}}}
  if(!c.sol)this.atterrissage(c,ox,oy,vy);
  if(!c.sol)this.accroche(c)}
 atterrissage(c,ox,oy,vy){const B=this.bloc,dedans=c.x>B.x0-.25&&c.x<B.x1+.25;
  if(dedans){if(oy>=-.03&&c.y<=0){if(vy<=0){this.atterrit(c,B,vy);return}}
   else if(oy<-.03&&c.y>-.5&&vy>=0&&c.y<=0){c.y=0;if(vy<4){this.atterrit(c,B,0);return}}
   else if(c.y<-.03&&c.y+1.6>-B.h){if(ox<=B.x0-.24||ox<0&&oy+1.6>-B.h&&c.y+1.6-(-B.h)>.6&&c.x<B.x0+1){c.x=B.x0-.25;this.mur(c,-1)}else if(ox>=B.x1+.24||ox>0&&oy+1.6>-B.h&&c.y+1.6-(-B.h)>.6&&c.x>B.x1-1){c.x=B.x1+.25;this.mur(c,1)}else if(vy>0){c.y=-B.h-1.6;c.vy=0;c.ky=Math.min(0,c.ky)*-.4}}}
  if(vy<=0&&c.trav<=0)for(const p of this.plats){if(c.x<p.x-p.w/2-.18||c.x>p.x+p.w/2+.18)continue;if(oy>=p.y-p.dy-.04&&c.y<=p.y+Math.max(0,p.dy)){if(c.e.y<-.55&&c.bas>6&&(c.st==='lib'||c.st==='tombe'))continue;if(c.st==='coup'&&c.m.plonge&&c.e.y<-.55&&c.f>=c.m.plonge.f)continue;this.atterrit(c,p,vy);return}}}
 mur(c,s){if(c.st==='touche'&&Math.abs(c.kx)>9){c.kx*=-.55;this.emet('rebond',{c})}else{c.kx=0}c.vx=0;if(c.st==='coup')c.arret=true}
 pose(c,s){c.sol=s;c.y=s.y;c.vy=0;c.rapide=false;c.nb=c.H.sauts-1;c.hU=false;c.sU=false;c.esqAir=false;c.nBord=0}
 atterrit(c,s,vy){const st=c.st;
  if(st==='touche'&&vy<-13&&c.hs>5&&!(c.b.garde>0)){c.y=s.y;c.vy=0;c.ky=-vy*.5;c.kx*=.85;this.emet('rebond',{c});return}
  this.pose(c,s);c.ky=0;
  if(st==='touche'||st==='lib'&&c.vrille){if(c.b.garde>0&&c.vrille){c.b.garde=0;c.kx=0;c.inv=16;this.libere(c);this.emet('rattrape',{c})}else if(c.vrille){this.va(c,'couche');c.kx*=.55}c.vrille=false}
  else if(st==='coup'){if(c.aus&&!c.m.spe){this.va(c,'attr');c.hs=c.m.att||7}else if(c.m.tombe&&c.f>(c.m.vol?c.m.vol.a:c.m.touche[0]?.a||8)){this.va(c,'attr');c.hs=13}}
  else if(st==='tombe'){this.va(c,'attr');c.hs=14}else if(st==='esq'&&c.eg==='a'){this.va(c,'attr');c.hs=9;c.invE=false}
  this.emet('sol',{c,v:-vy})}
 accroche(c){if(c.bordT>0||c.e.y<-.5)return;const st=c.st;if(!(st==='lib'&&!c.vrille&&c.vy<1.5||st==='tombe'||st==='coup'&&c.m.spe&&(c.m.tombe||c.m.air1)&&c.f>8&&(c.vy<9||c.m.vol)&&!c.cha))return;
  for(const s of[-1,1]){const X=s<0?this.bloc.x0:this.bloc.x1,d=(c.x-X)*s;if(d>-.1&&d<1.15&&c.y<-.3&&c.y>-2.5){if(this.c.some(o=>o!==c&&o.st==='bord'&&o.bs===s&&o.vies>0))continue;c.bs=s;this.va(c,'bord');c.m=null;c.k_='';c.invC=false;c.gm=1;c.plat=false;c.sol=null;c.rapide=false;c.nb=c.H.sauts-1;c.hU=c.sU=c.esqAir=false;c.nBord=(c.nBord||0)+1;c.inv=c.nBord===1?34:0;c.vx=c.vy=c.kx=c.ky=0;c.x=X+s*.36;c.y=-1.6;c.dir=-s;c.b={};this.emet('bord',{c});return}}}
 corps(){const l=this.c;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j],ok=c=>c.vies>0&&c.sol&&!c.invC&&(c.st==='lib'||c.st==='coup'&&!c.m.spe||c.st==='bou'||c.st==='attr'||c.st==='etourdi');if(!ok(a)||!ok(b)||Math.abs(a.y-b.y)>.9)continue;const d=b.x-a.x;if(Math.abs(d)<.62){const s=d===0?(i%2?1:-1):si(d),p=Math.min(.045,(.62-Math.abs(d))*.5);for(const[c,k]of[[a,-s],[b,s]])if(c.local){const[g,h]=this.gd(c.sol);c.x=bo(c.x+k*p,g-.2,h+.2)}}}}
 limites(c){if(c.st==='renait'||c.st==='tenu')return;const L=this.te.lim;if(c.x<L.g||c.x>L.d||c.y<L.b||c.y>L.h&&(c.st==='touche'||Math.hypot(c.kx,c.ky)>5))this.ko(c)}
 brule(c){const l=this.lv;if(!l||l.y<-6||c.y>=l.y||c.inv>0||['renait','mort','bord'].includes(c.st)&&c.st!=='bord')return;if(c.st==='bord')this.libere(c);c.invE=c.invC=false;c.sol=null;const r=this.recoit(c,{de:-1,dg:11,ang:90+(c.x>0?1:-1)*(6+Math.random()*8),b:21,g:6,fx:'lave',trav:1,x:c.x,y:l.y});if(r==='t'){c.inv=26;c.gel=Math.min(6,c.gel);c.y=Math.max(c.y,l.y+.05)}}
 ko(c){const par=c.par?c.par.i:-1;c.vies--;c.tueurs.push(par);this.va(c,'mort');c.hs=85;const x=c.x,y=c.y,m=this.c[c.prisPar];if(m&&m.st==='tient'&&m.prend===c.i)this.libere(m);this.emet('ko',{c,x,y,par,fini:c.vies<=0});c.pct=0;c.obj=null;c.turbo=c.ral=0;c.vrille=false;c.par=null;c.kx=c.ky=c.vx=c.vy=0;c.m=null;c.invE=c.invC=false;c.cha=false}
 renait(c){this.va(c,'renait');c.x=c.px=0;c.y=c.py=12;c.bou=100;c.inv=999;c.sol=null;c.dir=c.i%2?-1:1;c.b={};c.bordT=0;this.emet('renait',{c})}

 // ---------- Qui touche qui ----------
 dans(v,x,y,r){const cx=bo(x,v.x-.36,v.x+.36),cy=bo(y,v.y+.12,v.y+(v.e&&v.st==='lib'&&v.sol&&v.bas>1?1.15:1.62));return(cx-x)**2+(cy-y)**2<=r*r}
 frappes(){for(const c of this.c){if(!c.local||c.st!=='coup'||c.gel>0||!c.m||c.cha)continue;const m=c.m;for(let n=0;n<m.touche.length;n++){const t=m.touche[n];if(c.f<t.de||c.f>t.a||t.air&&c.sol||t.sol&&!c.sol)continue;
   const cle=t.multi?n+'/'+((c.f-t.de)/t.multi|0):t.de===m.touche[0].de||t.sol||m.multiple?'0':t.multi===undefined&&m.touche[0].multi===undefined&&!m.blocs?'0':''+n;
   for(const v of this.c){if(v===c||v.vies<=0||v.absent||v.st==='mort'||v.st==='renait')continue;if(c.deja.get(v.i)===cle||c.deja.has(v.i)&&cle==='0')continue;
    let ok,hx,hy;if(t.bx){const a=c.x+(c.dir>0?t.bx[0]:-t.bx[2]),b=c.x+(c.dir>0?t.bx[2]:-t.bx[0]),k=t.cdg?.35*c.ch:0;ok=v.x+.36>a&&v.x-.36<b&&v.y+1.6>c.y+t.bx[1]-k&&v.y+.1<c.y+t.bx[3]+k;hx=v.x;hy=v.y+.9}
    else{const x=c.x+c.dir*t.x,y=c.y+t.y;ok=this.dans(v,x,y,t.r);hx=(x+v.x)/2;hy=bo((y+v.y+.85)/2,v.y+.2,v.y+1.6)}
    if(!ok)continue;c.deja.set(v.i,cle);const r=this.touche(c,v,t,hx,hy);if(r==='r')continue;if(m.stop&&!t.multi){c.arret=true;c.vx*=.25}if(t.prise&&r==='t'){this.va(c,'tient');c.prend=v.i;c.nPince=0;c.m=null;c.k_='';c.vx=0;break}}
   if(c.st!=='coup')break}}}
 /** c frappe v avec la touche t (coup, lancer ou projectile) */
 touche(c,v,t,x,y,p=null){let dg=t.riposte?Math.max(9,c.cF||9):t.dg,b=t.b,g=t.g;const ch=p?p.ch||0:c.ch;if(t.cdg){dg+=t.cdg*ch;g+=(t.cg||0)*ch;b+=2*ch}else if(!p&&c.m&&c.m.gros){dg*=1+.42*ch;g*=1+.12*ch}
  if(c.turbo>0&&!p)dg*=1.25;const cle=p?p.ty:c.k_;if(!t.prise&&!t.pince&&!t.trav&&!t.multi){const n=c.hist.filter(k=>k===cle).length;dg*=[1,.9,.82,.75][Math.min(3,n)];c.hist.push(cle);if(c.hist.length>5)c.hist.shift()}
  let a=t.ang;if(t.radial)a=v.x>=c.x?t.ang:180-t.ang;else if(t.monde===undefined){const s=p?(Math.abs(p.vx)>.5?si(p.vx):v.x>=p.x?1:-1):c.dir;if(s<0)a=180-a}
  if(!p&&t.x!==undefined&&Math.abs(t.x)<.3&&!t.radial&&t.ang>0&&t.ang<80){a=v.x>=c.x?t.ang:180-t.ang} // coups tout autour : du bon côté
  if(t.colle&&!p){a=c.dir>0?18:162}
  const h={de:c.i,dg,ang:a,b,g,fx:t.fx||(p?p.ty:c.m&&c.m.spe?'spe':''),x,y,trav:t.trav||0,prise:t.prise||0,pince:t.pince||0,ral:t.ral||0,pid:p?p.id:0,gros:c.m&&c.m.gros&&!p?1:0},r=v.local?this.recoit(v,h):this.sur.annonce?this.sur.annonce(c,v,h):'r';
  if(r==='r')return r;const gel=this.gelDe(h,v);if(!p&&!t.loin&&!t.prise&&!t.pince)c.gel=Math.max(c.gel,r==='p'?gel+12:t.multi?1:gel);if(r==='t'&&!t.prise){c.aT=true;if(v.local)c.dg+=dg}return r}
 gelDe(h,v){return Math.round(bo(2+h.dg*.62+(h.gros?2:0)+(h.b+h.g*v.pct/100>30?4:0),2,18))}
 /** la victime applique un coup reçu. t touchée, g gardé, p garde parfaite, c contré, r raté */
 recoit(v,h){if(v.vies<=0||v.st==='mort'||v.st==='renait'||v.inv>0||this.T<0||v.st==='esq'&&v.invE||v.st==='coup'&&v.invC)return'r';
  const A=this.c[h.de];
  if(h.prise){if(['tenu','bord','couche','touche'].includes(v.st))return'r';this.lache(v);this.va(v,'tenu');v.m=null;v.cha=false;v.hs=88;v.prisPar=h.de;v.gel=0;v.vx=v.vy=v.kx=v.ky=0;v.par={i:h.de,t:420};this.emet('prise',{v,a:A});return't'}
  if(h.pince){v.pct=Math.min(999,v.pct+h.dg);this.emet('touche',{v,a:A,dg:h.dg,V:1,x:h.x,y:h.y,fx:'',gel:3});return't'}
  const m=v.st==='coup'?v.m:null;
  if(m&&m.contre&&v.f>=m.contre[0]&&v.f<=m.contre[1]&&h.de>=0){this.emet('contre',{v,a:A,x:h.x,y:h.y});v.cF=bo(h.dg*1.3,9,26);if(A)v.dir=A.x>=v.x?1:-1;this.coup(v,'bc');v.invC=true;v.gel=9;return'c'}
  const s=Math.cos(h.ang*RAD);
  if(v.st==='bou'&&!h.trav){if(v.f<=(h.net?10:6)){v.fb=1;v.gel=6;v.bou=Math.min(100,v.bou+8);this.emet('parade',{v,a:A,x:h.x,y:h.y});return'p'}
   v.bou-=h.dg*2+2;v.fb=Math.round(4+h.dg*.7);v.kx=si(s)*Math.min(7,1.5+h.dg*.35);v.gel=Math.min(7,this.gelDe(h,v));this.emet('garde',{v,a:A,x:h.x,y:h.y,dg:h.dg});if(v.bou<=0)this.brise(v);return'g'}
  if(h.de>=0)v.par={i:h.de,t:480};else if(v.par)v.par.t=480;
  v.pct=Math.min(999,v.pct+h.dg);
  if(m&&m.armure&&v.f>=m.armure[0]&&v.f<=m.armure[1]&&h.dg<15){v.gel=4;this.emet('touche',{v,a:A,dg:h.dg,V:2,x:h.x,y:h.y,fx:'fer',gel:4});return't'}
  this.lache(v);
  let V=(h.b+h.g*v.pct/100)*1.9/(.9+v.H.poids);if(v.st==='lib'&&v.sol&&v.bas>4)V*=.88;V=Math.min(V,75);
  let a=h.ang*RAD;const e=v.e||VIDE,l=Math.hypot(e.x,e.y);if(l>.3&&V>9){const p=(-Math.sin(a)*e.x+Math.cos(a)*e.y)/Math.max(1,l);a+=p*13*RAD}
  const gel=this.gelDe(h,v);this.va(v,'touche');v.m=null;v.cha=false;v.k_='';v.gel=gel;v.hs=Math.round(Math.min(72,5+V*1.08));v.vrille=V>15;v.kx=Math.cos(a)*V;v.ky=Math.sin(a)*V;v.vx=v.vy=0;v.rapide=false;v.plat=false;v.gm=1;v.esqAir=false;
  if(v.sol){if(v.ky<-1)v.ky=-v.ky*.75;if(v.ky>2)v.sol=null;else v.ky=0}
  if(Math.abs(v.kx)>1)v.dir=v.kx>0?-1:1;if(h.ral)v.ral=Math.max(v.ral,h.ral);if(v.obj&&V>24&&Math.random()<.5){v.obj=null;this.emet('perd',{c:v})}
  this.emet('touche',{v,a:A,dg:h.dg,V,ang:a,x:h.x,y:h.y,fx:h.fx,gel,sort:this.sort(v)});return't'}
 lache(v){if(v.st==='tient'){const p=this.c[v.prend];v.prend=-1;if(p&&p.local&&p.st==='tenu'){p.sol=null;p.vy=5;this.libere(p)}}if(v.st==='tenu'){const a=this.c[v.prisPar];if(a&&a.local&&a.st==='tient'){a.prend=-1;this.libere(a)}}}
 /** ce coup envoie-t-il dehors si la victime ne fait rien ? (pour le zoom du coup final) */
 sort(v){let x=v.x,y=v.y,kx=v.kx,ky=v.ky,vy=0;const L=this.te.lim;for(let i=0;i<70;i++){const K=Math.hypot(kx,ky);if(K<4)return false;const n=(K-30*DT)/K;kx*=n;ky*=n;vy=Math.max(vy-36*v.H.gr*.55*DT,-v.H.chute);x+=kx*DT;y+=(vy+ky)*DT;if(x<L.g||x>L.d||y>L.h||y<L.b)return true;if(y<0&&x>this.bloc.x0&&x<this.bloc.x1)return false}return false}

 // ---------- Projectiles ----------
 tire(c,t){if(!c.local)return;const D=TIRS[t.ty],ch=c.ch||0,q=1+(t.cv||0)/Math.max(6,Math.abs(t.vx)||1)*ch,p={ty:t.ty,f:c.i,x:c.x+c.dir*t.x,y:c.y+t.y,vx:c.dir*t.vx*q,vy:t.vy*(t.cv?1-.35*ch:1),ch:t.cv||D.cdg?ch:0};
  if(t.ty==='mine'){const v=this.tirs.find(q=>q.ty==='mine'&&q.f===c.i);if(v)this.boum(v)}
  p.id=c.i+'.'+(++this.idT%9999);this.ajouteTir(p,true);if(this.sur.tir)this.sur.tir(p)}
 ajouteTir(p,local){const D=TIRS[p.ty];if(!D||this.tirs.length>60)return;const q={...p,D,t:0,px:p.x,py:p.y,r:D.r*(D.cdg?1+.5*(p.ch||0):1),local,deja:new Map(),sol:null,n:D.usages||0};if(D.colle){const s=this.solSous(q.x,q.y+.4);if(s===null)return;q.y=s}this.tirs.push(q);this.emet('tir',{p:q})}
 solSous(x,y){let h=null;const B=this.bloc;if(x>B.x0-.1&&x<B.x1+.1&&y>=-.3)h=0;for(const p of this.plats)if(Math.abs(x-p.x)<p.w/2+.1&&p.y<=y+.05&&(h===null||p.y>h))h=p.y;return h}
 finTir(p,quoi){p.mort=true;this.emet('finTir',{p,quoi})}
 boum(p){const B=p.D.boum;p.mort=true;this.emet('boum',{x:p.x,y:p.y,r:B.r,c:this.c[p.f],p});if(!p.local)return;if(this.sur.boum&&p.id)this.sur.boum(p,B);const c=this.c[p.f];for(const v of this.c){if(v===c||v.vies<=0||v.absent||!this.dans(v,p.x,p.y,B.r))continue;const a=Math.atan2(Math.max(.45,v.y+1-p.y),v.x-p.x||.01)/RAD;this.touche(c,v,{dg:B.dg,ang:a,b:B.b,g:B.g,monde:1,fx:'boum'},v.x,v.y+.9,{...p,ty:p.ty||'tirage'})}}
 pasTirs(){for(const p of this.tirs){if(p.mort)continue;p.t++;p.px=p.x;p.py=p.y;const D=p.D,c=this.c[p.f];
   if(D.guide&&p.t>6){let m=9,o=null;for(const v of this.c)if(v.i!==p.f&&v.vies>0&&!v.absent&&v.st!=='mort'&&v.st!=='renait'){const d=Math.hypot(v.x-p.x,v.y+.9-p.y);if(d<m){m=d;o=v}}if(o){const V=Math.hypot(p.vx,p.vy),a=Math.atan2(p.vy,p.vx),b=Math.atan2(o.y+.9-p.y,o.x-p.x);let d=b-a;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;const n=a+bo(d,-D.guide*DT,D.guide*DT);p.vx=Math.cos(n)*V;p.vy=Math.sin(n)*V}}
   if(p.sol){p.x+=p.sol.dx;p.y=p.sol.y+(D.colle?0:p.r);const[g,d]=this.gd(p.sol);if(p.x<g||p.x>d){p.sol=null}}
   else if(D.grav)p.vy=Math.max(p.vy-D.grav*DT,-24);
   if(D.grossit){p.r=Math.min(1.15,p.r+Math.abs(p.vx)*DT*.075)}
   const oy=p.y;p.x+=p.vx*DT;if(!p.sol)p.y+=p.vy*DT;
   if(D.colle){const s=this.solSous(p.x,p.y+.3);if(s===null||Math.abs(s-p.y)>.5){this.finTir(p,'');continue}p.y=s}
   else if(!p.sol&&p.vy<=0){const R=D.pose?.12:p.r*.85;let S=null;for(const s of[this.bloc,...this.plats]){const[g,d]=this.gd(s);if(p.x>g-.05&&p.x<d+.05&&oy-R>=s.y-Math.abs(s.dy)-.25&&p.y-R<=s.y&&(!S||s.y>S.y))S=s}
    if(S){if(D.pose){p.sol=S;p.vx=0;p.vy=0;p.r=D.r;p.y=S.y+p.r;this.emet('poseTir',{p})}else if(D.sol){p.sol=S;p.vy=0;p.y=S.y+p.r}else if(D.reb&&p.vy<-3){p.y=S.y+R;p.vy*=-D.reb;p.vx*=.86;this.emet('rebTir',{p})}else if(D.reb){p.sol=S;p.vy=0;p.vx*=.9}else if(p.t>2){this.finTir(p,'sol');continue}}
    else if(p.y<0&&p.y>-this.bloc.h&&p.x>this.bloc.x0&&p.x<this.bloc.x1){if(D.boum)this.boum(p);else this.finTir(p,'sol');continue}}
   if(p.sol&&!D.pose&&D.reb)p.vx*=.985;
   if(p.y<this.te.lim.b||Math.abs(p.x)>22||p.t>D.vie){if(p.t>D.vie&&D.boum&&!D.pose)this.boum(p);else this.finTir(p,'');continue}
   if(this.lv&&p.y<this.lv.y){this.finTir(p,'lave');continue}
   if(D.arme&&p.t<D.arme||this.T<0)continue;
   for(const v of this.c){if(v.i===p.f&&!(p.ty==='ressort'&&p.t>90)||v.vies<=0||v.absent||v.st==='mort'||v.st==='renait'||p.deja.has(v.i)&&p.deja.get(v.i)>p.t)continue;if(!this.dans(v,p.x,p.y,p.ty==='mine'?.85:p.r))continue;
    if(v.inv>0||v.st==='esq'&&v.invE||v.st==='coup'&&v.invC)continue;p.deja.set(v.i,D.usages?p.t+45:1e9);
    if(!p.local){if(D.boum)continue;if(!D.perce){p.mort=true;this.emet('finTir',{p,quoi:'touche'});break}if(D.usages)this.emet('ressort',{p});continue}
    if(D.boum){this.boum(p);break}
    const f=D.grossit?.75+p.r*.75:1;
    if(p.ty==='ressort'){this.emet('ressort',{p});this.touche(c,v,{dg:D.dg,ang:90,b:D.b,g:D.g,monde:1,trav:1,fx:'ressort'},v.x,v.y+.2,p);if(--p.n<=0){this.finTir(p,'');break}continue}
    const r=this.touche(c,v,{...D,dg:D.dg*f,g:D.g*f},(p.x+v.x)/2,bo(p.y,v.y+.2,v.y+1.6),p);if(!D.perce||r==='p'){this.finTir(p,'touche');break}}}
  if(this.tirs.some(p=>p.mort))this.tirs=this.tirs.filter(p=>!p.mort)}

 // ---------- Objets ----------
 ajouteObjet(id,k,x,y){if(!OBJETS[k]||this.objs.some(o=>o.id===id)||this.objs.length>8)return;const o={id,k,x,y,px:x,py:y,vy:0,t:0,sol:null,dem:0};this.objs.push(o);this.emet('objet',{o});return o}
 pasObjets(){if(this.maitre&&this.T>this.proch&&this.c.length){this.proch=this.T+8+Math.random()*5;if(this.objs.length<3){const r=Math.random(),k=r<.24?0:r<.44?1:r<.66?2:r<.84?3:4,haut=this.lv&&this.lv.alerte,p=this.plats[Math.random()*this.plats.length|0],x=haut||Math.random()<.3?p.x:(Math.random()-.5)*(this.bloc.x1-this.bloc.x0-3);const o=this.ajouteObjet(++this.idO,k,+x.toFixed(1),10.5);if(o&&this.sur.objet)this.sur.objet(o)}}
  for(const o of this.objs){o.t++;o.px=o.x;o.py=o.y;if(o.dem>0)o.dem--;if(o.sol){o.x+=o.sol.dx;o.y=o.sol.y}else{o.vy=Math.max(o.vy-14*DT,-5);const oy=o.y;o.y+=o.vy*DT;for(const s of[this.bloc,...this.plats]){const[g,d]=this.gd(s);if(o.x>g&&o.x<d&&oy>=s.y-Math.abs(s.dy)-.05&&o.y<=s.y){o.sol=s;o.y=s.y;break}}}
   if(o.t>1000||o.y<this.te.lim.b||this.lv&&o.y<this.lv.y-.2){o.mort=true;this.emet('finObjet',{o});continue}
   if(o.dem>0)continue;for(const c of this.c){if(!c.local||c.vies<=0||!['lib','coup','attr','esq','tombe'].includes(c.st)||Math.abs(c.x-o.x)>.75||o.y+.5<c.y-.1||o.y>c.y+1.6)continue;const id=OBJETS[o.k].id;if(c.obj&&id!=='buche'&&id!=='sirop')continue;if(id==='buche'&&c.pct<1)continue;if(this.maitre){this.donne(o,c);if(this.sur.donne)this.sur.donne(o.id,c.i,o.k);break}else{o.dem=60;this.sur.demande&&this.sur.demande(o.id,c.i);break}}}
  if(this.objs.some(o=>o.mort))this.objs=this.objs.filter(o=>!o.mort)}
 donne(o,c){o.mort=true;this.emet('prend',{o,c});if(!c.local)return;const id=OBJETS[o.k].id;if(id==='buche'){const v=Math.min(35,c.pct);c.pct=Math.max(0,c.pct-35);this.emet('soin',{c,v})}else if(id==='sirop')c.turbo=510;else c.obj={k:o.k,n:OBJETS[o.k].use}}

 // ---------- Joueurs simulés ailleurs ----------
 pasDistant(c){c.px=c.x;c.py=c.y;if(c.vies<=0)return;if(c.inv>0)c.inv--;if(c.turbo>0)c.turbo--;if(c.ral>0)c.ral--;if(c.pend>0)c.pend--;
  if(c.gel>0){c.gel--;return}c.f++;c.age=(c.age||0)+1;const m=c.m;
  if(c.st==='tenu'&&c.pend>0)return;
  // on prolonge le dernier mouvement connu, puis on corrige l'écart en douceur
  if(c.st!=='mort'&&c.st!=='bord'&&c.st!=='renait'&&c.age<26){const pl=c.st==='coup'&&m&&(m.vol&&c.f>=m.vol.de&&c.f<=m.vol.a||m.pousse&&m.pousse.some(p=>p.plat&&c.f>=p.f&&c.f<=p.a)||m.plonge&&c.f>=m.plonge.f);
   if(c.pend>0||c.st==='touche'){const K=Math.hypot(c.kx,c.ky);if(K){const n=Math.max(0,K-30*DT)/K;c.kx*=n;c.ky*=n}}
   if(!c.solN&&!pl)c.nvy=Math.max(c.nvy-36*c.H.gr*(c.st==='touche'?.55:1)*DT,-c.H.chute*1.5);
   const oy=c.ny;c.nx+=(c.nvx+c.kx)*DT;if(!c.solN)c.ny+=(c.nvy+c.ky)*DT;else{c.nx+=c.solN.dx;c.ny=c.solN.y}
   if(!c.solN&&oy>=-.05&&c.ny<0&&c.nx>this.bloc.x0-.25&&c.nx<this.bloc.x1+.25){c.ny=0;c.nvy=0;c.ky=0}
   if(!c.solN&&c.nvy+c.ky<0&&c.st!=='touche')for(const p of this.plats)if(Math.abs(c.nx-p.x)<p.w/2+.1&&oy>=p.y-.05&&c.ny<p.y&&!(c.bs2)){c.ny=p.y;c.nvy=0}
   if(c.st==='lib'&&c.age>14)c.nvx*=.9}
  c.erx*=.84;c.ery*=.84;c.x=c.nx+c.erx;c.y=c.ny+c.ery;
  if(c.st==='coup'&&m){if(c.cha&&c.f>m.charge.f){c.f=m.charge.f;c.ch=Math.min(1,c.ch+1/m.charge.max)}
   const f=c.f;if(m.choc===f)this.emet('choc',{c,x:c.x,y:c.y});if(m.boum===f)this.emet('boum',{x:c.x,y:c.y+.5,r:1.5,c});if(m.blocs&&m.blocs.includes(f))this.emet('bloc',{c,x:c.x,y:c.y});if(m.triangle===f)this.emet('onde',{c,x:c.x,y:c.y+.9});if(m.rayon&&m.rayon[0]===f)this.emet('rayon',{c,x:c.x,y:c.y,d:c.dir,ch:c.ch});if(m.tp&&m.tp.f===f)this.emet('tp',{c,x0:c.x,y0:c.y,x1:c.x,y1:c.y});if(m.tirage===f)this.tirage(c);
   if(m.plonge&&f>m.plonge.f&&f<m.plonge.fin&&!c.solN)c.f=m.plonge.f;
   if(f>=m.d){c.st=m.tombe&&!c.solN?'tombe':'lib';c.m=null}}}
 /** je viens de toucher quelqu'un simulé ailleurs : il part tout de suite chez moi, sa vraie position corrigera */
 predit(v,h,id){v.pend=48;v.pendId=id;v.pctV=Math.min(999,v.pct+h.dg);if(h.prise){v.st='tenu';v.f=0;v.prisPar=h.de;v.m=null;this.emet('prise',{v,a:this.c[h.de]});return}
  if(h.pince){this.emet('touche',{v,a:this.c[h.de],dg:h.dg,V:1,x:h.x,y:h.y,fx:'',gel:3});return}
  if(v.st==='bou'&&!h.trav){v.pend=0;this.emet('garde',{v,a:this.c[h.de],x:h.x,y:h.y,dg:h.dg});return}
  const V=Math.min(75,(h.b+h.g*v.pctV/100)*1.9/(.9+v.H.poids)),a=h.ang*RAD,gel=this.gelDe(h,v);v.st='touche';v.f=0;v.m=null;v.cha=false;v.gel=gel;v.age=0;v.nx=v.x;v.ny=v.y;v.erx=v.ery=0;v.nvx=v.nvy=0;v.kx=Math.cos(a)*V;v.ky=Math.sin(a)*V;if(v.solN&&v.ky<0)v.ky*=-.75;if(v.ky>2)v.solN=null;v.vrille=V>15;if(Math.abs(v.kx)>1)v.dir=v.kx>0?-1:1;
  this.emet('touche',{v,a:this.c[h.de],dg:h.dg,V,ang:a,x:h.x,y:h.y,fx:h.fx,gel,sort:this.sort(v)})}
 /** état court à envoyer */
 paquet(c){const r=(v,k)=>Math.round(v*k),s=!c.sol?-1:c.sol.bloc?0:1+this.plats.indexOf(c.sol);return[c.i,r(c.x,50),r(c.y,50),r(c.vx+c.kx,10),r(c.vy+c.ky,10),c.dir,ETATS.indexOf(c.st),Math.min(999,c.f),c.st==='coup'?CLES.indexOf(c.k_):-1,c.na,r(c.pct,1),c.vies,r(c.bou,1),c.u,c.obj?c.obj.k+1:0,(c.inv>0?1:0)|(c.turbo>0?2:0)|(c.ral>0?4:0)|(c.vrille?8:0)|(c.cha?16:0)|(c.eg==='r'?32:c.eg==='a'?64:0),s,r(c.ch,20),c.tueurs.reduce((a,k,i)=>a+(k+1)*5**i,0),c.st==='tenu'?c.prisPar:c.der||0]}
 /** reçoit l'état d'un joueur simulé ailleurs (déjà vérifié : 20 nombres finis) */
 applique(c,a,avance=.07){const st=ETATS[a[6]]||'lib',vies=bo(a[11]|0,0,VIES),kt=bo(a[18]|0,0,124),L=this.te.lim;const x=bo(a[1]/50,L.g-4,L.d+4),y=bo(a[2]/50,L.b-4,L.h+6),vx=bo(a[3]/10,-80,80),vy=bo(a[4]/10,-80,80);
  const mort=vies<c.vies;c.tueurs=[];for(let i=0,k=kt;i<VIES-vies;i++){c.tueurs.push(Math.min(3,k%5-1));k=k/5|0}
  if(mort){c.vies=vies;const p=c.tueurs[c.tueurs.length-1];this.emet('ko',{c,x:c.x,y:c.y,par:p===undefined?-1:p,fini:vies<=0});c.st='mort';c.pend=0;c.obj=null}else c.vies=vies;
  c.bou=bo(a[12],0,100);const u=a[13];if(c.pend>0&&u!==c.pendId&&!mort)return; // mon coup n'est pas encore arrivé chez lui
  const neufU=u!==c.u&&u>0,moiMeme=u===c.pendId;c.u=u;const pa=c.pct;c.pct=bo(a[10],0,999);
  if(moiMeme&&c.pend>0){c.pend=0}
  const o=a[14]|0;c.obj=o>0&&OBJETS[o-1]?{k:o-1,n:1}:null;const F=a[15]|0;c.inv=F&1?20:0;if(F&2)c.turbo=Math.max(c.turbo,20);else c.turbo=0;c.ral=F&4?20:0;c.vrille=!!(F&8);c.eg=F&32?'r':F&64?'a':'s';
  const s=a[16]|0;c.sol=c.solN=s<0?null:s===0?this.bloc:this.plats[s-1]||null;c.dir=a[5]<0?-1:1;
  if(st==='renait'&&c.st!=='renait')this.emet('renait',{c});
  const na=a[9]|0,cle=CLES[a[8]],f=bo(a[7]|0,0,999);
  if(st==='coup'&&c.H.coups[cle]){if(c.na!==na||c.st!=='coup'||!c.m){c.na=na;c.k_=cle;c.m=c.H.coups[cle];c.f=Math.min(f+2,c.m.d);c.st='coup';if(cle==='b'&&c.h==='joker')c.carte=bo(a[19]|0,0,3);this.emet('coup',{c,k:cle,m:c.m})}else if(Math.abs(c.f-f)>12)c.f=f;c.cha=!!(F&16)&&!!c.m.charge;c.ch=bo(a[17]/20,0,1)}
  else{const av=c.st;if(st==='coup')c.st='lib';else{if(st!==av||st==='esq'&&f<c.f-4)c.f=f;c.st=st}c.m=null;c.k_='';c.cha=false;if(st==='esq'){c.invE=f>=1&&f<=17;if(av!=='esq')this.emet('esquive',{c})}else c.invE=false;if(st==='tenu')c.prisPar=bo(a[19]|0,0,3);if(st==='bord'){c.bs=x<0?-1:1;if(av!=='bord')this.emet('bord',{c})}if(st==='etourdi'&&av!=='etourdi')this.emet('brise',{c});if(st==='bou'&&av!=='bou')this.emet('leve',{c})}
  c.invC=st==='coup'&&!!(c.m&&c.m.inv&&f>=c.m.inv[0]-2&&f<=c.m.inv[1]);
  if(neufU&&!moiMeme&&c.pct>pa){this.emet('touche',{v:c,a:null,dg:c.pct-pa,V:Math.hypot(vx,vy),ang:Math.atan2(vy,vx),x:c.x,y:c.y+.9,fx:'',gel:4,sort:false})}
  // position avancée du temps de trajet probable
  const g=c.solN?0:36*c.H.gr*(st==='touche'?.55:1);let nx=x+vx*avance,ny=c.solN?y:y+vy*avance-(st==='coup'?0:g*avance*avance/2);if(!c.solN&&y>=0&&ny<0&&nx>this.bloc.x0&&nx<this.bloc.x1)ny=0;if(st==='mort'||st==='bord'||st==='renait'){nx=x;ny=y}
  c.erx=c.x-nx;c.ery=c.y-ny;c.nx=nx;c.ny=ny;c.nvx=vx;c.nvy=vy;c.kx=c.ky=0;c.age=0;if(Math.hypot(c.erx,c.ery)>4.5||mort||st==='renait'&&c.f<3){c.erx=c.ery=0;c.x=c.px=nx;c.y=c.py=ny}}
 /** le chef change : ce combattant est maintenant simulé ici */
 adopte(c){c.local=true;c.pend=0;c.b={};c.kx=c.ky=0;c.erx=c.ery=0;c.vx=bo(c.nvx||0,-12,12);c.vy=bo(c.nvy||0,-14,16);c.sol=c.solN||null;c.gel=0;c.inv=Math.max(c.inv,20);c.nb=c.H.sauts-1;c.hU=c.sU=false;c.par=null;c.par_=0;c.prend=-1;c.invE=c.invC=false;if(c.st==='mort'){c.hs=40}else if(c.st==='renait'){c.f=60}else if(c.vies>0)this.libere(c);if(c.y<0&&c.x>this.bloc.x0-.25&&c.x<this.bloc.x1+.25&&c.y>-this.bloc.h)c.y=0}
}
const k0=c=>c.k_;
