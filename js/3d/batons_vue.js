// Bagarre de Bâtons : effets (gouttes de lumière, ondes, traînées, mots de BD), tableau des joueurs et caméra.
import {THREE,etiquette,borne,lisse} from './moteur.js';
import {STYLE} from './perso.js';
import {touche} from './batons_corps.js';
export const calme=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- Gouttes de lumière qui giclent puis restent collées ----------
export class Gouttes{
 constructor(scene,mat,n=90){this.n=n;this.l=[];this.i=0;const q=this.q=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),mat,n);q.frustumCulled=false;q.count=0;q.setColorAt(0,new THREE.Color());scene.add(q);this.M=new THREE.Matrix4()}
 jet(x,y,vx,vy,n,c,v=8){for(let i=0;i<n;i++){const a=Math.random()*6.283,k=v*(.3+Math.random()*.9);if(this.l.length>=this.n)this.l.shift();this.l.push({x,y,z:(Math.random()-.5)*.8,vx:vx*.45+Math.cos(a)*k,vy:vy*.45+Math.sin(a)*k+2.5,vz:(Math.random()-.5)*3,r:.05+Math.random()*.075,c:c.clone(),t:0,colle:null})}}
 maj(dt,sol){for(const g of this.l){g.t+=dt;if(g.colle){const s=g.colle;if(!s.on){g.colle=null;continue}g.x=s.x+g.lx*s.co-g.ly*s.si;g.y=s.y+g.lx*s.si+g.ly*s.co;continue}g.vy-=24*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.z=borne(g.z+g.vz*dt,-1.05,1.2);for(const s of sol){const t=touche(s,g.x,g.y,g.r);if(t){const dx=g.x-s.x,dy=g.y-s.y;g.lx=dx*s.co+dy*s.si;g.ly=dy*s.co-dx*s.si;g.a=Math.atan2(t.ny,t.nx);g.sa=s.a;g.colle=s;g.t=0;break}}}
  this.l=this.l.filter(g=>g.colle?g.t<5:g.t<2.5);let k=0;const a=this.q.instanceMatrix.array,b=this.q.instanceColor.array;for(const g of this.l){const f=g.colle?borne((5-g.t)/1.5,0,1):1;let sx=g.r*f,sy=sx,r=0;if(g.colle){r=g.a+(g.colle.a-g.sa);sx=g.r*.3*f;sy=g.r*1.9*f}else{r=Math.atan2(g.vy,g.vx);const l=Math.min(2.4,1+Math.hypot(g.vx,g.vy)*.07);sx*=l;sy/=Math.sqrt(l)}const c=Math.cos(r),q=Math.sin(r),i=k*16;a[i]=c*sx;a[i+1]=q*sx;a[i+2]=0;a[i+3]=0;a[i+4]=-q*sy;a[i+5]=c*sy;a[i+6]=0;a[i+7]=0;a[i+8]=0;a[i+9]=0;a[i+10]=sy;a[i+11]=0;a[i+12]=g.x;a[i+13]=g.y;a[i+14]=g.z;a[i+15]=1;b[k*3]=g.c.r;b[k*3+1]=g.c.g;b[k*3+2]=g.c.b;k++}this.q.count=k;this.q.instanceMatrix.needsUpdate=true;this.q.instanceColor.needsUpdate=true}
 vide(){this.l=[]}
}
// ---------- Ondes, traînées de coup, mots, lumières ----------
export class Effets{
 constructor(M,leger){this.M=M;const s=M.scene;this.on=[];this.ar=[];this.mots=new Map();this.li=[];const ge=new THREE.RingGeometry(.78,1,36),ga=new THREE.RingGeometry(.5,1,18,1,-1.05,2.1);
  const m=()=>new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,fog:false,blending:THREE.AdditiveBlending});for(let i=0;i<5;i++){const q=new THREE.Mesh(ge,m());q.visible=false;q.renderOrder=4;s.add(q);this.on.push({q,t:9,d:1})}for(let i=0;i<4;i++){const q=new THREE.Mesh(ga,m());q.visible=false;q.renderOrder=4;s.add(q);this.ar.push({q,t:9,d:1})}
  for(let i=0;i<(leger?1:3);i++){const l=new THREE.PointLight('#ffffff',0,13,1.6);l.position.z=2;s.add(l);this.li.push({l,t:9,f:0})}}
 pris(l){let b=l[0];for(const e of l)if(e.t/e.d>b.t/b.d)b=e;return b}
 onde(x,y,r,c='#ffffff',d=.32){const e=this.pris(this.on);Object.assign(e,{t:0,d,r});e.q.position.set(x,y,.5);e.q.material.color.set(c);e.q.visible=true}
 arc(f,r,c,sens){const e=this.pris(this.ar);Object.assign(e,{t:0,d:.2,r,f,sens,a:f.vise});e.q.material.color.set(c);e.q.visible=true}
 lum(x,y,c,f=60){let b=this.li[0];for(const e of this.li)if(e.l.intensity<b.l.intensity)b=e;b.l.color.set(c);b.l.intensity=f;b.l.position.set(x,y,1.8)}
 mot(t,x,y,c='#ffd21f',e=1){let m=this.mots.get(t);if(!m){const s=etiquette(t,c,1);s.material.fog=false;s.material.depthTest=false;s.renderOrder=9;this.M.scene.add(s);m={s,l:s.scale.x,t:9};this.mots.set(t,m)}m.t=0;m.e=e;m.x=x;m.y=y+.7;m.a=(Math.random()-.5)*.5;m.s.visible=true}
 maj(dt){for(const e of this.on)if(e.t<e.d){e.t+=dt;const u=Math.min(1,e.t/e.d);e.q.scale.setScalar(.2+e.r*(1-(1-u)**3));e.q.material.opacity=(1-u)*.8;e.q.visible=u<1}
  for(const e of this.ar)if(e.t<e.d){e.t+=dt;const u=Math.min(1,e.t/e.d),k=e.f.corps;e.q.position.set(k.x[1],k.y[1],.22);e.q.scale.set(e.r*1.15,e.r*1.15*e.sens,1);e.q.rotation.z=e.a-(u-.5)*1.1*e.sens;e.q.material.opacity=(1-u)*.62;e.q.visible=u<1}
  for(const e of this.li)e.l.intensity*=Math.exp(-9*dt);
  for(const m of this.mots.values())if(m.t<1){m.t+=dt*1.35;const u=Math.min(1,m.t),k=(u<.18?.4+u/.18*.95:1.35-Math.min(.3,(u-.18)*1.3))*m.e;m.s.scale.set(m.l*k,k,1);m.s.position.set(m.x,m.y+u*.7,1.4);m.s.material.rotation=m.a;m.s.material.opacity=u>.65?1-(u-.65)/.35:1;m.s.visible=u<1}}
}
// ---------- Tableau des joueurs ----------
export let BUT=7;export const metBut=n=>{BUT=n};
export class Tableau{
 constructor(M,F,moi){css();this.M=M;M.hud.classList.add('bat-h');const z=this.z=M.el('div','bat-haut');z.dataset.n=F.length;this.l=F.map(f=>{const d=document.createElement('div');d.className='bat-j'+(f===moi?' moi':'');d.style.setProperty('--c',f.coul);const i=new Image();i.src='img/'+(STYLE[f.h]?f.h:'resop')+'.webp';i.alt='';const p=document.createElement('b');p.textContent='0';const n=document.createElement('span');n.textContent=f===moi?'TOI':f.n;const v=document.createElement('i'),u=document.createElement('u');v.append(u);const s=document.createElement('em');for(let k=0;k<BUT;k++)s.append(document.createElement('s'));d.append(i,p,n,v,s);z.append(d);return{d,p,u,s,pv:-1,pt:0,mo:null}});
  this.arme=M.el('div','bat-arme');this.fl=F.map(f=>{const e=M.el('div','bat-fleche');e.style.setProperty('--c',f.coul);return e});this.nb=[];for(let i=0;i<10;i++){const e=M.el('div','bat-nb');this.nb.push({e,t:9})}this.k=0}
 maj(F,pts){F.forEach((f,i)=>{const l=this.l[i],pv=f.vivant?Math.ceil(f.pv):0;if(l.pv!==pv){l.pv=pv;l.u.style.width=pv+'%';l.u.style.background=pv>55?'#5ee86a':pv>25?'#ffce2e':'#ff4a3a'}const mo=f.parti?2:f.vivant?0:1;if(l.mo!==mo){l.mo=mo;l.d.classList.toggle('mort',mo>0);l.d.classList.toggle('parti',mo===2)}if(l.pt!==pts[i]){l.pt=pts[i];l.p.textContent=pts[i];[...l.s.children].forEach((e,k)=>e.classList.toggle('on',k<pts[i]));l.d.classList.remove('gagne');void l.d.offsetWidth;l.d.classList.add('gagne')}})}
 munitions(f,A){const t=!f||!f.vivant?'':f.arme?A.nom+(f.mun>0?' × '+f.mun:' : lance-la !'):'';if(t!==this.txt){this.txt=t;this.arme.textContent=t;this.arme.style.display=t?'':'none';if(t)this.arme.style.setProperty('--c',A.c)}}
 nombre(x,y,v,c='#fff'){const b=this.nb[this.k++%10];b.x=x;b.y=y;b.t=0;b.vx=(Math.random()-.5)*2;b.e.textContent=v;b.e.style.color=c;b.e.style.fontSize=borne(20+v*.55,20,44)+'px'}
 dessine(dt,F,moi,cam){const v=this.v||(this.v=new THREE.Vector3());for(const b of this.nb)if(b.t<1){b.t+=dt*1.3;b.y+=dt*(3.2-b.t*4);b.x+=b.vx*dt;const p=this.M.ecran(v.set(b.x,b.y,.6));if(b.t>=1||!p){b.e.style.opacity=0;continue}b.e.style.opacity=b.t>.6?(1-b.t)/.4:1;b.e.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%) scale(${b.t<.12?1.7-b.t*5.5:1})`}
  const w=this.M.w,h=this.M.h;F.forEach((f,i)=>{const e=this.fl[i];let o=false;if(f.vivant&&!f.parti){const p=this.M.ecran(v.set(f.c.x,f.c.y+.9,0));if(p&&(p.x<-6||p.x>w+6||p.y<-6||p.y>h+6)){o=true;const x=borne(p.x,24,w-24),y=borne(p.y,96,h-150);e.style.transform=`translate(${x|0}px,${y|0}px) translate(-50%,-50%) rotate(${Math.atan2(p.y-y,p.x-x)}rad)`}}if(e.vu!==o){e.vu=o;e.style.display=o?'':'none'}})}
}
function css(){if(document.getElementById('bat-css'))return;const s=document.createElement('style');s.id='bat-css';s.textContent=`
.bat-haut{position:absolute;top:8px;left:50%;transform:translateX(-50%);display:flex;gap:8px;max-width:calc(100% - 12px);justify-content:center}
.bat-j{position:relative;display:grid;grid-template-columns:36px auto 1fr;grid-template-rows:20px 9px 9px;column-gap:6px;align-items:center;width:158px;padding:4px 8px 5px 4px;background:#0b1626e0;border:3px solid #111;border-radius:12px;box-shadow:inset 0 0 0 2px var(--c)}
.bat-j img{grid-row:1/4;width:36px;height:36px;object-fit:contain;border-radius:8px;background:var(--c)}.bat-j b{grid-row:1/2;grid-column:2;font:900 22px/20px Impact,"Arial Black",sans-serif;color:#ffd21f;-webkit-text-stroke:3px #111;paint-order:stroke fill}
.bat-j span{font-size:12px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.bat-j i{grid-column:2/4;height:7px;background:#33405a;border-radius:4px;overflow:hidden}.bat-j u{display:block;height:100%;width:100%;transition:width .18s}
.bat-j em{grid-column:2/4;display:flex;gap:3px}.bat-j s{flex:1;height:5px;border-radius:3px;background:#33405a}.bat-j s.on{background:#ffd21f}
.bat-j.mort img{filter:grayscale(1) brightness(.6)}.bat-j.mort{opacity:.72}.bat-j.parti{opacity:.35}.bat-j.gagne{animation:batg .6s}@keyframes batg{30%{transform:scale(1.16)}}
.bat-arme{position:absolute;top:70px;left:50%;transform:translateX(-50%);background:var(--c,#fff);color:#141a24;border:3px solid #111;border-radius:14px;padding:3px 13px;font-size:15px;white-space:nowrap}
.bat-nb{position:absolute;left:0;top:0;opacity:0;font:900 26px Impact,"Arial Black",sans-serif;-webkit-text-stroke:6px #111;paint-order:stroke fill;will-change:transform}
.bat-fleche{position:absolute;left:0;top:0;width:0;height:0;border:13px solid transparent;border-left:22px solid var(--c);border-right:0;filter:drop-shadow(0 0 2px #000) drop-shadow(0 0 2px #000);display:none}
.bat-aide{position:absolute;left:50%;top:58%;transform:translate(-50%,-50%);background:#0b1626e0;border:3px solid #111;border-radius:16px;padding:9px 18px;font-size:clamp(14px,2.5vmin,18px);line-height:1.6;text-align:center;white-space:nowrap;transition:opacity .4s}.bat-aide b{color:#ffd21f}
.bat-volet{position:absolute;inset:-2px;transform:translateX(-101%);background:linear-gradient(90deg,transparent,var(--c,#ffd21f) 9% 91%,transparent)}
.bat-h .fil3d{top:72px}.bat-h .annonce3d{top:33%}.bat-h .annonce3d b{font-size:clamp(32px,8.4vmin,80px)}
@media(max-width:700px){.bat-haut{gap:4px;width:calc(100% - 10px);top:5px}.bat-j{flex:1 1 0;max-width:150px;min-width:0;width:auto;grid-template-columns:26px auto 1fr;column-gap:4px;padding:3px 5px 4px 3px;border-width:2px}.bat-j img{width:26px;height:26px}.bat-j span{font-size:10.5px}.bat-j b{font-size:19px}.bat-haut[data-n="4"] img{display:none}.bat-haut[data-n="4"] .bat-j{grid-template-columns:0 auto 1fr;column-gap:3px}.bat-arme{top:62px;font-size:14px}.bat-h .fil3d{top:96px}.bat-h .fil3d p{font-size:12px}}
@media(max-height:460px){.bat-haut{top:4px;gap:5px}.bat-j{width:128px;grid-template-rows:17px 7px 0;padding:2px 6px 3px 3px;grid-template-columns:26px auto 1fr;column-gap:5px}.bat-j img{width:26px;height:26px}.bat-j em{display:none}.bat-j b{font-size:17px;line-height:17px}.bat-j span{font-size:11px}.bat-arme{top:42px;font-size:13px;padding:1px 10px}.bat-h .fil3d{top:44px}.bat-h .fil3d p{font-size:12px}.bat-aide{top:62%;line-height:1.4;padding:6px 14px}}
@media(prefers-reduced-motion:reduce){.bat-j.gagne{animation:none}}`;document.head.append(s)}
// ---------- Caméra ----------
export class Camera{
 constructor(M){this.M=M;this.x=0;this.y=2;this.d=24;this.z=0;this.t=0}
 /** F bonshommes à cadrer, cadre de l'arène, zoom {x,y} ou null */
 maj(dt,F,moi,ca,vue,zoom){this.t+=dt;const M=this.M,a=M.w/M.h||1,T=Math.tan(21*Math.PI/180);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const f of F){x0=Math.min(x0,f.c.x);x1=Math.max(x1,f.c.x);y0=Math.min(y0,f.c.y);y1=Math.max(y1,f.c.y+1.7)}if(vue||x0>x1){x0=ca.x0+2;x1=ca.x1-2;y0=ca.y0+1.5;y1=ca.y1-3}
  let hh=Math.max((x1-x0+5.5)/2/a,(y1-y0+4.4)/2),mx=a<.8?9.6:a<1.3?9:8.6;hh=borne(hh,a<.8?6.6:4.7,mx);let x=(x0+x1)/2,y=(y0+y1)/2+.35;if(moi&&moi.vivant){const k=hh*a-1.8,l=hh-2.4;x=borne(x,moi.c.x-k,moi.c.x+k);y=borne(y,moi.c.y+.9-l,moi.c.y+.9+l)}let v=3.2;if(zoom){x=zoom.x;y=zoom.y+.4;hh=a<.8?5.2:3.7;v=5}
  const bx=Math.max(0,ca.x1+2.5-hh*a);x=borne(x,-bx,bx);y=borne(y,ca.y0+hh*.55-1,ca.y1);this.x=lisse(this.x,x,v,dt);this.y=lisse(this.y,y,v,dt);this.d=lisse(this.d,hh/T,zoom?4.2:2.4,dt);const s=calme()?0:1;M.cam.position.set(this.x*.9+Math.sin(this.t*.35)*.5*s,this.y+this.d*.1,this.d);M.cam.lookAt(this.x,this.y,0)}
 pose(x,y,hh){this.x=x;this.y=y;this.d=hh/Math.tan(21*Math.PI/180)}
}
