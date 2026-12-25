// Duel Sniper : duel tactique 1 contre 1, seul contre un robot ou en ligne.
// Fichiers : sniper_cartes.js (décors), sniper_armes.js (armes et prix), sniper_bot.js (robot), sniper_ecran.js (affichage).
import {THREE,Moteur,borne,melange,lisse,angle,etiquette} from './moteur.js';
import {Perso,STYLE} from './perso.js';
import {Commandes} from './commandes.js';
import {Monde,rayonJoueur,Lisseur} from './monde.js';
import {CIELS,NOMS,construis,LX,LZ} from './sniper_cartes.js';
import {ARMES,GADGETS,GILET,CAMPS,fabrique,bras} from './sniper_armes.js';
import {terrain,creeBot} from './sniper_bot.js';
import {ecran} from './sniper_ecran.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),nb=(v,a,b)=>typeof v==='number'&&isFinite(v)?borne(v,a,b):null,r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000;
const BUT=5,MAXM=13,MITEMPS=4,DEPART=2000; // premier à 5, changement de côté après 4 manches, argent de départ
const ACHAT=1,MANCHE=2,ZONE=3,FINM=4,FIN=5,DUREE=[0,8,75,60,4.3,14];
const SERIF='Impact,"Arial Black",sans-serif';

export function cree(R){
 const ci=borne((R.opt&&R.opt.carte)|0,0,2),niv=borne((R.opt&&R.opt.niv)??1,0,3)|0,doux=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const M=new Moteur(R,{...CIELS[ci],champ:66,loin:620});M.champLibre=true;M.ouie=62;const m=new Monde(),carte=construis(ci,M,m),S=M.scene,cam=M.cam;cam.rotation.order='YXZ';S.add(cam);
 const jeton=Math.floor(R.rnd()*1e6)+1,ligne=R.ligne,robot=R.joueurs.length<2,spect=!!R.spect,im=spect?0:Math.max(0,R.joueurs.findIndex(j=>j.id===R.moi)),arbitre=!spect&&(!ligne||im===0);
 const DO=(a)=>doux?a*.25:a;

 // ---------- Joueurs ----------
 const autres=Object.keys(STYLE).filter(h=>h!==(R.joueurs[0]&&R.joueurs[0].h)),hb=autres[Math.random()*autres.length|0];
 const inf=[0,1].map(i=>{const j=R.joueurs[i];return j?{id:j.id,nom:String(j.n||'Pote').slice(0,14),h:STYLE[j.h]?j.h:'resop',k:j.k||''}:{id:'robot',nom:'Robot '+hb[0].toUpperCase()+hb.slice(1),h:hb,k:['bonnet','casquette','casque','cornes'][Math.random()*4|0]}});
 const J=inf.map((o,i)=>({...o,i:0,n:i,p:V(),v:V(),r:.34,h2:1.72,sol:true,a:0,vie:100,gilet:0,vivant:true,arme:0,arme2:0,mun:ARMES.map(a=>a.char),argent:DEPART,gad:[0,0,0],acc:0,vise:0,disp:.02,tT:0,rech:0,ruee:0,rd:V(),pas:0,pertes:0,cumul:0,recu:0,st:{tirs:0,touches:0,tetes:0,best:0,elim:0},lis:ligne&&!(i===im&&!spect)&&R.joueurs[i]?new Lisseur(.13):null,vit:0,monteV:0,heros:o.h}));
 // attention : dans Monde, h est la hauteur du corps. On garde le nom du héros dans « heros ».
 for(const j of J){j.h=1.72;j.vue=j.a;j.tang=0}
 const moi=spect?null:J[im],adv=spect?null:J[1-im],local=j=>j===moi||robot&&!spect;let suivi=J[0];
 const accent=j=>STYLE[j.heros].c;
 for(const j of J){const p=j.perso=new Perso({h:j.heros,k:j.k,n:null});S.add(p.groupe);j.armes3=ARMES.map((_,i)=>{const w=fabrique(i,accent(j)),g=w.g,e=[1.05,.92,.84][i];g.scale.setScalar(e);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1,0,0),V(0,0,1),V(0,1,0)));g.position.set(.03,-.02,.03);g.visible=i===0;p.mainD.add(g);return w});
  const gi=new THREE.Mesh(new THREE.BoxGeometry(.45,.34,.33),new THREE.MeshStandardMaterial({color:'#24406e',roughness:.7}));gi.position.set(0,.25,0);gi.castShadow=true;const ba=new THREE.Mesh(new THREE.BoxGeometry(.46,.07,.34),new THREE.MeshStandardMaterial({color:'#ffd21f',roughness:.6}));ba.position.y=-.06;gi.add(ba);gi.visible=false;p.torse.add(gi);j.veste=gi;
  if(spect){const e=etiquette(j.nom,'#fff');e.position.y=2.35;p.groupe.add(e);j.etq=e}}
 const T=robot&&!spect?terrain(m,carte.departs[0]):null;
 const oeil=(j,v)=>v.set(j.p.x,j.p.y+melange(1.5,1.05,j.acc)-(j.monteV||0),j.p.z),avant=(a,i,v)=>v.set(-Math.sin(a)*Math.cos(i),Math.sin(i),-Math.cos(a)*Math.cos(i));

 // ---------- Commandes ----------
 const cmd=new Commandes(R.zone,{regard:true,verrou:!spect,croix:false,boutons:[
  {id:'tir',nom:'TIR',souris:0,pad:[7],vise:1,tactile:{d:16,b:84,t:86,gros:1}},{id:'vise',nom:'VISER',souris:2,pad:[6],tactile:{d:112,b:74,t:70}},
  {id:'saut',nom:'SAUT',touches:['Space'],pad:[0],tactile:{d:16,b:14,t:62}},{id:'acc',nom:'BAS',touches:['KeyC'],pad:[1],tactile:{d:86,b:10,t:58}},
  {id:'rech',nom:'RECH.',touches:['KeyR'],pad:[2],tactile:{d:112,b:152,t:58}},{id:'arme',nom:'ARME',touches:['KeyX'],pad:[3],tactile:{d:16,b:180,t:58}},
  {id:'marche',nom:'MARCHE',touches:['ShiftLeft','ShiftRight'],pad:[10],tactile:null},
  {id:'g0',nom:'MUR',touches:['KeyE'],pad:[5],tactile:{g:10,h:118,t:58}},{id:'g1',nom:'BRUME',touches:['KeyF'],pad:[4],tactile:{g:74,h:118,t:58}},{id:'g2',nom:'RUÉE',touches:['KeyV'],pad:[11],tactile:{g:138,h:118,t:58}},
  ...[1,2,3,4,5,6].map(i=>({id:'m'+i,nom:''+i,touches:['Digit'+i,'Numpad'+i],pad:[],tactile:null})),{id:'ok',nom:'Entrée',touches:['Enter','NumpadEnter'],pad:[9],tactile:null}]});
 if(spect)cmd.tac.style.visibility='hidden';
 const E=ecran(M,cmd,{achete:n=>achete(n),conseil:()=>conseil(),pret:()=>pret(true),continuer:()=>termine()});cmd.surSource=()=>E.source();
 let titre='MANCHE 1',cligne=0,visTog=false,accTog=false;

 // ---------- État du match ----------
 const ma={m:1,p:0,t:0,s:[0,0],g:-1,z:0,cle:0};let horl=performance.now()/1000,t=0,attFin=0,ralenti=0,pretMoi=false,pretAdv=robot,fini=false,rendu=false,attente=0,compte=0,premier=true,stopT=0,conf=0,mortT=0,tueur=null,scoreFin=0,phraseFin='',gagne=false,abandon=false;
 const camp=(j,mm=ma.m)=>(j.n+(mm>MITEMPS?1:0))%2;
 const bot=T?creeBot(J[1],J[0],niv,T,m,{oeil,brume:(a,b)=>dansBrume(a,b)}):null;

 // ---------- Arme en vue première personne ----------
 const vm=new THREE.Group(),vmI=new THREE.Group();vm.add(vmI);cam.add(vm);const VA=[],E0=.42;let vmL=V(),vmT=0,recu=0,cul=0,chg=0,vmX=0,vmY=0,montre=0;
 {const s=STYLE[(moi||J[0]).heros],ma2=s.man;for(let i=0;i<3;i++){const w=fabrique(i,accent(moi||J[0])),g=new THREE.Group();g.add(w.g);w.bd=bras(s.peau,ma2,1);w.bg=bras(s.peau,ma2,-1);w.pd=V(.0,-.09,.05);w.pg=[V(-.02,-.1,.04),V(-.005,-.045,-.4),V(-.005,-.08,-.5)][i];w.bd.position.copy(w.pd);w.bg.position.copy(w.pg);w.bg.rotation.y=-.35;g.add(w.bd,w.bg);g.visible=i===0;w.o=g;vmI.add(g);VA.push(w)}
  vm.scale.setScalar(E0);vm.traverse(q=>{if(q.isMesh){q.castShadow=false;q.receiveShadow=false;q.frustumCulled=false}})}
 const POS=[[V(.2,-.19,-.46),V(0,-.112,-.42)],[V(.22,-.235,-.36),V(0,-.128,-.2)],[V(.23,-.25,-.34),V(0,-.142,-.2)]];
 const eclairG=new THREE.Group();{const g=new THREE.BufferGeometry(),p=[];for(let i=0;i<9;i++){const a=i/9*6.283,b=a+.24,r=i%2?.19:.1;p.push(0,0,0,Math.cos(a)*r,Math.sin(a)*r,0,Math.cos(b)*r*.35,Math.sin(b)*r*.35,0)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const mt=new THREE.MeshBasicMaterial({color:new THREE.Color('#ffd27a').multiplyScalar(2.2),transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});eclairG.add(new THREE.Mesh(g,mt));eclairG.visible=false;vm.add(eclairG)}
 const lum=new THREE.PointLight('#ffc070',0,14,1.6);S.add(lum);let lumT=0;

 // ---------- Effets ----------
 const traces=[];{const g=new THREE.CylinderGeometry(1,1,1,6,1,true);g.rotateX(Math.PI/2);for(let i=0;i<8;i++){const q=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));q.visible=false;q.frustumCulled=false;S.add(q);traces.push({q,t:0,l:1})}}let iTr=0;
 const trace=(a,b,c,gros,fin=1)=>{const e=traces[iTr++%8],l=a.distanceTo(b);if(l<.3)return;e.q.position.copy(a).lerp(b,.5);e.q.lookAt(b);e.t=e.d=gros?.6:.38;e.e=(gros?.03:.018)*fin;e.l=l;e.q.material.color.set(c).multiplyScalar(2.4);e.q.visible=true};
 const TROUS=48,trous=new THREE.InstancedMesh(new THREE.CircleGeometry(.075,9),new THREE.MeshBasicMaterial({color:'#15121c',transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),TROUS);trous.count=0;trous.frustumCulled=false;S.add(trous);let nTr=0;const dum=new THREE.Object3D();
 const trou=(p,n)=>{dum.position.copy(p).addScaledVector(n,.012);dum.up.set(0,1,0);if(Math.abs(n.y)>.9)dum.rotation.set(n.y>0?-Math.PI/2:Math.PI/2,0,0);else dum.lookAt(dum.position.x+n.x,dum.position.y,dum.position.z+n.z);dum.scale.setScalar(.8+Math.random()*.6);dum.updateMatrix();trous.setMatrixAt(nTr++%TROUS,dum.matrix);trous.count=Math.min(TROUS,nTr);trous.instanceMatrix.needsUpdate=true};
 // murs de glace : 2 murs de 3 pans au plus par joueur
 const pans=[];const gPan=new THREE.CylinderGeometry(.46,.66,2.3,6,1);gPan.scale(1,1,.42);const mPan=new THREE.MeshStandardMaterial({color:'#a9ecff',roughness:.12,metalness:.05,emissive:'#2a9fd0',emissiveIntensity:.35,transparent:true,opacity:.86,flatShading:true});for(let i=0;i<12;i++){const q=new THREE.Mesh(gPan,mPan);q.castShadow=true;q.receiveShadow=true;q.visible=false;S.add(q);pans.push({q,b:null,pv:0,t:0,n:0})}
 const casse=(e,gros)=>{if(!e.b)return;m.retire(e.b);e.b=null;e.q.visible=false;const p=e.q.position;M.part.jet(p.x,p.y,p.z,{n:gros?26:12,c:['#d6f8ff','#8fe4ff','#ffffff'],v:4,haut:2,t:.8,s:.2,rayon:1.2});M.son(gros?'brise':'glace',.5,p,1.1)};
 const mur=(p,axeX)=>{let ok=false;for(let k=-1;k<=1;k++){const x=p.x+(axeX?k*1.05:0),z=p.z+(axeX?0:k*1.05),y=m.sol(x,p.y+.7,z,.1);if(y<-50||Math.abs(x)>LX-.6||Math.abs(z)>LZ-.6||!m.libre(x,y,z,.18,2))continue;if(J.some(j=>j.vivant&&Math.abs(j.p.x-x)<.36+(axeX?.55:.25)&&Math.abs(j.p.z-z)<.36+(axeX?.25:.55)&&Math.abs(j.p.y-y)<2))continue;const e=pans.find(q=>!q.b)||pans[0];if(e.b)casse(e);e.q.position.set(x,y+1.12,z);e.q.rotation.set(0,axeX?0:Math.PI/2,(Math.random()-.5)*.1);e.q.scale.set(1.15,.02,1);e.q.visible=true;e.y=y;e.pv=210;e.t=14;e.n=0;e.b=m.boite(x,y,z,axeX?1.12:.44,2.25,axeX?.44:1.12,{pan:e});ok=true;M.part.jet(x,y+.3,z,{n:8,c:['#ffffff','#bff2ff'],v:2,haut:2,t:.6,s:.22})}if(ok)M.son('glace',.6,p,.85);return ok};
 const frappeMur=(b,brut,p)=>{const e=b.pan;if(!e||!e.b)return;e.pv-=brut;M.part.jet(p.x,p.y,p.z,{n:10,c:['#d6f8ff','#ffffff'],v:3,t:.5,s:.13});M.son('glace',.45,p,1.3);if(e.pv<=0)casse(e,true)};
 // nuages de brume
 const NB=26,brumes=[];const gB=new THREE.IcosahedronGeometry(1,2),mB=new THREE.MeshStandardMaterial({color:'#f4f7ff',roughness:1,emissive:'#aebbe0',emissiveIntensity:.42});for(let i=0;i<4;i++){const q=new THREE.InstancedMesh(gB,mB,NB);q.visible=false;q.frustumCulled=false;S.add(q);const l=[];for(let k=0;k<NB;k++){const a=k*2.4,h=(k%5)/4,r=Math.sqrt((k+.5)/NB)*2.7*(1-h*.35);l.push([Math.cos(a)*r,.35+h*2.1,Math.sin(a)*r,.85+((k*7)%5)*.13,k*1.7])}brumes.push({q,l,t:-1,p:V(),r:0})}
 const fiole=new THREE.Mesh(new THREE.SphereGeometry(.11,12,9),new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#9fc4ff',emissiveIntensity:.8}));fiole.visible=false;S.add(fiole);const vols=[];
 const brume=p=>{const e=brumes.reduce((a,b)=>b.t<a.t?b:a);e.t=9.5;e.p.copy(p);e.q.visible=true;e.q.position.copy(p);M.son('souffle',.6,p,.7)};
 function dansBrume(a,b){for(const e of brumes){if(e.t<=.2||e.r<1)continue;const c=e.p,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l=dx*dx+dy*dy+dz*dz||1e-6,u=borne(((c.x-a.x)*dx+(c.y+1.1-a.y)*dy+(c.z-a.z)*dz)/l,0,1),x=a.x+dx*u-c.x,y=a.y+dy*u-c.y-1.1,z=a.z+dz*u-c.z;if(x*x+y*y*1.3+z*z<e.r*e.r)return true}return false}
 // zone finale
 const zGeo=new THREE.CylinderGeometry(1,1,1,64,1,true);zGeo.translate(0,.5,0);const zMat=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t,a;void main(){float f=pow(1.-u.y,1.7),s=.55+.45*step(.5,fract(u.x*48.+u.y*3.-t*.5));float b=smoothstep(.03,.0,u.y);gl_FragColor=vec4(mix(vec3(.6,.25,1.),vec3(1.,.8,.2),b)*(f*s*.75+b*1.6)*a,1.);}'}),zMesh=new THREE.Mesh(zGeo,zMat);zMesh.visible=false;zMesh.frustumCulled=false;S.add(zMesh);
 const Z={r:14,actif:false};

 // ---------- Bruits (sons et oreilles du robot) ----------
 const entend=(p,portee,src,fort)=>{if(bot&&src!==J[1])bot.bruit(p,portee,fort);if(moi&&src!==moi&&moi.vivant){const d=moi.p.distanceTo(p);if(d<portee)E.bruit(Math.atan2(-(p.x-moi.p.x),-(p.z-moi.p.z)),fort?1:.35+.6*(1-d/portee))}};
 const sonPas=(j,k=1)=>{const d=cam.position.distanceTo(j.p),[n,v,r]=carte.pas;if(j===moi)M.son(n,v*.28*k,null,r*(.92+Math.random()*.16));else if(d<22)M.son(n,v*k*Math.pow(1-d/22,1.2)*1.25,null,r*(.92+Math.random()*.16));entend(j.p,22*k,j)};

 // ---------- Achats ----------
 const articles=j=>[{n:j.arme2===1?1:0,ok:j.argent>=ARMES[1].prix},{n:j.arme2===2?1:0,ok:j.argent>=ARMES[2].prix},{n:j.gilet>=50?1:0,ok:j.argent>=GILET.prix},...GADGETS.map((g,i)=>({n:j.gad[i],max:g.max,ok:j.argent>=g.prix}))];
 function paie(j,n){if(n<2){const a=ARMES[n+1];if(j.arme2===n+1||j.argent<a.prix)return false;if(j.achArme){j.argent+=ARMES[j.achArme].prix;j.achArme=0}if(j.argent<a.prix)return false;j.argent-=a.prix;j.arme2=j.arme=n+1;j.achArme=n+1;j.mun[n+1]=a.char;return true}
  if(n===2){if(j.gilet>=50||j.argent<GILET.prix)return false;j.argent-=GILET.prix;j.gilet=50;return true}const g=GADGETS[n-3];if(j.gad[n-3]>=g.max||j.argent<g.prix)return false;j.argent-=g.prix;j.gad[n-3]++;return true}
 const etale=()=>{if(moi)E.etal(moi.argent,articles(moi),camp(moi))};
 function achete(n){if(!moi||ma.p!==ACHAT||pretMoi)return;const a=moi.arme2;if(paie(moi,n)){M.son('jeton',.5);if(a!==moi.arme2)M.son('fer',.25,null,1.4);conf=1}else M.son('bois',.35,null,.7);etale()}
 function conseil(){if(!moi||ma.p!==ACHAT||pretMoi)return;let k=0;const f=n=>{if(paie(moi,n))k++};if(moi.arme2<2&&moi.argent>=ARMES[2].prix)f(1);else if(!moi.arme2)f(0);f(2);f(4);f(5);f(3);if(k)M.son('caisse',.4);conf=1;etale()}
 function pret(clic){if(!moi||ma.p!==ACHAT||pretMoi)return;pretMoi=true;E.magasin(false);if(clic&&cmd.source==='clavier')cmd.prendSouris();cmd.invite(true);R.evt('pret',{m:ma.m});publie();if(arbitre&&pretAdv&&ma.t>1.2)raccourcit()}
 const raccourcit=()=>{ma.t=Math.min(ma.t,1.2);if(ligne)R.evt('ph',etatMatch())};

 // ---------- Réseau ----------
 const etatMatch=()=>({j:jeton,m:ma.m,p:ma.p,t:r2(ma.t),s:[...ma.s],g:ma.g});
 const publie=()=>{if(!ligne||spect||!moi)return;const j=moi,s=j.st;R.publie({jo:{j:jeton,m:ma.m,v:Math.round(j.vie),q:Math.round(j.gilet),w:j.arme,d:j.cumul,vi:j.vivant?1:0,r:pretMoi?ma.m:0,s:[s.tirs,s.touches,s.tetes,s.best,s.elim]},...(arbitre?{ar:etatMatch()}:{})})};
 function litEtat(k){const j=J[k],e=R.etat(j.id),o=e&&e.jo;if(!o||typeof o!=='object'||o.j!==jeton)return;j.la=true;
  if(Array.isArray(o.s)){const q=o.s.map(v=>nb(v,0,999)||0);j.st.tirs=q[0]|0;j.st.touches=q[1]|0;j.st.tetes=q[2]|0;j.st.best=Math.min(90,q[3]||0);j.st.elim=q[4]|0}
  if(o.m!==ma.m)return;const v=nb(o.v,0,100),g=nb(o.q,0,50);if(v!==null&&j.vivant)j.vie=Math.max(1,v);if(g!==null)j.gilet=g;if(o.r===ma.m&&!spect)recoitPret();
  if(o.vi===0&&j.vivant&&(ma.p===MANCHE||ma.p===ZONE))tombe(j,null,false,0,0);
  if(moi&&j!==moi){const d=nb(o.d,0,1e5);if(d!==null)prendCumul(d,o.w)}}
 function litMatch(o){if(!o||typeof o!=='object'||o.j!==jeton)return;const M1=nb(o.m,1,MAXM),p=nb(o.p,1,5);if(M1===null||p===null)return;const mm=M1|0,pp=p|0,k=mm*10+pp,s=Array.isArray(o.s)?[nb(o.s[0],0,BUT)|0,nb(o.s[1],0,BUT)|0]:ma.s,tt=nb(o.t,0,DUREE[pp]);if(k===ma.cle){if(pp===ACHAT&&tt!==null&&tt<ma.t-.6)ma.t=tt;return}if(k<ma.cle)return;entre(mm,pp,s,o.g===0||o.g===1?o.g:-1,tt)}
 const recoitPret=()=>{if(pretAdv)return;pretAdv=true;if(arbitre&&pretMoi&&ma.p===ACHAT&&ma.t>1.2)raccourcit()};
 /** dégâts annoncés par l'adversaire : total depuis le début de la manche (un message perdu est rattrapé par le suivant) */
 function prendCumul(c,arme,par=adv){if(!moi||!par||!moi.vivant||ma.p!==MANCHE&&ma.p!==ZONE)return;const d=c-moi.recu;if(d<=0||c>12000)return;moi.recu=c;const tete=d>=1000;blesse(moi,tete?999:Math.min(d,400),tete,par,borne(arme|0,0,2))}
 function recoit(ty,d,de){const k=J.findIndex(j=>j.id===de);if(k<0||!d||typeof d!=='object'||moi&&J[k]===moi)return;const j=J[k];j.vuR=performance.now()/1000;
  if(ty==='f'){if(d.m!==ma.m)return;const x=nb(d.x,-LX-1,LX+1),y=nb(d.y,-1,12),z=nb(d.z,-LZ-1,LZ+1),a=nb(d.a,-1e4,1e4),i=nb(d.i,-1.5,1.5),s=nb(d.s,0,255);if(x===null||y===null||z===null||a===null||i===null||s===null||!j.lis)return;j.lis.pousse({x,y,z,a,i});j.drap=s|0;const w=nb(d.w,0,2);if(w!==null)j.arme=w|0;return}
  if(ty==='tir'){if(d.m!==ma.m)return;const x=nb(d.x,-300,300),y=nb(d.y,-300,300),z=nb(d.z,-300,300),w=nb(d.w,0,2);if(x===null||y===null||z===null||w===null)return;const n=performance.now()/1000;if(n-(j.dT||0)<.09)return;j.dT=n;j.arme=w|0;const b=V(x,y,z),h=d.h|0;effetTir(j,b,h?null:d.n|0,h);if(!h){const q=V().subVectors(b,j.p);const r=m.rayon(V(b.x-q.x*.004,b.y-.0,b.z-q.z*.004),q.normalize(),1.2);if(r&&r.b.pan)frappeMur(r.b,ARMES[j.arme].corps,b)}if(moi){const c=nb(d.c,0,12000);if(c!==null&&h)prendCumul(c,w,j)}return}
  if(ty==='mort'){if(d.m!==ma.m||!j.vivant)return;const z=d.k===1;tombe(j,z?J[1-k]:null,d.t===1,borne(d.w|0,0,2),nb(d.d,0,90)||0);return}
  if(ty==='gad'){if(d.m!==ma.m)return;const g=d.k|0,x=nb(d.x,-LX,LX),y=nb(d.y,-1,8),z=nb(d.z,-LZ,LZ);if(x===null||y===null||z===null)return;const n=performance.now()/1000;if(n-(j.dG||0)<.15)return;j.dG=n;const p=V(x,y,z);if(g===0)mur(p,d.a===1);else if(g===1)lance(j,p);else effetRuee(j);return}
  if(ty==='pret'){if(d.m===ma.m)recoitPret();return}
  if(ty==='ph'&&k===0)litMatch(d)}
 function parti(id){const k=J.findIndex(j=>j.id===id);if(k<0||fini||moi&&J[k]===moi||robot)return;if(spect){M.annonce('PARTIE INTERROMPUE',J[k].nom+' est parti',3);return}abandon=true;ma.g=im;gagne=true;M.fil(J[k].nom+' est parti.');if(ma.p<FIN)entre(ma.m,FIN,ma.s,im,null)}

 // ---------- Déroulé ----------
 function place(j,i){const d=carte.departs[camp(j)];j.p.set(d[0]+(Math.random()-.5)*3,0,d[1]);j.v.set(0,0,0);j.a=j.vue=d[2];j.i=j.tang=0;j.sol=true;if(j.lis)j.lis.l=[];j.vivant=true;j.vie=100;j.acc=j.vise=0;j.rech=j.tT=0;j.cumul=j.recu=0;j.ruee=0;j.achArme=0;j.arme=j.arme2;j.mun=ARMES.map(a=>a.char);j.drap=4;j.perso.act=null;j.perso.groupe.position.copy(j.p)}
 function entre(mm,p,s,g,tt){const neuve=mm!==ma.m||p===ACHAT;ma.m=mm;ma.p=p;ma.cle=mm*10+p;ma.s=[...s];ma.g=g;ma.t=tt??DUREE[p];ma.z=0;attFin=0;
  if(p!==FIN&&neuve&&(p===ACHAT||J.some(j=>!j.vivant)))nouvelleManche();
  if(p===ACHAT){const c=mm===MITEMPS+1,b=s.some(v=>v===BUT-1);titre=c?'ON CHANGE DE CÔTÉ':b?'BALLE DE MATCH':'MANCHE '+mm;if(spect)M.annonce(titre,s[0]+' à '+s[1],1.7);M.son('cloche',.4);
   if(!spect){cmd.lacheSouris();pretMoi=false;pretAdv=robot;conf=0;E.titre(titre);etale();E.magasin(true);cmd.invite(false)}if(bot){for(const n of bot.achats(J[1].argent))paie(J[1],n)}}
  if(p===MANCHE){if(!spect){if(!pretMoi&&!conf&&!moi.arme2)conseil2();pretMoi=true;E.magasin(false);if(cmd.source==='clavier'&&!cmd.verrouille){cmd.refus=false;cmd.prendSouris();stopT=.5}if(premier){premier=false;E.rappel(11)}}M.annonce(mm===1?'C\'EST PARTI !':titre,mm===1?NOMS[ci]+' : premier à '+BUT+' manches':'',1.1);M.son('cloche',.6,null,1.3)}
  if(p===ZONE){M.annonce('ZONE FINALE','Rejoins le centre, vite !',2.2,'#c79bff');M.son('gros',.5,null,.6);M.son('cloche',.5,null,.7)}
  if(p===FINM)finManche();if(p===FIN)finMatch();E.scores(s[spect?0:im],s[spect?1:1-im]);publie()}
 const conseil2=()=>{const a=ma.p;ma.p=ACHAT;pretMoi=false;conseil();ma.p=a;if(moi.arme2)M.fil('Achat automatique : '+ARMES[moi.arme2].nom)};
 function nouvelleManche(){for(const j of J){if(!j.vivant){j.arme2=0;j.gilet=0;j.gad=[0,0,0]}place(j)}for(const e of pans)if(e.b){m.retire(e.b);e.b=null;e.q.visible=false}for(const e of brumes){e.t=-1;e.r=0;e.q.visible=false}vols.length=0;fiole.visible=false;nTr=0;trous.count=0;ralenti=0;mortT=0;tueur=null;visTog=accTog=false;E.joueurs(J_(0),J_(1),camp(spect?J[0]:moi),camp(spect?J[1]:adv));if(bot)bot.manche(camp(J[1]))}
 const J_=i=>{const j=spect?J[i]:i?adv:moi;return{h:j.heros,nom:j.nom}};
 function finManche(){const g=ma.g,j=J[g];for(let k=0;k<2;k++){const q=J[k];if(spect||!local(q))continue;const gn=k===g;q.pertes=gn||g<0?0:q.pertes+1;q.argent=Math.min(9000,q.argent+(gn?3000:2100+Math.min(3,q.pertes)*350))}
  const d=ma.s[im]+' à '+ma.s[1-im];if(g<0)M.annonce('ÉGALITÉ','Personne ne marque',2.6,'#fff');else if(spect)M.annonce(j.nom.toUpperCase()+' MARQUE',d,2.6);else if(g===im)M.annonce('MANCHE GAGNÉE',d,2.6);else M.annonce('MANCHE PERDUE',d,2.6,'#ff8a5a');
  if(!spect)M.son(g===im?'jeton':'chute',.5);if(g===im&&!spect)M.son('grelots',.3);if(g>=0&&j.vivant)j.perso.joue('salut',1.2)}
 function verdict(){ // seul l'arbitre décide de la fin de manche
  if(!arbitre||ma.p!==MANCHE&&ma.p!==ZONE)return;const a=J[0].vivant,b=J[1].vivant,s=[...ma.s];let g=-1;if(a!==b){g=a?0:1;s[g]=Math.min(BUT,s[g]+1)}entre(ma.m,FINM,s,g,null)}
 function suite(){if(!arbitre)return;if(ma.s.some(v=>v>=BUT)||ma.m>=MAXM){const g=ma.s[0]===ma.s[1]?-1:ma.s[0]>ma.s[1]?0:1;entre(ma.m,FIN,ma.s,g,null)}else entre(ma.m+1,ACHAT,ma.s,-1,null)}
 function score(j,g){const s=j.st,k=j.n,e=Math.min(5,s.elim),v=ma.s[k],a=ma.s[1-k];let x=e*100+Math.min(e,s.tetes)*60+v*100+(g?700+Math.max(0,5-a)*100:0);return Math.round(borne(x*(robot?[.5,1,1.5,2][niv]:1),0,5000))}
 function finMatch(){if(fini)return;fini=true;const g=ma.g;gagne=!spect&&g===im;ma.t=DUREE[FIN];cmd.lacheSouris();cmd.invite(false);E.magasin(false);for(const j of J){j.vivant=true;j.vie=100}
  const w=J[g<0?0:g],l=J[1-w.n];for(const j of J){j.v.set(0,0,0);j.acc=j.vise=0;if(j.lis)j.lis.l=[]}w.p.set(0,0,26);place2(w);l.p.set(-1.7,0,25.5);place2(l);w.a=w.vue=Math.PI;l.a=l.vue=Math.PI-.5;E.magasin(false);if(spect)cmd.tac.style.visibility='hidden';
  if(spect){M.annonce(g<0?'MATCH NUL':w.nom.toUpperCase()+' GAGNE',ma.s[0]+' à '+ma.s[1],4);return}
  scoreFin=score(moi,gagne);phraseFin=abandon?'Ton adversaire est parti. Tu gagnes !':g<0?'Match nul, '+ma.s[im]+' à '+ma.s[1-im]+'.':gagne?'Tu gagnes '+ma.s[im]+' à '+ma.s[1-im]+' !':'Tu perds '+ma.s[im]+' à '+ma.s[1-im]+'. La revanche ?';if(abandon)scoreFin=Math.max(scoreFin,1300);
  const pc=s=>s.tirs?Math.round(Math.min(1,s.touches/s.tirs)*100)+' %':'0 %',me=s=>s.best?s.best.toFixed(1).replace('.',',')+' m':'aucun',L=f=>[f(moi.st),f(adv.st)];
  E.tableau(g<0?'MATCH NUL':gagne?'VICTOIRE !':'DÉFAITE',gagne?'#ffd21f':'#ff8a5a',[{n:moi.nom,c:CAMPS[camp(moi)].c},{n:adv.nom,c:CAMPS[camp(adv)].c}],[['Manches',ma.s[im],ma.s[1-im]],['Éliminations',...L(s=>s.elim)],['Têtes',...L(s=>s.tetes)],['Précision',...L(pc)],['Meilleur tir',...L(me)]],scoreFin);
  M.son(gagne?'victoire':'cloche',.6)}
 const place2=j=>{for(let y=3.5;y>=0;y-=.05)if(!m.libre(j.p.x,y,j.p.z,.3,1.7)){j.p.y=y+.05;break}j.p.y=Math.max(0,m.sol(j.p.x,j.p.y+.1,j.p.z,.2))};
 function termine(){if(rendu||spect||!fini)return;rendu=true;R.fin(scoreFin,phraseFin,{gagne,bot:robot?niv:null})}

 // ---------- Dégâts ----------
 function blesse(j,brut,tete,par,arme,dist){if(!j.vivant||ma.p!==MANCHE&&ma.p!==ZONE)return 0;let d=brut;if(tete)d=999;else{const a=Math.min(j.gilet,d);j.gilet-=a;d-=a}j.vie-=d;
  if(par&&j===moi){const a=Math.atan2(-(par.p.x-j.p.x),-(par.p.z-j.p.z));E.blesse(a);M.son('coup2',.55);M.secousse=DO(.16);cmd.vibre(120,.7)}if(par&&bot&&j===J[1])bot.touche(par.p);j.perso.eclair(.9);if(j!==moi)j.perso.joue('touche',.3);
  if(j.vie<=0){const di=dist||(par?par.p.distanceTo(j.p):0);if(ligne&&j===moi)R.evt('mort',{m:ma.m,t:tete?1:0,w:arme,k:par?1:0,d:r2(di)});tombe(j,par,tete,arme,di)}else if(ligne)publie();return d}
 function tombe(j,par,tete,arme,dist){if(!j.vivant)return;j.vivant=false;j.vie=0;j.v.set(0,Math.max(0,j.v.y),0);const p=j.p;M.part.jet(p.x,p.y+1.2,p.z,{n:34,c:['#ffd21f','#ffffff','#ff7ac0','#7fe3ff','#8dff7a'],v:5,haut:3,t:1.3,s:.17,g:7});M.part.jet(p.x,p.y+.8,p.z,{n:14,c:['#e9eefc','#cfd8ee'],v:2,haut:1,t:.9,s:.5,g:-.4});M.son('chute',.6,p);
  if(par){if(local(par))par.st.elim++;if(par===moi||robot&&!spect){par.argent=Math.min(9000,par.argent+300)}M.fil(par.nom+' ▸ '+j.nom+(tete?' (tête !)':' ('+ARMES[arme].nom+')'));if(par===moi){E.touche(2);E.chiffre(V(p.x,p.y+1.9,p.z),tete?'TÊTE !':'ÉLIMINÉ',tete?'#ffd21f':'#ff6a4a');M.son(tete?'cloche':'gros',.6,null,tete?1.5:1.4);cmd.vibre(160,.8)}}else M.fil(j.nom+' est éliminé par la zone');
  ralenti=1.15;if(j===moi){mortT=.001;tueur=par;visTog=accTog=false;M.secousse=DO(.25)}attFin=ligne?.45:.12;publie()}

 // ---------- Tir ----------
 const o1=V(),d1=V(),dr=V(),du=V();
 function vise(o,d,j){const c=j.acc,p=j.p,y0=p.y-(j.monteV||0),hy=y0+melange(1.45,1.03,c),fx=-Math.sin(j.a)*.05*c,fz=-Math.cos(j.a)*.05*c;let b=null;const ox=o.x-p.x-fx,oy=o.y-hy,oz=o.z-p.z-fz,q=ox*d.x+oy*d.y+oz*d.z,k=ox*ox+oy*oy+oz*oz-.3*.3,D=q*q-k;if(D>0&&-q-Math.sqrt(D)>0)b={d:-q-Math.sqrt(D),z:2};const t=rayonJoueur(o,d,{x:p.x,y:y0,z:p.z},.27,melange(1.17,.76,c));if(t!==null&&(!b||t<b.d))b={d:t,z:o.y+d.y*t-y0<melange(.48,.3,c)?3:1};return b}
 function tire(j){const A=ARMES[j.arme],lo=j===moi;if(j.tT>0||j.rech>0||j.ruee>0)return;if(j.mun[j.arme]<=0){if(lo)M.son('touche',.6,null,.8);recharge(j);return}
  j.mun[j.arme]--;j.tT=A.cad;j.st.tirs++;oeil(j,o1);avant(j.a,j.i,d1);dr.set(Math.cos(j.a),0,-Math.sin(j.a));du.crossVectors(dr,d1);const a=Math.random()*6.283,r=Math.sqrt(Math.random())*j.disp;d1.addScaledVector(dr,Math.cos(a)*r).addScaledVector(du,Math.sin(a)*r).normalize();
  const w=m.rayon(o1,d1,220),q=J[1-j.n],t=q.vivant?vise(o1,d1,q):null;let h=0,fin,nf=0;if(t&&(!w||t.d<w.d)){h=t.z;fin=o1.clone().addScaledVector(d1,t.d)}else if(w)fin=w.p.clone();else fin=o1.clone().addScaledVector(d1,140);if(!h&&w)nf=w.n.x?(w.n.x>0?1:2):w.n.y?(w.n.y>0?3:4):w.n.z>0?5:6;
  if(h){j.st.touches++;if(h===2)j.st.tetes++;j.st.best=Math.max(j.st.best,Math.round(t.d*10)/10);const b=h===2?1000:h===3?A.jambes:A.corps;j.cumul+=b;if(lo){E.touche(h===2?1:0);E.chiffre(fin,h===2?'TÊTE':String(b>150?'CRAC':b),h===2?'#ffd21f':'#ffffff');M.son(h===2?'cloche':'coup1',.5,null,h===2?1.7:1.5)}}
  j.perso.joue('tire',.16);j.recul=A.recul;j.disp=Math.min(.12,j.disp+A.recul*.55);
  if(lo){recu=1;cul=j.arme===2?1:.45;j.i=borne(j.i+A.recul*(j.vise>.5?.8:1),-1.45,1.45);j.a+=(Math.random()-.5)*A.recul*.5;M.secousse=DO(A.recul*1.2);cmd.vibre(j.arme===2?110:50,j.arme===2?.8:.4)}else if(j===J[1]&&robot){j.i+=A.recul*.6}
  if(ligne&&lo)R.evt('tir',{m:ma.m,w:j.arme,x:r2(fin.x),y:r2(fin.y),z:r2(fin.z),h,c:j.cumul,n:nf});
  effetTir(j,fin,nf,h);if(!h&&w&&w.b.pan)frappeMur(w.b,A.corps,fin);
  if(h&&(!q.lis))blesse(q,h===2?999:h===3?A.jambes:A.corps,h===2,j,j.arme,t.d);if(ligne)publie();
  if(j.mun[j.arme]<=0&&j.arme!==2)j.autoR=.35;else if(j.mun[j.arme]<=0)j.autoR=1}
 const NF=[null,V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)];
 function effetTir(j,fin,nf,h){const A=ARMES[j.arme],b=V();if(j===moi&&montre>.5){VA[j.arme].bouche.getWorldPosition(b)}else if(j===moi&&moi.vivant){avant(j.a,j.i,b);b.multiplyScalar(4).add(oeil(j,V()));b.y-=.32}else{j.perso.groupe.updateMatrixWorld(true);j.armes3[j.arme].bouche.getWorldPosition(b)}
  trace(b,fin,j===moi?'#9fe8ff':'#ffb060',j.arme===2,j===moi&&montre<.5?.4:1);lum.position.copy(b);lum.intensity=j.arme===2?70:40;lumT=.07;const d=fin.clone().sub(b).normalize();if(j!==moi||montre>.5){M.part.jet(b.x,b.y,b.z,{n:j.arme===2?9:5,c:['#ffe6a0','#ffb040','#ffffff'],v:5,dir:d,cone:.35,t:.16,s:.13,g:0,lum:2.2});M.part.jet(b.x,b.y,b.z,{n:4,c:'#cfd6e4',v:1.4,dir:d,cone:.5,t:.55,s:.16,g:-.5})}
  if(j===moi){eclairG.visible=true;eclairG.rotation.z=Math.random()*6}
  for(const[n,v,r]of A.son)M.son(n,j===moi?v*.8:v,j===moi?null:j.p,r*(.96+Math.random()*.08));
  if(h){M.part.jet(fin.x,fin.y,fin.z,{n:h===2?20:11,c:h===2?['#ffd21f','#ffffff','#ff9d3a']:['#ffffff','#ffe28a','#7fe3ff'],v:3.6,haut:1.2,t:.5,s:.13,lum:1.5});if(!J[1-j.n].lis||spect||j!==moi){}else{J[1-j.n].perso.eclair(.9);J[1-j.n].perso.joue('touche',.3)}}
  else{const n=NF[nf];if(n){trou(fin,n);M.part.jet(fin.x,fin.y,fin.z,{n:12,c:[carte.col,'#ffffff','#8a8f9c'],v:3,dir:n,cone:.7,t:.55,s:.11});M.part.jet(fin.x,fin.y,fin.z,{n:4,c:carte.col,v:.8,dir:n,cone:.6,t:.8,s:.34,g:-.3})}M.son('marteau',.3,fin,1.6);if(moi&&j!==moi&&moi.vivant){ // sifflement d'une balle qui passe près
    const o=oeil(moi,V()).sub(b),u=borne(o.dot(d),0,b.distanceTo(fin)),e=o.addScaledVector(d,-u).length();if(e<1.6&&u>4){M.son('souffle',.5,null,1.9);M.secousse=DO(.05)}}}
  entend(j.p,A.bruit,j,true)}
 function recharge(j){const A=ARMES[j.arme];if(j.rech>0||j.mun[j.arme]>=A.char)return;j.rech=A.rech;j.rechA=j.arme;j.vise=Math.min(j.vise,.5);if(j===moi){visTog=false;M.son('fer',.2,null,1.5)}entend(j.p,11,j)}
 function change(j,n){if(n===j.arme||n&&n!==j.arme2)return;j.arme=n;j.rech=0;j.autoR=0;j.tT=Math.max(j.tT*.5,.32);if(j===moi){visTog=false;vmT=1;M.son('fer',.22,null,1.8)}if(ligne)publie()}
 function gadget(j,k){if(!(j.gad[k]>0)||ma.p!==MANCHE&&ma.p!==ZONE)return;const f=V(-Math.sin(j.a),0,-Math.cos(j.a));let p=null,ax=0;
  if(k===0){ax=Math.abs(f.z)>=Math.abs(f.x)?1:0;p=j.p.clone().addScaledVector(f,1.75);if(!mur(p,!!ax)){if(j===moi)M.son('bois',.4,null,.7);return}}
  else if(k===1){oeil(j,o1);avant(j.a,j.i+.06,d1);const r=m.rayon(o1,d1,15),l=r?Math.max(.6,r.d-.7):15;p=o1.clone().addScaledVector(d1,l);const y=m.sol(p.x,p.y+.2,p.z,.1);p.y=y>-50?y:0;p.x=borne(p.x,-LX+.5,LX-.5);p.z=borne(p.z,-LZ+.5,LZ-.5);lance(j,p)}
  else{const l=Math.hypot(j.v.x,j.v.z);j.rd.copy(l>.8?V(j.v.x/l,0,j.v.z/l):f);j.ruee=.2;j.rech=0;p=j.p.clone();effetRuee(j)}
  j.gad[k]--;if(ligne&&j===moi)R.evt('gad',{m:ma.m,k,x:r2(p.x),y:r2(p.y),z:r2(p.z),a:ax})}
 const effetRuee=j=>{M.son('souffle',.6,j===moi?null:j.p,1.3);entend(j.p,18,j);M.part.jet(j.p.x,j.p.y+.8,j.p.z,{n:22,c:['#ffd21f','#fff3b0','#ffffff'],v:2.4,t:.5,s:.18,g:0,rayon:.8,lum:1.6})};
 const lance=(j,p)=>{const a=oeil(j,V());vols.push({a,b:p,t:0,d:.25+a.distanceTo(p)*.03});M.son('souffle',.4,j===moi?null:j.p,1.6)};

 // ---------- Corps ----------
 function simule(j,c,dt,lib){const A=ARMES[j.arme],vivant=j.vivant&&lib;let k=vivant&&c.acc?1:0;if(!k&&j.acc>.3&&!m.libre(j.p.x,j.p.y,j.p.z,j.r-.04,1.7))k=1;j.acc=lisse(j.acc,k,13,dt);if(Math.abs(j.acc-k)<.01)j.acc=k;j.h=melange(1.72,1.3,j.acc);
  const vz=vivant&&c.vise&&j.rech<=0&&j.ruee<=0&&(j!==moi||vmT<.5)?1:0;j.vise=borne(j.vise+(vz?1:-1.4)*dt/(A.lunette?.2:.13),0,1);
  let l=Math.hypot(c.x,c.y);if(l>1){c.x/=l;c.y/=l;l=1}let vm0=A.vit*(1-.56*j.acc)*(1-(A.lunette?.5:.25)*j.vise);if(c.marche)vm0=Math.min(vm0,2.5);const s=Math.sin(j.a),q=Math.cos(j.a),tx=vivant?(c.x*q-c.y*s)*vm0:0,tz=vivant?(-c.x*s-c.y*q)*vm0:0,g=j.sol?14:3.4;
  if(j.ruee>0){j.ruee-=dt;j.v.x=j.rd.x*17;j.v.z=j.rd.z*17;j.v.y=Math.max(j.v.y,0);if(j.ruee<=0){j.v.x*=.35;j.v.z*=.35}if(Math.random()<.8)M.part.jet(j.p.x,j.p.y+.7,j.p.z,{n:3,c:['#ffd21f','#fff'],v:.6,t:.45,s:.2,g:0,rayon:.6,lum:1.5})}else{j.v.x=lisse(j.v.x,tx,g,dt);j.v.z=lisse(j.v.z,tz,g,dt)}
  if(vivant&&c.saut&&j.sol){j.v.y=5.7;j.sol=false;if(j===moi)M.son('souffle',.12,null,1.8)}const vy=j.v.y;j.v.y=Math.max(-24,j.v.y-17*dt);const avS=j.sol;m.bouge(j,dt,.5);j.monteV=Math.max(-.5,Math.min(.5,j.monte||0));if(j.p.y<-6){j.p.set(carte.departs[camp(j)][0],0,carte.departs[camp(j)][1]);j.v.set(0,0,0)}
  if(j.sol&&!avS&&vy<-3.5){sonPas(j,1.15);if(j===moi)vmY-=.02;M.part.jet(j.p.x,j.p.y+.05,j.p.z,{n:6,c:carte.col,v:1.4,t:.4,s:.2,g:1})}
  j.vit=Math.hypot(j.v.x,j.v.z);if(j.sol&&j.vit>.6&&j.vivant){j.pas+=j.vit*dt;if(j.pas>1.9){j.pas=0;if(j.vit>2.75&&j.acc<.5)sonPas(j,borne(j.vit/5,.6,1.1))}}
  const u=j.vit/A.vit,ci2=melange(A.disp[0],A.disp[1],j.vise*j.vise)*(1-.35*j.acc)+Math.max(0,u-.12)*A.mouv*(j.acc>.5?.6:1)+(j.sol?0:.085);j.disp=lisse(j.disp,ci2,ci2>j.disp?22:j.vise>.6?10:7,dt);
  j.tT=Math.max(0,j.tT-dt);if(j.rech>0){j.rech-=dt;if(j.rech<=0){j.rech=0;j.mun[j.arme]=A.char;if(j===moi)M.son('marteau',.35,null,1.5)}}else if(j.autoR>0){j.autoR-=dt;if(j.autoR<=0)recharge(j)}
  if(!vivant)return;if(c.arme!==null&&c.arme!==undefined)change(j,c.arme);if(c.rech)recharge(j);if(c.g>=0)gadget(j,c.g);if(c.tir)tire(j)}
 function distant(j,dt){const e=j.lis.lit();if(!e)return;const x=j.p.x,z=j.p.z;j.p.set(e.x,e.y||0,e.z);j.v.set(dt>0?(e.x-x)/dt:0,0,dt>0?(e.z-z)/dt:0);j.vit=lisse(j.vit,Math.min(9,e.v||0),12,dt);if(typeof e.a==='number')j.a=e.a;if(typeof e.i==='number')j.i=borne(e.i,-1.5,1.5);const s=j.drap|0;j.acc=lisse(j.acc,s&1,12,dt);j.vise=lisse(j.vise,s&2?1:0,12,dt);j.sol=!!(s&4);if(j.sol&&j.vit>.6&&j.vivant&&(ma.p===MANCHE||ma.p===ZONE)){j.pas+=j.vit*dt;if(j.pas>1.9){j.pas=0;if(j.vit>2.75&&j.acc<.5&&!(s&8))sonPas(j,borne(j.vit/5,.6,1.1))}}}
 /** pose le personnage 3D d'un joueur */
 function pose(j,dt,vu){const p=j.perso,g=p.groupe;g.visible=vu;j.armes3.forEach((w,i)=>w.g.visible=i===j.arme&&j.vivant&&!fini);j.veste.visible=j.gilet>0&&!fini;if(!vu){return}g.position.set(j.p.x,j.p.y-(j.monteV||0),j.p.z);j.vue=j.vue+angle(j.vue,j.a)*(j.lis?1:Math.min(1,dt*18));g.rotation.y=j.vue+Math.PI;
  const an=fini?(ma.g===j.n?'danse':ma.g<0?'repos':'repos'):!j.vivant?'ko':'vise';p.maj(dt,{v:j.vivant&&!fini?j.vit:0,anim:an,tangage:an==='vise'?j.i:0});if(an==='vise'){const c=j.acc,s=j.sol?0:1;if(c>.01){p.hanches.position.y-=.42*c;p.jambeG.rotation.x-=1.55*c;p.jambeD.rotation.x-=1.05*c;p.genouG.rotation.x+=2.15*c;p.genouD.rotation.x+=2.25*c;p.torse.rotation.x+=.12*c;p.brasD.rotation.x-=.12*c}if(s&&!c){p.jambeG.rotation.x-=.7;p.genouG.rotation.x+=1;p.genouD.rotation.x+=.6}if(j.rech>0){p.brasG.rotation.x+=.5+Math.sin(t*9)*.25;p.brasD.rotation.x+=.45}}}

 // ---------- Joueur local ----------
 let cE={};const cAss=V();let assT=0,assVu=false;
 function moiMaj(dt,dj){const e=cmd.lis(dt);cE=e;const mode=cmd.source;
  if(E.ouvert){for(let i=1;i<=6;i++)if(e.p['m'+i])achete(i-1);if(mode==='manette'){const b=cmd.bp||(()=>false),x=(b(15)||e.x>.6?1:0)-(b(14)||e.x<-.6?1:0),y=(b(13)||e.y<-.6?1:0)-(b(12)||e.y>.6?1:0),col=M.w<=560?2:3;cligne-=dt;if(x||y){if(cligne<=0){E.focus(E.foc<0?0:x+y*col);cligne=.2;M.son('touche',.4)}}else cligne=0;if(e.p.saut&&E.foc>=0)achete(E.foc);if(e.p.rech)conseil();if(e.p.ok||e.p.acc)pret(true)}else{if(e.p.saut)conseil();if(e.p.ok)pret(true)}return}
  if(!moi.vivant||ma.p===FIN){if(ma.p===FIN&&(e.p.ok||e.p.saut)&&ma.t<DUREE[FIN]-1.2)termine();return}
  // regard : plus lent dans la lunette, et freiné près de la cible au doigt ou à la manette
  let k=Math.tan(cam.fov*Math.PI/360)/Math.tan(fovB*Math.PI/360),aide=0;if((mode==='tactile'||mode==='manette')&&adv.vivant&&(ma.p===MANCHE||ma.p===ZONE)){assT-=dt;oeil(moi,o1);cAss.set(adv.p.x,adv.p.y+melange(1.05,.6,adv.acc),adv.p.z);if(assT<=0){assT=.1;assVu=!dansBrume(o1,cAss)&&m.voit(o1,cAss)}if(assVu){const x=cAss.x-o1.x,y=cAss.y-o1.y,z=cAss.z-o1.z,l=Math.hypot(x,z),da=angle(moi.a,Math.atan2(-x,-z)),di=Math.atan2(y,l)-moi.i,c=melange(.13,.045,moi.vise)+.5/Math.max(4,l);if(Math.hypot(da,di)<c&&(Math.abs(e.rx)+Math.abs(e.ry)>1e-5||Math.hypot(e.x,e.y)>.2)){aide=1;const q=dt*1.7;moi.a+=da*q;moi.i+=di*q*.6}}}
  k*=aide?.55:1;if(mode==='tactile')k*=1.15;moi.a+=e.rx*k;moi.i=borne(moi.i+e.ry*k,-1.45,1.45);vmX=lisse(vmX,borne(e.rx*.8,-.05,.05),12,dt);vmY=lisse(vmY,borne(-e.ry*.8,-.05,.05),12,dt);
  const lib=ma.p===MANCHE||ma.p===ZONE||ma.p===FINM;if(mode==='clavier'){visTog=false;accTog=false}else{if(e.p.acc)accTog=!accTog;if(mode==='tactile'&&e.p.vise)visTog=!visTog;if(e.p.saut)accTog=false}
  const c={x:e.x,y:e.y,vise:e.t.vise&&mode!=='tactile'||visTog,acc:mode==='clavier'?e.t.acc:accTog,marche:e.t.marche,saut:e.p.saut,rech:e.p.rech,tir:e.p.tir||e.t.tir&&(moi.arme!==0||moi.tT<=0),arme:null,g:e.p.g0?0:e.p.g1?1:e.p.g2?2:-1};
  if(e.p.m1&&moi.arme2)c.arme=moi.arme2;if(e.p.m2)c.arme=0;if(e.p.arme||e.molette)c.arme=moi.arme?0:moi.arme2||0;if(ma.p===FINM){c.tir=0;c.g=-1}if(attFin>0&&!adv.vivant)c.tir=0;simule(moi,c,dj,lib)}
 let fovB=66;M.surTaille=(w,h)=>{const f=66;fovB=w<h?Math.min(92,2*Math.atan(Math.tan(f*Math.PI/360)*Math.min(1.55,h/w*.72))*180/Math.PI):f;if(carte.halos)carte.halos.uniforms.h.value=M.part.m.uniforms.h.value;H2=M.part.m.uniforms.h.value};let H2=700;M.surTaille(M.w,M.h);
 function majArme(dt){const j=moi,A=ARMES[j.arme],w=VA[j.arme],L=A.lunette&&j.vise>.86,on=j.vivant&&!fini&&ma.p>0&&!L;montre=on?1:0;vm.visible=on;VA.forEach((x,i)=>x.o.visible=i===j.arme);vmT=Math.max(0,vmT-dt*3.6);recu=lisse(recu,0,j.arme===2?6:10,dt);cul=Math.max(0,cul-dt/(j.arme===2?1.05:.3));
  const u=j.vise*j.vise*(3-2*j.vise),P0=POS[j.arme],b=borne(j.vit/5,0,1)*(j.sol?1:.2)*(1-u*.85),ph=t*(6+j.vit*1.05);vmL.copy(P0[0]).lerp(P0[1],u);
  vmI.position.set(Math.cos(ph)*.014*b-vmX*.9,Math.abs(Math.sin(ph))*-.018*b+Math.sin(t*1.7)*.004*(1-u)-vmY*.6-vmT*.3-(j.sol?0:.02),recu*(j.arme===2?.13:.07));vmI.rotation.set(recu*(j.arme===2?.2:.13)*(1-u*.6)-vmT*.9+vmY*.7,vmX*1.6+.035*(1-u),Math.sin(ph)*.02*b+vmX*1.5);vmI.position.add(vmL);
  // rechargement : l'arme bascule, la main gauche change le chargeur, puis la culasse claque
  if(j.rech>0){const v=1-j.rech/A.rech,k=Math.sin(Math.min(1,v*1.08)*Math.PI),bosse=(a,c)=>v>a&&v<c?Math.sin((v-a)/(c-a)*Math.PI):0,ch=v<.2?0:v<.42?(v-.2)/.22:v<.62?1:v<.78?1-(v-.62)/.16:0;vmI.rotation.x+=.32*Math.min(1,k*1.6);vmI.rotation.z+=.42*Math.min(1,k*1.6);vmI.position.y+=.02*k;w.chargeur.position.set(0,-ch*.34,ch*.06);w.chargeur.visible=!(v>.42&&v<.62)||j.arme!==0;const s=Math.min(1,k*2.2);w.bg.position.copy(w.pg).lerp(V(-.01,-.2-ch*.34,-.1),s);w.culasse.position.z=bosse(.8,.99)*.1;if(v>.62&&chg<.62)M.son('marteau',.3,null,1.9);chg=v}
  else{chg=0;w.chargeur.position.set(0,0,0);w.chargeur.visible=true;w.bg.position.copy(w.pg);const q=j.arme===2?(cul<.8&&cul>.15?Math.sin((.8-cul)/.65*Math.PI):0):cul*1.6;w.culasse.position.z=q*(j.arme===2?.11:.05);if(j.arme===2){w.bd.position.copy(w.pd).add(V(q*.05,q*.1,q*.1-0));if(q>0)vmI.rotation.z-=q*.09;if(cul<.8&&cul>.75&&chg===0&&!majArme.k){majArme.k=1;M.son('fer',.2,null,1.7)}if(cul<=.1)majArme.k=0}}
  if(eclairG.visible){w.bouche.updateWorldMatrix(true,false);const p=w.bouche.getWorldPosition(o1);cam.updateMatrixWorld();vm.worldToLocal(p);eclairG.position.copy(p);eclairG.scale.setScalar((j.arme===2?1.6:1)*(.8+Math.random()*.5));if(lumT<.025)eclairG.visible=false}}
 function majCam(dt){const a=fovB;let f=a;
  if(fini){const j=J[ma.g<0?0:ma.g],b=t*.12,k=M.w>M.h?.95:0;cam.position.set(j.p.x+Math.sin(b)*.9+.2,j.p.y+1.5,j.p.z+4);cam.lookAt(j.p.x+k,j.p.y+(M.w>M.h?.95:.35),j.p.z);f=M.w>M.h?50:64}
  else if(spect){const j=suivi;avant(j.a,borne(j.i,-.5,.5),d1);oeil(j,o1);o1.y+=.55;dr.copy(d1).multiplyScalar(-1);const r=m.rayon(o1,dr,3.4),l=r?Math.max(.4,r.d-.25):3.4;du.copy(o1).addScaledVector(dr,l);cam.position.lerp(du,cam.position.distanceTo(du)>9?1:Math.min(1,dt*12));o1.addScaledVector(d1,12);cam.lookAt(o1)}
  else if(!moi.vivant){mortT+=dt;const c=tueur&&tueur.vivant?tueur.p:adv.p,x=c.x-moi.p.x,z=c.z-moi.p.z,l=Math.hypot(x,z)||1;o1.set(moi.p.x,moi.p.y+1.1,moi.p.z);dr.set(-x/l*.8+z/l*.45,.62,-z/l*.8-x/l*.45).normalize();const r=m.rayon(o1,dr,3.2),d=(r?Math.max(.5,r.d-.25):3.2)*Math.min(1,.35+mortT*1.6);cam.position.copy(o1).addScaledVector(dr,d);const v=V(moi.p.x,moi.p.y+.7,moi.p.z).lerp(V(c.x,c.y+1.2,c.z),borne((mortT-.7)*.9,0,.82));cam.lookAt(v);f=melange(a,a*.72,borne(mortT-.9,0,1))}
  else{const j=moi,A=ARMES[j.arme],b=borne(j.vit/5,0,1)*(j.sol?1:0)*(1-j.vise*.8)*(doux?.3:1);oeil(j,cam.position);cam.position.y+=Math.abs(Math.sin(t*(3+j.vit*.52)))*-.035*b;const s=j.vise*(j.acc>.5?.35:1)*(A.lunette?.0011:0);cam.rotation.set(j.i+Math.sin(t*1.3)*s,j.a+Math.sin(t*.9+1)*s,0);const u=j.vise*j.vise*(3-2*j.vise);f=2*Math.atan(Math.tan(a*Math.PI/360)/melange(1,A.zoom,u))*180/Math.PI;if(j.ruee>0)f*=1.12}
  if(Math.abs(cam.fov-f)>.02){cam.fov=moi&&moi.vivant&&!fini?lisse(cam.fov,f,26,dt||.016):f;cam.updateProjectionMatrix()}}

 // ---------- Boucle ----------
 let fluxT=0,pubT=0,brT=0;
 function maj(dt){const n=performance.now()/1000,dr2=ligne?borne(n-horl,0,20):dt;horl=n;t+=dt;
  if(!ma.p){attente+=dr2;if(!annonce1){annonce1=1;if(!robot&&ligne)M.annonce('EN ATTENTE',spect?'Les joueurs arrivent':'On attend '+adv.nom,60,'#fff')}if(ligne)for(let k=0;k<2;k++)if(!moi||J[k]!==moi)litEtat(k);if(arbitre){if(robot||adv.la||attente>20){if(!robot&&!adv.la)parti(adv.id);else entre(1,ACHAT,[0,0],-1,null)}}else litMatch((R.etat(J[0].id)||{}).ar)}
  else if(ligne&&!robot){litMatch((R.etat(J[0].id)||{}).ar);for(let k=0;k<2;k++)if(!moi||J[k]!==moi)litEtat(k);const q=spect?null:R.etat(adv.id);if(q&&q.parti&&!fini)parti(adv.id);if(!spect&&!fini&&(ma.p===MANCHE||ma.p===ZONE)&&adv.lis&&n-(adv.vuR||n)>28)parti(adv.id)}
  // ralenti sur la dernière touche
  let f=1;if(ralenti>0){ralenti-=dt;f=ralenti>.25?.2:melange(1,.2,Math.max(0,ralenti)/.25);if(doux)f=1}const dj=dt*f;
  // temps de la phase
  if(ma.p){ma.t-=dr2;ma.z+=dr2;const a=Math.ceil(ma.t),b=compte;compte=a;if(a!==b&&a>0&&(ma.p===ACHAT&&a<=3||ma.p===MANCHE&&a<=5))M.son('bois',.4,null,1.2);if(ma.t<=0){if(ma.p===ACHAT)entre(ma.m,MANCHE,ma.s,-1,null);else if(ma.p===MANCHE)entre(ma.m,ZONE,ma.s,-1,null);else if(ma.p===FINM&&arbitre)suite();else if(ma.p===FIN)termine();else if(ma.p===ZONE)ma.t=0}}
  const jeu=ma.p===MANCHE||ma.p===ZONE;if(attFin>0&&jeu&&arbitre){attFin-=dt;if(attFin<=0){attFin=0;verdict()}}else if(arbitre&&jeu&&J.some(j=>!j.vivant)&&attFin<=0)attFin=.2;
  if(moi)moiMaj(dt,dj);else{const e=cmd.lis(dt);if(e.p.tir||e.p.saut||e.p.ok)suivi=J[1-suivi.n]}
  if(moi&&(!moi.vivant))simule(moi,{x:0,y:0},dj,false);else if(moi&&E.ouvert)simule(moi,{x:0,y:0},dj,false);
  if(bot){const j=J[1],c=bot.pense(dj,ma.p,Z);if(j.vivant&&ma.p>=MANCHE&&ma.p<FIN){j.a=c.a;j.i=c.i;if(ma.p===FINM){c.x=c.y=c.tir=c.vise=0;c.g=-1}}simule(j,c,dj,jeu||ma.p===FINM)}
  else for(const j of J)if(j.lis&&!fini)distant(j,dj);
  // zone finale : elle rétrécit et fait mal dehors
  Z.actif=ma.p===ZONE;if(Z.actif){Z.r=melange(14,5,borne((ma.z-3)/24,0,1));for(const j of J){if(!j.vivant||!local(j)||spect)continue;const d=Math.hypot(j.p.x,j.p.z);j.hors=d>Z.r;const p=(j.hors&&ma.z>3?11:0)+(ma.z>38?5:0);if(p){j.zt=(j.zt||0)+p*dj;if(j.zt>=4){j.zt-=4;j.vie-=4;if(j===moi&&j.hors)M.son('coup1',.25,null,.8);if(j.vie<=0){if(ligne)R.evt('mort',{m:ma.m,t:0,w:0,k:0,d:0});tombe(j,null,false,0,0)}else if(ligne)publie()}}}}else for(const j of J)j.hors=false;
  zMesh.visible=Z.actif||ma.p===FINM&&zMat.uniforms.a.value>.02;zMat.uniforms.a.value=lisse(zMat.uniforms.a.value,Z.actif?.85:0,4,dt);zMat.uniforms.t.value=t;if(zMesh.visible){zMesh.scale.set(Z.r,5.5,Z.r)}
  // objets
  for(const e of pans)if(e.b){e.n+=dj;e.t-=dj;e.q.scale.y=e.n<.25?Math.max(.02,Math.sin(e.n/.25*1.9)/.946):1;if(e.t<=0)casse(e)}
  for(let i=vols.length-1;i>=0;i--){const v=vols[i];v.t+=dj;const u=Math.min(1,v.t/v.d);fiole.visible=true;fiole.position.copy(v.a).lerp(v.b,u);fiole.position.y+=Math.sin(u*Math.PI)*1.3;if(u>=1){vols.splice(i,1);fiole.visible=vols.length>0;brume(v.b);entend(v.b,20,null)}}
  for(const e of brumes)if(e.t>0){e.t-=dj;const k=Math.min(1,(9.5-e.t)*2.4),b=e.t<1.4?e.t/1.4:1,q=k*(2-k)*b;e.r=2.9*q;if(e.t<=0){e.q.visible=false;e.r=0;continue}for(let i=0;i<NB;i++){const l=e.l[i];dum.position.set(l[0]*q,l[1]*q+Math.sin(t*.9+l[4])*.09,l[2]*q);dum.rotation.set(l[4],t*.15+l[4],0);dum.scale.setScalar(Math.max(.01,l[3]*q*(1+Math.sin(t*1.3+l[4])*.05)));dum.updateMatrix();e.q.setMatrixAt(i,dum.matrix)}e.q.instanceMatrix.needsUpdate=true}
  for(const e of traces)if(e.t>0){e.t-=dj;const u=Math.max(0,e.t/e.d);e.q.material.opacity=u;e.q.scale.set(e.e*(.4+u*.6),e.e*(.4+u*.6),e.l);if(e.t<=0)e.q.visible=false}
  if(lumT>0){lumT-=dt;if(lumT<=0)lum.intensity=0}
  if(fini&&dt&&Math.random()<dt*9&&!abandon||fini&&Math.random()<dt*4){const w=J[ma.g<0?0:ma.g].p;M.part.jet(w.x+(Math.random()-.5)*4,w.y+3.2,w.z+(Math.random()-.5)*2,{n:4,c:['#ffd21f','#ff5a7a','#5ad8ff','#8dff7a'],v:1.4,t:2,s:.11,g:1.6})}
  carte.anime(dt,t);
  // réseau : position 11 fois par seconde, état toutes les 0,8 s
  if(ligne&&moi&&!robot&&ma.p&&!fini){fluxT-=dr2;if(fluxT<=0){fluxT=.091;const j=moi;R.flux({m:ma.m,x:r2(j.p.x),y:r2(j.p.y),z:r2(j.p.z),a:r3(j.a%6.28318),i:r3(j.i),s:(j.acc>.5?1:0)|(j.vise>.5?2:0)|(j.sol?4:0)|(j.vit<2.75?8:0),w:j.arme})}}pubT-=dr2;if(ligne&&moi&&pubT<=0){pubT=.8;publie()}
  // souris perdue au début de la manche (le navigateur demande un clic)
  if(stopT>0){stopT-=dt;if(stopT<=0&&!cmd.verrouille&&cmd.source==='clavier'){cmd.refus=false;cmd.invite(true)}}}
 let annonce1=0;const ko=[false,false];
 function dessine(dt){
  majCam(dt);for(const j of J)pose(j,dt*(ralenti>.25&&!doux?.25:1),j!==moi||!moi.vivant||fini);if(!ma.p)for(const j of J)j.perso.groupe.visible=false;if(moi)majArme(dt);else vm.visible=false;
  const j=spect?suivi:moi,A=ARMES[j.arme],jeu=ma.p===MANCHE||ma.p===ZONE,v=!spect&&j.vivant&&!fini&&!E.ouvert&&ma.p>0,lun=v&&A.lunette?borne((j.vise-.8)/.14,0,1):0,ec=Math.tan(j.disp)/Math.tan(cam.fov*Math.PI/360)*M.h/2;
  let br=0;for(const e of brumes)if(e.t>0){const d=Math.hypot(cam.position.x-e.p.x,(cam.position.y-e.p.y-1.1)*1.1,cam.position.z-e.p.z);br=Math.max(br,borne((e.r+.25-d)/.6,0,1))}
  let but=null,dist=0;if(v&&Z.actif&&j.hors){o1.set(0,1.4,0);const q=M.ecran(o1),w=M.w,h=M.h,mg=54;let x,y,r=Math.PI;if(q&&q.x>mg&&q.x<w-mg&&q.y>110&&q.y<h-mg){x=q.x;y=q.y}else{const a=angle(j.a,Math.atan2(j.p.x,j.p.z)),R1=Math.min(w,h)*.3;x=w/2-Math.sin(a)*R1;y=h/2-Math.cos(a)*R1;r=-a}but={x,y,r,t:Math.round(Math.hypot(j.p.x,j.p.z))+' m'}}
  if(lun>.5&&(brT-=dt)<=0){brT=.12;const w=m.rayon(oeil(j,o1),avant(j.a,j.i,d1),150);dessine.d=w?Math.round(w.d):0}dist=dessine.d||0;
  ko[0]=!(spect?J[0]:moi).vivant&&!fini;ko[1]=!(spect?J[1]:adv).vivant&&!fini;
  E.temps(ma.p===ZONE?Math.max(0,27-ma.z):ma.t,ma.p&&!fini?ma.p:0,fini?'':ma.p===ACHAT?(pretMoi?(pretAdv?'Ça commence':'On attend '+(adv?adv.nom:'')):'Achète ton équipement'):ma.p===ZONE?(ma.z<27?'La zone rétrécit':'Plus d\'abri !'):spect?'Tu regardes '+suivi.nom+' (touche pour changer)':'Manche '+ma.m+', '+NOMS[ci]);
  E.maj(dt,{a:cam.rotation.y,lun,vis:v&&!lun&&(!A.lunette||j.vise<.5)&&(A.lunette||j.vise<.7||true)?1:0,ecart:ec,dist,brume:br,hors:j.hors&&jeu?.8+Math.sin(t*6)*.2:0,vie:j.vie,gilet:j.gilet,bas:v,arme:j.arme,mun:j.mun[j.arme],rech:j.rech>0,gad:j.gad,ko,but});
  if((E.ouvert||fini)&&cmd.inv.style.display!=='none')cmd.inv.style.display='none';if(cadre)cadre();M.rend(dt)}
 let cadre=null;
 // prépare toutes les matières maintenant pour éviter une saccade au premier tir
 {const l=[],c=[];S.traverse(q=>{if(!q.visible){l.push(q);q.visible=true}if(q.frustumCulled){c.push(q);q.frustumCulled=false}});cam.position.set(0,2,20);M.rend(0);for(const q of l)q.visible=false;for(const q of c)q.frustumCulled=true}
 M.suit(V(0,0,0));E.joueurs(J_(0),J_(1),camp(spect?J[0]:moi),camp(spect?J[1]:adv));if(ligne)publie();if(R.joueurs[0]&&R.joueurs[0].id&&!robot)for(const j of J)place(j);cam.position.set(9,7,31);cam.lookAt(0,1,0);
 return{maj,dessine,recoit,parti,pairs(){for(const j of J)if(ligne&&!robot&&j!==moi&&j.la&&!R.present(j.id))parti(j.id)},
  pause(o){cmd.active(!o);if(!o&&E.ouvert)cmd.invite(false)},
  stop(){cmd.detruit();for(const j of J)j.perso.detruit();const l=document.getElementById('css-sniper');if(l)l.remove();M.detruit()},
  essai:{M,m,J,ma,Z,cmd,E,T,bot,carte,entre,tire,mur,brume,pans,get stats(){return M.rendu.info},set cadre(f){cadre=f},achete,conseil,pret,simule,gadget,blesse,oeil}}}
