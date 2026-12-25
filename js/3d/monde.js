// Collisions (boîtes alignées sur les axes), tirs, chemins des bots, et lissage des joueurs en ligne.
import {THREE,melange,angle} from './moteur.js';
export class Monde{
 constructor(){this.b=[];this.g=new Map();this.p=4}
 /** boîte pleine centrée en x,z posée à y0. o : {mur:true (bloque les tirs, défaut), passe:true (plateforme traversable par dessous), id} */
 boite(x,y0,z,w,h,d,o={}){const b={x0:x-w/2,x1:x+w/2,y0,y1:y0+h,z0:z-d/2,z1:z+d/2,...o};this.b.push(b);for(let i=Math.floor(b.x0/this.p);i<=Math.floor(b.x1/this.p);i++)for(let k=Math.floor(b.z0/this.p);k<=Math.floor(b.z1/this.p);k++){const q=i+','+k;if(!this.g.has(q))this.g.set(q,[]);this.g.get(q).push(b)}return b}
 retire(b){this.b=this.b.filter(q=>q!==b);for(const l of this.g.values()){const i=l.indexOf(b);if(i>=0)l.splice(i,1)}}
 pres(x0,x1,z0,z1){const s=new Set();for(let i=Math.floor(x0/this.p);i<=Math.floor(x1/this.p);i++)for(let k=Math.floor(z0/this.p);k<=Math.floor(z1/this.p);k++)for(const b of this.g.get(i+','+k)||[])s.add(b);return s}
 /** hauteur du sol sous un point (−Infinity si vide) */
 sol(x,y,z,r=.01){let h=-Infinity;for(const b of this.pres(x-r,x+r,z-r,z+r))if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y1<=y+.01&&b.y1>h)h=b.y1;return h}
 libre(x,y,z,r,h,sauf){for(const b of this.pres(x-r,x+r,z-r,z+r))if(b!==sauf&&!b.passe&&b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<y+h&&b.y1>y+.02)return false;return true}
 /** déplace un corps {p:Vector3 (pieds), v:Vector3, r rayon, h hauteur, sol:bool}. Monte seul les marches ≤ marche. */
 bouge(c,dt,marche=.45){const n=Math.max(1,Math.ceil(Math.max(Math.abs(c.v.x),Math.abs(c.v.z),Math.abs(c.v.y))*dt/.25));dt/=n;c.mur=null;for(let i=0;i<n;i++){
   for(const a of['x','z']){const av=c.p[a];c.p[a]+=c.v[a]*dt;if(!c.v[a])continue;for(const b of this.pres(c.p.x-c.r,c.p.x+c.r,c.p.z-c.r,c.p.z+c.r)){if(b.passe||b.x0>=c.p.x+c.r||b.x1<=c.p.x-c.r||b.z0>=c.p.z+c.r||b.z1<=c.p.z-c.r||b.y0>=c.p.y+c.h||b.y1<=c.p.y+.02)continue;const m=b.y1-c.p.y;if(c.sol&&m<=marche&&this.libre(c.p.x,b.y1,c.p.z,c.r,c.h,b)){c.p.y=b.y1;c.monte=(c.monte||0)+m;continue}c.p[a]=c.v[a]>0?b[a+'0']-c.r-.001:b[a+'1']+c.r+.001;if(c.v[a]>0?c.p[a]<av-.3:c.p[a]>av+.3)c.p[a]=av;c.v[a]=0;c.mur=a}}
   const y=c.p.y;c.p.y+=c.v.y*dt;c.sol=false;for(const b of this.pres(c.p.x-c.r,c.p.x+c.r,c.p.z-c.r,c.p.z+c.r)){if(b.x0>=c.p.x+c.r||b.x1<=c.p.x-c.r||b.z0>=c.p.z+c.r||b.z1<=c.p.z-c.r||b.y0>=c.p.y+c.h||b.y1<=c.p.y)continue;if(c.v.y<=0&&y>=b.y1-.06){if(b.passe&&c.traverse)continue;c.p.y=b.y1;c.v.y=0;c.sol=true;c.sur=b}else if(c.v.y>0&&!b.passe&&y+c.h<=b.y0+.06){c.p.y=b.y0-c.h-.001;c.v.y=0}}}
  c.monte=(c.monte||0)*Math.exp(-14*dt*n);return c}
 /** rayon : renvoie {d,b,n} ou null. */
 rayon(o,d,max=200,sauf){let t=max,B=null,X=0;const ox=o.x,oy=o.y,oz=o.z,ix=1/(d.x||1e-9),iy=1/(d.y||1e-9),iz=1/(d.z||1e-9),L=this.b;
  for(let i=0,n=L.length;i<n;i++){const b=L[i];if(b.mur===false||b===sauf)continue;let u=(b.x0-ox)*ix,v=(b.x1-ox)*ix,a=0,z=t,ax=0,q;if(u>v){q=u;u=v;v=q}if(u>a){a=u;ax=1}if(v<z)z=v;if(a>z)continue;
   u=(b.z0-oz)*iz;v=(b.z1-oz)*iz;if(u>v){q=u;u=v;v=q}if(u>a){a=u;ax=3}if(v<z)z=v;if(a>z)continue;u=(b.y0-oy)*iy;v=(b.y1-oy)*iy;if(u>v){q=u;u=v;v=q}if(u>a){a=u;ax=2}if(v<z)z=v;if(a>z)continue;if(a<t&&ax){t=a;B=b;X=ax}}
  if(!B)return null;const N=new THREE.Vector3();if(X===1)N.x=-Math.sign(d.x);else if(X===2)N.y=-Math.sign(d.y);else N.z=-Math.sign(d.z);return{d:t,b:B,n:N,p:new THREE.Vector3(ox+d.x*t,oy+d.y*t,oz+d.z*t)}}
 voit(a,b){const d=new THREE.Vector3().subVectors(b,a),l=d.length();if(l<.01)return true;d.divideScalar(l);return!this.rayon(a,d,l-.05)}
}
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
