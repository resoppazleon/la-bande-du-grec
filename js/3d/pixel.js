// Moteur 2D en pixels : dessin point par point, caméra qui zoome, grains, sons, affichage. Aucune 3D.
import {borne,style} from './outils.js';
export const PPM=30; // pixels dessinés pour un mètre du jeu
const ESSAI=/^(localhost|127\.)/.test(location.hostname);
// ---------- Couleurs ----------
const HX=new Map();
export const rvb=h=>{let v=HX.get(h);if(!v){const s=h.slice(1),l=s.length<6?[...s].map(c=>c+c).join(''):s;v=[parseInt(l.slice(0,2),16),parseInt(l.slice(2,4),16),parseInt(l.slice(4,6),16)];HX.set(h,v)}return v};
export const hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(borne(v,0,255)).toString(16).padStart(2,'0')).join('');
export const mele=(a,b,t)=>{const x=rvb(a),y=rvb(b);return hex(x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t,x[2]+(y[2]-x[2])*t)};
export const u32=(h,a=255)=>{const c=rvb(h);return(a<<24|c[2]<<16|c[1]<<8|c[0])>>>0};
const RP=new Map(),lum=c=>{const v=rvb(c);return(v[0]*.3+v[1]*.6+v[2]*.1)/255};
/** dégradé de n tons, du sombre (tire vers le violet) au clair (tire vers le jaune) */
export const rampe=(c,n=3,f=1)=>{const k=c+n+'/'+f;let r=RP.get(k);if(!r){r=[];for(let i=0;i<n;i++){const t=n===1?0:i/(n-1)*2-1;r.push(u32(t<0?mele(c,'#1b1140',-t*.46*f):mele(c,lum(c)<.3?'#a9a6e0':'#fff2cc',t*.36*f)))}RP.set(k,r)}return r};
export const tons=(...l)=>l.map(c=>u32(c));
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
export const trame=(x,y)=>BAY[(y&3)*4+(x&3)];
export const alea=(x,y=0,s=0)=>{let h=(x|0)*374761393+(y|0)*668265263+(s|0)*2147483629;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const bruit=(x,y,s=0)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=alea(i,j,s),b=alea(i+1,j,s),c=alea(i,j+1,s),d=alea(i+1,j+1,s);return a+(b-a)*f+(c-a+(a-b-c+d)*f)*g};

// ---------- Feuille de dessin ----------
/** Chaque forme porte un numéro de plan (n) : sert à tracer les traits sombres entre deux parties qui se recouvrent. */
export class Toile{
 constructor(w,h){this.w=w;this.h=h;this.b=new Uint32Array(w*h);this.z=new Uint8Array(w*h);this.n=1;this.net()}
 net(){if(this.x1>=this.x0)for(let y=this.y0;y<=this.y1;y++){this.b.fill(0,y*this.w+this.x0,y*this.w+this.x1+1);this.z.fill(0,y*this.w+this.x0,y*this.w+this.x1+1)}this.x0=this.w;this.y0=this.h;this.x1=-1;this.y1=-1;this.n=1}
 cadre(a,b,c,d){a=Math.max(1,Math.floor(a));b=Math.max(1,Math.floor(b));c=Math.min(this.w-2,Math.ceil(c));d=Math.min(this.h-2,Math.ceil(d));if(a<=c&&b<=d){if(a-1<this.x0)this.x0=a-1;if(b-1<this.y0)this.y0=b-1;if(c+1>this.x1)this.x1=c+1;if(d+1>this.y1)this.y1=d+1}return[a,b,c,d]}
 pt(x,y,c){x|=0;y|=0;if(x<1||y<1||x>this.w-2||y>this.h-2)return;this.cadre(x,y,x,y);const i=y*this.w+x;this.b[i]=c;this.z[i]=this.n}
 rect(x,y,w,h,c){x=Math.round(x);y=Math.round(y);const[a,b,e,d]=this.cadre(x,y,x+Math.round(w)-1,y+Math.round(h)-1);for(let j=b;j<=d;j++)for(let i=a;i<=e;i++){const k=j*this.w+i;this.b[k]=c;this.z[k]=this.n}}
 /** boudin de (x0,y0) à (x1,y1), rayons r0 et r1, r = dégradé, d = force de la trame */
 boudin(x0,y0,r0,x1,y1,r1,r,d=0){const m=Math.max(r0,r1),[a,b,c,e]=this.cadre(Math.min(x0,x1)-m,Math.min(y0,y1)-m,Math.max(x0,x1)+m,Math.max(y0,y1)+m),dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy||1e-6,N=r.length;
  for(let y=b;y<=e;y++)for(let x=a;x<=c;x++){const t=borne(((x-x0)*dx+(y-y0)*dy)/l,0,1),ox=x-x0-dx*t,oy=y-y0-dy*t,R=r0+(r1-r0)*t,q=ox*ox+oy*oy;if(q>R*R)continue;const i=y*this.w+x;let k=(-(ox*.55+oy*.84)/Math.max(.8,R)*.5+.5);if(d)k+=(trame(x,y)-.5)*d;this.b[i]=r[borne(k*N,0,N-1)|0];this.z[i]=this.n}}
 boule(x,y,rx,ry,r,d=0,a=0){const m=Math.max(rx,ry),[x0,y0,x1,y1]=this.cadre(x-m,y-m,x+m,y+m),N=r.length,C=Math.cos(a),S=Math.sin(a);for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const ox=i-x,oy=j-y,u=(ox*C+oy*S)/rx,v=(-ox*S+oy*C)/ry;if(u*u+v*v>1)continue;let k=-(ox/m*.55+oy/m*.84)*.5+.5;if(d)k+=(trame(i,j)-.5)*d;const q=j*this.w+i;this.b[q]=r[borne(k*N,0,N-1)|0];this.z[q]=this.n}}
 /** polygone plein ; c = couleur ou fonction (x,y) -> couleur (0 = rien) */
 poly(p,c){let a=1e9,b=1e9,e=-1e9,d=-1e9;for(const q of p){a=Math.min(a,q[0]);e=Math.max(e,q[0]);b=Math.min(b,q[1]);d=Math.max(d,q[1])}[a,b,e,d]=this.cadre(a,b,e,d);const f=typeof c==='function';for(let y=b;y<=d;y++){const X=coupe(p,y+.01);for(let k=0;k+1<X.length;k+=2)for(let x=Math.max(a,Math.ceil(X[k]-.5));x<=Math.min(e,Math.floor(X[k+1]+.5));x++){const v=f?c(x,y):c;if(v){const i=y*this.w+x;this.b[i]=v;this.z[i]=this.n}}}}
 trait(x0,y0,x1,y1,c){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)this.pt(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),c)}
 /** contour sombre dehors, et assombrit ce qui passe derrière un autre plan */
 contour(c=u32('#120c20'),dedans=true){const w=this.w,b=this.b,z=this.z,L=[];for(let y=Math.max(1,this.y0);y<=Math.min(this.h-2,this.y1);y++)for(let x=Math.max(1,this.x0);x<=Math.min(w-2,this.x1);x++){const i=y*w+x;if(!z[i]){if(z[i-1]||z[i+1]||z[i-w]||z[i+w])L.push(i,c)}else if(dedans){const n=z[i];if(z[i-1]>n||z[i+1]>n||z[i-w]>n||z[i+w]>n){const v=b[i];L.push(i,(0xff000000|(v>>>16&255)*.45<<16|(v>>>8&255)*.38<<8|(v&255)*.42)>>>0)}}}for(let i=0;i<L.length;i+=2)b[L[i]]=L[i+1];return this}
 /** copie sur un petit canvas ; ec = [couleur, force] éclaire tout le dessin */
 pose(cv,ec){cv=cv||document.createElement('canvas');if(cv.width!==this.w||cv.height!==this.h){cv.width=this.w;cv.height=this.h}const g=cv.g||(cv.g=cv.getContext('2d',{willReadFrequently:true})),d=new ImageData(new Uint8ClampedArray(this.b.buffer,0,this.w*this.h*4),this.w,this.h);if(ec&&ec[1]>.02){const q=rvb(ec[0]),f=ec[1],B=this.b;for(let y=this.y0;y<=this.y1;y++)for(let i=y*this.w+this.x0;i<=y*this.w+this.x1;i++){const v=B[i];if(v)B[i]=(0xff000000|((v>>>16&255)*(1-f)+q[2]*f)<<16|((v>>>8&255)*(1-f)+q[1]*f)<<8|((v&255)*(1-f)+q[0]*f))>>>0}}g.putImageData(d,0,0);return cv}
}
function coupe(p,y){const X=[];for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(a[1]>y!==b[1]>y)X.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))}return X.sort((a,b)=>a-b)}
/** aplat sans lissage posé directement sur le grand dessin */
export function aplat(g,p,c){let b=1e9,d=-1e9;for(const q of p){if(q[1]<b)b=q[1];if(q[1]>d)d=q[1]}b=Math.max(0,Math.floor(b));d=Math.min(g.canvas.height,Math.ceil(d));g.fillStyle=c;for(let y=b;y<=d;y++){const X=coupe(p,y+.5);for(let k=0;k+1<X.length;k+=2){const a=Math.round(X[k]),e=Math.round(X[k+1]);if(e>a)g.fillRect(a,y,e-a,1)}}}
export const rond=(x,y,r,ry=r,n=22,a=0)=>{const l=[];for(let i=0;i<=n;i++){const t=a+i/n*6.28319;l.push([x+Math.cos(t)*r,y+Math.sin(t)*ry])}return l};
export const anneau=(x,y,r,e,ry=r)=>{const k=ry/r,a=rond(x,y,r,ry),b=rond(x,y,Math.max(.1,r-e),Math.max(.1,(r-e)*k)).reverse();return[...a,...b]};
/** dessin fait une seule fois : fais(w,h,t=>…) rend un canvas */
export const fais=(w,h,f,bord)=>{const t=new Toile(w,h);f(t);if(bord)t.contour(typeof bord==='number'?bord:undefined);return t.pose()};

// ---------- Grains (poussière, éclats, étincelles) ----------
class Grains{
 constructor(max=460){this.max=max;this.p=[]}
 jet(x,y,z,o={}){const L=Array.isArray(o.c)?o.c:[o.c||'#ffffff'];for(let i=0;i<(o.n||10);i++){if(this.p.length>=this.max)this.p.shift();const a=Math.random()*6.283,v=(o.v??3)*(.4+Math.random()*.8);let vx=Math.cos(a)*v,vy=Math.sin(a)*v+(o.haut||0);if(o.dir){const k=o.cone??.25;vx=o.dir.x*v+vx*k;vy=o.dir.y*v+vy*k}const r=o.rayon||0;this.p.push({x:x+(Math.random()-.5)*r,y:y+(Math.random()-.5)*r,vx,vy,t:(o.t||.6)*(.6+Math.random()*.6),d:0,s:(o.s||.16)*(.6+Math.random()*.7)*PPM*.72,c:L[Math.random()*L.length|0],g:o.g??6,f:o.freine??1.5,b:o.lum>1.3})}}
 maj(dt){const P=this.p;let k=0;for(const q of P){q.d+=dt;if(q.d>=q.t)continue;const f=Math.exp(-q.f*dt);q.vx*=f;q.vy=q.vy*f-q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;P[k++]=q}P.length=k}
 peint(g,v){for(const q of this.p){const u=1-q.d/q.t,s=Math.max(1,Math.round(q.s*(.35+.65*u))),x=Math.round(q.x*PPM-v.x-s/2),y=Math.round(-q.y*PPM-v.y-s/2);if(x<-9||y<-9||x>v.w||y>v.h)continue;g.fillStyle=q.b&&u>.72?'#ffffff':q.c;if(s>4){g.fillRect(x+1,y,s-2,s);g.fillRect(x,y+1,s,s-2)}else g.fillRect(x,y,s,s)}}}

// ---------- Moteur ----------
export class MoteurPixel{
 constructor(R){this.R=R;const z=this.zone=R.zone,c=this.cv=document.createElement('canvas');c.className='c3d';z.prepend(c);this.g=c.getContext('2d',{alpha:false});this.b=document.createElement('canvas');this.b.width=this.b.height=64;this.bg=this.b.getContext('2d',{alpha:false});this.cx=0;this.cy=2;this.ch=12;this.t=0;this.secousse=0;this.part=new Grains();this.peint=null;this.dessus=null;
  const h=this.hud=document.createElement('div');h.className='hud3d';z.append(h);style();this.ro=new ResizeObserver(()=>this.taille());this.ro.observe(z);this.taille()}
 taille(){const w=this.zone.clientWidth||1,h=this.zone.clientHeight||1,d=Math.min(devicePixelRatio||1,2,Math.sqrt(2.6e6/(w*h)));this.w=w;this.h=h;this.d=d;const a=Math.max(1,Math.round(w*d)),b=Math.max(1,Math.round(h*d));if(this.cv.width!==a||this.cv.height!==b){this.cv.width=a;this.cv.height=b}this.net=true}
 /** ce que la caméra voit, en pixels du dessin (l'axe y descend) */
 rend(dt){this.t+=dt;this.part.maj(dt);if(ESSAI&&document.hidden&&!window.IMAGE){const n=performance.now();if(n-(this.hR||0)<120)return;this.hR=n}window.IMAGE=0;
  let cx=this.cx,cy=this.cy;const k=this.secousse;if(k>.002){cx+=(Math.random()-.5)*k*1.5;cy+=(Math.random()-.5)*k*1.5;this.secousse*=Math.exp(-7*dt)}
  const H=this.ch*PPM,W=H*this.w/this.h,X=cx*PPM-W/2,Y=-cy*PPM-H/2,x=Math.floor(X),y=Math.floor(Y),w=Math.ceil(W)+2,h=Math.ceil(H)+2;if(this.b.width<w||this.b.height<h){this.b.width=Math.max(this.b.width,Math.ceil(w/64)*64);this.b.height=Math.max(this.b.height,Math.ceil(h/64)*64)}
  const g=this.bg,v={x,y,w,h,cx,cy,t:this.t};g.imageSmoothingEnabled=false;if(this.peint)this.peint(g,v);const G=this.g;G.imageSmoothingEnabled=false;G.drawImage(this.b,X-x,Y-y,W,H,0,0,this.cv.width,this.cv.height);this.X=X;this.Y=Y;this.e=this.cv.height/H;if(this.dessus)this.dessus(G,this.e)}
 /** position écran (pixels) d'un point du jeu */
 ecran(p){const e=this.h/(this.ch*PPM);return{x:(p.x-this.cx)*PPM*e+this.w/2,y:(this.cy-p.y)*PPM*e+this.h/2}}
 son(n,v=1,pos=null,r=1){if(pos)v*=borne(1.05-Math.hypot(pos.x-this.cx,pos.y-this.cy)/55,0,1);if(v>.02&&window.Bruit)Bruit(n,Math.min(1,v),r)}
 annonce(t,s='',d=1.8,c='#ffd21f'){this.hud.querySelectorAll('.annonce3d').forEach(e=>e.remove());const e=document.createElement('div');e.className='annonce3d';const b=document.createElement('b');b.textContent=t;b.style.color=c;e.append(b);if(s){const i=document.createElement('span');i.textContent=s;e.append(i)}this.hud.append(e);setTimeout(()=>e.classList.add('part'),d*1000);setTimeout(()=>e.remove(),d*1000+350);return e}
 fil(t){let z=this.filZ;if(!z){z=this.filZ=document.createElement('div');z.className='fil3d';this.hud.append(z)}const e=document.createElement('p');e.textContent=t;z.append(e);while(z.children.length>4)z.firstChild.remove();setTimeout(()=>e.remove(),4200)}
 el(t='div',c='',x){const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;this.hud.append(e);return e}
 detruit(){this.ro.disconnect();this.cv.remove();this.hud.remove();this.b.width=this.b.height=1;this.peint=this.dessus=null}
}
