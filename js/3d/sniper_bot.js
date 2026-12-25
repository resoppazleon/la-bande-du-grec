// Arène Sniper : les robots. Mêmes règles que le joueur (mêmes armes, même dispersion) : ils voient, entendent, hésitent et ratent.
import {THREE,borne,angle,melange} from './moteur.js';
import {Chemins} from './monde.js';
import {ARMES} from './sniper_armes.js';
/** réaction (s), erreur de visée (rad), vitesse de regard, part de têtes, ouïe (m), champ de vision (rad), envie d'attaquer, s'arrête pour tirer */
const NIV=[{rea:.95,err:.068,vit:4,tete:.02,ouie:13,vue:1.7,agr:.5,arret:.4},{rea:.62,err:.039,vit:6.2,tete:.1,ouie:19,vue:2,agr:.6,arret:.6},{rea:.4,err:.023,vit:9,tete:.25,ouie:25,vue:2.3,agr:.68,arret:.75},{rea:.25,err:.014,vit:13,tete:.42,ouie:31,vue:2.6,agr:.75,arret:.85}];
const V=(x,y,z)=>new THREE.Vector3(x,y,z),h=Math.random,gauss=()=>(h()+h()+h()-1.5)*1.15;
/** grille des chemins (nettoyée des endroits où on ne peut pas aller) et bons coins pour tenir un angle */
export function terrain(m,depart){
 const c=new Chemins(m,{x0:-19,x1:19,z0:-31,z1:31,pas:1,r:.36,h:1.6,y:0,plafond:3.4,saut:.93}),n=c.s.length,vu=new Uint8Array(n),p=[c.proche(depart[0],depart[1])];vu[p[0]]=1;
 while(p.length){const q=p.pop(),x=q%c.w,y=q/c.w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=c.w||Y>=c.l)continue;const k=Y*c.w+X;if(vu[k]||isNaN(c.s[k])||Math.abs(c.s[k]-c.s[q])>c.o.saut)continue;vu[k]=1;p.push(k)}}
 const lieux=[];for(let i=0;i<n;i++){if(!vu[i])c.s[i]=NaN;else lieux.push({x:c.o.x0+i%c.w,y:c.s[i],z:c.o.z0+(i/c.w|0)})}
 const coins=[],d=V();for(let k=0;k<c.l;k+=2)for(let i=(k>>1)%2;i<c.w;i+=2){const y=c.s[k*c.w+i];if(isNaN(y))continue;const x=c.o.x0+i,z=c.o.z0+k;let abri=0;const o=V(x,y+.9,z);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const r=m.rayon(o,d.set(a,0,b),1.3);if(r)abri++}if(!abri)continue;o.y=y+1.5;for(let a=0;a<16;a++){const w=a*Math.PI/8;d.set(-Math.sin(w),0,-Math.cos(w));const r=m.rayon(o,d,60),l=r?r.d:60;if(l>13)coins.push({x,y,z,a:w,l})}}
 return{c,coins,lieux}}
/** K : {ennemis(j) liste des adversaires, oeil(j,v), brume(a,b)} */
export function creeBot(j,niv,T,m,K){
 const N=NIV[borne(niv,0,3)],{c:ch,coins}=T,B={};let adv=null,vuT=0,perdu=9,mem=null,but=null,route=[],ri=0,tReg=0,errX=0,errY=0,tErr=0,tete=false,lat=1,tLat=0,tVue=h()*.1,voit=false,bloq=0,der=V(),tir=0,engage=0,alerte=0,tAcc=0,rafale=0;
 const oeil=V(),cib=V(),pp=V();
 const va=(x,z,plus)=>{route=ch.trouve(j.p.x,j.p.z,x,z);ri=route.length>1?1:0;but={x,z,t:0,...plus};return route.length>0};
 const ailleurs=()=>{ // chasse un adversaire au hasard, ou va tenir un angle pas trop loin
  if(h()<N.agr){const L=K.ennemis(j).filter(e=>e.vivant);if(L.length){L.sort((a,b)=>a.p.distanceTo(j.p)-b.p.distanceTo(j.p));const e=L[Math.min(L.length-1,h()*h()*L.length|0)];const x=borne(e.p.x+gauss()*7,-18,18),z=borne(e.p.z+gauss()*7,-30,30);if(va(x,z,{genre:'chasse',dur:.4+h()*.8}))return}}
  let b=null,bs=-1;for(let i=0;i<8;i++){const c=coins[h()*coins.length|0];if(!c)break;const d=Math.hypot(c.x-j.p.x,c.z-j.p.z),s=c.l*.4-Math.abs(d-13)*.7+h()*14;if(s>bs){bs=s;b=c}}if(b)va(b.x,b.z,{genre:'angle',a:b.a,dur:1.2+h()*3})};
 B.nait=()=>{adv=null;voit=false;vuT=0;perdu=9;mem=null;but=null;route=[];tir=0;engage=0;alerte=0;tete=false;const r=h();j.pref=r<.36?1:r<.62?2:3;j.arme=j.pref;ailleurs()};
 B.bruit=(p,portee,fort)=>{const d=j.p.distanceTo(p);if(d>Math.min(portee,fort?90:N.ouie*(portee/22)))return;const e=1+d*(.22-niv*.045);if(voit||mem&&mem.t<1&&!fort)return;mem={x:borne(p.x+gauss()*e,-18,18),z:borne(p.z+gauss()*e,-30,30),t:0,son:1};if(d<26)alerte=.5+h()*.7;if(but&&d<30&&h()<.22)va(mem.x,mem.z,{genre:'bruit',dur:.8})};
 B.touche=p=>{mem={x:p.x+gauss()*2,z:p.z+gauss()*2,t:0};alerte=1.4;if(j.cd[2]<=0&&h()<.2+niv*.15)B.ruee=1;else if(j.cd[0]<=0&&h()<.15+niv*.1)B.mur=1};
 B.pense=(dt,Z)=>{const c={x:0,y:0,a:j.a,i:j.i,tir:0,vise:0,acc:0,cours:0,saut:0,rech:0,arme:null,g:-1};if(!j.vivant)return c;K.oeil(j,oeil);
  // --- perception, 10 fois par seconde : l'ennemi visible le plus gênant
  tVue-=dt;if(tVue<=0){tVue=.1;const L=[];for(const e of K.ennemis(j)){if(!e.vivant)continue;const x=e.p.x-j.p.x,z=e.p.z-j.p.z,l=Math.hypot(x,z),a=Math.abs(angle(j.a,Math.atan2(-x,-z)));if(a>N.vue/2&&l>4)continue;L.push([l+a*9-(e===adv?7:0)+(e.prot>0?30:0),e])}L.sort((a,b)=>a[0]-b[0]);let b=null;for(const[,e]of L){K.oeil(e,cib);for(const q of[0,-.75]){pp.set(cib.x,cib.y+q*(1-e.acc*.4),cib.z);if(!K.brume(oeil,pp)&&m.voit(oeil,pp)){b=e;break}}if(b)break}voit=!!b;if(b&&b!==adv){adv=b;vuT=Math.min(vuT,N.rea*.4);engage=0;tete=h()<N.tete}}
  if(adv&&!adv.vivant){adv=null;voit=false;vuT=0;mem=null;engage=0;but=null}
  if(voit){vuT+=dt;perdu=0;mem={x:adv.p.x,z:adv.p.z,t:0}}else{perdu+=dt;if(perdu>.35)vuT=Math.max(0,vuT-dt*1.5);if(mem&&(mem.t+=dt)>6)mem=null}
  const A=ARMES[j.arme],dist=adv?Math.hypot(adv.p.x-j.p.x,adv.p.z-j.p.z):99,combat=!!adv&&(voit&&vuT>N.rea*.45||perdu<.5&&vuT>N.rea);alerte-=dt;
  // --- arme et rechargement
  if(j.arme!==j.pref&&(j.mun[j.pref]>0||!combat))c.arme=j.pref;else if(combat&&j.arme===j.pref&&j.mun[j.pref]===0&&dist<18)c.arme=0;if(!combat&&perdu>1&&j.mun[j.arme]<A.char*.6)c.rech=1;
  // --- regard voulu
  let wa=j.a,wi=0,vit=N.vit;
  if(combat){engage+=dt;tErr-=dt;if(tErr<=0){tErr=.3+h()*.35;const k=N.err*melange(1,.45,borne(engage/2.4,0,1))*(1+Math.hypot(adv.v.x,adv.v.z)*.11);errX=gauss()*k;errY=gauss()*k*.7}
   K.oeil(adv,cib);cib.y+=tete?-.04:-.55*(1-adv.acc*.45);const x=cib.x-oeil.x,z=cib.z-oeil.z;wa=Math.atan2(-x,-z)+errX;wi=Math.atan2(cib.y-oeil.y,Math.hypot(x,z))+errY}
  else{if(perdu>.8)engage=0;if(mem&&(alerte>0||mem.t<1.8)){wa=Math.atan2(-(mem.x-j.p.x),-(mem.z-j.p.z));vit*=.7}else if(but&&but.ici&&but.a!==undefined){tReg-=dt;if(tReg<=0){tReg=.7+h()*1.2;but.o=(h()-.5)*.6}wa=but.a+(but.o||0);vit*=.4}else if(route[ri]){const p=route[Math.min(route.length-1,ri+2)];wa=Math.atan2(-(p[0]-j.p.x),-(p[1]-j.p.z));vit*=.75}}
  const da=angle(j.a,wa),di=wi-j.i,mx=vit*.55*dt+.0004;c.a=j.a+borne(da*Math.min(1,vit*dt),-mx,mx);c.i=borne(j.i+borne(di*Math.min(1,vit*dt),-mx,mx),-1.3,1.3);
  // --- objectif
  if(!but)ailleurs();if(but){but.t+=dt;if(but.ici){but.dur-=dt;if(but.dur<=0&&!combat){if(mem&&h()<N.agr)va(mem.x,mem.z,{genre:'bruit',dur:.5});else ailleurs()}}else if(!route[ri])but.ici=true;else if(but.t>14)but=null}
  // --- déplacement
  let mvx=0,mvz=0;
  if(combat){tLat-=dt;if(tLat<=0){tLat=.35+h()*.7;lat=h()<.5?-1:1;if(h()<.12)lat=0;tAcc=h()<.08+niv*.06?.5+h()*.8:0;if(niv>1&&h()<.12)c.saut=1}const pret=j.tT<.22&&j.rech<=0,s=A.lunette&&pret&&dist>9&&h()<N.arret?0:lat,fx=-Math.sin(j.a),fz=-Math.cos(j.a);mvx=-fz*s;mvz=fx*s;if(!A.lunette&&dist>9){mvx+=fx*.8;mvz+=fz*.8}else if(A.lunette&&dist<7){mvx-=fx*.6;mvz-=fz*.6}tAcc-=dt;if(tAcc>0&&pret)c.acc=1;if((mvx||mvz)&&!m.libre(j.p.x+mvx*.8,j.p.y,j.p.z+mvz*.8,.3,1.5))lat=-lat}
  else if(but&&!but.ici&&route[ri]){const p=route[ri],x=p[0]-j.p.x,z=p[1]-j.p.z,l=Math.hypot(x,z);if(l<.6)ri++;else{mvx=x/l;mvz=z/l}c.cours=route.length-ri>3&&Math.abs(da)<.7&&!(mem&&mem.t<1.5&&Math.hypot(mem.x-j.p.x,mem.z-j.p.z)<11);bloq+=dt;if(bloq>.6){if(der.distanceTo(j.p)<.4){c.saut=1;lat=-lat;if(h()<.45)but=null}der.copy(j.p);bloq=0}if(niv>0&&j.cd[2]<=0&&route.length-ri>9&&h()<.006)c.g=2;if(niv>1&&j.cd[1]<=0&&route.length>14&&ri===6&&h()<.02)c.g=1}
  else if(but&&but.ici&&but.genre==='angle'&&niv>0&&but.dur>1&&(but.x*7|0)%3===0)c.acc=1;
  if(mvx||mvz){const s=Math.sin(j.a),k=Math.cos(j.a);c.x=mvx*k-mvz*s;c.y=-mvx*s-mvz*k}
  // --- lunette et tir
  c.vise=combat&&dist>7||A.lunette&&(but&&but.ici&&!mvx&&!mvz&&alerte<=0||mem&&mem.t<1&&!mvx)?1:0;
  if(combat&&voit&&vuT>N.rea&&j.rech<=0){if(A.auto){rafale-=dt;if(Math.abs(angle(c.a,wa))<.05+1/Math.max(5,dist)*.12&&dist<34){if(rafale>0)c.tir=1;else if(rafale<-.12-h()*(.5-niv*.12))rafale=.25+h()*.55}}
   else{const s=Math.abs(angle(c.a,wa))<.02+N.err*.5+1.2/Math.max(6,dist)*.05&&Math.abs(c.i-wi)<.03,stable=j.disp<.02+(3-niv)*.012||dist<6;tir-=dt;if(s&&(stable||h()<.01)&&(!A.lunette||j.vise>.85||dist<6)&&tir<=0){c.tir=1;tir=.06+h()*(.42-niv*.1)}}}else tir=Math.max(tir,.05);
  if(B.mur){B.mur=0;c.g=0}if(B.ruee){B.ruee=0;c.g=2}
  return c};
 return B}
