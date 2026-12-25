// Duel Sniper : l'adversaire robot. Il joue avec les mêmes règles que le joueur (mêmes armes, même dispersion) : il voit, entend, hésite et rate.
import {THREE,borne,angle,melange} from './moteur.js';
import {Chemins} from './monde.js';
import {ARMES} from './sniper_armes.js';
import {LX,LZ} from './sniper_cartes.js';
/** réaction (s), erreur de visée (rad), vitesse de regard, part de têtes, ouïe (m), champ de vision (rad), envie d'attaquer */
const NIV=[{rea:.95,err:.056,vit:4.2,tete:.05,ouie:13,vue:1.75,agr:.35,arret:.4},{rea:.6,err:.03,vit:6.5,tete:.15,ouie:19,vue:2.05,agr:.5,arret:.75},{rea:.38,err:.0175,vit:9.5,tete:.32,ouie:25,vue:2.3,agr:.55,arret:.95},{rea:.24,err:.0105,vit:13,tete:.48,ouie:31,vue:2.6,agr:.6,arret:1}];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
/** grille des chemins (nettoyée des endroits où on ne peut pas aller) et bons coins pour tenir un angle */
export function terrain(m,depart){
 const c=new Chemins(m,{x0:-19,x1:19,z0:-31,z1:31,pas:1,r:.36,h:1.6,y:0,plafond:3.4,saut:.93}),n=c.s.length,vu=new Uint8Array(n),p=[c.proche(depart[0],depart[1])];vu[p[0]]=1;
 while(p.length){const q=p.pop(),x=q%c.w,y=q/c.w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=c.w||Y>=c.l)continue;const k=Y*c.w+X;if(vu[k]||isNaN(c.s[k])||Math.abs(c.s[k]-c.s[q])>c.o.saut)continue;vu[k]=1;p.push(k)}}
 for(let i=0;i<n;i++)if(!vu[i])c.s[i]=NaN;
 const coins=[],d=V();for(let k=0;k<c.l;k+=2)for(let i=(k>>1)%2;i<c.w;i+=2){const y=c.s[k*c.w+i];if(isNaN(y))continue;const x=c.o.x0+i,z=c.o.z0+k;if(Math.abs(z)>27)continue;let abri=0;const o=V(x,y+.9,z);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const r=m.rayon(o,d.set(a,0,b),1.3);if(r)abri++}if(!abri)continue;o.y=y+1.5;for(let a=0;a<16;a++){const w=a*Math.PI/8;d.set(-Math.sin(w),0,-Math.cos(w));const r=m.rayon(o,d,60),l=r?r.d:60;if(l>15)coins.push({x,y,z,a:w,l})}}
 return{c,coins}}
export function creeBot(j,adv,niv,T,m,K){
 const N=NIV[borne(niv,0,3)],{c:ch,coins}=T,B={};let vuT=0,perdu=9,mem=null,but=null,route=[],ri=0,tReg=0,errX=0,errY=0,tErr=0,tete=false,lat=1,tLat=0,tVue=0,voit=false,bloq=0,der=V(),tir=0,engage=0,alerte=0,camp=0,tAcc=0,balade=0;
 const h=()=>Math.random(),gauss=()=>(h()+h()+h()-1.5)*1.15,oeil=V(),cib=V();
 const va=(x,z,plus)=>{route=ch.trouve(j.p.x,j.p.z,x,z);ri=route.length>1?1:0;but={x,z,t:0,...plus};return route.length>0};
 const coin=()=>{const s=camp?1:-1;let L=coins.filter(c=>{const q=-Math.cos(c.a);return q*s>.35&&c.z*-s<20&&c.z*-s>-8});if(h()<N.agr)L=L.filter(c=>c.z*-s<9);if(!L.length)L=coins;let b=null,bs=-1;for(let i=0;i<7;i++){const c=L[h()*L.length|0];if(!c)break;const s2=c.l*.5-Math.abs(Math.hypot(c.x-j.p.x,c.z-j.p.z)-12)*.6+h()*14;if(s2>bs){bs=s2;b=c}}if(b)va(b.x,b.z,{genre:'angle',a:b.a,dur:3+h()*5})};
 B.manche=c=>{camp=c;vuT=0;perdu=9;mem=null;but=null;route=[];tir=0;engage=0;alerte=0;tete=false;balade=0;coin()};
 /** achats du robot. renvoie la liste des articles voulus */
 B.achats=a=>{const l=[];if(!j.arme2){if(a>=ARMES[2].prix+(niv>1?600:0)&&h()<.8)l.push(1),a-=ARMES[2].prix;else if(a>=ARMES[1].prix)l.push(0),a-=ARMES[1].prix}else if(j.arme2===1&&a>=5200)l.push(1),a-=ARMES[2].prix;if(a>=600&&h()<.45+niv*.17)l.push(2),a-=600;if(niv>0)for(const g of[3,4,5].sort(()=>h()-.5))if(h()<.5&&a>=400){l.push(g);a-=400}return l};
 B.bruit=(p,portee,fort)=>{const d=j.p.distanceTo(p);if(d>Math.min(portee,fort?90:N.ouie*(portee/22)))return;const e=1+d*(.22-niv*.045);mem={x:borne(p.x+gauss()*e,-18,18),z:borne(p.z+gauss()*e,-30,30),t:0,son:1};if(!voit){alerte=.6+h()*.8;if(but&&but.genre==='angle'&&(!but.ici||h()<N.agr*.6)&&h()<.5)va(mem.x,mem.z,{genre:'bruit',dur:2})}};
 B.touche=p=>{mem={x:p.x+gauss()*2,z:p.z+gauss()*2,t:0};alerte=1.5;if(j.gad[2]>0&&h()<.3+niv*.15)B.ruee=1;else if(j.gad[0]>0&&h()<.5)B.mur=1};
 B.pense=(dt,phase,Z)=>{const c={x:0,y:0,a:j.a,i:j.i,tir:0,vise:0,acc:0,marche:0,saut:0,rech:0,arme:null,g:-1};if(phase<2||!j.vivant)return c;
  K.oeil(j,oeil);
  // --- perception (10 fois par seconde)
  tVue-=dt;if(tVue<=0){tVue=.1;voit=false;if(adv.vivant){K.oeil(adv,cib);const d=cib.clone().sub(oeil),l=d.length(),a=Math.atan2(-d.x,-d.z),e=Math.abs(angle(j.a,a));if(e<N.vue/2||l<4)for(const q of[0,-.75]){const p=cib.clone();p.y+=q*(1-adv.acc*.4);if(!K.brume(oeil,p)&&m.voit(oeil,p)){voit=true;break}}}}
  if(voit){vuT+=dt;perdu=0;mem={x:adv.p.x,z:adv.p.z,t:0}}else{perdu+=dt;if(perdu>.35)vuT=Math.max(0,vuT-dt*1.5);if(mem){mem.t+=dt;if(mem.t>7)mem=null}}
  const A=ARMES[j.arme],dist=Math.hypot(adv.p.x-j.p.x,adv.p.z-j.p.z),combat=voit&&vuT>N.rea*.45||perdu<.5&&vuT>N.rea;alerte-=dt;balade-=dt;
  // --- arme et rechargement
  if(j.arme2&&j.arme!==j.arme2&&(j.mun[j.arme2]>0||!combat))c.arme=j.arme2;else if(combat&&j.arme2&&j.mun[j.arme2]===0&&dist<16)c.arme=0;if(!combat&&perdu>1.2&&j.mun[j.arme]<A.char*.6)c.rech=1;
  // --- regard voulu
  let wa=j.a,wi=0,vit=N.vit;
  if(combat){engage+=dt;tErr-=dt;if(tErr<=0){tErr=.35+h()*.35;const k=N.err*melange(1,.42,borne(engage/2.6,0,1))*(1+Math.hypot(adv.v.x,adv.v.z)*.09);errX=gauss()*k;errY=gauss()*k*.7}
   K.oeil(adv,cib);cib.y+=tete?-.04:-.55*(1-adv.acc*.45);const x=cib.x-oeil.x,z=cib.z-oeil.z;wa=Math.atan2(-x,-z)+errX;wi=Math.atan2(cib.y-oeil.y,Math.hypot(x,z))+errY}
  else{if(perdu>.8)engage=0;tete=h()<N.tete;if(mem&&(alerte>0||mem.t<2.6)){wa=Math.atan2(-(mem.x-j.p.x),-(mem.z-j.p.z));vit*=.7}else if(but&&but.ici&&but.a!==undefined){tReg-=dt;if(tReg<=0){tReg=.8+h()*1.4;but.o=(h()-.5)*.55}wa=but.a+(but.o||0);vit*=.35}else if(route[ri]){const p=route[Math.min(route.length-1,ri+3)];wa=Math.atan2(-(p[0]-j.p.x),-(p[1]-j.p.z));vit*=.5}}
  const da=angle(j.a,wa),di=wi-j.i,mx=vit*.55*dt+.0004;c.a=j.a+borne(da*Math.min(1,vit*dt),-mx,mx);c.i=borne(j.i+borne(di*Math.min(1,vit*dt),-mx,mx),-1.3,1.3);
  // --- objectif
  if(phase===3&&Z&&(!but||but.genre!=='zone'||balade<0)){const r=Z.r*.6*Math.sqrt(h()),a=h()*6.283;balade=2.5+h()*3;va(Math.cos(a)*r,Math.sin(a)*r,{genre:'zone',dur:9,a:Math.atan2(j.p.x-adv.p.x,j.p.z-adv.p.z)})}
  if(!but)coin();if(but){but.t+=dt;if(but.ici){but.dur-=dt;if(but.dur<=0&&!combat){if(but.genre==='angle'&&mem&&h()<N.agr)va(mem.x,mem.z,{genre:'bruit',dur:1.5});else coin()}}else if(!route[ri]){but.ici=true}}
  // --- déplacement
  let mvx=0,mvz=0;
  if(combat){tLat-=dt;if(tLat<=0){tLat=.35+h()*.7;lat=h()<.5?-1:1;if(h()<.15)lat=0;tAcc=h()<.1+niv*.07?.6+h():0}const pret=j.tT<.22&&j.rech<=0;const s=pret&&h()<N.arret?0:lat;const fx=-Math.sin(j.a),fz=-Math.cos(j.a);mvx=-fz*s;mvz=fx*s;if(j.arme===0&&dist>12){mvx+=fx*.6;mvz+=fz*.6}tAcc-=dt;if(tAcc>0&&pret)c.acc=1;if(!pret&&A.lunette&&route[ri]&&h()<.02&&!m.libre(j.p.x+mvx*.8,j.p.y,j.p.z+mvz*.8,.3,1.5))lat=-lat}
  else if(but&&!but.ici&&route[ri]){const p=route[ri],x=p[0]-j.p.x,z=p[1]-j.p.z,l=Math.hypot(x,z);if(l<.55){ri++}else{mvx=x/l;mvz=z/l}const pres=mem&&mem.t<3&&Math.hypot(mem.x-j.p.x,mem.z-j.p.z)<15;if(pres&&niv>0)c.marche=1;bloq+=dt;if(bloq>.7){if(der.distanceTo(j.p)<.35){c.saut=1;lat=-lat;if(h()<.4)coin()}der.copy(j.p);bloq=0}if(niv>1&&j.gad[1]>0&&l<30&&route.length>12&&ri===6&&h()<.03)c.g=1}
  else if(but&&but.ici&&but.genre==='angle'&&niv>0&&but.dur>1&&(but.x*7|0)%3===0)c.acc=1;
  if(mvx||mvz){const s=Math.sin(j.a),k=Math.cos(j.a);c.x=mvx*k-mvz*s;c.y=-mvx*s-mvz*k}
  // --- lunette et tir
  c.vise=A.lunette&&(combat&&dist>7||but&&but.ici&&!mvx&&!mvz&&alerte<=0||mem&&mem.t<1.2&&!mvx)?1:0;
  if(combat&&voit&&vuT>N.rea&&j.rech<=0){const s=Math.abs(angle(c.a,wa))<.02+N.err*.5+1.2/Math.max(6,dist)*.05&&Math.abs(c.i-wi)<.03,stable=j.disp<.02+(3-niv)*.012||dist<6;tir-=dt;if(s&&(stable||h()<.01)&&(!A.lunette||j.vise>.85||dist<6)&&tir<=0){c.tir=1;tir=.05+h()*(.32-niv*.08)}}else tir=Math.max(tir,.05);
  if(B.mur){B.mur=0;c.g=0}if(B.ruee){B.ruee=0;c.g=2}
  return c};
 return B}
