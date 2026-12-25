// Bagarre de Bâtons : corps mou (points + liaisons, intégration de Verlet), déplacement des bonshommes et contacts.
import {THREE} from './moteur.js';

// ---------- Contacts ----------
const T={nx:0,ny:0,p:0};
/** rond contre boîte tournée {x,y,w2,h2,co,si,ray}. Renvoie {nx,ny,p} (objet réutilisé) ou null */
export function touche(s,x,y,r){const dx=x-s.x,dy=y-s.y,R=s.ray+r;if(dx>R||dx<-R||dy>R||dy<-R)return null;
 const c=s.co,q=s.si,lx=dx*c+dy*q,ly=dy*c-dx*q,w=s.w2,h=s.h2,ex=lx<-w?-w:lx>w?w:lx,ey=ly<-h?-h:ly>h?h:ly,ux=lx-ex,uy=ly-ey;let d=ux*ux+uy*uy,nx,ny,p;
 if(d>r*r)return null;
 if(d>1e-10){d=Math.sqrt(d);nx=ux/d;ny=uy/d;p=r-d}
 else{const a=w-Math.abs(lx),b=h-Math.abs(ly);if(b<=a){nx=0;ny=ly>=0?1:-1;p=b+r}else{nx=lx>=0?1:-1;ny=0;p=a+r}}
 T.nx=nx*c-ny*q;T.ny=nx*q+ny*c;T.p=p;return T}
/** rayon contre toutes les boîtes pleines : distance (ou max) et solide touché */
export function rayon(sol,x,y,dx,dy,max){let t=max,S=null;for(const s of sol){if(s.passe)continue;const ox=x-s.x,oy=y-s.y,c=s.co,q=s.si,lx=ox*c+oy*q,ly=oy*c-ox*q,ux=dx*c+dy*q,uy=dy*c-dx*q;let a=-1e9,b=1e9;
  if(Math.abs(ux)<1e-7){if(lx<-s.w2||lx>s.w2)continue}else{let u=(-s.w2-lx)/ux,v=(s.w2-lx)/ux;if(u>v){const k=u;u=v;v=k}a=u;b=v}
  if(Math.abs(uy)<1e-7){if(ly<-s.h2||ly>s.h2)continue}else{let u=(-s.h2-ly)/uy,v=(s.h2-ly)/uy;if(u>v){const k=u;u=v;v=k}if(u>a)a=u;if(v<b)b=v}
  if(a<=b&&b>0&&a<t){t=Math.max(0,a);S=s}}return{d:t,s:S}}

// ---------- Déplacement (cœur invisible du bonhomme : trois ronds empilés) ----------
export const VIT=7.4,SAUT=12.6,G=34,RC=.3,HAUTS=[.3,.82,1.34];
export const coeur=(x,y)=>({x,y,vx:0,vy:0,xp:x,yp:y,auSol:false,tSol:0,tMur:0,cote:0,saut2:1,tj:0,vw:0,svx:0,svy:0,glisse:false,mou:0,ecrase:0,ev:'',sur:null,mur:0});
/** fait avancer un cœur d'un pas. e : {x, saut (vient d'appuyer), tient, bas}. o : {sol, vent(x,y,out)} */
const V={x:0,y:0};
export function pasCoeur(c,e,h,o){c.ev='';const m=c.mou>0;let ex=m?0:e.x;if(c.lent)ex*=c.lent;
 c.tj=e.saut&&!m?.12:c.tj-h;c.tSol-=h;c.tMur-=h;c.vw-=h;c.mou-=h;if(c.vw>0&&ex*c.vwd<0)ex*=.15;
 // vitesse à l'horizontale
 const base=c.auSol?c.svx:0,cible=ex*VIT+base;let acc;if(m)acc=c.auSol?(c.glisse?3:14):2;else if(c.auSol)acc=c.glisse?(ex?17:4):(ex?85:60);else acc=ex?44:9;
 if(Math.abs(c.vx-base)>VIT*1.05&&(c.vx-base)*(ex||c.vx-base)>0&&!m)acc=c.auSol?(c.glisse?8:34):9; // lancé très vite : on garde l'élan
 const d=cible-c.vx,a=acc*h;c.vx+=d>a?a:d<-a?-a:d;
 // sauts
 if(c.tj>0){if(c.tSol>0){c.vy=SAUT+Math.max(0,c.svy)*.6;c.tSol=0;c.tj=0;c.auSol=false;c.ev='saut'}
  else if(c.tMur>0){c.vx=-c.cote*8.6;c.vy=12.2;c.vw=.17;c.vwd=-c.cote;c.tMur=0;c.tj=0;c.saut2=1;c.ev='mur'}
  else if(c.saut2>0&&e.saut){c.vy=11;c.saut2--;c.tj=0;c.ev='double'}}
 c.vy-=G*h*(c.vy>0&&!e.tient&&!m&&c.vy<SAUT+1?1.75:1);if(e.bas&&!c.auSol&&!m)c.vy-=22*h;
 if(o.vent){V.x=V.y=0;o.vent(c.x,c.y+.8,V);c.vx+=V.x*h;c.vy+=V.y*h}
 if(c.mur&&!m&&ex*c.mur>.2&&c.vy<-2.8)c.vy=Math.min(-2.8,c.vy+90*h);
 if(c.vy<-23)c.vy=-23;
 c.xp=c.x;c.yp=c.y;c.x+=c.vx*h;c.y+=c.vy*h;
 // contacts
 c.auSol=false;c.mur=0;c.glisse=false;let haut=0,bas=0;c.sur=null;
 for(const s of o.sol){const dx=c.x-s.x,dy=c.y+.82-s.y,R=s.ray+1.2;if(dx>R||dx<-R||dy>R||dy<-R)continue;
  for(let i=0;i<3;i++){const t=touche(s,c.x,c.y+HAUTS[i],RC);if(!t)continue;const nx=t.nx,ny=t.ny,p=t.p,wx=s.vx-s.va*(c.y+HAUTS[i]-s.y),wy=s.vy+s.va*(c.x-s.x);
   if(s.passe){if(i||ny<.6||e.bas||c.vy-wy>.5||c.yp<s.y+s.h2-.16-Math.abs(wy)*h)continue}
   c.x+=nx*p;c.y+=ny*p;const vn=(c.vx-wx)*nx+(c.vy-wy)*ny;
   if(ny>.55){if(s.rebond&&vn<-1){c.vy=Math.max(s.rebond,-c.vy*.85);c.ev='rebond';c.saut2=1;c.sr=s;continue}
    if(vn<-9)c.ev=c.ev||'pose';if(vn<0){c.vx-=vn*nx;c.vy-=vn*ny}c.auSol=true;c.tSol=.1;c.saut2=1;c.svx=wx+(s.tapis||0);c.svy=wy;c.sur=s;if(s.glace)c.glisse=true;bas=Math.max(bas,p)}
   else{if(s.caisse&&!o.simu&&ny>-.55)s.caisse.pousse(-nx*Math.min(p*.7,.06),0);if(vn<0){const k=m?1.45:1;c.vx-=vn*nx*k;c.vy-=vn*ny*k}if(ny<-.55)haut=Math.max(haut,p+.001);else if(i<2&&Math.abs(nx)>.7&&!s.lisse){c.mur=nx>0?-1:1;c.cote=c.mur;c.tMur=.13}}}}
 c.ecrase=haut>.03&&bas>.03?c.ecrase+h:0;return c}

// ---------- Corps mou ----------
export const TETE=0,COU=1,BAS=2,CG=3,MG=4,CD=5,MD=6,GG=7,PG=8,GD=9,PD=10,NP=11,NE=5;
const LI=[[1,0,.3],[1,2,.46],[1,3,.27],[3,4,.27],[1,5,.27],[5,6,.27],[2,7,.36],[7,8,.36],[2,9,.36],[9,10,.36]];
const RP=[.24,.09,.1,.07,.08,.07,.08,.08,.09,.08,.09];
// ressort vers la pose : fréquence et amortissement de chaque point (les bouts sont plus mous)
const RF=[31,42,46,20,27,20,27,24,33,24,33],RZ=[.55,.8,.9,.4,.42,.4,.42,.45,.55,.45,.55];
export class Corps{
 constructor(x,y){const n=NP;this.x=new Float64Array(n);this.y=new Float64Array(n);this.ox=new Float64Array(n);this.oy=new Float64Array(n);this.bx=new Float64Array(n);this.by=new Float64Array(n);this.el=1;this.er=1;this.h=.009;this.pose(x,y);
  this.sx=new Float64Array(NE);this.sy=new Float64Array(NE);this.sox=new Float64Array(NE);this.soy=new Float64Array(NE);this.remet(x,y)}
 /** pose neutre autour des pieds (x,y) */
 pose(x,y){const P=[[0,1.52],[0,1.22],[0,.76],[.2,1],[.3,1.02],[-.18,1],[.2,.96],[.1,.4],[.14,.08],[-.1,.4],[-.14,.08]];for(let i=0;i<NP;i++){this.bx[i]=x+P[i][0];this.by[i]=y+P[i][1]}}
 remet(x,y){this.pose(x,y);for(let i=0;i<NP;i++){this.x[i]=this.ox[i]=this.bx[i];this.y[i]=this.oy[i]=this.by[i]}for(let i=0;i<NE;i++){this.sx[i]=this.sox[i]=x-.1*i;this.sy[i]=this.soy[i]=y+1.2-.06*i}}
 /** poussée brusque sur tout le corps (ou autour d'un point) */
 pousse(vx,vy,px,py,r=0){const h=this.h;for(let i=0;i<NP;i++){let k=1;if(r){const d=Math.hypot(this.x[i]-px,this.y[i]-py);k=Math.max(.35,1.5-d/r)}this.ox[i]-=vx*h*k;this.oy[i]-=vy*h*k}}
 /** un pas. tonus 0 (chiffon) à 1 (tient sa pose) ; cx,cy vitesse du cœur ; o : {sol, vent} */
 pas(h,tonus,cx,cy,o,mort,face=1){const X=this.x,Y=this.y,OX=this.ox,OY=this.oy,r=h/this.h;this.h=h;const g=26*(1-tonus*.92),fa=Math.exp(-(mort?.5:.8)*h);
  for(let i=0;i<NP;i++){let vx=(X[i]-OX[i])*r/h*fa,vy=(Y[i]-OY[i])*r/h*fa,ax=0,ay=-g;if(tonus>0){const w=RF[i]*tonus,z=2*RZ[i]*w*(.6+.4*tonus);ax+=w*w*(this.bx[i]-X[i])-z*(vx-cx);ay+=w*w*(this.by[i]-Y[i])-z*(vy-cy)}
   if(mort&&o.vent){V.x=V.y=0;o.vent(X[i],Y[i],V);ax+=V.x*.8;ay+=V.y*.8}vx+=ax*h;vy+=ay*h;const l=Math.hypot(vx,vy);if(l>45){vx*=45/l;vy*=45/l}OX[i]=X[i];OY[i]=Y[i];X[i]+=vx*h;Y[i]+=vy*h}
  const et=[1,1,this.eg||1,this.eg||1,this.ed||1,this.ed||1,1,1,1,1];
  for(let k=0;k<4;k++){for(let j=0;j<10;j++){const a=LI[j][0],b=LI[j][1],L=LI[j][2]*et[j];let dx=X[b]-X[a],dy=Y[b]-Y[a];const d=Math.hypot(dx,dy)||1e-6,f=(d-L)/d*.5;dx*=f;dy*=f;X[a]+=dx;Y[a]+=dy;X[b]-=dx;Y[b]-=dy}
   // le corps ne se replie pas complètement
   this.ecarte(TETE,BAS,.6);this.ecarte(COU,GG,.42);this.ecarte(COU,GD,.42);
   if(k&1)this.bute(h,o,mort)}
  // écharpe
  const S=this.sx,Z=this.sy,A=this.sox,B=this.soy;for(let i=1;i<NE;i++){let vx=(S[i]-A[i])*r*.955,vy=(Z[i]-B[i])*r*.955;A[i]=S[i];B[i]=Z[i];S[i]+=vx-face*3*h*h*i;Z[i]+=vy-15*h*h}
  S[0]=X[COU]-face*.05;Z[0]=Y[COU]+.05;for(let k=0;k<3;k++)for(let i=1;i<NE;i++){const dx=S[i]-S[i-1],dy=Z[i]-Z[i-1],d=Math.hypot(dx,dy)||1e-6,f=(d-.17)/d;S[i]-=dx*f;Z[i]-=dy*f}}
 ecarte(a,b,L){const dx=this.x[b]-this.x[a],dy=this.y[b]-this.y[a],d=Math.hypot(dx,dy)||1e-6;if(d>=L)return;const f=(d-L)/d*.5;this.x[a]+=dx*f;this.y[a]+=dy*f;this.x[b]-=dx*f;this.y[b]-=dy*f}
 bute(h,o,mort){const X=this.x,Y=this.y,OX=this.ox,OY=this.oy;for(const s of o.sol){const dx=X[BAS]-s.x,dy=Y[BAS]-s.y,R=s.ray+1.6;if(dx>R||dx<-R||dy>R||dy<-R)continue;for(let i=0;i<NP;i++){const t=touche(s,X[i],Y[i],RP[i]);if(!t)continue;const nx=t.nx,ny=t.ny;if(s.passe&&(ny<.6||t.p>.2))continue;X[i]+=nx*t.p;Y[i]+=ny*t.p;
   const wx=(s.vx-s.va*(Y[i]-s.y))*h,wy=(s.vy+s.va*(X[i]-s.x))*h;let vx=X[i]-OX[i]-wx,vy=Y[i]-OY[i]-wy;const vn=vx*nx+vy*ny;let tx=vx-vn*nx,ty=vy-vn*ny;const f=mort?(s.glace?.03:.22):.1,re=mort?(s.rebond?1.1:.28):0,n=vn<0?-vn*re:vn;tx*=1-f;ty*=1-f;OX[i]=X[i]-wx-tx-n*nx;OY[i]=Y[i]-wy-ty-n*ny}}}
 get loin(){return Math.hypot(this.bx[BAS]-this.x[BAS],this.by[BAS]-this.y[BAS])>3.2}
}

// ---------- Poses ----------
const sin=Math.sin,cos=Math.cos,abs=Math.abs;
const courbe=(t,a)=>{for(let i=1;i<a.length;i++)if(t<=a[i][0]){const p=a[i-1],q=a[i],u=(t-p[0])/(q[0]-p[0]);return p[1]+(q[1]-p[1])*u*u*(3-2*u)}return a[a.length-1][1]};
/** angle ajouté à la visée pendant un coup d'arme : armé, frappe, retour */
export const balayage=(u,pre,amp)=>courbe(u,[[0,0],[pre,amp*.62],[pre+.16,-amp*.5],[pre+.3,-amp*.55],[1,0]]);
/** calcule la pose voulue de f dans f.corps.bx/by. f : {c,face,vise,arme,A (fiche d'arme),att,garde,ph,t} */
export function pose(f,dt){const c=f.c,k=f.corps,X=k.bx,Y=k.by,F=f.face,v=c.vx-c.svx*(c.auSol?1:0),va=Math.min(1,abs(v)/5),t=f.t;f.ph+=v*F*dt*1.75;
 const l=Math.max(-1,Math.min(1,v/9)),x=c.x,y=c.y;let hb=.76,pen=l*.13,ta=0;const s=sin(f.ph),q=cos(f.ph);f.pli=Math.max(0,(f.pli||0)-dt*5);
 const met=(i,a,b)=>{X[i]=x+a;Y[i]=y+b};
 let pgx=.15,pgy=.08,pdx=-.15,pdy=.08,mgx=F*.34,mgy=1.08,mdx=F*.24,mdy=1;
 if(c.auSol){if(va>.08){const a=.46*va;pgx=s*a*F;pgy=.08+Math.max(0,q)*.36*va;pdx=-s*a*F;pdy=.08+Math.max(0,-q)*.36*va;hb+=abs(q)*.05*va-.03;mgx=-s*.4*F+F*.12;mgy=.96+abs(s)*.1;mdx=s*.4*F+F*.12;mdy=.96+abs(s)*.1}
  else{const b=sin(t*5+f.i)*.025;hb+=b-.02;mgy+=b*1.6;mdy-=b}hb-=f.pli*.3}
 else if(c.mur){const m=c.mur;pgx=m*.24;pgy=.3;pdx=m*.2;pdy=-.02;mgx=m*.3;mgy=1.5;pen=-m*.12}
 else if(c.vy>0){pgx=F*.22;pgy=.42;pdx=-F*.2;pdy=.1;mgx=F*.3;mgy=1.5;mdx=-F*.34;mdy=1.3}
 else{const w=sin(t*19)*.12;pgx=F*.3;pgy=.2+w*.4;pdx=-F*.26;pdy=.26-w*.4;mgx=F*.5;mgy=1.5+w;mdx=-F*.48;mdy=1.46-w}
 if(f.danse){const w=sin(t*9);hb=.76+abs(w)*.1;mgx=.36+w*.08;mgy=1.72;mdx=-.36+w*.08;mdy=1.72;pgx=.2;pdx=-.2;pgy=.08+Math.max(0,w)*.2;pdy=.08+Math.max(0,-w)*.2;pen=w*.05}
 const ex=pen*.95,ey=hb+.46;met(BAS,-pen*.3,hb);met(COU,ex,ey);k.eg=k.ed=1;f.angA=f.vise;
 const ca=cos(f.vise),sa=sin(f.vise),A=f.A,at=f.att;
 if(!f.danse&&!f.garde){
  if(at&&!at.w){const u=at.t/at.d,e=courbe(u,[[0,.2],[.2,-.12],[.42,.98],[.62,.86],[1,.4]]),b=at.c===2?.55*(1-u):0,ax=cos(f.vise+b*F),ay=sin(f.vise+b*F);if(at.c&1){mgx=ex+ax*e;mgy=ey+ay*e;k.eg=1+Math.max(0,e-.5)*1.1}else{mdx=ex+ax*e;mdy=ey+ay*e;k.ed=1+Math.max(0,e-.5)*1.1}ta=(at.c&1?1:-1)*.06}
  else if(A&&f.arme){let a=f.vise;if(at&&at.w)a+=balayage(at.t/at.d,A.pre||.2,A.arc||1.9)*F;else if(A.type==='melee')a+=A.repos*F;const r=A.bras||.42,re=f.recul||0;mdx=ex+cos(a)*(r-re*.3);mdy=ey-.08+sin(a)*(r-re*.3)+re*.08;f.angA=a+re*.45*F;if(A.deux){mgx=mdx+cos(a)*(A.main2||.24);mgy=mdy+sin(a)*(A.main2||.24)-.03}}}
 else if(f.garde){mgx=ex+ca*.4-sa*.12;mgy=ey+sa*.4+ca*.12;mdx=ex+ca*.36+sa*.13;mdy=ey+sa*.36-ca*.13;f.angA=f.vise+1.35*F;hb-=.05}
 met(TETE,ex+pen*.5+F*.04+ta,ey+.3);met(MG,mgx,mgy);met(MD,mdx,mdy);met(PG,pgx,pgy);met(PD,pdx,pdy);
 // coudes et genoux : milieu, plié du bon côté
 const plie=(a,b,o,L,dir)=>{const dx=X[b]-X[a],dy=Y[b]-Y[a],d=Math.min(L*2,Math.hypot(dx,dy))||1e-6,m=Math.sqrt(Math.max(0,L*L-d*d*.25));X[o]=(X[a]+X[b])/2-dy/d*m*dir;Y[o]=(Y[a]+Y[b])/2+dx/d*m*dir};
 plie(COU,MG,CG,.27,-F);plie(COU,MD,CD,.27,-F);plie(BAS,PG,GG,.36,F);plie(BAS,PD,GD,.36,F)}

// ---------- Dessin des bâtons lumineux (tous les bonshommes en 4 appels) ----------
const EP=[.085,.105,.074,.068,.074,.068,.088,.076,.088,.076],PRO=[0,0,0,.13,.15,-.13,-.15,.08,.1,-.08,-.1];
export class Traits{
 constructor(scene,max=4){const n=this.n=max*28;const cyl=new THREE.CylinderGeometry(1,1,1,10,1,true),bou=new THREE.SphereGeometry(1,12,8);
  this.m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.42});this.m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vColor.rgb*.62;')};
  this.k=new THREE.MeshBasicMaterial({color:'#0d0a18',side:THREE.BackSide});
  const f=(g,m,o)=>{const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.castShadow=o;q.count=0;scene.add(q);return q};
  this.c=f(cyl,this.m,true);this.b=f(bou,this.m,true);this.c.setColorAt(0,new THREE.Color());this.b.setColorAt(0,new THREE.Color());this.ck=f(cyl,this.k,false);this.bk=f(bou,this.k,false);this.nc=this.nb=0}
 debut(){this.nc=this.nb=0}
 rond(x,y,z,r,c){if(this.nb>=this.n)return;const i=this.nb++*16;for(const[q,e]of[[this.b,r],[this.bk,r+.032]]){const a=q.instanceMatrix.array;a.fill(0,i,i+16);a[i]=a[i+5]=a[i+10]=e;a[i+12]=x;a[i+13]=y;a[i+14]=z;a[i+15]=1}const a=this.b.instanceColor.array,j=i/16*3;a[j]=c.r;a[j+1]=c.g;a[j+2]=c.b}
 trait(x,y,z,X,Y,Z,r,c){if(this.nc>=this.n)return;const i=this.nc++*16;let dx=X-x,dy=Y-y,dz=Z-z;const L=Math.hypot(dx,dy,dz)||1e-5;dx/=L;dy/=L;dz/=L;let ux=dy,uy=-dx,l=Math.hypot(ux,uy);if(l<1e-4){ux=1;uy=0;l=1}ux/=l;uy/=l;const wx=uy*dz,wy=-ux*dz,wz=ux*dy-uy*dx;
  for(const[q,e]of[[this.c,r],[this.ck,r+.032]]){const a=q.instanceMatrix.array;a[i]=ux*e;a[i+1]=uy*e;a[i+2]=0;a[i+3]=0;a[i+4]=dx*L;a[i+5]=dy*L;a[i+6]=dz*L;a[i+7]=0;a[i+8]=wx*e;a[i+9]=wy*e;a[i+10]=wz*e;a[i+11]=0;a[i+12]=(x+X)/2;a[i+13]=(y+Y)/2;a[i+14]=(z+Z)/2;a[i+15]=1}
  const a=this.c.instanceColor.array,j=i/16*3;a[j]=c.r;a[j+1]=c.g;a[j+2]=c.b}
 corps(k,F,c,c2){const X=k.x,Y=k.y;for(let j=0;j<10;j++){const a=LI[j][0],b=LI[j][1];this.trait(X[a],Y[a],PRO[a]*F,X[b],Y[b],PRO[b]*F,EP[j],c)}
  for(let i=1;i<NP;i++)this.rond(X[i],Y[i],PRO[i]*F,i===MG||i===MD?.1:i===PG||i===PD?.105:i===COU||i===BAS?.105:.076,c);
  for(let i=1;i<NE;i++)this.trait(k.sx[i-1],k.sy[i-1],-.06,k.sx[i],k.sy[i],-.06-.02*i,.075-.012*i,c2);this.rond(X[COU],Y[COU]+.05,0,.125,c2)}
 fin(){for(const[q,n]of[[this.c,this.nc],[this.ck,this.nc],[this.b,this.nb],[this.bk,this.nb]]){q.count=n;q.instanceMatrix.needsUpdate=true;if(q.instanceColor)q.instanceColor.needsUpdate=true}}
}
