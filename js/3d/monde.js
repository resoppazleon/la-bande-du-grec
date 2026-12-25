// Collisions (boîtes alignées sur les axes), tirs, chemins des bots, et lissage des joueurs en ligne.
import {THREE,melange,angle} from './moteur.js';
/** enfoncement d'un corps rond (x,z,r) dans la boîte ou le cylindre b : renvoie la profondeur (≤0 si dehors) et range la sortie dans S */
const S=[0,0];
function enfonce(b,x,z,r){if(b.rond){const c=(b.x0+b.x1)/2,e=(b.z0+b.z1)/2,X=x-c,Z=z-e,l=Math.hypot(X,Z)||1e-6;S[0]=X/l;S[1]=Z/l;return(b.x1-b.x0)/2+r-l}
 const qx=x<b.x0?b.x0:x>b.x1?b.x1:x,qz=z<b.z0?b.z0:z>b.z1?b.z1:z,X=x-qx,Z=z-qz,l=X*X+Z*Z;if(l>1e-10){if(l>=r*r)return 0;const k=Math.sqrt(l);S[0]=X/k;S[1]=Z/k;return r-k}
 const a=x-b.x0,c=b.x1-x,d=z-b.z0,e=b.z1-z,m=Math.min(a,c,d,e);S[0]=m===a?-1:m===c?1:0;S[1]=S[0]?0:m===d?-1:1;return m+r}
/** Triangles du décor affiché, rangés en arbre : un tir touche exactement ce qu'on voit. */
class Maille{
 constructor(T){const n=T.length/9|0,C=new Float32Array(n*3),I=this.i=new Int32Array(n),D=this.d=new Float32Array(n*9);this.n=n;for(let i=0;i<n;i++){I[i]=i;const k=i*9;for(let a=0;a<3;a++){D[k+a]=T[k+a];D[k+3+a]=T[k+3+a]-T[k+a];D[k+6+a]=T[k+6+a]-T[k+a];C[i*3+a]=(T[k+a]+T[k+3+a]+T[k+6+a])/3}}
  const N=this.N=[],L=this.L=[];const fait=(s,e)=>{const id=L.length;L.push(null);const m=[1e9,1e9,1e9,-1e9,-1e9,-1e9],c=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let q=s;q<e;q++){const i=I[q];for(let a=0;a<3;a++){for(let v=0;v<9;v+=3){const x=T[i*9+v+a];if(x<m[a])m[a]=x;if(x>m[a+3])m[a+3]=x}const x=C[i*3+a];if(x<c[a])c[a]=x;if(x>c[a+3])c[a+3]=x}}N.push(...m);if(e-s<5){L[id]=[s,e,-1];return id}
    let a=0;for(let k=1;k<3;k++)if(c[k+3]-c[k]>c[a+3]-c[a])a=k;const h=(c[a]+c[a+3])/2;let u=s,v=e-1;while(u<=v){if(C[I[u]*3+a]<h)u++;else{const t=I[u];I[u]=I[v];I[v]=t;v--}}if(u===s||u===e)u=s+e>>1;const g=fait(s,u),d=fait(u,e);L[id]=[g,d,a];return id};if(n)fait(0,n);this.N=new Float32Array(N);const l=this.l=new Int32Array(L.length*3);L.forEach((q,i)=>l.set(q,i*3));this.L=null;this.p=new Int32Array(96)}
 /** renvoie l'index du triangle touché avant max (distance dans this.t), ou -1 */
 tire(ox,oy,oz,dx,dy,dz,max){const N=this.N,l=this.l,I=this.i,D=this.d,P=this.p,ix=1/(dx||1e-9),iy=1/(dy||1e-9),iz=1/(dz||1e-9);let h=0,B=-1,t=max;if(!this.n)return-1;P[h++]=0;while(h){const n=P[--h],k=n*6;let a=(N[k]-ox)*ix,b=(N[k+3]-ox)*ix,u=a<b?a:b,v=a<b?b:a;a=(N[k+1]-oy)*iy;b=(N[k+4]-oy)*iy;if(a>b){const q=a;a=b;b=q}if(a>u)u=a;if(b<v)v=b;a=(N[k+2]-oz)*iz;b=(N[k+5]-oz)*iz;if(a>b){const q=a;a=b;b=q}if(a>u)u=a;if(b<v)v=b;if(v<u||v<0||u>t)continue;const x=l[n*3+2];if(x>=0){const g=(x===0?dx:x===1?dy:dz)>0;P[h++]=l[n*3+(g?1:0)];P[h++]=l[n*3+(g?0:1)];continue}
   for(let q=l[n*3],e=l[n*3+1];q<e;q++){const i=I[q]*9,ax=D[i+3],ay=D[i+4],az=D[i+5],bx=D[i+6],by=D[i+7],bz=D[i+8],px=dy*bz-dz*by,py=dz*bx-dx*bz,pz=dx*by-dy*bx,f=ax*px+ay*py+az*pz;if(f<1e-9&&f>-1e-9)continue;const w=1/f,sx=ox-D[i],sy=oy-D[i+1],sz=oz-D[i+2],U=(sx*px+sy*py+sz*pz)*w;if(U<-1e-5||U>1.00001)continue;const cx=sy*az-sz*ay,cy=sz*ax-sx*az,cz=sx*ay-sy*ax,V=(dx*cx+dy*cy+dz*cz)*w;if(V<-1e-5||U+V>1.00001)continue;const d=(bx*cx+by*cy+bz*cz)*w;if(d>1e-4&&d<t){t=d;B=I[q]}}}this.t=t;return B}
 normale(i,d){const D=this.d;i*=9;const v=new THREE.Vector3(D[i+4]*D[i+8]-D[i+5]*D[i+7],D[i+5]*D[i+6]-D[i+3]*D[i+8],D[i+3]*D[i+7]-D[i+4]*D[i+6]).normalize();return v.dot(d)>0?v.negate():v}
}
export class Monde{
 constructor(){this.b=[];this.g=new Map();this.p=4}
 /** donne les triangles visibles du décor : les tirs et les regards les suivent, les boîtes fixes ne servent plus qu'aux déplacements */
 maille(T){this.tri=new Maille(T)}
 librer(x,y,z,r,h,sauf){for(const b of this.pres(x-r,x+r,z-r,z+r))if(b!==sauf&&!b.passe&&b.y0<y+h&&b.y1>y+.02&&enfonce(b,x,z,r)>.001)return false;return true}
 /** Déplace un corps rond : il glisse le long des murs et des coins, monte les marches, se hisse sur un rebord à peine trop haut (rebord, en l'air). */
 glisse(c,dt,marche=.5,rebord=.3){const n=Math.max(1,Math.ceil(Math.max(Math.hypot(c.v.x,c.v.z),Math.abs(c.v.y))*dt/.14)),p=c.p,v=c.v,r=c.r;dt/=n;c.mur=null;for(let i=0;i<n;i++){p.x+=v.x*dt;p.z+=v.z*dt;
   for(let k=0;k<5;k++){let P=.0008,nx=0,nz=0,B=null;for(const b of this.pres(p.x-r,p.x+r,p.z-r,p.z+r)){if(b.passe||b.y0>=p.y+c.h||b.y1<=p.y+.02)continue;const e=enfonce(b,p.x,p.z,r);if(e>P){P=e;nx=S[0];nz=S[1];B=b}}if(!B)break;
    const m=B.y1-p.y;if(m<=(c.sol?marche:v.y<3?rebord:0)&&v.x*nx+v.z*nz<.01&&this.librer(p.x,B.y1,p.z,r,c.h,B)){p.y=B.y1;c.monte=(c.monte||0)+m;if(!c.sol){c.sol=true;v.y=Math.min(0,v.y)}continue}
    p.x+=nx*(P+.0005);p.z+=nz*(P+.0005);const q=v.x*nx+v.z*nz;if(q<0){v.x-=q*nx;v.z-=q*nz}c.mur=nx*nx>nz*nz?'x':'z'}
   const y=p.y;p.y+=v.y*dt;c.sol=false;for(const b of this.pres(p.x-r,p.x+r,p.z-r,p.z+r)){if(b.y0>=p.y+c.h||b.y1<=p.y||enfonce(b,p.x,p.z,r)<=.0008)continue;if(v.y<=0&&y>=b.y1-.06){p.y=b.y1;v.y=0;c.sol=true;c.sur=b}else if(v.y>0&&!b.passe&&y+c.h<=b.y0+.06){p.y=b.y0-c.h-.001;v.y=0}}}
  c.monte=(c.monte||0)*Math.exp(-14*dt*n);return c}
 /** boîte pleine centrée en x,z posée à y0. o : {mur:true (bloque les tirs, défaut), passe:true (plateforme traversable par dessous), id} */
 boite(x,y0,z,w,h,d,o={}){const b={x0:x-w/2,x1:x+w/2,y0,y1:y0+h,z0:z-d/2,z1:z+d/2,...o};this.b.push(b);for(let i=Math.floor(b.x0/this.p);i<=Math.floor(b.x1/this.p);i++)for(let k=Math.floor(b.z0/this.p);k<=Math.floor(b.z1/this.p);k++){const q=i+','+k;if(!this.g.has(q))this.g.set(q,[]);this.g.get(q).push(b)}return b}
 retire(b){this.b=this.b.filter(q=>q!==b);for(const l of this.g.values()){const i=l.indexOf(b);if(i>=0)l.splice(i,1)}}
 pres(x0,x1,z0,z1){const s=new Set();for(let i=Math.floor(x0/this.p);i<=Math.floor(x1/this.p);i++)for(let k=Math.floor(z0/this.p);k<=Math.floor(z1/this.p);k++)for(const b of this.g.get(i+','+k)||[])s.add(b);return s}
 /** hauteur du sol sous un point (−Infinity si vide) */
 sol(x,y,z,r=.01){let h=-Infinity;for(const b of this.pres(x-r,x+r,z-r,z+r))if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y1<=y+.01&&b.y1>h&&!(b.rond&&enfonce(b,x,z,r)<=0))h=b.y1;return h}
 libre(x,y,z,r,h,sauf){for(const b of this.pres(x-r,x+r,z-r,z+r))if(b!==sauf&&!b.passe&&!(b.rond&&enfonce(b,x,z,r)<=0)&&b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<y+h&&b.y1>y+.02)return false;return true}
 /** déplace un corps {p:Vector3 (pieds), v:Vector3, r rayon, h hauteur, sol:bool}. Monte seul les marches ≤ marche. */
 bouge(c,dt,marche=.45){const n=Math.max(1,Math.ceil(Math.max(Math.abs(c.v.x),Math.abs(c.v.z),Math.abs(c.v.y))*dt/.25));dt/=n;c.mur=null;for(let i=0;i<n;i++){
   for(const a of['x','z']){const av=c.p[a];c.p[a]+=c.v[a]*dt;if(!c.v[a])continue;for(const b of this.pres(c.p.x-c.r,c.p.x+c.r,c.p.z-c.r,c.p.z+c.r)){if(b.passe||b.x0>=c.p.x+c.r||b.x1<=c.p.x-c.r||b.z0>=c.p.z+c.r||b.z1<=c.p.z-c.r||b.y0>=c.p.y+c.h||b.y1<=c.p.y+.02)continue;const m=b.y1-c.p.y;if(c.sol&&m<=marche&&this.libre(c.p.x,b.y1,c.p.z,c.r,c.h,b)){c.p.y=b.y1;c.monte=(c.monte||0)+m;continue}c.p[a]=c.v[a]>0?b[a+'0']-c.r-.001:b[a+'1']+c.r+.001;if(c.v[a]>0?c.p[a]<av-.3:c.p[a]>av+.3)c.p[a]=av;c.v[a]=0;c.mur=a}}
   const y=c.p.y;c.p.y+=c.v.y*dt;c.sol=false;for(const b of this.pres(c.p.x-c.r,c.p.x+c.r,c.p.z-c.r,c.p.z+c.r)){if(b.x0>=c.p.x+c.r||b.x1<=c.p.x-c.r||b.z0>=c.p.z+c.r||b.z1<=c.p.z-c.r||b.y0>=c.p.y+c.h||b.y1<=c.p.y)continue;if(c.v.y<=0&&y>=b.y1-.06){if(b.passe&&c.traverse)continue;c.p.y=b.y1;c.v.y=0;c.sol=true;c.sur=b}else if(c.v.y>0&&!b.passe&&y+c.h<=b.y0+.06){c.p.y=b.y0-c.h-.001;c.v.y=0}}}
  c.monte=(c.monte||0)*Math.exp(-14*dt*n);return c}
 /** rayon : renvoie {d,b,n} ou null. */
 rayon(o,d,max=200,sauf){if(this.tri)return this.exact(o,d,max,sauf);let t=max,B=null,X=0;const ox=o.x,oy=o.y,oz=o.z,ix=1/(d.x||1e-9),iy=1/(d.y||1e-9),iz=1/(d.z||1e-9),L=this.b;
  for(let i=0,n=L.length;i<n;i++){const b=L[i];if(b.mur===false||b===sauf)continue;let u=(b.x0-ox)*ix,v=(b.x1-ox)*ix,a=0,z=t,ax=0,q;if(u>v){q=u;u=v;v=q}if(u>a){a=u;ax=1}if(v<z)z=v;if(a>z)continue;
   u=(b.z0-oz)*iz;v=(b.z1-oz)*iz;if(u>v){q=u;u=v;v=q}if(u>a){a=u;ax=3}if(v<z)z=v;if(a>z)continue;u=(b.y0-oy)*iy;v=(b.y1-oy)*iy;if(u>v){q=u;u=v;v=q}if(u>a){a=u;ax=2}if(v<z)z=v;if(a>z)continue;if(a<t&&ax){t=a;B=b;X=ax}}
  if(!B)return null;const N=new THREE.Vector3();if(X===1)N.x=-Math.sign(d.x);else if(X===2)N.y=-Math.sign(d.y);else N.z=-Math.sign(d.z);return{d:t,b:B,n:N,p:new THREE.Vector3(ox+d.x*t,oy+d.y*t,oz+d.z*t)}}
 exact(o,d,max,sauf){let i=this.tri.tire(o.x,o.y,o.z,d.x,d.y,d.z,max),t=this.tri.t,B=i<0?null:FIXE,N=null;for(const b of this.b){if(!b.pan||b===sauf)continue;let u=0,w=t,ax=null;for(const a of['x','y','z']){const k=1/(d[a]||1e-9);let p=(b[a+'0']-o[a])*k,q=(b[a+'1']-o[a])*k;if(p>q){const s=p;p=q;q=s}if(p>u){u=p;ax=a}if(q<w)w=q}if(ax&&u<w&&u<t){t=u;B=b;N=new THREE.Vector3();N[ax]=-Math.sign(d[ax])}}if(!B)return null;return{d:t,b:B,n:N||this.tri.normale(i,d),p:new THREE.Vector3(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t)}}
 voit(a,b){const d=new THREE.Vector3().subVectors(b,a),l=d.length();if(l<.01)return true;d.divideScalar(l);return!this.rayon(a,d,l-.05)}
}
const FIXE={};
/** rayon contre une capsule de a à b, de rayon r. Renvoie la distance (0 si on est dedans) ou null */
export function rayonCapsule(o,d,a,b,r){const X=b.x-a.x,Y=b.y-a.y,Z=b.z-a.z,x=o.x-a.x,y=o.y-a.y,z=o.z-a.z,bb=X*X+Y*Y+Z*Z,bd=X*d.x+Y*d.y+Z*d.z,bo=X*x+Y*y+Z*z,od=d.x*x+d.y*y+d.z*z,oo=x*x+y*y+z*z,A=bb-bd*bd,boule=(u,w,s)=>{const q=u*d.x+w*d.y+s*d.z,c=u*u+w*w+s*s-r*r,h=q*q-c;if(h<0)return null;const t=-q-Math.sqrt(h);return t>=0?t:c<0?0:null};
 if(A<1e-7){const p=boule(x,y,z),q=boule(o.x-b.x,o.y-b.y,o.z-b.z);return p===null?q:q===null?p:Math.min(p,q)}const B=bb*od-bo*bd,C=bb*oo-bo*bo-r*r*bb,h=B*B-A*C;if(h<0)return null;const t=(-B-Math.sqrt(h))/A,s=bo+t*bd;if(s>0&&s<bb)return t>=0?t:C<0&&bo>0&&bo<bb?0:null;return s<=0?boule(x,y,z):boule(o.x-b.x,o.y-b.y,o.z-b.z)}
/** rayon contre une capsule verticale (joueur). Renvoie la distance ou null */
export function rayonJoueur(o,d,p,r,h){const a=d.x*d.x+d.z*d.z,x=o.x-p.x,z=o.z-p.z,b=x*d.x+z*d.z,c=x*x+z*z-r*r;if(a<1e-8)return null;const q=b*b-a*c;if(q<0)return null;const t=(-b-Math.sqrt(q))/a;if(t<0)return null;const y=o.y+d.y*t;return y>=p.y&&y<=p.y+h?t:null}
/** grille de chemins pour bots : new Chemins(monde,{x0,x1,z0,z1,pas:1,r:.4,h:1.7,y:0,saut:.5}).trouve(ax,az,bx,bz) => [[x,z],…] */
export class Chemins{
 constructor(m,o){this.o=o={pas:1,r:.38,h:1.6,y:0,saut:.5,...o};this.w=Math.round((o.x1-o.x0)/o.pas)+1;this.l=Math.round((o.z1-o.z0)/o.pas)+1;this.s=new Float32Array(this.w*this.l);for(let k=0;k<this.l;k++)for(let i=0;i<this.w;i++){const x=o.x0+i*o.pas,z=o.z0+k*o.pas;let y=m.sol(x,(o.y??0)+(o.plafond??.6),z,o.r*.5);this.s[k*this.w+i]=y>-1e3&&m.libre(x,y,z,o.r,o.h)?y:NaN}}
 ij(x,z){const o=this.o;return[Math.max(0,Math.min(this.w-1,Math.round((x-o.x0)/o.pas))),Math.max(0,Math.min(this.l-1,Math.round((z-o.z0)/o.pas)))]}
 proche(x,z){const[i,k]=this.ij(x,z);let m=1e9,r=null;for(let R=0;R<7&&!r;R++)for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const I=i+a,J=k+b;if(I<0||J<0||I>=this.w||J>=this.l||isNaN(this.s[J*this.w+I]))continue;const d=a*a+b*b;if(d<m){m=d;r=J*this.w+I}}return r}
 hasard(f=Math.random){for(let i=0;i<200;i++){const n=f()*this.s.length|0;if(!isNaN(this.s[n]))return[this.o.x0+n%this.w*this.o.pas,this.o.z0+(n/this.w|0)*this.o.pas]}return[0,0]}
 trouve(ax,az,bx,bz){const A=this.proche(ax,az),Z=this.proche(bx,bz);if(A===null||Z===null)return[];const w=this.w,n=this.s.length,g=new Float32Array(n).fill(1e9),v=new Int32Array(n).fill(-1),f=new Uint8Array(n),tas=[[0,A]],zx=Z%w,zy=Z/w|0;g[A]=0;const met=e=>{let i=tas.push(e)-1;while(i){const p=i-1>>1;if(tas[p][0]<=e[0])break;tas[i]=tas[p];i=p}tas[i]=e},ote=()=>{const t=tas[0],e=tas.pop();if(tas.length){let i=0;for(;;){let c=i*2+1;if(c>=tas.length)break;if(c+1<tas.length&&tas[c+1][0]<tas[c][0])c++;if(tas[c][0]>=e[0])break;tas[i]=tas[c];i=c}tas[i]=e}return t};
  while(tas.length){const c=ote()[1];if(c===Z)break;if(f[c])continue;f[c]=1;const x=c%w,y=c/w|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=this.l)continue;const q=Y*w+X;if(isNaN(this.s[q])||Math.abs(this.s[q]-this.s[c])>this.o.saut)continue;if(a&&b&&(isNaN(this.s[y*w+X])||isNaN(this.s[Y*w+x])))continue;const d=g[c]+(a&&b?1.414:1);if(d<g[q]){g[q]=d;v[q]=c;met([d+Math.hypot(X-zx,Y-zy),q])}}}
  if(v[Z]<0&&A!==Z)return[];const r=[];for(let c=Z;c>=0;c=v[c])r.push([this.o.x0+c%w*this.o.pas,this.o.z0+(c/w|0)*this.o.pas]);return r.reverse()}
}
/** Lisse la position des autres joueurs : pousse({x,y,z,a,…}) à la réception, lit() à chaque image. Retard fixe = mouvement fluide. */
export class Lisseur{
 constructor(retard=.13){this.r=retard;this.l=[]}
 pousse(e){const t=performance.now()/1000;e._t=t;const d=this.l[this.l.length-1];if(d&&Math.hypot(e.x-d.x,(e.y||0)-(d.y||0),(e.z||0)-(d.z||0))>8)this.l=[];this.l.push(e);if(this.l.length>14)this.l.shift()}
 lit(){const l=this.l;if(!l.length)return null;const t=performance.now()/1000-this.r;let b=l[l.length-1],a=b;for(let i=l.length-1;i>0;i--)if(l[i-1]._t<=t){a=l[i-1];b=l[i];break}else{a=b=l[i-1]}const d=b._t-a._t,u=d>0?Math.max(0,Math.min(1.25,(t-a._t)/d)):1,r={...b};for(const k of['x','y','z','i'])if(typeof b[k]==='number')r[k]=melange(a[k],b[k],u);if(typeof b.a==='number')r.a=a.a+angle(a.a,b.a)*u;r.v=d>.01?Math.min(15,Math.hypot(b.x-a.x,(b.z||0)-(a.z||0))/d):a._t===b._t?0:this.v||0;this.v=r.v;return r}
 get age(){const d=this.l[this.l.length-1];return d?performance.now()/1000-d._t:99}
}
