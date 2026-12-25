// Bagarre de Bâtons : bonshommes bâtons tout mous, armes tombées du ciel, arènes piégées. Seul contre des bots ou en ligne.
import {THREE,Moteur,borne,lisse,mobile,etiquette,angle} from './moteur.js';
import {Perso,STYLE,CHAPEAUX} from './perso.js';
import {Commandes} from './commandes.js';
import {Lisseur} from './monde.js';
import {coeur,pasCoeur,Corps,Traits,pose,touche,rayon,G,HAUTS,TETE,COU,BAS,MG,MD,PG} from './batons_corps.js';
import {Matieres,assemble,F as FO} from './batons_outil.js';
import {ARMES,W,TIRAGE,Modeles} from './batons_armes.js';
import {ARENES,Arene} from './batons_arenes.js';
import {graine} from './batons_decors.js';
import {Cerveau,visee} from './batons_bots.js';
import {Gouttes,Effets,Tableau,Camera,BUT,metBut,calme} from './batons_vue.js';
const n=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?borne(v,a,b):d,ent=(v,a,b,d=0)=>Math.round(n(v,a,b,d)),TAU=Math.PI*2;
const TON=['#2bff8a','#ff4fc3','#22dcff','#ffffff','#ff8a2a','#b4ff3a'],NOMB={resop:'Resop',waytoto:'Waytoto',mitzer:'Mitzer',purple:'Purple',wotoz:'Wotoz',koro:'Koro',joker:'Joker'};
const VIVE={purple:'#ff5cf0',joker:'#7fa2ff',resop:'#a04bff'};
const PIEGE={pique:'BOÏNG !',scie:'VRRR !',lave:'ÇA BRÛLE !',boule:'BONG !',stal:'GLING !',caisse:'BAM !',piston:'SPLATCH !',enclume:'KLONG !'};
export function cree(R){
 const M=new Moteur(R,{champ:42,portee:17,elargit:false,bloom:.42,brume:[26,95],loin:260,nuages:.4}),mats=new Matieres(),mods=new Modeles(mats),T=new Traits(M.scene,6),go=new Gouttes(M.scene,T.m,mobile()?50:90),fx=new Effets(M,mobile()),cam=new Camera(M);
 M.ouie=60;M.suit(new THREE.Vector3(0,2,0));
 const niv=ent(R.opt&&R.opt.niv,0,2,1),base=R.rnd()*2e9|0;
 // ordre des arènes : une facile pour commencer, puis toutes les autres mélangées
 const ordre=ARENES.map((_,i)=>i);for(let i=ordre.length-1;i>0;i--){const j=R.rnd()*(i+1)|0;[ordre[i],ordre[j]]=[ordre[j],ordre[i]]}const deb=[0,3,13][R.rnd()*3|0];ordre.splice(ordre.indexOf(deb),1);ordre.unshift(deb);
 // ---------- Les bonshommes ----------
 const F=[],prises=[];
 const loin=(a,b)=>{const p=new THREE.Color(a),q=new THREE.Color(b);return Math.hypot(p.r-q.r,p.g-q.g,p.b-q.b)};
 function ajoute(o){const i=F.length;let c=VIVE[o.h]||STYLE[o.h].c;if(prises.some(p=>loin(p,c)<.42))c=TON.find(t=>prises.every(p=>loin(p,t)>=.42))||c;prises.push(c);const f={i,...o,coul:c,col:new THREE.Color(c),c:coeur(0,0),corps:new Corps(0,0),face:1,vise:0,ph:0,t:Math.random()*9,pv:100,vivant:true,arme:0,A:null,mun:0,cad:0,att:null,combo:0,tcombo:0,garde:false,tG:0,endu:1,gel:0,froid:0,bulle:0,lentT:0,inv:0,cool:0,dern:{p:-1,t:-9},kills:0,vict:0,recul:0,flash:0,douleur:0,cli:2,e:{x:0,saut:false,tient:false,bas:false,tire:false,garde:false,jette:false},bits:0,lis:o.bot||o.id===R.moi?null:new Lisseur(.12),vuT:0,parti:false};
  f.vive=f.col.clone();f.clair=f.col.clone().lerp(new THREE.Color('#ffffff'),.55);if(o.bot)f.ia=new Cerveau(niv);
  const p=f.perso=new Perso({h:o.h,k:o.k,separe:1});p.contour(true);const te=p.tete;te.removeFromParent();te.traverse(q=>{q.castShadow=q.castShadow&&true});const tri=STYLE[o.h].coupe==='triangle';te.position.set(0,tri?0:-.27,0);const g=f.tete=new THREE.Group();g.add(te);g.scale.setScalar(tri?.78:.84);M.scene.add(g);
  f.nomS=etiquette(o.id===R.moi?'TOI':o.n,o.id===R.moi?'#ffd21f':'#ffffff',.36);f.nomS.material.fog=false;M.scene.add(f.nomS);
  const b=f.barre=new THREE.Group(),q=(w,h,c,z)=>{const e=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,fog:false,toneMapped:false}));e.position.z=z;b.add(e);return e};q(1.02,.17,'#0d0a18',0);f.bv=q(.94,.095,'#5ee86a',.01);M.scene.add(b);F.push(f);return f}
 for(const j of R.joueurs.slice(0,4))ajoute({id:j.id,n:j.n,h:STYLE[j.h]?j.h:'resop',k:CHAPEAUX.includes(j.k)?j.k:'',bot:false});
 metBut([3,5,7][Number.isInteger(R.opt&&R.opt.pts)?Math.max(0,Math.min(2,R.opt.pts)):1]);
 {const nb=R.bots===false?F.length:Math.max(2,F.length,[2,3,4][ent(R.opt&&R.opt.nb,0,2,2)]),l=Object.keys(STYLE).filter(h=>!F.some(f=>f.h===h));while(F.length<nb){const h=l.splice(R.rnd()*l.length|0,1)[0]||'koro',k=CHAPEAUX[R.rnd()*CHAPEAUX.length|0];ajoute({id:'bot'+F.length,n:NOMB[h]+' (bot)',h,k,bot:true})}}
 const moi=R.spect?null:F.find(f=>f.id===R.moi)||null,tab=new Tableau(M,F,moi);
 const objets=[],proj=[],mines=[];let ar=null,no=0;
 // ---------- État de la manche (le chef décide) ----------
 const S={r:0,ph:0,t:0,tp:0,pts:F.map(()=>0),g:-1};let fini=false,arret=0,ralenti=0,zoom=null,volet=null,remplace=false,gVu=-9,horl=0,tArme=0,tEnc=0,nEnc=0,attFin=0,tFlux=0,nFlux=0,oblige=false,manche0=0;
 const chef=()=>!R.ligne||R.chef||remplace,local=f=>f===moi||f.bot&&chef(),debout=()=>F.filter(f=>f.vivant&&!f.parti);
 const env=(t,d)=>{if(R.ligne&&!R.spect)R.evt(t,d)};
 // ---------- Commandes ----------
 const cmd=R.spect?null:new Commandes(R.zone,{regard:false,boutons:[{id:'saut',nom:'SAUT',touches:['Space','KeyW','ArrowUp'],pad:[0,4],tactile:{d:112,b:22,t:76}},{id:'tire',nom:'FRAPPE',touches:['KeyJ','KeyF'],souris:0,pad:[2,7],tactile:{d:16,b:50,t:88,gros:1}},{id:'garde',nom:'GARDE',touches:['KeyK','ShiftLeft'],souris:2,pad:[1,6],tactile:{d:26,b:148,t:64}},{id:'jette',nom:'JETER',touches:['KeyE','KeyL'],souris:1,pad:[3,5],tactile:{d:104,b:108,t:58}}]});
 let souris=false,sx0=0,sy0=0;M.rendu.domElement.style.cursor='crosshair';
 const V=new THREE.Vector3(),V2=new THREE.Vector3();
 // ---------- Aide du début ----------
 let aide=null,tAide=0;function montreAide(){if(!cmd)return;if(!aide){aide=M.el('div','bat-aide')}aide.textContent='';const l=[],s=cmd.source;l.push(s==='tactile'?['','Pouce gauche pour bouger, ',cmd.nom('saut'),' pour sauter (deux fois en l\'air !)']:s==='manette'?['','Bâton gauche pour bouger, ',cmd.nom('saut'),' pour sauter, bâton droit pour viser']:['',Clavier.depl+' pour bouger, ',cmd.nom('saut'),' pour sauter, souris pour viser']);l.push(['Ramasse les armes. ',cmd.nom('tire'),' : frapper ou tirer','']);l.push([cmd.nom('garde'),' : garde, au bon moment elle renvoie les tirs','']);
  l.forEach((q,i)=>{const d=document.createElement('div');q.forEach((x,k)=>{const e=document.createElement(cmd&&x&&(x===cmd.nom('saut')||x===cmd.nom('tire')||x===cmd.nom('garde'))?'b':'span');e.textContent=x;d.append(e)});aide.append(d)});if(M.zone.clientWidth<560){aide.style.whiteSpace='normal';aide.style.width='86%'}else{aide.style.whiteSpace='nowrap';aide.style.width=''}}
 if(cmd){montreAide();tAide=7.5;cmd.surSource=()=>{if(tAide>0)montreAide()}}

 // ---------- Manches ----------
 function manche(r,t=0){S.r=r;S.ph=0;S.t=t;S.tp=0;S.g=-1;zoom=null;ralenti=0;arret=0;attFin=0;tArme=.7;tEnc=0;nEnc=0;manche0=horl;
  for(const o of objets)o.g.removeFromParent();objets.length=0;for(const p of proj)p.g.removeFromParent();proj.length=0;for(const m of mines)m.g.removeFromParent();mines.length=0;go.vide();
  if(ar)ar.detruit();ar=new Arene({M,mats,mods},ordre[r%ordre.length],base+r*7919);ar.maj(Math.max(.001,t),.016,false,[],()=>{});
  const sp=ar.fiche.spawn;F.forEach((f,i)=>{const p=sp[(i+r)%4];nu(f);f.vivant=!f.parti;f.pv=100;f.c=coeur(p[0],p[1]+3.4+i*.35);f.c.loin=!local(f);f.corps.remet(f.c.x,f.c.y);f.corps.eg=f.corps.ed=1;f.vise=p[0]>0?Math.PI:0;f.face=p[0]>0?-1:1;f.inv=1.1;f.dern={p:-1,t:-9};f.danse=false;if(f.lis)f.lis.l=[]});
  const ca=ar.cadre;cam.pose(0,(ca.y0+ca.y1)/2,M.w/M.h<.8?9:8.4);volet=0;M.annonce(ar.nom,'Manche '+(r+1),1.1);M.son('cloche',.35)}
 function nu(f){arme(f,0,0);f.att=null;f.cad=0;f.gel=f.froid=f.bulle=f.lentT=0;f.garde=false;f.endu=1;f.recul=0;f.flash=0;f.douleur=0;f.cool=0;f.combo=0}
 function phase(p,g=-1){if(S.ph===p)return;S.ph=p;S.tp=0;if(p===1){M.annonce('BASTON !','',.6,'#ff6a4a');M.son('choc',.4)}
  if(p===2){S.g=g;const v=F[g];if(v){v.danse=true;v.vict++;ralenti=Math.max(ralenti,.75);zoom=zoom||{x:v.c.x,y:v.c.y+1};M.annonce(v===moi?'POINT POUR TOI !':v.n.replace(' (bot)','').toUpperCase()+' MARQUE !',S.pts[g]>=BUT-1&&S.pts[g]<BUT?'Balle de match !':S.pts[g]+' sur '+BUT,1.5,v.coul);M.son('grelots',.35)}else{M.annonce('ÉGALITÉ !','Personne ne marque',1.4,'#ffffff');M.son('bouchon',.5)}}
  if(p===3){const v=F[S.pts.indexOf(Math.max(...S.pts))];M.annonce(v===moi?'VICTOIRE !':v.n.replace(' (bot)','').toUpperCase()+' GAGNE !','',2.2,v.coul);M.son('victoire',.6);v.danse=true}}
 // ---------- Objets tombés du ciel ----------
 function pose1(k,w,x,y,mun){if(objets.some(o=>o.k===k)||objets.length>9)return;const g=new THREE.Group(),a=mods.arme(w),p=mods.parachute();a.scale.setScalar(1.12);a.position.x=-.25;const q=new THREE.Group();q.add(a);g.add(q,p);M.scene.add(g);objets.push({k,w,x,y,t:0,pose:false,s:null,lx:0,g,q,p,mun:mun??ARMES[w].mun})}
 function apparait(){let x=0,ok=false;for(let i=0;i<14&&!ok;i++){x=(Math.random()*2-1)*Math.min(9.8,ar.cadre.x1-2.6);const s=ar.sous(x,11);ok=!!s&&!(ar.lave&&s.y<ar.lave.y+.5)&&!s.s.piston&&!s.s.caisse&&!objets.some(o=>Math.abs(o.x-x)<1.4)&&!ar.piques.some(p=>p.ny>.5&&Math.abs(p.x-x)<p.w2+.4)}if(!ok)x=(Math.random()*2-1)*4;const w=TIRAGE[Math.random()*TIRAGE.length|0],k=(S.r*1000+(++no)%1000)%1e8;pose1(k,w,x,11.5);env('arme',{k,w,x:Math.round(x*100)})}
 function retire(o){const i=objets.indexOf(o);if(i>=0)objets.splice(i,1);o.g.removeFromParent()}
 function arme(f,w,mun,k=0){if(f.arme!==w||!f.gA&&w){if(f.gA){f.gA.removeFromParent();f.gA=null}if(w){f.gA=mods.arme(w);M.scene.add(f.gA)}}f.arme=w;f.A=w?ARMES[w]:null;f.mun=mun;f.kA=k}
 function ramasse(f,o){retire(o);arme(f,o.w,o.mun,o.k);f.pli=.8;f.cad=Math.max(f.cad,.12);M.son('jeton',f===moi?.6:.3,V.set(o.x,o.y,0),1.1);M.part.jet(o.x,o.y+.4,.4,{n:12,c:[ARMES[o.w].c,'#ffffff'],v:3.4,t:.4,s:.14,g:2,lum:1.6});if(f===moi&&cmd)cmd.vibre(30,.3);if(chef())env('pris',{k:o.k,i:f.i,w:o.w});else env('prend',{k:o.k,i:f.i})}
 // ---------- Projectiles ----------
 function tireProj(f,w,x,y,a,k,o={}){const A=ARMES[w],v=o.v??A.v,p={k,w,A,o:f.i,x,y,xp:x,yp:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,r:A.r||.3,reb:A.rebond||0,jet:!!o.jet,vu:new Set(),g:o.jet?mods.arme(w):mods.proj(w),a,fini:false,sp:0};if(o.jet){p.r=.35;p.reb=1}p.g.position.set(x,y,0);p.g.rotation.z=a;M.scene.add(p.g);proj.push(p);if(proj.length>70)otep(proj[0]);return p}
 function otep(p){const i=proj.indexOf(p);if(i>=0)proj.splice(i,1);p.fini=true;p.g.removeFromParent()}
 const neuf=()=>(Math.random()*1e9|0)+1;
 function eclate(p,x,y){const A=p.A;otep(p);if(p.jet){M.part.jet(x,y,.2,{n:8,c:['#ffffff',A.c],v:4,t:.35,s:.12});M.son('bois',.35,V.set(x,y,0));return}
  if(A.boum)return explose(x,y,A,p.o,p.w);if(A.bulle){M.part.jet(x,y,0,{n:12,c:['#c9f1ff','#ffffff'],v:3,t:.35,s:.1,g:3});M.son('bouchon',.35,V.set(x,y,0),1.4);return}
  if(A.id==='neige'){M.part.jet(x,y,.2,{n:14,c:['#ffffff','#d6efff'],v:4.5,t:.45,s:.17,g:10});M.son('neige',.4,V.set(x,y,0))}else if(A.id==='enclume'){M.secousse=Math.max(M.secousse,calme()?0:.5);fx.onde(x,y-.3,2.4,'#dfe8ff');M.part.jet(x,y-.4,.4,{n:16,c:['#d8dbe6','#aab4cc'],v:5,t:.55,s:.24,g:3,haut:1});M.son('marteau',.7,V.set(x,y,0));ar.explose(x,y,2,8)}else if(A.type!=='eclat')M.part.jet(x,y,.2,{n:7,c:[A.c,'#ffffff'],v:3.4,t:.3,s:.11})}
 function explose(x,y,A,o,w){const c=A.id==='ballon'?['#ff5fa8','#ff9fd0','#ffffff','#ffd21f']:['#ffd21f','#ff4a2f','#5ee86a','#4fb4ff','#ff4fc3','#ffffff'],r=A.boum;M.part.jet(x,y,.3,{n:A.id==='ballon'?26:44,c,v:r*4.6,t:.7,s:.24,g:7,freine:2.6,lum:2});M.part.jet(x,y,.2,{n:9,c:['#fff6d8','#ffe2a0'],v:2.5,t:.28,s:1.1,g:0,lum:1.6});fx.onde(x,y,r*1.25,c[0],.36);fx.lum(x,y,c[0],110);M.son(A.boumson,A.id==='ballon'?.7:.55,V.set(x,y,0));if(!calme())M.secousse=Math.max(M.secousse,A.id==='ballon'?.32:.7);if(chef())ar.explose(x,y,r,13);
  const f=F[o];if(!f||!local(f)||S.ph!==1)return;for(const e of debout()){const dx=e.c.x-x,dy=e.c.y+.85-y,d=Math.hypot(dx,Math.max(0,Math.abs(dy)-.5));if(d>r+.35)continue;const u=1-.55*d/(r+.35),l=Math.hypot(dx,dy)||1,me=e===f?.4:1;frappe(f,e,w,A.d*u*me,dx/l*A.kb*u,(Math.max(.25,dy/l)*.8+.25)*A.kb*u,{x:x+dx*.5,y:y+dy*.5})}}
 function pasProj(p,h){const A=p.A;p.t+=h;if(p.colle){if(p.t>p.fin)otep(p);else{const s=p.colle;if(!s.on)return otep(p);p.x=s.x+p.lx;p.y=s.y+p.ly;p.g.position.set(p.x,p.y,0)}return}
  p.xp=p.x;p.yp=p.y;if(A.acc&&!p.jet){const l=Math.hypot(p.vx,p.vy)||1,v=Math.min(24,l+A.acc*h);p.vx*=v/l;p.vy*=v/l;p.vy+=Math.sin(p.t*17)*9*h;if(Math.random()<h*70)M.part.jet(p.x-p.vx*.02,p.y-p.vy*.02,0,{n:1,c:['#ffd21f','#ff8a2a','#ffffff'],v:1.2,t:.35,s:.22,g:0,lum:2})}
  p.vy-=(p.jet?22:A.g||0)*h;const pr=F[p.o];if(A.retour&&!p.jet&&pr){if(p.t>.42){const dx=pr.c.x-p.x,dy=pr.c.y+1-p.y,l=Math.hypot(dx,dy)||1,k=1-Math.exp(-4.4*h);p.vx+=(dx/l*21-p.vx)*k;p.vy+=(dy/l*21-p.vy)*k;if(l<.7&&pr.vivant){if(local(pr)&&pr.arme===p.w)pr.mun=Math.min(A.mun,pr.mun+1);M.son('jeton',.25,V.set(p.x,p.y,0));return otep(p)}}p.sp-=h*17}
  if(A.bulle&&!p.jet){const k=Math.exp(-1.5*h);p.vx*=k;p.vy=p.vy*k+1.2*h}if(ar.ventF&&(A.bulle||A.id==='ballon'||A.type==='eclat')){V.x=V.y=0;ar.souffle(p.x,p.y,V);p.vx+=V.x*h*.5;p.vy+=V.y*h*.4}
  p.x+=p.vx*h;p.y+=p.vy*h;if(p.jet)p.sp-=h*15*Math.sign(p.vx||1);
  // décor
  for(const s of ar.act){const t=touche(s,p.x,p.y,p.r*.62);if(!t)continue;if(s.passe&&(A.id==='enclume'||t.ny<.6||p.vy>0||p.y-p.vy*h*2<s.y+s.h2))continue;const nx=t.nx,ny=t.ny,vn=(p.vx-s.vx)*nx+(p.vy-s.vy)*ny;if(vn>0)continue;p.x+=nx*t.p;p.y+=ny*t.p;
   if(s.caisse&&chef()&&!A.bulle)s.caisse.impulse(p.vx*.22,p.vy*.12+1.5,.5);
   if(p.reb>0||A.retour&&!p.jet){p.reb--;const e=p.jet?.5:A.retour?1:.78;p.vx-=(1+e)*vn*nx;p.vy-=(1+e)*vn*ny;if(A.retour)p.t=Math.max(p.t,.42);M.son(A.id==='ballon'?'ballon':'bois',.25,V.set(p.x,p.y,0),1.3);if(!p.jet&&A.id==='ballon')fx.onde(p.x,p.y,.7,'#ffb0d4',.2);return}
   if(A.plante&&!p.jet){p.colle=s;p.lx=p.x-s.x;p.ly=p.y-s.y;p.fin=p.t+1.6;M.son('bouchon',.4,V.set(p.x,p.y,0),1.2);return}return eclate(p,p.x,p.y)}
  if(p.y<-12||Math.abs(p.x)>30||p.t>(p.jet?2:A.vie))return p.t>(A.vie||2)&&A.boum&&!p.jet?eclate(p,p.x,p.y):otep(p);
  p.g.position.set(p.x,p.y,0);
  // la touche : seul l'ordinateur du tireur en décide
  if(!pr||p.o>=0&&!local(pr)||S.ph!==1)return;for(const e of F){if(!e.vivant||e.parti||p.vu.has(e.i)||e===pr&&(p.t<.45||A.retour))continue;const cx=e.c.x,y0=e.c.y+.3,y1=e.c.y+1.45,qx=borne(cx,Math.min(p.x,p.xp),Math.max(p.x,p.xp)),u=Math.abs(p.x-p.xp)>1e-4?(qx-p.xp)/(p.x-p.xp):1,qy=p.yp+(p.y-p.yp)*u,dy=qy<y0?y0-qy:qy>y1?qy-y1:0;if(Math.hypot(qx-cx,dy)>p.r+.33)continue;
   // garde parfaite : le projectile repart
   if(e.garde&&!A.bulle&&Math.cos(e.vise)*p.vx<=0){const parf=local(e)?e.tG<.34:e.bits&4;if(parf){const v=Math.hypot(p.vx,p.vy)*1.15,c=pr.c,a=Math.atan2(c.y+1-p.y,c.x-p.x);env('renvoi',{k:p.k,i:e.i,x:Math.round(p.x*100),y:Math.round(p.y*100),a:Math.round(a*100),v:Math.round(v*10)});renvoie(p,e,p.x,p.y,a,v);return}}
   if(A.boum&&!p.jet){env('expl',{k:p.k,x:Math.round(p.x*100),y:Math.round(p.y*100)});eclate(p,p.x,p.y);return}
   p.vu.add(e.i);const l=Math.hypot(p.vx,p.vy)||1,d=p.jet?12:A.d,kb=p.jet?8:A.kb;frappe(pr,e,p.w,d,p.vx/l*kb,p.vy/l*kb*.5+kb*.38,{x:qx,y:qy,k:p.k,jet:p.jet});if(A.id==='enclume'||A.retour&&!p.jet)continue;eclate(p,qx,qy);return}}
 function renvoie(p,e,x,y,a,v){p.o=e.i;p.x=p.xp=x;p.y=p.yp=y;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;p.t=0;p.vu.clear();p.a=a;fx.onde(x,y,1.3,'#ffffff',.25);fx.lum(x,y,'#ffffff',70);fx.mot('RENVOYÉ !',x,y,'#7fe9ff',.62);M.son('fer',.6,V.set(x,y,0),1.2);M.part.jet(x,y,.3,{n:12,c:['#ffffff','#7fe9ff'],v:6,t:.3,s:.12,lum:2})}

 // ---------- Attaques ----------
 function attaque(f){const w=f.arme,A=ARMES[w],a=f.vise,ca=Math.cos(a),sa=Math.sin(a);if(w&&f.mun<=0)return jette(f);const c=f.c,x=c.x+ca*.75,y=c.y+1.12+sa*.75,k=neuf(),g=neuf();let co=0;
  if(!w){co=f.tcombo>0?(f.combo+1)%3:0;f.combo=co;f.tcombo=.62;f.cad=co===2?.42:.21;if(!c.mou0&&c.auSol)c.vx+=ca*(co===2?5:2.4)}else{f.mun--;f.cad=A.cad;if(A.recul&&!(c.mou>0)){c.vx-=ca*A.recul*(c.auSol?.55:1);if(!c.auSol)c.vy-=sa*A.recul*.8}if(A.type==='melee'&&c.auSol)c.vx+=ca*3}
  joue(f,w,a,co,x,y,k,g);env('tir',{i:f.i,w,a:Math.round(a*100),c:co,x:Math.round(x*100),y:Math.round(y*100),k,s:g})}
 /** montre l'attaque (chez tout le monde) ; seul l'ordinateur du tireur décide des touches */
 function joue(f,w,a,co,x,y,k,g){const A=ARMES[w],ca=Math.cos(a),sa=Math.sin(a),lo=local(f),P=V2.set(x,y,0);f.recul=1;
  if(A.type==='poing'){f.att={w:0,t:0,d:co===2?.34:.22,c:co,a,fait:false};M.son('souffle',.22,P,1.25)}
  else if(A.type==='melee'){f.att={w,t:0,d:A.duree,c:0,a,fait:false,son:false}}
  else if(A.type==='proj'){tireProj(f,w,x,y,a,k);M.son(A.son,.5,P,A.id==='fusee'?.8:1);M.part.jet(x,y,.1,{n:5,c:[A.c,'#ffffff'],dir:V.set(ca,sa,0),cone:.4,v:4,t:.25,s:.13,g:0,lum:1.5})}
  else if(A.type==='eclat'){const r=graine(g);for(let i=0;i<A.n;i++)tireProj(f,w,x,y,a+(r()-.5)*A.disp*2,k+i,{v:A.v*(.75+r()*.45)});M.son('boum',.4,P,1.5);M.part.jet(x,y,.2,{n:26,c:['#ff4fc3','#ffd21f','#2fe0c4','#7b3ff2','#5ee86a'],dir:V.set(ca,sa,0),cone:.6,v:13,t:.6,s:.16,g:9,freine:3,lum:1.5});fx.lum(x,y,'#ffd9a0',60);if(!calme())M.secousse=Math.max(M.secousse,.22)}
  else if(A.type==='mine'){if(mines.length<14){const s=ar.sous(f.c.x+ca*.7,f.c.y+1);const m={k,o:f.i,t:0,x:f.c.x+ca*.7,y:f.c.y+.6,vy:0,s:null,g:mods.proj(w)};if(s)m.fond=1;M.scene.add(m.g);mines.push(m)}M.son('bois',.4,P)}
  else if(A.type==='ciel'){const X=borne(lo||f.lis?f.cx??x:x,-14,14);const p=tireProj({i:f.i},w,X,13.5,-Math.PI/2,k,{v:7});p.a=0;fx.onde(X,ar.sous(X,11)?.y??0,1,'#ff5a4a',.6);M.son('cloche',.4,P,1.5)}
  else if(A.type==='rayon'){f.ray=.24;if(lo)rayonGlace(f,A,a);if(f.sonR===undefined||horl-f.sonR>.5){f.sonR=horl;M.son('glace',.32,P,1.3)}}
  else if(A.type==='corde')corde(f,A,a,lo)}
 const boutRayon=(f,A,a)=>{const x=f.c.x,y=f.c.y+1.12;return Math.min(A.portee,rayon(ar.act,x,y,Math.cos(a),Math.sin(a),A.portee).d)};
 /** premier bonhomme touché par une ligne */
 function surLigne(f,a,L,r){const x=f.c.x,y=f.c.y+1.12,ca=Math.cos(a),sa=Math.sin(a);let m=L,R=null;for(const e of F){if(e===f||!e.vivant||e.parti)continue;for(const h of[.35,.85,1.4]){const dx=e.c.x-x,dy=e.c.y+h-y,u=dx*ca+dy*sa;if(u>0&&u<m&&Math.abs(dx*sa-dy*ca)<r){m=u;R=e}}}return R?{e:R,d:m}:null}
 function rayonGlace(f,A,a){const L=boutRayon(f,A,a),t=surLigne(f,a,L,.42);if(t){const x=f.c.x+Math.cos(a)*t.d,y=f.c.y+1.12+Math.sin(a)*t.d;frappe(f,t.e,W.glace,A.d,Math.cos(a)*A.kb,.3,{x,y,muet:1})}}
 function corde(f,A,a,lo){const ca=Math.cos(a),sa=Math.sin(a),L=boutRayon(f,A,a),t=surLigne(f,a,L,.5),d=t?t.d:L;f.corde={t:.32,a,d,e:t?t.e:null};M.son('fer',.45,V.set(f.c.x,f.c.y,0),1.3);if(!lo)return;const x=f.c.x+ca*d,y=f.c.y+1.12+sa*d;if(t){frappe(f,t.e,W.grappin,A.d,-ca*A.kb,-sa*A.kb*.6+6.5,{x,y})}else if(L<A.portee-.05){f.c.vx=ca*19;f.c.vy=sa*17+5;f.c.saut2=1;M.part.jet(x,y,.2,{n:8,c:['#ffffff','#c0c8d8'],v:3.5,t:.3,s:.1})}}
 function jette(f){const w=f.arme;if(!w)return;const a=f.vise,x=f.c.x+Math.cos(a)*.7,y=f.c.y+1.2+Math.sin(a)*.7,k=neuf();lance(f,w,a,x,y,k);env('jet',{i:f.i,w,a:Math.round(a*100),x:Math.round(x*100),y:Math.round(y*100),k})}
 function lance(f,w,a,x,y,k){arme(f,0,0);f.cad=.3;f.att={w:0,t:0,d:.26,c:0,a,fait:true};tireProj(f,w,x,y,a,k,{jet:true,v:19});M.son('souffle',.4,V.set(x,y,0))}
 /** zone frappée par un coup de poing ou d'arme */
 function coup(f){const at=f.att,A=ARMES[at.w],a=f.vise,L=A.portee,x=f.c.x+Math.cos(a)*L*.55,y=f.c.y+1.05+Math.sin(a)*L*.55,r=A.ray||(at.c===2?.66:.56);let ok=false;
  for(const e of debout()){if(e===f)continue;const dy=y<e.c.y+.3?e.c.y+.3-y:y>e.c.y+1.45?y-e.c.y-1.45:0;if(Math.hypot(e.c.x-x,dy)>r+.36)continue;ok=true;const s=Math.sign(e.c.x-f.c.x)||f.face,u=at.c===2?1.7:1,kx=Math.abs(Math.cos(a))*.8+.2,d=A.d*(at.c===2?1.6:1);frappe(f,e,at.w,d,s*A.kb*u*kx,A.kb*u*(.42+Math.max(-.2,Math.sin(a))*.7),{x:(e.c.x+x)/2,y:borne(y,e.c.y+.4,e.c.y+1.5),gros:A.lourd||at.c===2})}
  if(at.w)for(const p of[...proj])if(!p.colle&&p.o!==f.i&&A.renvoie&&Math.hypot(p.x-x,p.y-y)<r+p.r+.25){const v=Math.max(15,Math.hypot(p.vx,p.vy)*1.1);env('renvoi',{k:p.k,i:f.i,x:Math.round(p.x*100),y:Math.round(p.y*100),a:Math.round(a*100),v:Math.round(v*10)});renvoie(p,f,p.x,p.y,a,v)}
  if(chef())for(const c of ar.caisses)if(c.s.on&&Math.hypot(c.s.x-x,c.s.y-y)<r+c.t*.6)c.impulse(Math.cos(a)*A.kb*.75,Math.sin(a)*A.kb*.4+2.5,1.2);return ok}
 // ---------- Dégâts ----------
 /** f touche e : on applique si e est géré ici, sinon on le dit à son ordinateur */
 function frappe(f,e,w,d,ix,iy,o={}){if(S.ph!==1||!e.vivant)return;const q={i:e.i,o:f?f.i:-1,w,d,ix,iy,x:o.x,y:o.y,jet:o.jet};if(local(e))subit(e,q);else{env('touche',{i:e.i,o:f?f.i:-1,w,d:Math.round(d*10),u:Math.round(ix*10),v:Math.round(iy*10),x:Math.round(o.x*100),y:Math.round(o.y*100),k:o.k||0,j:o.jet?1:0});impact(e,q)}
  if(f===moi&&!o.muet){if(d>=18||o.gros){arret=Math.max(arret,.055);cmd&&cmd.vibre(70,.8)}else cmd&&cmd.vibre(25,.4)}}
 function impact(e,q){const A=ARMES[q.w]||ARMES[0],x=q.x,y=q.y,g=q.d>=18,P=V.set(x,y,0);if(q.w===W.glace&&!q.jet){M.part.jet(x,y,.2,{n:3,c:['#c9f6ff','#7fe9ff'],v:2.5,t:.35,s:.14,g:2,lum:1.6});e.flash=.4;return}
  e.flash=1;e.douleur=.45;go.jet(x,y,q.ix,q.iy,g?11:5,e.vive,g?9:6);M.part.jet(x,y,.4,{n:g?20:9,c:['#ffffff','#ffe9a0',e.coul],v:g?9:5.5,t:.35,s:g?.2:.14,g:8,lum:2.2});fx.onde(x,y,g?1.9:1,'#ffffff',g?.3:.2);fx.lum(x,y,e.coul,g?95:45);if(!calme())M.secousse=Math.max(M.secousse,g?.38:.12);
  M.son(q.jet?'bois':A.boumson||['coup1','coup2','coup3'][Math.random()*3|0],g?.65:.45,P,.92+Math.random()*.16);tab.nombre(x+(Math.random()-.5)*.4,y+.5,Math.max(1,Math.round(q.d)),g?'#ffd21f':'#ffffff');if(g||Math.random()<.14)fx.mot(q.jet?'TOC !':({marteau:'BLAM !',poisson:'FLAC !',enclume:'KLONG !',ballon:'POUF !',fusee:'BOUM !',croissant:'CROC !',epee:'TCHAK !',arc:'PLOP !',grappin:'VIENS LÀ !'}[A.id]||'PAF !'),x,y,A.c==='#ffffff'?'#ffd21f':A.c,g?.85:.6)}
 function subit(e,q){if(!e.vivant||S.ph!==1||e.inv>0||q.d>0&&e.i===q.o&&q.d<3)return;const A=ARMES[q.w]||ARMES[0],c=e.c,f=F[q.o];
  if(e.garde&&f&&f!==e&&Math.cos(e.vise)*q.ix<=1&&q.w!==W.bulles){const parf=e.tG<.34;e.endu-=parf?.05:.28;const x=c.x+e.face*.4,y=c.y+1.1;fx.onde(x,y,1,parf?'#7fe9ff':'#ffffff',.2);M.son('fer',.5,V.set(x,y,0),parf?1.3:1);M.part.jet(x,y,.3,{n:8,c:['#ffffff',parf?'#7fe9ff':'#ffe9a0'],v:5,t:.25,s:.1,lum:2});if(parf&&ARMES[q.w].type!=='proj'&&Math.hypot(f.c.x-c.x,f.c.y-c.y)<3.2){fx.mot('PARÉ !',x,y,'#7fe9ff',.7);frappe(e,f,0,5,Math.sign(f.c.x-c.x)*10,5,{x:f.c.x,y:f.c.y+1})}if(parf)return;q.d*=.22;q.ix*=.35;q.iy*=.2;if(e.endu<=0){e.garde=false;e.endu=-.4;fx.mot('GARDE CASSÉE !',c.x,c.y+1.2,'#ff6a4a',.6)}}
  impact(e,q);let d=q.d;if(e.gel>0&&q.w!==W.glace){d*=1.25;if(d>8){e.gel=0;M.son('brise',.45,V.set(c.x,c.y,0));M.part.jet(c.x,c.y+.9,0,{n:22,c:['#c9f6ff','#ffffff','#7fe9ff'],v:6,t:.6,s:.2,g:14,lum:1.4})}}if(e.bulle>0&&d>4)e.bulle=0;
  e.pv-=d;c.vx=c.vx*.35+q.ix;c.vy=(q.iy>0?Math.max(0,c.vy*.3):c.vy*.5)+q.iy;c.auSol=false;c.tSol=0;if(d>5&&!(e.gel>0))c.mou=Math.min(.62,.12+d*.0095);e.corps.pousse(q.ix*.55,q.iy*.4,q.x,q.y,.9);if(d>14)e.att=null;
  if(!q.jet){if(A.froid)e.lentT=1.1;if(A.gel&&e.gel<=0){e.froid+=A.gel;e.lentT=.4;if(e.froid>=1){e.froid=0;e.gel=1.35;fx.mot('GELÉ !',c.x,c.y+1.2,'#7fe9ff',.8);M.son('glace',.6,V.set(c.x,c.y,0))}}if(A.bulle&&e.gel<=0){e.bulle=A.bulle;c.vy=4;fx.mot('BLOUP !',c.x,c.y+1.2,'#8fd8ff',.7)}}
  if(q.o>=0&&q.o!==e.i)e.dern={p:q.o,t:S.t};if(e===moi){if(cmd)cmd.vibre(q.d>15?110:50,q.d>15?1:.6);if(q.d>=18)arret=Math.max(arret,.05)}if(e.pv<=0)meurt(e,q.ix,q.iy)}
 function meurt(e,ix=0,iy=0,tard){if(!e.vivant)return;const p=S.t-e.dern.t<5?e.dern.p:-1;env('mort',{i:e.i,p,r:S.r,u:Math.round(ix*10),v:Math.round(iy*10)});tombe(e,p,ix,iy)}
 /** élimination : le bonhomme devient une poupée de chiffon */
 function tombe(e,p,ix,iy){if(!e.vivant)return;e.vivant=false;e.pv=0;e.garde=false;e.gel=e.bulle=0;const c=e.c,k=F[p];if(e.arme)arme(e,0,0);e.corps.pousse(ix*.5+(Math.random()-.5)*4,iy*.4+4,c.x,c.y+1.2,1.4);const x=borne(c.x,-16,16),y=Math.max(c.y+.9,-7);
  go.jet(x,y,ix,iy,26,e.vive,12);M.part.jet(x,y,.3,{n:46,c:[e.coul,'#ffffff','#ffe9a0'],v:11,t:.8,s:.24,g:8,freine:2,lum:2.6});fx.onde(x,y,3.4,e.coul,.5);fx.lum(x,y,e.coul,170);M.son('gros',.6,V.set(x,y,0));M.son(y<-5?'chute':'verre',.35,V.set(x,y,0));if(!calme())M.secousse=Math.max(M.secousse,.8);
  if(k&&k!==e){k.kills++;M.fil((k===moi?'Tu élimines ':k.n.replace(' (bot)','')+' élimine ')+(e===moi?'toi':e.n.replace(' (bot)','')));if(k===moi)fx.mot('ÉLIMINÉ !',x,y+.4,'#ffd21f',.9)}else M.fil(e===moi?'Tu tombes tout seul !':e.n.replace(' (bot)','')+' est éliminé');
  if(debout().length<=1&&S.ph===1){ralenti=1;zoom={x:borne(x,-9,9),y:borne(y,0,8)};arret=.09;if(moi&&cmd)cmd.vibre(160,1)}}

 // ---------- Entrées du joueur ----------
 function monEntree(dt){const f=moi,e=f.e,s=cmd.lis(dt);e.x=Math.abs(s.x)<.22?0:borne(s.x*1.25,-1,1);e.saut=s.p.saut;e.tient=s.t.saut;e.bas=s.y<-.62;e.tire=s.t.tire||s.p.tire;e.garde=s.t.garde;e.jette=s.p.jette;e.force=s.p.saut||s.p.tire;
  if(s.sx!==sx0||s.sy!==sy0){souris=cmd.source==='clavier';sx0=s.sx;sy0=s.sy}if(cmd.k.has('KeyJ')||cmd.source!=='clavier')souris=false;const c=f.c,oy=c.y+1.12;let a=null,vite=60;
  if(souris){V.set(s.sx,s.sy,.5).unproject(M.cam).sub(M.cam.position);const k=-M.cam.position.z/V.z,x=M.cam.position.x+V.x*k,y=M.cam.position.y+V.y*k;a=Math.atan2(y-oy,x-c.x);f.cx=x}
  else{if(cmd.gp&&cmd.source==='manette'){const ax=cmd.gp.axes[2]||0,ay=cmd.gp.axes[3]||0;if(Math.hypot(ax,ay)>.38){a=Math.atan2(-ay,ax);f.visT=.9;f.visA=a}else if((f.visT=(f.visT||0)-dt)>0)a=f.visA}
   if(a===null){let m=1e9,C=null;for(const q of debout())if(q!==f){let d=Math.hypot(q.c.x-c.x,(q.c.y-c.y)*1.4);if(e.x&&(q.c.x-c.x)*e.x<0)d+=3.5;if(rayon(ar.act,c.x,oy,(q.c.x-c.x)/(d||1),(q.c.y-c.y)/(d||1),Math.min(d,14)).d<d-.8)d+=4;if(d<m){m=d;C=q}}f.cx=C?C.c.x:c.x+f.face*4;a=C&&m<15?visee(ARMES[f.arme],c.x,oy,C.c,.75):f.face>0?0:Math.PI;vite=20}}
  f.vise+=angle(f.vise,a)*Math.min(1,dt*vite)}
 const vide1={x:0,saut:false,tient:false,bas:false};
 // ---------- Un pas pour un bonhomme géré ici ----------
 function pasLocal(f,h,prem){const c=f.c,e=f.e;for(const k of['cad','gel','bulle','lentT','inv','cool','tcombo'])if(f[k]>0)f[k]-=h;c.mou0=c.mou>0;f.froid=Math.max(0,f.froid-h*.35);const bloque=f.gel>0||f.bulle>0||f.danse;
  if(bloque&&prem&&e.force){if(f.gel>0)f.gel-=.09;if(f.bulle>0)f.bulle-=.12;f.flash=.35}
  // garde
  const g=e.garde&&!bloque&&!(c.mou>0)&&!f.att&&f.endu>0&&S.ph<2;if(g&&!f.garde){f.tG=0;M.son('touche',.3,V.set(c.x,c.y,0))}f.garde=g;if(g){f.tG+=h;f.endu-=h*.42;if(f.endu<=0){f.endu=-.3;f.garde=false}}else f.endu=Math.min(1,f.endu+h*.42);
  const ent=bloque?vide1:e,E=prem?ent:{x:ent.x,saut:false,tient:ent.tient,bas:ent.bas};c.lent=(f.lentT>0?.6:1)*(f.garde?.38:1);if(f.bulle>0){c.vy+=(1.9-c.vy)*(1-Math.exp(-5*h))+G*h;c.vx*=Math.exp(-1.6*h)}
  pasCoeur(c,E,h,opt);if(c.ev)bruitDeplacement(f,c.ev);
  if(S.ph<2&&prem&&!bloque&&!(c.mou>0)){if(e.jette&&f.arme&&f.cad<=0)jette(f);else if(e.tire&&f.cad<=0&&!f.garde&&S.ph===1&&!f.att)attaque(f)}
  if(!f.arme&&S.ph<2&&!bloque)for(const o of objets)if(Math.abs(o.x-c.x)<.75&&Math.abs(o.y+.3-c.y-.7)<1.15){ramasse(f,o);break}
  if(S.ph===1){if(f.cool<=0){const d=ar.danger(c);if(d)piege(f,d);else if(c.ecrase>.02){c.ecrase=0;piege(f,{t:'piston',d:32,ix:(Math.random()<.5?-1:1)*13,iy:3,x:c.x,y:c.y+1.4});c.x+=Math.sign(c.vx)*.3}}for(const m of mines)if(m.s&&(m.o!==f.i||m.t>1.1)&&m.t>.35&&Math.abs(m.x-c.x)<.55&&Math.abs(m.y-c.y)<.45){env('boum',{k:m.k});sauteMine(m);const d=ARMES[W.mine];subit(f,{i:f.i,o:m.o,w:W.mine,d:d.d,ix:c.vx*.4,iy:d.kb,x:m.x,y:m.y+.2});break}}
  else if(S.ph!==1&&f.cool<=0){const d=ar.danger(c);if(d&&(d.t==='lave'||d.t==='pique')){c.vy=Math.max(c.vy,d.iy);c.vx=d.ix;f.cool=.3}}
  if(c.y<-8.5||Math.abs(c.x)>18){if(S.ph===1)meurt(f,c.vx*.3,12);else if(S.ph===0){const p=ar.fiche.spawn[(f.i+S.r)%4];c.x=p[0];c.y=p[1]+3;c.vx=c.vy=0;f.corps.remet(c.x,c.y)}else{f.vivant=false;f.pv=0}}}
 function piege(f,d){const c=f.c;f.cool=.42;if(d.p&&'ec'in d.p)d.p.ec=.6;if(d.t==='lave'){M.part.jet(d.x,d.y+.2,.6,{n:22,c:['#ffd23f','#ff6a1f','#ffffff'],v:6,t:.6,s:.24,g:10,haut:3,lum:2.4});f.fume=1.2}
  fx.mot(PIEGE[d.t]||'AÏE !',d.x,d.y+.3,d.t==='stal'?'#7fe9ff':'#ff8a5a',.72);M.son({pique:'ballon',scie:'bois',lave:'souffle',boule:'gros',stal:'verre',caisse:'bois',piston:'marteau'}[d.t]||'choc',.55,V.set(d.x,d.y,0));const g=f.garde;f.garde=false;const o=f.dern;subit(f,{i:f.i,o:-1,w:0,d:d.d,ix:d.ix,iy:d.iy,x:d.x,y:d.y});f.dern=o;f.garde=g&&f.vivant;env('pieg',{i:f.i,t:Object.keys(PIEGE).indexOf(d.t),x:Math.round(d.x*100),y:Math.round(d.y*100),d:Math.round(d.d)})}
 function bruitDeplacement(f,ev){const c=f.c,P=V.set(c.x,c.y,0);if(ev==='saut'){f.pli=.3;M.son('souffle',f===moi?.16:.08,P,1.5);M.part.jet(c.x,c.y+.05,.2,{n:4,c:'#ffffff',v:1.8,t:.28,s:.16,g:-1})}else if(ev==='double'||ev==='mur'){M.son('souffle',f===moi?.22:.1,P,1.7);M.part.jet(c.x-(ev==='mur'?-c.cote*.3:0),c.y+.1,.1,{n:7,c:[f.coul,'#ffffff'],v:2.6,t:.3,s:.15,g:1,lum:1.5})}else if(ev==='pose'){f.pli=1;M.son('touche',.25,P,.8);M.part.jet(c.x,c.y+.05,.2,{n:6,c:'#ffffff',v:2.4,t:.3,s:.18,g:0})}else if(ev==='rebond'){f.pli=1;M.son('ballon',.5,P,.9);fx.onde(c.x,c.y,1.1,'#ffffff',.25);if(c.sr)c.sr.ec=.6}}
 function sauteMine(m){const i=mines.indexOf(m);if(i>=0)mines.splice(i,1);m.g.removeFromParent();fx.onde(m.x,m.y+.2,1.6,'#ff5a4a');M.part.jet(m.x,m.y+.2,.3,{n:16,c:['#ff5a4a','#ffd21f'],v:6,t:.4,s:.16,haut:3,lum:1.6});fx.mot('BOÏNG !',m.x,m.y+.4,'#ff8a5a',.8);M.son('bouchon',.6,V.set(m.x,m.y,0),.8)}
 // les bonshommes se poussent, et on rebondit sur les têtes
 function bouscule(){for(const f of F){if(!f.vivant||!local(f)||f.parti)continue;const c=f.c;for(const e of F){if(e===f||!e.vivant||e.parti)continue;const dx=c.x-e.c.x,dy=c.y-e.c.y;if(Math.abs(dx)>.56||Math.abs(dy)>1.55)continue;if(dy>.95&&c.vy<-4&&S.ph===1&&f.cool<=0){c.vy=11.5;c.saut2=1;f.cool=.25;f.pli=.6;frappe(f,e,0,6,-dx*2,-6,{x:e.c.x,y:e.c.y+1.6})}else if(Math.abs(dy)<1.3){const p=(.56-Math.abs(dx))*.3*(dx>=0?1:-1);c.x+=p;c.vx+=p*9}}}}
 // ---------- Retours de l'arène ----------
 const evAr=(t,x,y,s)=>{const P=V.set(x,y,0);if(t==='craque'){M.son('bois',.35,P,.8);M.part.jet(x,y,1,{n:8,c:['#d99a57','#ffffff'],v:2,t:.4,s:.13});if(chef()&&s&&R.ligne)oblige=true}else if(t==='pop')M.son('bouchon',.2,P);else if(t==='piston'){M.son('marteau',.35,P,.7);M.part.jet(x,y,1.6,{n:14,c:['#ffffff','#d8dbe6'],v:4,t:.4,s:.22,g:1});if(!calme())M.secousse=Math.max(M.secousse,.25)}else if(t==='stal'){M.son('brise',.35,P,1.2);M.part.jet(x,y,.3,{n:20,c:['#ffffff','#a9ecff','#7ccdfa'],v:5.5,t:.5,s:.18,g:12,lum:1.3})}};
 const opt={get sol(){return ar.act},get vent(){return ar.ventF}};

 // ---------- Chef : règles, armes, fin de manche ----------
 function regles(dt){if(S.ph===0&&S.tp>1.15&&(!R.ligne||S.tp>1.4)){phase(1);oblige=true}
  if(S.ph<2){tArme-=dt;const m=Math.min(5,2+Math.ceil(debout().length*.75));if(tArme<=0&&objets.length<m){tArme=S.t<4?1.1:2.1+Math.random()*1.3;apparait()}}
  if(S.ph===1){if(S.t>21){tEnc-=dt;if(tEnc<=0){tEnc=Math.max(.24,.85-nEnc*.045);if(!nEnc++){M.annonce('PLUIE D\'ENCLUMES !','',1,'#ff6a4a');env('pluie',{})}const l=debout(),c=l[Math.random()*l.length|0],x=borne((c?c.c.x:0)+(Math.random()-.5)*(nEnc>14?1.4:5),-12,12),k=neuf();ciel(x,k);env('ciel',{x:Math.round(x*100),k})}}
   if(R.ligne)for(const f of F)if(f.vivant&&!f.bot&&f!==moi&&!f.parti&&horl-Math.max(f.vuT,manche0+(S.r?1.5:9))>4.5){env('mort',{i:f.i,p:-1,r:S.r,u:0,v:50});tombe(f,-1,0,5)}
   const l=debout();if(l.length<=1){attFin+=dt;if(attFin>(R.ligne?.35:.16)){const g=l.length?l[0].i:-1;if(g>=0)S.pts[g]++;phase(2,g);oblige=true}}else attFin=0}
  if(S.ph===2&&S.tp>2.15){if(S.pts.some(p=>p>=BUT))phase(3);else manche(S.r+1);oblige=true}}
 const ciel=(x,k)=>{const p=tireProj({i:-1},W.enclume,x,13.5,-Math.PI/2,k,{v:6});p.a=0;const s=ar.sous(x,11);fx.onde(x,s?s.y:0,1.1,'#ff5a4a',.7)};
 /** les enclumes de la pluie : chacun vérifie pour ses propres bonshommes */
 function pluie(){for(const p of proj)if(p.o===-1)for(const f of F)if(f.vivant&&local(f)&&!p.vu.has(f.i)&&Math.abs(p.x-f.c.x)<.85&&p.y>f.c.y&&p.y<f.c.y+2.1){p.vu.add(f.i);piege(f,{t:'enclume',d:40,ix:(f.c.x-p.x)*14,iy:6,x:p.x,y:f.c.y+1.5})}}
 function termine(){if(fini||S.tp<2.3)return;fini=true;if(R.spect||!moi)return;const mx=Math.max(...S.pts),g=S.pts[moi.i]>=BUT,au=Math.max(0,...F.filter(f=>f!==moi).map(f=>S.pts[f.i])),me=S.pts[moi.i];
  const br=me*330+Math.min(24,moi.kills)*60+(g?750+(BUT-au)*70:0),sc=borne(Math.round(br*(R.ligne?.9:[.6,.8,1][niv])),0,5000),v=F[S.pts.indexOf(mx)];
  R.fin(sc,g?'Tu gagnes '+me+' à '+au+' !':(v?v.n.replace(' (bot)',''):'L\'autre')+' gagne. Tu as '+me+(me>1?' manches':' manche')+' et '+moi.kills+(moi.kills>1?' éliminations.':' élimination.'),{gagne:g,bot:R.ligne?null:niv})}

 // ---------- En ligne ----------
 const bits=f=>(f.c.auSol?1:0)|(f.garde?2:0)|(f.garde&&f.tG<.34?4:0)|(f.gel>0?8:0)|(f.bulle>0?16:0)|(f.c.mur>0?64:f.c.mur<0?128:0)|(f.face<0?256:0)|(f.c.mou>0?512:0)|(f.vivant?1024:0);
 const paq=f=>[f.i,Math.round(f.c.x*100),Math.round(f.c.y*100),Math.round(f.c.vx*10),Math.round(f.c.vy*10),Math.round(f.vise*100),bits(f),f.arme,Math.ceil(f.pv),Math.max(0,f.mun|0)];
 const etatG=()=>[S.r,S.ph,Math.round(S.t*20),S.g,...S.pts];
 function diffuse(dt){tFlux-=dt;if(tFlux>0)return;const nb=R.joueurs.filter(j=>R.present(j.id)).length;tFlux=nb<=2?.084:.126;const c=chef(),d={r:S.r,p:F.filter(f=>local(f)&&!f.parti).map(paq)};if(!d.p.length&&!c)return;if(c){d.g=etatG();const z=ar.paquet();if(z.c||z.q||z.f&&(oblige||nFlux%4===0))d.z=z;if(nFlux%9===0)d.o=objets.map(o=>[o.k,o.w,Math.round(o.x*100),Math.round(o.y*100),o.mun])}nFlux++;R.flux(d);if(c&&(oblige||nFlux%60===0)){oblige=false;R.publie({bb:etatG()})}}
 const vientDuChef=de=>{const e=R.etat(de);if(e&&e.c===de)return true;const p=R.joueurs.find(j=>R.present(j.id));return!!p&&p.id===de&&horl-gVu>3.5};
 function lisG(g,de){if(!Array.isArray(g)||R.chef||!vientDuChef(de))return false;gVu=horl;remplace=false;const r=ent(g[0],0,400,-1),ph=ent(g[1],0,3,0),t=n(g[2],0,4000)/20+.1;if(r<0)return true;const pts=F.map((f,i)=>ent(g[4+i],0,BUT,S.pts[i]));if(r>S.r){S.pts=pts;manche(r,t);S.ph=ph===0?0:-1;if(ph)phase(ph,ent(g[3],-1,3,-1))}else if(r===S.r){S.pts=pts;if(ph>S.ph)phase(ph,ent(g[3],-1,3,-1));const e=t-S.t;if(ph<2)S.t+=Math.abs(e)>.7?e:e*.12}return true}
 const qui=(de,i)=>{const f=F[ent(i,0,9,9)];if(!f)return null;return f.id===de||f.bot&&vientDuChef(de)?f:null};
 const cad={};const trop=(de,m)=>{const c=cad[de]||(cad[de]={t:horl,n:0});if(horl-c.t>1){c.t=horl;c.n=0}return++c.n>m};
 function recoit(t,d,de){if(!d||typeof d!=='object'||!R.joueurs.some(j=>j.id===de)&&!vientDuChef(de))return;
  if(t==='f'){const ch=lisG(d.g,de);if(d.r!==S.r||!Array.isArray(d.p))return;for(const q of d.p.slice(0,4)){if(!Array.isArray(q))continue;const f=qui(de,q[0]);if(!f||local(f))continue;f.vuT=horl;if(!f.lis)f.lis=new Lisseur(.12);f.lis.pousse({x:n(q[1],-4000,4000)/100,y:n(q[2],-4000,4000)/100,u:n(q[3],-400,400)/10,w:n(q[4],-400,400)/10,a:n(q[5],-1e5,1e5)/100});f.bits=ent(q[6],0,4095);const w=ent(q[7],0,ARMES.length-1);if(w!==f.arme)arme(f,w,0);f.mun=ent(q[9],0,99);f.pv=ent(q[8],0,100);if(f.vivant&&!(f.bits&1024)&&S.ph===1&&horl-manche0>1){f.mt=(f.mt||0)+1;if(f.mt>2)tombe(f,-1,0,4)}else f.mt=0}
   if(ch){if(d.z)ar.recoit(d.z,evAr);if(Array.isArray(d.o)){const l=d.o.slice(0,9).filter(Array.isArray).map(q=>({k:ent(q[0],0,1e9),w:ent(q[1],1,ARMES.length-1,1),x:n(q[2],-2000,2000)/100,y:n(q[3],-1500,2000)/100,m:ent(q[4],0,99,3)}));for(const o of[...objets])if(o.t>1.2&&!l.some(q=>q.k===o.k))retire(o);for(const q of l){const o=objets.find(o=>o.k===q.k);if(!o){if(!F.some(f=>f.kA===q.k))pose1(q.k,q.w,q.x,q.y,q.m)}else if(!o.pose&&Math.abs(o.y-q.y)>1)o.y=q.y}}}return}
  if(t==='tir'){const f=qui(de,d.i);if(!f||local(f)||trop(de,45))return;const w=ent(d.w,0,ARMES.length-1),a=n(d.a,-1e5,1e5)/100;f.vise=a;f.cx=n(d.x,-2500,2500)/100;joue(f,w,a,ent(d.c,0,2),n(d.x,-2500,2500)/100,n(d.y,-1500,2500)/100,ent(d.k,1,2e9),ent(d.s,1,2e9));return}
  if(t==='jet'){const f=qui(de,d.i);if(!f||local(f))return;lance(f,ent(d.w,1,ARMES.length-1,1),n(d.a,-1e5,1e5)/100,n(d.x,-2500,2500)/100,n(d.y,-1500,2500)/100,ent(d.k,1,2e9));return}
  if(t==='touche'){const o=ent(d.o,-1,3,-1),att=o>=0?qui(de,o):null,e=F[ent(d.i,0,3)];if(!att||!e||trop(de+'t',22))return;const w=ent(d.w,0,ARMES.length-1),A=ARMES[w],q={i:e.i,o,w,d:n(d.d,0,Math.min(60,A.d*1.75+8)*10)/10,ix:n(d.u,-300,300)/10,iy:n(d.v,-250,300)/10,x:n(d.x,-2500,2500,e.c.x*100)/100,y:n(d.y,-1500,2500,e.c.y*100)/100,jet:!!d.j};const p=proj.find(p=>p.k===d.k);if(p&&!A.retour)otep(p);if(local(e))subit(e,q);else impact(e,q);return}
  if(t==='renvoi'){const p=proj.find(p=>p.k===d.k),e=F[ent(d.i,0,3)];if(p&&e&&(qui(de,p.o)||qui(de,d.i)))renvoie(p,e,n(d.x,-2500,2500)/100,n(d.y,-1500,2500)/100,n(d.a,-1e4,1e4)/100,n(d.v,0,450)/10);return}
  if(t==='expl'){const p=proj.find(p=>p.k===d.k);if(p&&qui(de,p.o)&&p.A.boum)eclate(p,n(d.x,-2500,2500)/100,n(d.y,-1500,2500)/100);return}
  if(t==='mort'){const f=F[ent(d.i,0,3)];if(!f||d.r!==S.r||!(qui(de,d.i)||vientDuChef(de)))return;tombe(f,ent(d.p,-1,3,-1),n(d.u,-300,300)/10,n(d.v,-300,300)/10);return}
  if(t==='pieg'){const f=qui(de,d.i);if(!f||local(f)||trop(de+'p',8))return;const k=Object.keys(PIEGE)[ent(d.t,0,7)],x=n(d.x,-2500,2500)/100,y=n(d.y,-1500,2500)/100;fx.mot(PIEGE[k],x,y+.3,'#ff8a5a',.72);impact(f,{w:0,d:n(d.d,0,60),ix:0,iy:4,x,y});return}
  if(t==='boum'){const m=mines.find(m=>m.k===d.k);if(m)sauteMine(m);return}
  if(t==='prend'){if(!chef())return;const f=qui(de,d.i),o=objets.find(o=>o.k===d.k);if(!f)return;if(o){retire(o);env('pris',{k:o.k,i:f.i,w:o.w})}else{const v=F.find(e=>e.kA===d.k&&e!==f);if(v)env('pris',{k:d.k,i:v.i,w:v.arme})}return}
  if(!vientDuChef(de)||chef())return;
  if(t==='arme'){pose1(ent(d.k,0,1e9),ent(d.w,1,ARMES.length-1,1),n(d.x,-1500,1500)/100,11.5)}
  else if(t==='pris'){const o=objets.find(o=>o.k===d.k),i=ent(d.i,0,3);if(o)retire(o);for(const f of F)if(local(f)&&f.kA===d.k&&f.i!==i)arme(f,0,0)}
  else if(t==='ciel')ciel(n(d.x,-1300,1300)/100,ent(d.k,1,2e9));else if(t==='pluie')M.annonce('PLUIE D\'ENCLUMES !','',1,'#ff6a4a')}
 function parti(id){const f=F.find(f=>f.id===id);if(!f||f.parti)return;f.parti=true;if(f.vivant)tombe(f,-1,0,6);M.fil(f.n+' est parti');const l=F.filter(f=>!f.parti);if(l.length<2&&moi&&!fini&&S.ph<3){S.pts[moi.i]=BUT;phase(3);S.tp=1.2}}

 // ---------- Boucle ----------
 function pas(h,prem){S.t+=h;const Fi=[];for(const f of F)if(f.vivant&&!f.parti){f.c.loin=!local(f);Fi.push(f.c)}ar.maj(S.t,h,chef(),Fi,evAr);
  for(const f of F){if(f.parti&&!f.vivant&&f.corps.y[BAS]<-30)continue;f.t+=h;if(f.vivant&&!f.parti){if(local(f))pasLocal(f,h,prem);else{const c=f.c;for(const k of['inv','cad'])if(f[k]>0)f[k]-=h}}
   if(f.recul>0)f.recul=Math.max(0,f.recul-h*6);if(f.ray>0)f.ray-=h;if(f.corde&&(f.corde.t-=h)<=0)f.corde=null;const at=f.att;if(at){at.t+=h;const A=ARMES[at.w],u=at.t/at.d,d=at.w?A.pre:.3;if(at.w&&u>d*.7&&!at.son){at.son=true;M.son(A.son,.4,V.set(f.c.x,f.c.y,0),A.lourd?.7:1);fx.arc(f,A.portee,A.c,f.face)}if(!at.fait&&u>d){if(local(f)&&f.vivant&&S.ph===1){if(coup(f))at.fait=true;if(u>d+.3)at.fait=true}else at.fait=true}if(at.t>=at.d)f.att=null}
   const c=f.c,k=f.corps;if(f.vivant){const fa=Math.cos(f.vise);if(Math.abs(fa)>.12)f.face=fa>0?1:-1;pose(f,h);if(k.loin)k.remet(c.x,c.y);const to=f.gel>0?1.15:f.bulle>0?.4:c.mou>0?.28:f.inv>.5&&S.ph===0?.75:1;k.pas(h,to,c.vx,c.vy,opt,false,f.face)}else if(k.y[BAS]>-40)k.pas(h,0,0,0,opt,true,f.face)}
  bouscule();for(const p of[...proj])if(!p.fini)pasProj(p,h);pluie();
  for(const o of[...objets]){o.t+=h;if(o.pose){const s=o.s;if(!s.on||s.piston){o.pose=false;o.vy=0}else{o.x=s.x+o.lx;o.y=s.y+(o.lx)*(s.si/(s.co||1))+s.h2/(s.co||1)+.32;if(ar.lave&&o.y<ar.lave.y)retire(o)}}else{const v=o.t<9&&!o.tb?4.6:9;o.y-=v*h;for(const s of ar.act){if(Math.abs(o.x-s.x)>s.w2*Math.abs(s.co)+.1)continue;const t=s.y+(o.x-s.x)*(s.si/(s.co||1))+s.h2+.32;if(o.y<=t&&o.y>t-.6-v*h){o.pose=true;o.tb=true;o.s=s;o.lx=o.x-s.x;o.y=t;M.son('touche',.2,V.set(o.x,o.y,0),.7);break}}if(o.y<-9)retire(o)}if(o.t>15&&chef())retire(o)}
  for(const m of[...mines]){m.t+=h;if(m.s){if(!m.s.on)m.s=null;else{m.x=m.s.x+m.lx;m.y=m.s.y+m.ly}}else{m.vy-=30*h;m.y+=m.vy*h;for(const s of ar.act){const t=touche(s,m.x,m.y+.12,.12);if(t&&t.ny>.5&&m.vy<=0){m.s=s;m.y+=t.p;m.lx=m.x-s.x;m.ly=m.y-s.y;break}}}m.g.position.set(m.x-.12,m.y+.08,0);if(m.t>16||m.y<-9){mines.splice(mines.indexOf(m),1);m.g.removeFromParent()}}}
 const J={F:null,ar:null,objets,proj};
 function maj(dt){horl+=dt;if(R.ligne&&!R.chef){const p=R.joueurs.find(j=>R.present(j.id));if(!remplace&&horl-gVu>4.5&&horl>7&&p&&p.id===R.moi)remplace=true}else remplace=false;
  if(!ar)manche(0);if(volet!==null){volet+=dt/.5;if(volet>=1)volet=null}
  for(const f of F){if(f.lis&&f.vivant&&!local(f)){const l=f.lis.lit();if(l){const c=f.c;c.x=l.x;c.y=l.y;c.vx=n(l.u,-40,40);c.vy=n(l.w,-40,40);f.vise=l.a;const b=f.bits;c.auSol=!!(b&1);f.garde=!!(b&2);f.gel=b&8?1:0;f.bulle=b&16?1:0;c.mur=b&64?1:b&128?-1:0;c.mou=b&512?.2:0}}f.e.saut=f.e.tire=f.e.jette=f.e.force=false}
  if(cmd){if(moi.vivant&&!fini)monEntree(dt);else cmd.lis(dt)}J.F=F.filter(f=>!f.parti);J.ar=ar;for(const f of F)if(f.bot&&f.vivant&&local(f)&&S.ph<2){f.ia.pense(f,dt,J);f.cx=f.ia.cible?f.ia.cible.c.x:f.c.x;if((f.gel>0||f.bulle>0)&&Math.random()<dt*3*(niv+1))f.e.force=true}else if(f.bot)f.e.x=0;
  S.tp+=dt;if(tAide>0&&(tAide-=dt)<=0&&aide){aide.style.opacity=0}else if(aide&&tAide<=0&&(tAide-=dt)<-.6){aide.remove();aide=null}
  if(arret>0)arret-=dt;else{let q=dt;if(ralenti>0){ralenti-=dt;q*=.24}const nb=Math.max(1,Math.ceil(q*112)),h=q/nb;if(h>1e-4)for(let i=0;i<nb;i++)pas(h,i===0)}
  if(chef())regles(dt);if(S.ph===3){if(Math.random()<dt*9)M.part.jet((Math.random()-.5)*16,8,0,{n:14,c:['#ff4fc3','#ffd21f','#2fe0c4','#7b3ff2','#5ee86a','#ff8a2a'],v:5,t:1.8,s:.2,g:4,freine:1.5});termine()}
  if(R.ligne&&!R.spect)diffuse(dt)}
 // ---------- Ambiance ----------
 let tAmb=0;function ambiance(dt){tAmb-=dt;if(tAmb>0)return;tAmb=mobile()?.12:.055;const x=cam.x+(Math.random()-.5)*26,y=cam.y+(Math.random()-.5)*16,z=(Math.random()-.6)*7,j=o=>M.part.jet(o.x??x,o.y??y,o.z??z,{n:1,t:3,...o});switch(ar.fiche.amb){
   case'petales':j({y:y+4,c:['#ffb0d0','#ffffff','#ffe0a0'],v:.8,s:.13,g:.55,freine:.4});break;case'neige':j({y:cam.y+8,c:'#ffffff',v:.9,t:5,s:.13,g:1.1,freine:.5});if(Math.random()<.5)j({x:x+3,y:cam.y+8,c:'#ffffff',v:1,t:5,s:.1,g:1.2,freine:.5});break;case'braises':j({y:ar.lave?ar.lave.y+.2:0,z:(Math.random()-.6)*9,c:['#ffd23f','#ff7a1f','#ff4a10'],v:.9,s:.11,g:-1.7,freine:.6,lum:2.4});break;
   case'bulles':if(Math.random()<.4)j({y:y-3,c:['#ffffff','#ffd0ea','#c9f1ff'],v:.5,s:.2,g:-.5,freine:.8});break;case'confettis':j({y:cam.y+8,c:['#ff4fc3','#ffd21f','#6fd8ff','#7bdc5a'],v:1.2,t:4,s:.13,g:1.2,freine:.8});break;case'neons':if(Math.random()<.4)j({c:['#25e6ff','#ff4fd0','#ffe14d'],v:.5,s:.08,g:-.4,lum:2});break;case'vapeur':if(Math.random()<.35)j({y:-2,z:-2.5,c:'#dff4f4',v:.6,t:2.4,s:.75,g:-1.4,freine:.7});break;default:if(Math.random()<.5)j({c:'#fff0c8',v:.35,s:.07,g:.05,freine:.3})}
  for(const v of ar.vents)if(Math.abs(v.q)>0){const w=v.x1-v.x0;for(let i=0;i<(v.fy?2:3);i++)M.part.jet(v.x0+Math.random()*w,v.fy?v.y0+Math.random()*(v.y1-v.y0)*.6:cam.y+(Math.random()-.5)*14,(Math.random()-.5)*2,{n:1,c:'#ffffff',dir:V.set(Math.sign(v.fx)*v.q,Math.sign(v.fy),0),cone:.05,v:v.fy?12:15,t:.7,s:.12,g:0,freine:.3})}
  for(const f of F){if(f.fume>0&&f.vivant){f.fume-=.055;M.part.jet(f.corps.x[BAS],f.corps.y[BAS],0,{n:1,c:['#ff8a2a','#5a5060'],v:.8,t:.5,s:.28,g:-3})}if(f.vivant&&f.gel>0&&Math.random()<.3)M.part.jet(f.c.x,f.c.y+1,.5,{n:1,c:'#dff8ff',v:.8,t:.5,s:.1,g:1})}}
 // ---------- Dessin ----------
 const Q=new THREE.Color(),BL=new THREE.Color('#ffffff'),GL=new THREE.Color('#9beaff'),CO=new THREE.Color('#8a6a45'),RG=new THREE.Color('#aef4ff');
 function dessine(dt){if(!ar){M.rend(dt);return}ar.dessine(S.t,ralenti>0?dt*.24:dt);fx.maj(dt);go.maj(ralenti>0?dt*.24:dt,ar.act);if(dt)ambiance(dt);T.debut();
  for(const f of F){const k=f.corps,vu=!f.parti||!f.vivant&&k.y[BAS]>-14;f.tete.visible=vu&&k.y[TETE]>-20;f.flash=Math.max(0,f.flash-dt*6);f.douleur=Math.max(0,f.douleur-dt);Q.copy(f.col);if(f.gel>0||f.froid>.3)Q.lerp(GL,f.gel>0?.75:f.froid*.5);if(!f.vivant)Q.multiplyScalar(.62);if(f.flash>0)Q.lerp(BL,Math.min(1,f.flash)).multiplyScalar(1+f.flash*.8);if(f.inv>0&&S.ph===1&&(f.t*14|0)%2)Q.lerp(BL,.4);if(vu)T.corps(k,f.face,Q,f.clair);
   // tête
   const tx=k.x[TETE]-k.x[COU],ty=k.y[TETE]-k.y[COU],g=f.tete;f.lac=lisse(f.lac??f.face,f.face,12,dt);g.position.set(k.x[TETE],k.y[TETE]+.04,0);const pen=-Math.atan2(tx,ty);g.rotation.set(0,0,0);g.rotateZ(pen*.85);g.rotateY(f.lac*.72);if(f.vivant)g.rotateX(-Math.sin(f.vise)*.28);
   f.cli-=dt;if(f.cli<-.12)f.cli=1.5+Math.random()*3;const ex=!f.vivant||f.douleur>0||f.gel>0?3:f.danse||f.att||f.bulle>0?2:f.cli<0?1:0;f.perso.vis.offset.x=ex*.25;const m=f.perso.m;m.emissiveIntensity=f.flash*.7;
   // arme en main
   if(f.gA){const w=f.gA,a=f.angA??f.vise,s=Math.cos(a)<0?-1:1;w.visible=vu&&f.vivant;w.position.set(k.x[MD],k.y[MD],.17*(f.face>0?-1:1)*(f.A.type==='melee'?-1:1)+.05);w.rotation.z=a;w.scale.set(1,s,1);if(f.mun<=0)w.visible=w.visible&&(f.t*7|0)%3>0}
   // glaçon, bulle, rayon, corde
   for(const[c,n]of[['gel','glacon'],['bulle','bulle']]){const o=vu&&f.vivant&&f[c]>0,q='_'+n;if(o&&!f[q]){f[q]=n==='bulle'?mods.bulle(1.12):mods.glacon();M.scene.add(f[q])}if(f[q]){f[q].visible=o;if(o){f[q].position.set(k.x[COU]*.5+k.x[BAS]*.5,k.y[COU]*.5+k.y[BAS]*.5+(n==='bulle'?0:-.05),0);if(n==='bulle')f[q].scale.set(1+Math.sin(f.t*7)*.04,1-Math.sin(f.t*7)*.04,1)}}}
   if(f.vivant&&f.ray>0&&f.arme===W.glace){const A=ARMES[W.glace],a=f.vise,L=boutRayon(f,A,a),t=surLigne(f,a,L,.42),d=t?t.d:L,x=k.x[MD]+Math.cos(a)*.6,y=k.y[MD]+Math.sin(a)*.6,X=f.c.x+Math.cos(a)*d,Y=f.c.y+1.12+Math.sin(a)*d;T.trait(x,y,.1,X,Y,0,.07+Math.sin(f.t*50)*.02,RG);T.rond(X,Y,0,.15,RG);if(dt&&Math.random()<.6)M.part.jet(X,Y,.2,{n:2,c:['#ffffff','#7fe9ff'],v:3,t:.35,s:.13,g:3,lum:1.8})}
   if(f.vivant&&f.corde){const c=f.corde,e=c.e,X=e?e.corps.x[COU]:f.c.x+Math.cos(c.a)*c.d,Y=e?e.corps.y[COU]:f.c.y+1.12+Math.sin(c.a)*c.d;T.trait(k.x[MD],k.y[MD],.1,X,Y,0,.028,CO);T.rond(X,Y,0,.1,BL)}
   // nom et vie
   const N=f.nomS,o=vu&&f.vivant,y=k.y[TETE]+(f.k?1.02:.72);N.visible=o;N.position.set(k.x[TETE],y+(f===moi?Math.sin(horl*5)*.06:0)+.22,.4);const e=M.w<700?1.35:1,r=N.material.map.image;N.scale.set(.36*e*r.width/64,.36*e,1);f.barre.visible=o&&f.pv<100;f.barre.position.set(k.x[TETE],y-.06,.4);f.barre.scale.setScalar(e);const p=borne(f.pv/100,.001,1);f.bv.scale.x=p;f.bv.position.x=-(1-p)*.47;f.bv.material.color.set(p>.55?'#5ee86a':p>.25?'#ffce2e':'#ff4a3a')}
  T.fin();
  for(const p of proj){const a=p.jet?p.sp:p.A.retour?p.sp:p.A.id==='enclume'?0:p.A.bulle?Math.sin(p.t*5)*.2:p.A.id==='ballon'?Math.atan2(p.vy,p.vx)*.25:p.colle?p.a:Math.atan2(p.vy,p.vx);if(!p.colle)p.a=a;p.g.rotation.z=p.a;if(p.A.type==='eclat')p.g.rotation.x=p.t*22;if(p.A.bulle&&!p.jet)p.g.scale.setScalar(Math.min(1,.35+p.t*4))}
  for(const o of objets){o.g.position.set(o.x,o.y,.1);const b=o.pose?Math.sin(horl*4+o.x)*.07+.1:0;o.q.position.y=b;o.q.rotation.y=o.pose?Math.sin(horl*1.6+o.x)*.5:0;o.q.rotation.z=o.pose?.22:Math.sin(horl*3)*.15;o.p.visible=!o.pose;o.g.visible=o.t<11.5||(o.t*7|0)%2===0;if(dt&&Math.random()<dt*5)M.part.jet(o.x+(Math.random()-.5)*.8,o.y+.2,.4,{n:1,c:[ARMES[o.w].c,'#ffffff'],v:.4,t:.6,s:.13,g:-1.4,lum:2})}
  const vis=F.filter(f=>f.vivant&&!f.parti);cam.maj(dt,vis,moi,ar.cadre,S.ph===0&&S.tp<.7,S.ph===2||ralenti>0?zoom:null);M.scene.fog.near=(ar.fiche.ciel.b0??26)+Math.max(0,cam.d-20);
  if(volet!==null){let v=dessine.v;if(!v)v=dessine.v=M.el('div','bat-volet');v.style.setProperty('--c',F[Math.max(0,S.r)%F.length].coul);v.style.display='';v.style.transform=`translateX(${(volet*2.2-.1)*100}%)`}else if(dessine.v)dessine.v.style.display='none';
  tab.maj(F,S.pts);tab.munitions(moi,moi&&moi.arme?ARMES[moi.arme]:ARMES[0]);tab.dessine(dt,F,moi,cam);M.rend(dt)}
 function stop(){if(cmd)cmd.detruit();if(ar)ar.detruit();for(const f of F){f.perso.detruit();f.nomS.material.map.dispose()}for(const o of objets)o.g.removeFromParent();M.rendu.domElement.style.cursor='';M.detruit();mods.detruit();mats.detruit();proj.length=objets.length=mines.length=0}
 manche(0);
 return{maj,dessine,stop,recoit,parti,pause(o){if(cmd)cmd.active(!o)},
  pairs(){if(R.ligne&&!R.chef)for(const j of R.joueurs){if(j.id===R.moi)continue;const e=R.etat(j.id);if(e&&Array.isArray(e.bb))lisG(e.bb,j.id)}},
  // accès d'essai (rien n'est affiché)
  essai:{F,S,M,ar:()=>ar,manche,moi,objets,proj,mines,pose1,arme,cam,ordre,phase,chef,subit,ARMES,ARENES,T,fx,go,passe:a=>{ordre[S.r+1]=a}}}
}
