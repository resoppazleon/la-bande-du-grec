// Ranch des Bestioles, avec les potes : chacun amène sa bestiole vedette pour trois épreuves (étoiles, course, beauté).
import {THREE,Moteur,mat,etiquette,borne,lisse,angle} from './moteur.js';
import {Commandes} from './commandes.js';
import {Lisseur} from './monde.js';
import {Bete,horloge,libere} from './ranch_bete.js';
import {ile,nuages,jette,piste,lotHaies,lotFlaques,lotEtoiles} from './ranch_decor.js';
import {Outils,charge,h,nb} from './ranch_outils.js';
import {RARETES,espece,rarete,eclat,nom,nomHasard,graine,eclot,ecritGene,litGene,litBete,nouvelleBete} from './ranch_genes.js';
/** Les bestioles mises de côté par une ancienne sauvegarde sont simplement rendues à la ferme. */
export function reglePendants(S,change){let n=0;for(const b of S.B)if(b.v){delete b.v;n++}S.T=[];if(n)change();return{maj(){},stop(){}}}
const RAYON=15,LONG=130,DUREES=[7,40,7,48,7,24,6],NOMS=['CHASSE AUX ÉTOILES','','COURSE D\'OBSTACLES','','CONCOURS DE BEAUTÉ','',''],AIDES=['Attrape les étoiles avant les autres. La dorée vaut 3 !','','Saute les haies et les flaques. Juste avant : tu prends de l\'élan.','','Appuie quand le cercle touche l\'étoile.','',''];
const fini=v=>Number.isFinite(v);
export function creeLigne(R){
 const S=charge(R);reglePendants(S,()=>{});const M=new Moteur(R,{haut:'#3f97ee',horizon:'#cdeaff',bas:'#8fc6f2',brume:[60,170],portee:20,champ:50,loin:420,nuages:.6,ambiance:.95,soleil:[.5,.85,.42],soleilI:2.2,sol:'#8fae6a',bloom:.3});M.ouie=70;
 const cmd=new Commandes(R.zone,{regard:true,boutons:[{id:'agir',nom:'SAUT',touches:['Space','KeyE'],pad:[0],tactile:{d:24,b:40,t:92,gros:1}}]}),U=new Outils(R,M,cmd),V=(x,y,z)=>new THREE.Vector3(x,y,z),son=(n,v=.5,r=1,p=null)=>M.son(n,v,p,r);
 let mort=false,t=0,ph=-1,tp=0,retard=0,fin=false,envoi=0;
 // ---------- Décor ----------
 const pre=ile(5,[],RAYON);M.scene.add(pre.g,nuages(16,34,90));const joueurs=R.joueurs.slice(0,8),NB=Math.max(2,joueurs.length),rnd=R.rnd,TAG=rnd()*1e9|0;
 const course=piste(NB,LONG);course.visible=false;course.position.set(400,0,0);M.scene.add(course);const haies=[],flaques=[];{let z=16;while(z<LONG-9){(rnd()<.68?haies:flaques).push(z);z+=9+rnd()*6.5}}
 const lHaies=lotHaies(M.scene,haies.length*NB),lFl=lotFlaques(M.scene,Math.max(1,flaques.length*NB)),voie=i=>(i-(NB-1)/2)*1.8;const poseObs=(l,z,y)=>l.pose(z.flatMap(q=>Array.from({length:NB},(_,i)=>({x:400+voie(i),y,z:q,ry:0,e:1}))));
 const scene=new THREE.Group();{const b=new THREE.Mesh(new THREE.CylinderGeometry(7.6,8,.5,48),mat('#c24b7a')),c=new THREE.Mesh(new THREE.TorusGeometry(7.6,.13,8,60),mat('#ffd21f',{e:'#ffb000',ei:.8}));b.position.y=.1;c.position.y=.36;c.rotation.x=Math.PI/2;b.receiveShadow=true;scene.add(b,c);for(let i=0;i<9;i++){const a=(i/8-.5)*2.5,q=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),mat(['#ff5a7d','#ffd21f','#5cb8ff','#7be07a'][i%4],{r:.35}));q.position.set(Math.sin(a)*7.2,1.4+(i%2)*.8,-Math.cos(a)*6.4);q.castShadow=true;scene.add(q)}}scene.visible=false;scene.position.set(-400,0,0);M.scene.add(scene);
 // ---------- Étoiles : même liste chez tout le monde ----------
 const etoiles=Array.from({length:44},(_,i)=>{let x=0,z=0;for(let k=0;k<20;k++){const a=rnd()*6.283,r=2+rnd()*(RAYON-4.5);x=Math.sin(a)*r;z=Math.cos(a)*r;if(!pre.obst.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+.7))break}return{i,x,z,t:Math.floor(i/4)*3.5+rnd()*1.5,or:i%9===5,pris:null}}),lEt=lotEtoiles(M.scene),lOr=lotEtoiles(M.scene);
 // ---------- Bestioles ----------
 const mienne=S.V&&S.B.find(b=>b.u===S.V)||S.B.reduce((a,b)=>!a||eclat(b.g,b.n)>eclat(a.g,a.n)?b:a,null)||nouvelleBete(eclot(0,graine()),0,{m:nomHasard()});
 const L=new Map();
 function lisBete(o){if(!Array.isArray(o))return null;const g=litGene(o[0]);return g?litBete({g,n:o[1],m:o[2]}):null}
 joueurs.forEach((j,i)=>{const moi=j.id===R.moi&&!R.spect;L.set(j.id,{j,i,moi,b:moi?mienne:null,v:null,et:null,x:0,y:0,z:0,a:0,vit:0,vy:0,sol:true,l:new Lisseur(.16),pts:[0,0,0],tps:null,part:false,clef:'',elan:0,tombe:0})});
 const J=[...L.values()],moi=L.get(R.moi)&&!R.spect?L.get(R.moi):null;
 function habille(p){if(p.v||!p.b)return;p.v=new Bete(p.b.g);p.et=etiquette(nom(p.b.m)+' ('+p.j.n+')',p.moi?'#ffd21f':'#ffffff',.36);M.scene.add(p.v.groupe,p.et);place(p)}
 function place(p){const a=p.i/NB*6.283;if(ph<2){p.x=Math.sin(a)*4;p.z=Math.cos(a)*4;p.a=a}else if(ph<4){p.x=400+voie(p.i);p.z=0;p.a=0}else{const u=(p.i-(NB-1)/2);p.x=-400+u*Math.min(1.9,11/NB);p.z=-Math.abs(u)*.25;p.a=0}p.y=0;p.vy=0;p.vit=0;p.sol=true;p.l=new Lisseur(.16)}
 // ---------- Affichage ----------
 const tab=h('div.rch-lieu',{css:'min-width:150px'}),but=h('div.rch-but',{css:'top:10px;max-width:min(58vw,520px)'}),temps=h('div.rch-cpt',{css:'position:absolute;left:max(10px,env(safe-area-inset-left));top:8px;padding:0 14px;font-size:26px;height:44px'});U.z.append(tab,but,temps);
 let tabK='';function tableau(){const l=J.filter(p=>!p.part).map(p=>[p,p.pts[0]+p.pts[1]+p.pts[2]]).sort((a,b)=>b[1]-a[1]),k=l.map(q=>q[0].j.id+q[1]).join();if(k===tabK)return;tabK=k;tab.textContent='';for(const[p,v]of l)tab.append(h('div',{css:'display:flex;justify-content:space-between;gap:12px;'+(p.moi?'color:#ffd21f':'')},h('span',{},p.j.n),h('b',{},nb(v))))}
 function publie(){if(moi)R.publie({rb:[ecritGene(moi.b.g),moi.b.n,moi.b.m,TAG],rs:[...moi.pts.map(Math.round),TAG]});}
 function points(k,v){if(!moi)return;moi.pts[k]=Math.round(v);R.score(moi.pts[0]+moi.pts[1]+moi.pts[2]);publie();tableau()}
 // ---------- Beauté ----------
 const cercle=h('div',{css:'position:absolute;left:50%;top:62%;width:0;height:0;display:none'}),centre=h('i',{ic:'etoile',css:'position:absolute;width:74px;height:74px;left:-37px;top:-37px'}),anneau=h('span',{css:'position:absolute;border:7px solid #ffd21f;border-radius:50%;box-shadow:0 0 0 3px #111,inset 0 0 0 3px #111;width:92px;height:92px;left:-46px;top:-46px'});cercle.append(centre,anneau);U.z.append(cercle);const TEMPO=Array.from({length:10},(_,i)=>3+i*1.75-(i>5?(i-5)*.28:0));let bat=0,notes=0;
 const juge=(q)=>{const m=['Raté','Bien !','Parfait !'][q];notes+=[0,20,40][q];bat++;M.annonce(m,'',.45,['#ff8f87','#7be07a','#ffd21f'][q]);son(['bouchon','cloche','grelots'][q],.45);if(q&&moi){moi.v.joue(q>1?'pirouette':'hop',.65);M.part.jet(moi.x,1.3,moi.z,{n:q*12,c:['#ffd21f','#ff9fcb','#ffffff'],v:3.5,t:.8,s:.16});R.evt('pose',{q})}points(2,beaute()+notes)};
 const beaute=()=>moi?Math.round(100*rarete(moi.b.g)/6+(moi.b.g[11]?60:0)+borne(moi.b.n,1,30)*2):0;
 // ---------- Étapes ----------
 function etape(n){ph=n;tp=0;retard=0;pre.g.visible=n<2;course.visible=n===2||n===3;scene.visible=n>=4;lHaies.pose([]);lFl.pose([]);if(course.visible){poseObs(lHaies,haies,0);poseObs(lFl,flaques,.02)}lEt.pose([]);lOr.pose([]);if(n===0||n===2||n===4)J.forEach(place);cercle.style.display='none';but.style.display='';
  if(NOMS[n]){M.annonce(NOMS[n],AIDES[n],4.5);son('cloche',.5);but.textContent='Épreuve '+(n/2+1)+' sur 3'}
  if(n===1||n===3)M.annonce('C\'EST PARTI !','',.8,'#7be07a'),son('grelots',.5);if(n===5){bat=0;notes=0;points(2,beaute());cercle.style.display=moi?'':'none'}
  if(n===6){const l=J.filter(p=>!p.part).sort((a,b)=>somme(b)-somme(a));but.textContent='Le jury a voté !';if(l[0]&&l[0].v){M.annonce(nom(l[0].b.m).toUpperCase(),'La vedette de '+l[0].j.n+' remporte le trophée',4.5);M.part.jet(l[0].x,2,l[0].z,{n:90,c:['#ffd21f','#ff5a7d','#5cb8ff','#7be07a'],v:7,t:1.8,s:.2})}son('victoire',.6)}}
 const somme=p=>p.pts[0]+p.pts[1]+p.pts[2];
 function termine(){if(fin)return;fin=true;if(!moi){R.fin(0,'Belle rencontre !');return}const v=somme(moi),l=J.filter(p=>!p.part),rg=l.filter(p=>somme(p)>v).length+1,g=80+Math.round(v/2)+(rg===1&&l.length>1?150:0);S.p+=g;S.t=Date.now();R.sauve();R.fin(v,(rg===1?'Ta bestiole est la star du pré !':'Ta bestiole finit '+rg+'e sur '+l.length+'.')+' Tu rapportes '+g+' pièces au ranch.',{gagne:rg===1&&l.length>1})}
 function suite(){if(ph>=6)termine();else etape(ph+1)}
 // ---------- Ma bestiole ----------
 function saute(p){if(!p.sol||p.tombe>0)return false;p.vy=6.4;p.sol=false;son('souffle',.3,1.2);return true}
 function gravite(p,dt){if(p.sol)return;p.vy-=17*dt;p.y+=p.vy*dt;if(p.y<=0){p.y=0;p.vy=0;p.sol=true;M.part.jet(p.x,.1,p.z,{n:5,c:'#e8dcc0',v:1.5,t:.4,s:.14})}}
 function pousse(p){const d=Math.hypot(p.x,p.z),m=RAYON-1.6;if(d>m){p.x*=m/d;p.z*=m/d}for(const[a,b,q]of pre.obst){const x=p.x-a,z=p.z-b,e=Math.hypot(x,z)||.01,r=q+.4;if(e<r){p.x=a+x/e*r;p.z=b+z/e*r}}}
 const cam={a:0,p:.6,x:0,z:0};
 function prend(e,p){if(e.pris)return;e.pris=p.j.id;M.part.jet(e.x,.9,e.z,{n:e.or?26:12,c:['#ffd21f','#fff3a0'],v:3.4,t:.7,s:.16});son(e.or?'grelots':'jeton',.45,1.1,V(e.x,1,e.z))}
 function maj(dt){if(mort)return;t+=dt;horloge.value+=dt;tp+=dt;const e=cmd.lis(dt);if(ph<0)etape(0);
  if(tp>=DUREES[ph]||ph===3&&tp>4&&J.every(p=>p.part||p.tps!==null)){if(R.chef||(retard+=dt)>3){const n=ph+1;R.chef&&R.evt('ph',{p:n});suite();if(fin)return}}
  const jeu=ph===1||ph===3||ph===5;
  if(moi){const p=moi;
   if(ph<=1){cam.a+=e.rx;cam.p=borne(cam.p-e.ry*.7,.3,1.1);let vx=0,vz=0;const m=Math.hypot(e.x,e.y);if(jeu&&m>.12){const c=Math.cos(cam.a),s=Math.sin(cam.a);vx=e.x*c-e.y*s;vz=-e.x*s-e.y*c;p.a+=angle(p.a,Math.atan2(vx,vz))*Math.min(1,dt*12)}p.vit=lisse(p.vit,m>.12&&jeu?6.2*Math.min(1,m):0,10,dt);p.x+=vx*6.2*dt;p.z+=vz*6.2*dt;if(jeu&&e.p.agir)saute(p);pousse(p);
    if(jeu)for(const q of etoiles)if(!q.pris&&tp>q.t&&Math.hypot(q.x-p.x,q.z-p.z)<1.05){prend(q,p);R.evt('et',{i:q.i});points(0,p.pts[0]+(q.or?45:15));cmd.vibre(40,.3)}}
   else if(ph<=3){if(jeu&&p.tps===null){p.tombe=Math.max(0,p.tombe-dt);p.elan=Math.max(0,p.elan-dt*.55);const but=p.tombe>0?1.6:7.2+p.elan*3.4;p.vit=lisse(p.vit,but,p.tombe>0?14:3.2,dt);const z0=p.z;p.z+=p.vit*dt;if(e.p.agir&&saute(p)){const d=[...haies,...flaques].map(z=>z-p.z).filter(d=>d>0).sort((a,b)=>a-b)[0];if(d<p.vit*.3){p.elan=Math.min(1,p.elan+.55);M.part.jet(p.x,.3,p.z,{n:12,c:['#ffd21f','#ffffff'],v:3,t:.5,s:.14});M.fil('Saut parfait !')}}
     for(const z of haies)if(z0<z-.2&&p.z>=z-.2&&p.y<.42){p.tombe=.75;p.elan=0;p.vit=1;p.v.joue('tombe',.7);son('bois',.5);M.secousse=.14;cmd.vibre(120,.6)}
     for(const z of flaques)if(Math.abs(p.z-z)<.95&&p.y<.1){p.vit=Math.min(p.vit,3.4);p.elan=0;if(Math.random()<dt*16){M.part.jet(p.x,.1,p.z,{n:3,c:'#8a6a48',v:2.4,t:.5,s:.13});son('plouf',.22,1.5)}}
     if(p.z>=LONG){p.tps=tp;const rg=J.filter(q=>q!==p&&q.tps!==null&&q.tps<tp).length;points(1,Math.max(60,Math.round(900-tp*22))+[120,70,40][rg]*1||Math.max(60,Math.round(900-tp*22)));R.evt('ar',{t:+tp.toFixed(2)});p.v.joue('pirouette',.8);son('victoire',.45);M.annonce(rg?(rg+1)+'e !':'PREMIER !',tp.toFixed(1).replace('.',',')+' s',1.8);M.part.jet(p.x,1.5,p.z,{n:40,c:['#ffd21f','#ff5a7d','#5cb8ff'],v:5,t:1.2,s:.17})}}
     else{p.vit=lisse(p.vit,0,4,dt);if(p.tps!==null)p.z+=p.vit*dt}
     if(ph===3&&tp>=DUREES[3]&&p.tps===null&&!p.pts[1])points(1,Math.round(p.z/LONG*200))}
   else{if(ph===5&&bat<TEMPO.length){const d=TEMPO[bat]-tp,s=borne(1+d*1.55,.35,3.2);anneau.style.transform='scale('+s.toFixed(3)+')';anneau.style.opacity=d<1.45?1:0;if(e.p.agir&&d<1.2){const k=Math.abs(d);juge(k<.1?2:k<.24?1:0)}else if(d<-.24)juge(0)}else cercle.style.display='none'}
   gravite(p,dt);
   if((envoi-=dt)<=0){envoi=NB>2?.125:.085;R.flux({x:+p.x.toFixed(2),y:+p.y.toFixed(2),z:+p.z.toFixed(2),a:+p.a.toFixed(2),p:ph})}}
  for(const p of J){if(!p.moi&&!p.part){const s=R.etat(p.j.id);if(s.rb&&s.rb[3]===TAG&&!p.b)p.b=lisBete(s.rb);if(Array.isArray(s.rs)&&s.rs[3]===TAG)for(let k=0;k<3;k++)if(fini(s.rs[k]))p.pts[k]=borne(s.rs[k]|0,p.pts[k],1100)}if(!p.v&&!p.part)habille(p);if(!p.v)continue;
   if(!p.moi){const q=p.l.lit();if(q&&q.p===ph){p.x=q.x;p.y=q.y;p.z=q.z;p.a=q.a;p.vit=lisse(p.vit,q.v,10,dt)}else p.vit=lisse(p.vit,0,8,dt)}
   p.v.groupe.position.set(p.x,p.y+(ph>=4?.36:0),p.z);p.v.groupe.rotation.y=p.a;const gagne=ph===6&&!J.some(q=>somme(q)>somme(p));p.v.maj(dt,{v:p.vit,vy:p.vy,anim:!p.sol||p.y>.15?'saut':gagne?'victoire':ph>=4?'pose':'repos'});p.et.position.set(p.x,p.y+p.v.h+.55+(ph>=4?.36+(p.i%2)*.34:0),p.z)}
  if(ph===1){const vis=etoiles.filter(q=>!q.pris&&tp>q.t).map(q=>({x:q.x,y:.75+Math.sin(t*3+q.i)*.12,z:q.z,ry:t*2.4+q.i,e:(q.or?1.75:1)*Math.min(1,(tp-q.t)*3),or:q.or}));lEt.pose(vis.filter(q=>!q.or));lOr.pose(vis.filter(q=>q.or))}
  tableau();const r=Math.max(0,Math.ceil(DUREES[ph]-tp));temps.textContent=r;temps.style.color=r<=5&&jeu?'#ff8f87':'#fff';if(ph===1)but.textContent='Étoiles : '+(moi?Math.round(moi.pts[0]/15):0);else if(ph===3)but.textContent=moi&&moi.tps===null?cmd.nom('agir')+' : sauter. Reste '+Math.max(0,Math.round(LONG-moi.z))+' m':'Attends les autres…';else if(ph===5)but.textContent=cmd.nom('agir')+' quand le cercle touche l\'étoile'}
 // ---------- Caméra ----------
 const w=V(0,0,0);function camera(dt){const c=moi||J.find(p=>p.v&&!p.part)||J[0],port=M.h>M.w;cam.x=Math.abs(c.x-cam.x)>60?c.x:lisse(cam.x,c.x,8,dt);cam.z=Math.abs(c.z-cam.z)>60||Math.abs(c.x-cam.x)>60?c.z:lisse(cam.z,c.z,10,dt);
  if(ph<2){const d=port?13:10.5,k=Math.cos(cam.p);M.cam.position.set(cam.x+Math.sin(cam.a)*k*d,.8+Math.sin(cam.p)*d,cam.z+Math.cos(cam.a)*k*d);M.cam.lookAt(cam.x,.8,cam.z)}
  else if(ph<4){M.cam.position.set(cam.x+(port?0:2.6),port?5.2:3.7,cam.z-(port?8.2:6.6));M.cam.lookAt(cam.x,.7,cam.z+5.5)}
  else{const d=port?17:11+NB*.3;M.cam.position.set(-400+Math.sin(t*.35)*1.3,3.6,d);M.cam.lookAt(-400,1.15,0)}M.suit(w.set(cam.x,0,cam.z))}
 publie();
 return{maj,dessine(dt){if(mort)return;if(ph>=0){pre.anime&&pre.g.visible&&pre.anime(dt,t);camera(dt||.016)}U.photos();M.rend(dt)},pause(o){cmd.active(!o)},
  recoit(k,d,de){const p=L.get(de);if(!p||p.moi||!d)return;if(k==='f'){if([d.x,d.y,d.z,d.a].every(fini)&&Math.abs(d.x)<450&&Math.abs(d.z)<200&&d.y>=0&&d.y<4&&Number.isInteger(d.p)){if(d.p!==(p.dp??d.p))p.l=new Lisseur(.16);p.dp=d.p;p.l.pousse({x:d.x,y:d.y,z:d.z,a:d.a,p:d.p})}}
   else if(k==='et'){const e=etoiles[d.i];if(e&&!e.pris)prend(e,p)}else if(k==='ar'){if(fini(d.t)&&d.t>8&&p.tps===null){p.tps=d.t;if(p.v)p.v.joue('pirouette',.8);M.fil(p.j.n+' passe l\'arrivée !')}}
   else if(k==='pose'){if(p.v&&ph===5&&(d.q===1||d.q===2)){p.v.joue(d.q>1?'pirouette':'hop',.65);M.part.jet(p.x,1.3,p.z,{n:10,c:['#ffd21f','#ff9fcb'],v:3,t:.7,s:.14})}}
   else if(k==='ph'){if(d.p===ph+1&&ph>=0&&tp>DUREES[ph]*.5&&!fin)suite()}},
  parti(id){const p=L.get(id);if(!p||p.moi)return;p.part=true;tabK='';if(p.v){p.v.detruit();p.et.removeFromParent();p.et.material.map.dispose();p.et.material.dispose();p.v=null}},
  stop(){if(mort)return;mort=true;cmd.detruit();for(const p of J)if(p.v)p.v.detruit();U.detruit();libere();M.detruit()},essai:{L,get ph(){return ph},set ph(n){etape(n)},etoiles,haies}}}
