// Arène Sniper : match à mort sans arrêt, chacun pour soi ou par équipes, jusqu'à 8 joueurs. Les places libres sont tenues par des robots.
// Fichiers : sniper_cartes.js (décors), sniper_armes.js (armes et pouvoirs), sniper_bot.js (robots), sniper_ecran.js (affichage).
import {THREE,Moteur,borne,melange,lisse,angle,etiquette} from './moteur.js';
import {Perso,STYLE} from './perso.js';
import {Commandes} from './commandes.js';
import {Monde,rayonCapsule,Lisseur} from './monde.js';
import {CIELS,NOMS,construis,LX,LZ} from './sniper_cartes.js';
import {ARMES,ORDRE,GADGETS,CAMPS,armeSimple,armeMain,bras} from './sniper_armes.js';
import {terrain,creeBot} from './sniper_bot.js';
import {ecran} from './sniper_ecran.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),nb=(v,a,b)=>typeof v==='number'&&isFinite(v)?borne(v,a,b):null,r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000;
const COMPTE=1,JEU=2,FIN=3,RETOUR=2.4,MAXT=10;
const BOTS=['Biscotte','Pastèque','Moustache','Tartine','Gribouille','Cornichon','Chaussette','Raclette','Bigoudi','Patapouf','Noisette','Pistache'];
const ROUGE='#ff4a3a';
export function cree(R){
 const BOTS=R.bots!==false,opD=R.opt&&Number.isInteger(R.opt.dur)?borne(R.opt.dur,0,2):1,DUREE=[120,180,300][opD];
 const mode=borne((R.opt&&R.opt.mode)??1,0,1)|0,equipes=mode===1,ci=borne((R.opt&&R.opt.carte)|0,0,2),cible0=!!R.opt&&+R.opt.niv===4,niv=cible0?0:borne((R.opt&&R.opt.niv)??1,0,3)|0,voulu=[2,4,6,8][borne((R.opt&&R.opt.nb)??2,0,3)|0],doux=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const M=new Moteur(R,{...CIELS[ci],champ:72,loin:620,ombresFixes:true});M.champLibre=true;M.ouie=60;M.prox=0;if(window.Bruit&&Bruit.armes)Bruit.armes();const m=new Monde(),carte=construis(ci,M,m),S=M.scene,cam=M.cam;cam.rotation.order='YXZ';S.add(cam);const vC=V();M.cache=p=>!m.voit(cam.position,vC.set(p.x,p.y+1.1,p.z));
 const jeton=Math.floor(R.rnd()*1e6)+1,ligne=R.ligne,spect=!!R.spect,HU=R.joueurs.slice(0,8),im=spect?-1:HU.findIndex(j=>j.id===R.moi),solo=HU.length<2&&!spect;M.anti=35;
 const DO=a=>doux?a*.25:a,T=terrain(m,carte.departs[0]);
 // Mise à l'échelle du score par niveau des robots
 /* robots d'entraînement : ils bougent mais ne tirent pas, et la partie ne rapporte rien */
 const MUL=cible0?0:ligne?1.4:[.6,1,1.5,2][niv],FORCE=[.42,.6,.82,1][niv];

 // ---------- Joueurs ----------
 let J=[],moi=null,suivi=null,D=[],K=[],BUT=20; // D[victime][tueur] : nombre d'éliminations. Chaque machine ne fait que monter ces nombres : tout le monde finit d'accord.
 const mien=j=>j===moi||j.bot&&R.chef,ami=(a,b)=>equipes&&a.e===b.e,coul=j=>equipes?CAMPS[j.e].c:STYLE[j.heros].c;
 const oeil=(j,v)=>v.set(j.p.x,j.p.y+melange(1.5,.98,j.acc)-(j.monteV||0),j.p.z),avant=(a,i,v)=>v.set(-Math.sin(a)*Math.cos(i),Math.sin(i),-Math.cos(a)*Math.cos(i));
 const delai=()=>HU.length>4?.15:HU.length>2?.11:.09;
 /** crée tout le monde. eq : équipe de chaque place (les humains d'abord, puis les robots) */
 function compose(eq){
  const n=eq.length,ids=Object.keys(STYLE);BUT=Math.max(5,Math.round((equipes?[0,0,12,12,24,24,32,32,40,40,50][n]||20:n<=2?12:n<=4?16:20)*[.45,.65,1][opD]));
  J=eq.map((e,i)=>{const o=HU[i],h=o?STYLE[o.h]?o.h:'resop':ids[(jeton+i*3)%ids.length];const j={n:i,e,id:o?o.id:'',bot:!o,nom:o?String(o.n||'Pote').slice(0,14):BOTS[(jeton+i)%BOTS.length],heros:h,k:o?o.k||'':['','bonnet','casquette','casque','cornes'][(jeton+i*7)%5],p:V(),v:V(),r:.34,h:1.72,sol:true,a:0,i:0,vie:100,vivant:false,arme:1,pref:1,mun:ARMES.map(a=>a.char),cd:[0,0,0],acc:0,vise:0,disp:.02,tT:0,rech:0,ruee:0,rd:V(),gl:0,glT:0,cours:0,pas:0,prot:0,tM:0,tC:9,bru:0,serie:0,multi:0,tMu:9,vit:0,monteV:0,vue:0,drap:0,st:{tirs:0,touches:0,tetes:0,best:0},dT:0,dM:-9};return j});
  D=J.map(()=>J.map(()=>0));K=J.map(()=>0);moi=im>=0?J[im]:null;suivi=J[0];
  for(const j of J){j.adv=J.filter(e=>e!==j&&!ami(e,j));const p=j.perso=new Perso({h:j.heros,k:j.k,n:null});p.groupe.traverse(q=>{q.castShadow=false});S.add(p.groupe);j.armes3=ARMES.map((_,i)=>{const w=armeSimple(i,coul(j)),g=w.g;g.scale.setScalar([1.05,.92,.84,1][i]);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1,0,0),V(0,0,1),V(0,1,0)));g.position.set(.03,-.02,.03);g.visible=i===1;p.mainD.add(g);return w});
   const al=moi&&ami(j,moi);p.mc.color.set(moi?al?CAMPS[j.e].s:'#b3140c':equipes?CAMPS[j.e].s:'#14101d');
   if((al&&j!==moi)||!moi){const e=etiquette(j.nom,moi?'#bfe6ff':coul(j),.3);e.position.y=2.3;e.material.depthTest=false;e.material.opacity=.85;p.groupe.add(e);j.etq=e}
   if(!mien(j))j.lis=new Lisseur(delai()+.05)}
  if(moi)faitBras();for(const j of J)if(mien(j))nait(j,true);else{const d=depart(j,true);j.p.copy(d)}
  prechauffe();majScores()}
 const cotesFixe=()=>{const a=moi?moi.e:0;if(equipes)E.cotes({c:CAMPS[a].c,t:CAMPS[a].nom},{c:CAMPS[1-a].c,t:CAMPS[1-a].nom})};

 // ---------- Commandes ----------
 const cmd=new Commandes(R.zone,{regard:true,verrou:!spect,croix:false,boutons:[
  {id:'tir',nom:'TIR',souris:0,pad:[7],vise:1,tactile:{d:16,b:84,t:86,gros:1}},{id:'vise',nom:'VISER',souris:2,pad:[6],tactile:{d:112,b:74,t:70}},
  {id:'saut',nom:'SAUT',touches:['Space'],pad:[0],tactile:{d:16,b:14,t:62}},{id:'acc',nom:'BAS',touches:['KeyC'],pad:[1],tactile:{d:86,b:10,t:58}},
  {id:'rech',nom:'RECH.',touches:['KeyR'],pad:[2],tactile:{d:112,b:152,t:58}},{id:'arme',nom:'ARME',touches:['KeyX'],pad:[3],tactile:{d:16,b:180,t:58}},
  {id:'cours',nom:'COURIR',touches:['ShiftLeft','ShiftRight'],pad:[10],tactile:null},
  {id:'g0',nom:'MUR',touches:['KeyE'],pad:[5],tactile:{g:10,h:118,t:58}},{id:'g1',nom:'BRUME',touches:['KeyF'],pad:[4],tactile:{g:74,h:118,t:58}},{id:'g2',nom:'RUÉE',touches:['KeyV'],pad:[11],tactile:{g:138,h:118,t:58}},
  ...[1,2,3,4].map(i=>({id:'m'+i,nom:''+i,touches:['Digit'+i,'Numpad'+i],pad:[],tactile:null})),{id:'sco',nom:'Tab',touches:['Tab'],pad:[8],tactile:null},{id:'ok',nom:'Entrée',touches:['Enter','NumpadEnter'],pad:[],tactile:null}]});
 if(spect)cmd.tac.style.visibility='hidden';
 const E=ecran(M,cmd,{continuer:()=>termine(),equipe:n=>choisit(n),pret:()=>pret()});cmd.surSource=()=>E.source();E.plan(T.c);
 let visTog=false,accTog=false,couTog=false,fondT=0;

 // ---------- État du match ----------
 const ma={p:0,t:0,g:-1};let horl=performance.now()/1000,t=0,fini=false,rendu=false,attente=0,compte=99,mortT=0,tueur=null,dernier=null,scoreFin=0,phraseFin='',gagne=false,seul=false,choixE=im>=0?im%2:0,choixOk=!equipes||solo,meneur=-2,bonus=0;

 // ---------- Arme en vue première personne ----------
 const vm=new THREE.Group(),vmI=new THREE.Group();vm.add(vmI);cam.add(vm);const VA=[],E0=.38;let vmL=V(),vmT=0,recu=0,cul=0,chg=0,vmX=0,vmY=0,montre=0;vm.visible=false;
 function faitBras(){const s=STYLE[moi.heros];for(let i=0;i<4;i++){const w=armeMain(i,coul(moi)),g=new THREE.Group();g.add(w.g);w.bd=bras(s.peau,s.man,1,coul(moi));w.bg=bras(s.peau,s.man,-1,coul(moi));w.pd=V(.0,-.09,.05);w.pg=[V(-.02,-.1,.04),V(-.005,-.045,-.4),V(-.005,-.08,-.5),V(-.005,-.04,-.31)][i];w.bd.position.copy(w.pd);w.bg.position.copy(w.pg);g.add(w.bd,w.bg);g.visible=i===1;w.o=g;vmI.add(g);VA.push(w)}
  vm.scale.setScalar(E0);vm.traverse(q=>{if(q.isMesh){q.castShadow=false;q.receiveShadow=false;q.frustumCulled=false}})}
 const POS=[[V(.21,-.2,-.5),V(0,-.112,-.46)],[V(.25,-.25,-.42),V(0,-.128,-.22)],[V(.26,-.265,-.4),V(0,-.142,-.22)],[V(.24,-.235,-.44),V(0,-.118,-.38)]];
 const eclairG=new THREE.Group();{const g=new THREE.BufferGeometry(),p=[];for(let i=0;i<9;i++){const a=i/9*6.283,b=a+.24,r=i%2?.19:.1;p.push(0,0,0,Math.cos(a)*r,Math.sin(a)*r,0,Math.cos(b)*r*.35,Math.sin(b)*r*.35,0)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const mt=new THREE.MeshBasicMaterial({color:new THREE.Color('#ffd27a').multiplyScalar(2.2),transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});eclairG.add(new THREE.Mesh(g,mt));eclairG.visible=false;vm.add(eclairG)}
 const lum=new THREE.PointLight('#ffc070',0,14,1.6);S.add(lum);let lumT=0;

 // ---------- Effets ----------
 const traces=[];{const g=new THREE.CylinderGeometry(1,1,1,6,1,true);g.rotateX(Math.PI/2);for(let i=0;i<14;i++){const q=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));q.visible=false;q.frustumCulled=false;S.add(q);traces.push({q,t:0,l:1})}}let iTr=0;
 const trace=(a,b,c,gros,fin=1)=>{const e=traces[iTr++%14],l=a.distanceTo(b);if(l<.3)return;e.q.position.copy(a).lerp(b,.5);e.q.lookAt(b);e.t=e.d=gros?.55:.24;e.e=(gros?.03:.018)*fin;e.l=l;e.q.material.color.set(c).multiplyScalar(2.4);e.q.visible=true};
 const TROUS=48,trous=new THREE.InstancedMesh(new THREE.CircleGeometry(.075,9),new THREE.MeshBasicMaterial({color:'#15121c',transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),TROUS);trous.count=0;trous.frustumCulled=false;S.add(trous);let nTr=0;const dum=new THREE.Object3D();
 const trou=(p,n)=>{dum.position.copy(p).addScaledVector(n,.012);dum.up.set(0,1,0);if(Math.abs(n.y)>.9)dum.rotation.set(n.y>0?-Math.PI/2:Math.PI/2,0,0);else dum.lookAt(dum.position.x+n.x,dum.position.y+n.y,dum.position.z+n.z);dum.scale.setScalar(.8+Math.random()*.6);dum.updateMatrix();trous.setMatrixAt(nTr++%TROUS,dum.matrix);trous.count=Math.min(TROUS,nTr);trous.instanceMatrix.needsUpdate=true};
 // murs de glace : 2 murs de 3 pans au plus par joueur
 const pans=[];const gPan=new THREE.CylinderGeometry(.46,.66,2.3,6,1);gPan.scale(1,1,.42);const mPan=new THREE.MeshStandardMaterial({color:'#a9ecff',roughness:.12,metalness:.05,emissive:'#2a9fd0',emissiveIntensity:.35,transparent:true,opacity:.86,flatShading:true});for(let i=0;i<18;i++){const q=new THREE.Mesh(gPan,mPan);q.receiveShadow=true;q.visible=false;S.add(q);pans.push({q,b:null,pv:0,t:0,n:0})}
 const casse=(e,gros)=>{if(!e.b)return;m.retire(e.b);e.b=null;e.q.visible=false;const p=e.q.position;M.part.jet(p.x,p.y,p.z,{n:gros?26:12,c:['#d6f8ff','#8fe4ff','#ffffff'],v:4,haut:2,t:.8,s:.2,rayon:1.2});M.son(gros?'brise':'glace',.5,p,1.1)};
 const mur=(p,axeX)=>{let ok=false;for(let k=-1;k<=1;k++){const x=p.x+(axeX?k*1.05:0),z=p.z+(axeX?0:k*1.05),y=m.sol(x,p.y+.7,z,.1);if(y<-50||Math.abs(x)>LX-.6||Math.abs(z)>LZ-.6||!m.libre(x,y,z,.18,2))continue;if(J.some(j=>j.vivant&&Math.abs(j.p.x-x)<.36+(axeX?.55:.25)&&Math.abs(j.p.z-z)<.36+(axeX?.25:.55)&&Math.abs(j.p.y-y)<2))continue;const e=pans.find(q=>!q.b)||pans.reduce((a,b)=>b.t<a.t?b:a);if(e.b)casse(e);e.q.position.set(x,y+1.12,z);e.q.rotation.set(0,axeX?0:Math.PI/2,(Math.random()-.5)*.1);e.q.scale.set(1.15,.02,1);e.q.visible=true;e.y=y;e.pv=210;e.t=10;e.n=0;e.b=m.boite(x,y,z,axeX?1.12:.44,2.25,axeX?.44:1.12,{pan:e});ok=true;M.part.jet(x,y+.3,z,{n:8,c:['#ffffff','#bff2ff'],v:2,haut:2,t:.6,s:.22})}if(ok)M.son('glace',.6,p,.85);return ok};
 const frappeMur=(b,brut,p)=>{const e=b.pan;if(!e||!e.b)return;e.pv-=brut;M.part.jet(p.x,p.y,p.z,{n:10,c:['#d6f8ff','#ffffff'],v:3,t:.5,s:.13});M.son('glace',.45,p,1.3);if(e.pv<=0)casse(e,true)};
 // nuages de brume
 const NB=26,brumes=[];const gB=new THREE.IcosahedronGeometry(1,2),mB=new THREE.MeshStandardMaterial({color:'#f4f7ff',roughness:1,emissive:'#aebbe0',emissiveIntensity:.42});for(let i=0;i<4;i++){const q=new THREE.InstancedMesh(gB,mB,NB);q.visible=false;q.frustumCulled=false;S.add(q);const l=[];for(let k=0;k<NB;k++){const a=k*2.4,h=(k%5)/4,r=Math.sqrt((k+.5)/NB)*2.7*(1-h*.35);l.push([Math.cos(a)*r,.35+h*2.1,Math.sin(a)*r,.85+((k*7)%5)*.13,k*1.7])}brumes.push({q,l,t:-1,p:V(),r:0})}
 const fiole=new THREE.Mesh(new THREE.SphereGeometry(.11,12,9),new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#9fc4ff',emissiveIntensity:.8}));fiole.visible=false;S.add(fiole);const vols=[];
 const brume=p=>{const e=brumes.reduce((a,b)=>b.t<a.t?b:a);e.t=8;e.p.copy(p);e.q.visible=true;e.q.position.copy(p);M.son('souffle',.6,p,.7)};
 function dansBrume(a,b){for(const e of brumes){if(e.t<=.2||e.r<1)continue;const c=e.p,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l=dx*dx+dy*dy+dz*dz||1e-6,u=borne(((c.x-a.x)*dx+(c.y+1.1-a.y)*dy+(c.z-a.z)*dz)/l,0,1),x=a.x+dx*u-c.x,y=a.y+dy*u-c.y-1.1,z=a.z+dz*u-c.z;if(x*x+y*y*1.3+z*z<e.r*e.r)return true}return false}
 // ombre ronde sous chaque personnage (le décor, lui, a de vraies ombres calculées une seule fois)
 const omb=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,'rgba(8,10,30,.62)');q.addColorStop(1,'rgba(8,10,30,0)');g.fillStyle=q;g.fillRect(0,0,64,64);const x=new THREE.CanvasTexture(c),e=new THREE.PlaneGeometry(1.25,1.25);e.rotateX(-Math.PI/2);const i=new THREE.InstancedMesh(e,new THREE.MeshBasicMaterial({map:x,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),MAXT);i.frustumCulled=false;i.count=0;i.renderOrder=1;S.add(i);return i})();

 // ---------- Bruits (sons et oreilles des robots) ----------
 const entend=(p,portee,src,fort)=>{for(const j of J)if(j.cer&&j!==src&&j.vivant&&!(src&&ami(j,src)))j.cer.bruit(p,portee,fort);if(moi&&src!==moi&&moi.vivant&&!(src&&ami(src,moi))){const d=moi.p.distanceTo(p);if(d<portee&&(!fort||d<34))E.bruit(Math.atan2(-(p.x-moi.p.x),-(p.z-moi.p.z)),fort?.8:.35+.6*(1-d/portee))}};
 const sonPas=(j,k=1)=>{const d=cam.position.distanceTo(j.p),[n0,v,r]=carte.pas,n=n0+(1+(j.nPas=((j.nPas||0)+1+(Math.random()*2|0))%4));if(j===moi)M.son(n,v*.3*k,null,r*(.94+Math.random()*.12));else if(d<27)M.son(n,v*k*(moi&&ami(j,moi)?.45:1.1),j.p,r*(.94+Math.random()*.12),{ref:5.5,portee:25});if(k>.8)entend(j.p,20*k,j)};

 // ---------- Scores ----------
 const mortsDe=v=>D[v].reduce((a,b)=>a+b,0),totE=e=>K.reduce((a,b,i)=>a+(J[i].e===e?b:0),0),rang=()=>[...J].sort((a,b)=>K[b.n]-K[a.n]||mortsDe(a.n)-mortsDe(b.n)||a.n-b.n);
 function majScores(){K=J.map((_,k)=>{let s=0;for(let v=0;v<J.length;v++)if(v!==k)s+=D[v][k];return s});if(!J.length)return;
  if(equipes){const a=moi?moi.e:0,x=totE(a),y=totE(1-a);cotesFixe();E.scores(x,y);const q=x===y?-1:x>y?a:1-a;if(ma.p===JEU&&meneur!==-2&&q!==meneur&&q>=0&&moi&&x+y>3)E.medaille(q===a?'TON ÉQUIPE PASSE DEVANT':'ILS PASSENT DEVANT','p');meneur=q}
  else{const l=rang(),a=moi||l[0],b=l.find(j=>j!==a)||a;E.cotes({img:a.heros,c:STYLE[a.heros].c,t:a.nom},{img:b.heros,c:STYLE[b.heros].c,t:b.nom});E.scores(K[a.n],K[b.n]);const q=l[0].n;if(ma.p===JEU&&meneur!==-2&&q!==meneur&&moi&&K[q]>2&&K[q]>K[l[1]?l[1].n:q])E.medaille(q===moi.n?'TU PASSES EN TÊTE':l[0].nom.toUpperCase()+' PASSE EN TÊTE','p');meneur=q}
  if(moi)R.score(points(false))}
 const points=g=>moi?Math.round(borne((K[moi.n]*100+moi.st.tetes*30+bonus+(g?600:0))*MUL,0,30000)):0;
 const lignes=()=>(equipes?[...J].sort((a,b)=>a.e-b.e||K[b.n]-K[a.n]):rang()).map(j=>({n:j.nom+(j.bot?' (robot)':''),k:K[j.n],m:mortsDe(j.n),e:j.e,moi:j===moi}));

 // ---------- Réseau ----------
 const publie=()=>{if(!ligne)return;const o={};if(!spect||R.chef){const d={};for(const j of J)if(mien(j))d[j.n]=D[j.n];o.jo={j:jeton,e:choixE,ok:choixOk?1:0,d}}if(R.chef&&ma.p)o.ar=etatMatch();R.publie(o)};
 const etatMatch=()=>({j:jeton,p:ma.p,t:r2(ma.t),g:ma.g,e:J.map(j=>j.e)});
 const etatDe=id=>{const e=R.etat(id),o=e&&e.jo;return o&&typeof o==='object'&&o.j===jeton?o:null};
 function choisit(n){if(ma.p||choixOk||spect)return;if(choixE!==n){choixE=n;M.son('touche',.4);publie()}}
 function pret(){if(ma.p||choixOk||spect)return;choixOk=true;M.son('grelots',.45);publie()}
 /** le chef forme les équipes : le choix de chacun est respecté, les robots complètent */
 function forme(){const h=HU.map((j,i)=>{const o=j.id===R.moi?{e:choixE}:etatDe(j.id);return o&&(o.e===0||o.e===1)?o.e:i%2});if(!equipes){while(BOTS&&h.length<Math.max(2,voulu))h.push(0);return h.map(()=>0)}const c=k=>h.filter(x=>x===k).length;if(!BOTS){/* sans robots : les équipes choisies par les joueurs, même 3 contre 1, mais jamais une équipe vide */for(let k=0;k<2;k++)if(!c(k)&&h.length>1)for(let i=h.length-1,q=h.length>>1;q>0;i--,q--)h[i]=k;return h}for(let k=0;k<2;k++)while(c(k)>MAXT/2)h[h.lastIndexOf(k)]=1-k;const n=borne(Math.max(voulu,2*Math.max(c(0),c(1))),2,MAXT);while(h.length<n)h.push(c(0)<=c(1)?0:1);return h}
 function litMatch(o){if(!o||typeof o!=='object'||o.j!==jeton||R.chef)return;const p=nb(o.p,1,3),tt=nb(o.t,0,DUREE);if(p===null)return;if(!J.length){if(!Array.isArray(o.e)||o.e.length<2||o.e.length>MAXT||o.e.length<HU.length||!o.e.every(x=>x===0||x===1))return;compose(o.e)}if((p|0)>ma.p)entre(p|0,Number.isInteger(o.g)&&o.g<J.length?o.g:-1,tt);else if((p|0)===ma.p&&tt!==null&&Math.abs(tt-ma.t)>.7)ma.t=tt}
 function litEtats(){for(const h of HU){if(h.id===R.moi)continue;const o=etatDe(h.id);if(!o||!o.d||typeof o.d!=='object'||!J.length)continue;let c=false;for(const j of J){if(mien(j)&&!j.bot||j.id!==h.id&&!j.bot)continue;const r=o.d[j.n];if(!Array.isArray(r)||r.length!==J.length)continue;for(let k=0;k<r.length;k++)if(Number.isInteger(r[k])&&r[k]>D[j.n][k]&&r[k]<500){D[j.n][k]=r[k];c=true}}if(c)majScores()}}
 const autorise=(n,de)=>{const j=Number.isInteger(n)?J[n]:null;return j&&!mien(j)&&(j.id===de||j.bot)?j:null};
 function recoit(ty,d,de){if(!d||typeof d!=='object'||!HU.some(j=>j.id===de)||de===R.moi)return;
  if(ty==='ph'){litMatch(d);return}if(!J.length||d.j!==jeton)return;
  if(ty==='f'){if(!Array.isArray(d.l)||d.l.length>MAXT)return;for(const q of d.l){if(!Array.isArray(q)||q.length!==8)continue;const j=autorise(q[0],de);if(!j||!j.lis)continue;const x=nb(q[1],-LX-1,LX+1),y=nb(q[2],-3,12),z=nb(q[3],-LZ-1,LZ+1),a=nb(q[4],-1e4,1e4),i=nb(q[5],-1.5,1.5),s=nb(q[6],0,255),w=nb(q[7],0,3);if([x,y,z,a,i,s,w].includes(null))continue;const viv=!!(s&16);if(viv&&!j.vivant&&t-j.dM>1.1){j.vivant=true;j.absent=false;j.vie=100;j.lis.l=[];j.perso.act=null;j.p.set(x,y,z)}else if(!viv&&j.vivant&&ma.p===JEU){if((j.dv=(j.dv||0)+1)>4){j.vivant=false;j.dM=t}}else j.dv=0;j.lis.pousse({x,y,z,a,i});j.drap=s|0;j.arme=w|0}return}
  if(ty==='tir'){if(!Array.isArray(d.l)||d.l.length>30)return;const vu={};for(const q of d.l){if(!Array.isArray(q)||q.length!==8)continue;const j=autorise(q[0],de);if(!j)continue;const w=nb(q[1],0,3),x=nb(q[2],-400,400),y=nb(q[3],-400,400),z=nb(q[4],-400,400);if([w,x,y,z].includes(null))continue;const h=[0,1,2,3].includes(q[7])?q[7]:0,v=h&&Number.isInteger(q[6])?J[q[6]]:null,r=vu[q[0]]||0;vu[q[0]]=r+1;aJouer.push({t:r*.08,j,w:w|0,b:V(x,y,z),f:q[5]|0,h,v});if(v&&mien(v)&&v!==j&&!ami(v,j))blesse(v,h,j,w|0,0)}return}
  if(ty==='mort'){const v=autorise(d.v,de);if(!v||!Number.isInteger(d.k)||!J[d.k])return;const c=nb(d.c,0,500);if(c!==null&&c>D[v.n][d.k]){D[v.n][d.k]=c|0;tombe(v,d.k===v.n?null:J[d.k],d.t===1,borne(d.w|0,0,3),nb(d.d,0,99)||0);majScores()}return}
  if(ty==='gad'){const j=autorise(d.n,de),g=d.k|0,x=nb(d.x,-LX,LX),y=nb(d.y,-1,8),z=nb(d.z,-LZ,LZ);if(!j||[x,y,z].includes(null)||t-(j.dG||-9)<.15)return;j.dG=t;const p=V(x,y,z);if(g===0)mur(p,d.a===1);else if(g===1)lance(j,p);else effetRuee(j);return}}
 function parti(id){const j=J.find(j=>j.id===id);if(!j||j===moi||fini)return;if(!BOTS){if(j.absent)return;j.absent=true;j.vivant=false;j.vie=0;j.dM=t;if(j.etq)j.etq.visible=false;E.medaille(j.nom.toUpperCase()+' EST PARTI','p');return}j.id='';j.bot=true;j.nom='Robot '+j.nom.slice(0,9);if(j.etq)j.etq.visible=false;E.medaille('UN ROBOT REMPLACE '+j.nom.slice(6).toUpperCase(),'p');adopte()}
 /** le chef du salon fait jouer les robots ; s'il part, le suivant les reprend */
 function adopte(){for(const j of J){if(!j.bot)continue;if(R.chef&&!j.cer){j.lis=null;j.cer=creeBot(j,niv,T,m,IA);if(j.vivant)j.cer.nait();else j.tM=Math.min(j.tM||1.5,1.5)}else if(!R.chef&&j.cer){j.cer=null;j.lis=new Lisseur(delai()+.05)}}}
 const IA={oeil,brume:(a,b)=>dansBrume(a,b),ennemis:j=>j.adv};

 // ---------- Apparition ----------
 const o1=V(),d1=V(),dr=V(),du=V(),pA=V(),pB=V();
 /** point libre, loin des ennemis et hors de leur vue */
 function depart(j,debut){let b=null,bs=-1e9;for(let i=0;i<26;i++){const c=T.lieux[Math.random()*T.lieux.length|0];let s=Math.random()*3;if(debut&&equipes){if((j.e?-1:1)*c.z<17)continue}for(const e of J){if(e===j||!e.vivant&&!debut||!e.perso&&debut)continue;const d=Math.hypot(e.p.x-c.x,e.p.z-c.z);if(ami(e,j)){if(d<1.6)s-=20;continue}if(d<9)s-=(9-d)*6;s+=Math.min(d,24)*.25;if(!debut&&d<40){pA.set(c.x,c.y+1.5,c.z);oeil(e,pB);if(m.voit(pB,pA))s-=d<16?18:9}}if(s>bs){bs=s;b=c}}b=b||T.lieux[0];return V(b.x,b.y,b.z)}
 function nait(j,debut){const p=depart(j,debut);j.p.copy(p);j.v.set(0,0,0);let l=-1;for(let k=0;k<12;k++){const a=k*Math.PI/6;const r=m.rayon(pA.set(p.x,p.y+1.4,p.z),avant(a,0,d1),40),q=(r?r.d:40)+Math.random()*4;if(q>l){l=q;j.a=j.vue=a}}j.i=0;j.sol=true;j.vivant=true;j.vie=100;j.acc=j.vise=j.cours=j.gl=j.rech=j.tT=j.ruee=j.tC=0;j.tC=9;j.prot=debut?0:1;j.autoR=0;j.mun=ARMES.map(a=>a.char);j.serie=0;j.perso.act=null;j.perso.groupe.position.copy(p);if(j.cer)j.cer.nait();if(j===moi){E.mort(null);visTog=accTog=couTog=false;vmT=1;tueur=null;if(!debut)M.son('souffle',.35,null,1.4)}M.part.jet(p.x,p.y+.9,p.z,{n:18,c:[coul(j),'#ffffff'],v:2.6,haut:1.5,t:.6,s:.17,g:1,lum:1.5})}

 // ---------- Déroulé ----------
 function entre(p,g,tt){ma.p=p;ma.g=g;ma.t=tt??[0,3.4,DUREE,16][p];compte=99;
  if(p===COMPTE){E.equipes(null);meneur=-2;M.annonce(equipes?'MATCH PAR ÉQUIPES':'CHACUN POUR SOI',NOMS[ci]+' : premier à '+BUT+' éliminations',2.1);if(!spect&&cmd.source==='clavier'&&!cmd.verrouille){cmd.refus=false;cmd.prendSouris()}cmd.invite(true)}
  if(p===JEU){M.annonce('C\'EST PARTI !','',.8);M.son('gros',.4);M.son('cloche',.5,null,1.3);if(moi)E.rappel(9)}
  if(p===FIN)finMatch();if(R.chef&&ligne)R.evt('ph',etatMatch());publie()}
 function verdict(){if(!R.chef||ma.p!==JEU)return;if(!BOTS){const l=J.filter(j=>!j.absent);if(l.length<2||equipes&&l.every(j=>j.e===l[0].e)){entre(FIN,l.length?equipes?l[0].e:l[0].n:-1);return}}if(equipes){const a=totE(0),b=totE(1);if(ma.t<=0||a>=BUT||b>=BUT)entre(FIN,a===b?-1:a>b?0:1)}else{const l=rang();if(ma.t<=0||K[l[0].n]>=BUT)entre(FIN,l[1]&&K[l[0].n]===K[l[1].n]&&mortsDe(l[0].n)===mortsDe(l[1].n)?-1:l[0].n)}}
 const podium=[];
 function finMatch(){if(fini)return;fini=true;const g=ma.g,l=rang();gagne=!!moi&&g>=0&&(equipes?g===moi.e:g===moi.n);cmd.lacheSouris();cmd.invite(false);E.mort(null);podium.push(...(equipes&&g>=0?l.filter(j=>j.e===g):l).slice(0,3));if(!equipes&&g>=0&&podium[0].n!==g){const w=J[g];podium.splice(0,3,w,...l.filter(j=>j!==w).slice(0,2))}
  for(const j of J){j.v.set(0,0,0);j.acc=j.vise=j.vit=j.cours=0;if(j.lis)j.lis.l=[];j.vivant=true;j.perso.act=null}podium.forEach((j,i)=>{j.p.set([0,-1.7,1.7][i],0,[26,25.5,25.5][i]);place2(j);j.a=j.vue=Math.PI+[0,-.35,.35][i]});
  const x=equipes?totE(moi?moi.e:0):0,y=equipes?totE(moi?1-moi.e:1):0,tit=g<0?'ÉGALITÉ':gagne?'VICTOIRE !':moi?'DÉFAITE':'FINI !';
  if(!moi){M.annonce(g<0?'ÉGALITÉ':equipes?'LES '+CAMPS[g].nom+' GAGNENT':J[g].nom.toUpperCase()+' GAGNE','',4);E.fin(tit,'#ffd21f',lignes(),equipes,null);return}
  scoreFin=points(gagne);const p=l.indexOf(moi)+1;phraseFin=equipes?(g<0?'Égalité, ':gagne?'Ton équipe gagne ':'Ton équipe perd ')+x+' à '+y+', avec '+K[moi.n]+' élimination'+(K[moi.n]>1?'s':'')+' pour toi.':gagne?'Tu gagnes avec '+K[moi.n]+' éliminations !':'Tu finis '+(p===1?'premier ex æquo':p+'e sur '+J.length)+' avec '+K[moi.n]+' élimination'+(K[moi.n]>1?'s':'')+'.';
  E.fin(tit,gagne?'#ffd21f':g<0?'#ffffff':'#ff8a5a',lignes(),equipes,scoreFin);M.son(gagne?'victoire':'cloche',.6)}
 const place2=j=>{for(let y=3.5;y>=0;y-=.05)if(!m.libre(j.p.x,y,j.p.z,.3,1.7)){j.p.y=y+.05;break}j.p.y=Math.max(0,m.sol(j.p.x,j.p.y+.1,j.p.z,.2))};
 function termine(){if(rendu||!moi||!fini)return;rendu=true;R.fin(scoreFin,cible0?'Entraînement terminé : '+moi.st.tetes+' tête'+(moi.st.tetes>1?'s':'')+' sur '+moi.st.touches+' tirs réussis.':phraseFin,{gagne:cible0?null:gagne,bot:solo?niv:null})}

 // ---------- Dégâts ----------
 /** seule la machine qui possède la victime appelle cette fonction. z : 1 corps, 2 tête, 3 jambes */
 function blesse(j,z,par,arme,dist){if(!j.vivant||ma.p!==JEU||j.prot>0)return;const A=ARMES[arme];let d=z===2?A.tete:z===3?A.jambes:A.corps;if(par.bot&&!j.bot)d*=FORCE;if(j.ruee>0)d*=.5;j.vie-=d;j.tC=0;
  if(j===moi){E.blesse(Math.atan2(-(par.p.x-j.p.x),-(par.p.z-j.p.z)));M.son(z===2?'tete':'chair',z===2?.7:.95,null,.75);M.secousse=DO(.12);cmd.vibre(80,.6)}if(j.cer)j.cer.touche(par.p);j.perso.eclair(.9);if(j!==moi)j.perso.joue('touche',.3);
  if(j.vie<=0){const di=dist||par.p.distanceTo(j.p);D[j.n][par.n]++;if(ligne)R.evt('mort',{j:jeton,v:j.n,k:par.n,c:D[j.n][par.n],t:z===2?1:0,w:arme,d:r2(di)});tombe(j,par,z===2,arme,di);majScores();publie()}}
 const MULTI=['','','DOUBLE !','TRIPLE !','QUADRUPLE !','CARNAGE !'];
 function tombe(j,par,tete,arme,dist){j.serieF=j.serie;j.serie=0;if(!j.vivant&&j!==moi&&t-(j.dM||-9)<.6&&!par)return;j.vivant=false;j.vie=0;j.dM=t;j.tM=RETOUR+(j.bot?Math.random()*.8:0);j.v.set(0,0,0);const p=j.p;M.part.jet(p.x,p.y+1.2,p.z,{n:30,c:['#ffd21f','#ffffff',coul(j),'#7fe3ff'],v:5,haut:3,t:1.1,s:.17,g:7});M.part.jet(p.x,p.y+.8,p.z,{n:12,c:['#e9eefc','#cfd8ee'],v:2,haut:1,t:.8,s:.5,g:-.4});M.son('chute',.55,p,1,{ref:5,portee:35});
  const cl=q=>moi&&q===moi?'#ffd21f':equipes?CAMPS[q.e].c:'#ffffff';E.elim(par?par.nom:'',j.nom,arme,tete,par===moi&&!!moi||j===moi,par?cl(par):'',cl(j));
  if(par){par.serie++;par.multi=par.tMu<4.5?par.multi+1:1;par.tMu=0;
   if(par===moi){bonus+=(par.multi>1?par.multi*20:0)+(dist>30?30:0);E.touche(2);E.medaille(tete?'EN PLEINE TÊTE ! +130':'ÉLIMINATION +100',tete?'t':'');if(par.multi>1){E.medaille(MULTI[Math.min(5,par.multi)],'g');M.son('grelots',.4)}if(par.serie===5||par.serie===10||par.serie===15){E.medaille('SÉRIE DE '+par.serie+' !','g');M.son('victoire',.3)}if(j===dernier){E.medaille('VENGEANCE','p');dernier=null}if(dist>30)E.medaille('TIR LOINTAIN : '+Math.round(dist)+' M','p');if(j.serieF>=5)E.medaille('TU ARRÊTES SA SÉRIE','p');M.son(tete?'tete':'chair',1,null,tete?.82:.7);M.son('cloche',tete?.3:.2,null,tete?1.6:1.3);cmd.vibre(120,.7)}}
  if(j===moi){mortT=.001;tueur=par;dernier=par;visTog=accTog=couTog=false;M.secousse=DO(.22);if(par)E.mort({img:par.heros,n:par.nom,s:(tete?'En pleine tête, ':'')+'avec '+ARMES[arme].nom+(dist>1?', à '+Math.round(dist)+' m':'')+(par.pris>0&&par.vivant?'. Tu lui avais enlevé '+Math.min(99,par.pris):'')});for(const e of J)e.pris=0}j.pris=0}

 // ---------- Tir ----------
 /** Zones de touche : elles suivent les os du personnage tel qu'il est affiché (tête, chapeau, buste, bras, jambes), donc aussi quand il court, se penche ou glisse. */
 let image=1;const TRI=j=>STYLE[j.heros].coupe==='triangle';
 function zones(j){let z=j.z;if(z&&z.i===image)return z;if(!z){z=j.z={i:0,a:V(),b:V(),r:.35,c:[]};for(let i=0;i<9;i++)z.c.push({a:V(),b:V(),r:.1,z:i>4?3:1})}z.i=image;const p=j.perso,g=p.groupe,c=z.c,y0=j.p.y-(j.monteV||0),os=(q,x,y,k,v)=>v.set(x,y,k).applyMatrix4(q.matrixWorld);
  if(j!==moi&&g.visible&&Math.hypot(g.position.x-j.p.x,g.position.z-j.p.z)<1.5){g.updateMatrixWorld(true);const T=TRI(j),h=j.k?.23:.12;os(p.tete,0,T?0:.25,0,z.a);os(p.tete,0,T?.32:.25+h,0,z.b);z.r=T?.4:.365;os(p.hanches,0,0,0,c[0].a);os(p.torse,0,T?.1:.34,0,c[0].b);c[0].r=T?.2:.25;let n=1;for(const k of['G','D']){os(p['bras'+k],0,0,0,c[n].a);os(p['coude'+k],0,0,0,c[n].b);c[n].r=.1;os(p['coude'+k],0,0,0,c[n+1].a);os(p['coude'+k],0,-.2,0,c[n+1].b);c[n+1].r=.095;const u=n+4;os(p['jambe'+k],0,0,0,c[u].a);os(p['genou'+k],0,0,0,c[u].b);c[u].r=.115;os(p['genou'+k],0,0,0,c[u+1].a);os(p['genou'+k],0,-.27,.05,c[u+1].b);c[u+1].r=.11;n+=2}}
  else{const k=j.acc,e=.3*j.cours,x=j.p.x,zz=j.p.z,fx=-Math.sin(j.a),fz=-Math.cos(j.a);z.r=.345;z.a.set(x+fx*(.05*k+e),y0+melange(1.43,.96,k)-.05*e,zz+fz*(.05*k+e));z.b.copy(z.a).setY(z.a.y+.12);c[0].a.set(x,y0+melange(.66,.36,k),zz);c[0].b.set(x+fx*e*.6,y0+melange(1.05,.7,k),zz+fz*e*.6);c[0].r=.27;for(let i=1;i<9;i++){c[i].a.copy(c[0].a);c[i].b.copy(c[0].a);if(i>4){c[i].b.set(x,y0+.1,zz);c[i].r=.17}}}
  return z}
 /** renvoie {d distance, z zone : 1 corps, 2 tête, 3 jambes} ou null. aide : marge en plus autour de la tête (doigt, manette) */
 function vise(o,d,j,aide=0){const x=j.p.x-o.x,y=j.p.y+.85-o.y,z0=j.p.z-o.z,q=x*d.x+y*d.y+z0*d.z;if(q<-1.6||x*x+y*y+z0*z0-q*q>3.2)return null;const z=zones(j),h=rayonCapsule(o,d,z.a,z.b,z.r+aide);let b=null;for(const e of z.c){const t=rayonCapsule(o,d,e.a,e.b,e.r);if(t!==null&&(!b||t<b.d))b={d:t,z:e.z}}return h!==null&&(!b||h<b.d+.35)?{d:h,z:2}:b}
 const fileT=[],aJouer=[];
 function tire(j){const A=ARMES[j.arme],lo=j===moi;if(j.tT>0||j.rech>0||j.ruee>0||j.cours>.5)return;if(j.mun[j.arme]<=0){if(lo&&!(j.vid>t)){M.son('vide',.7);j.vid=t+.3}recharge(j);return}if(lo)tirB=0;
  j.mun[j.arme]--;j.tT=A.cad;j.prot=0;j.bru=1.6;j.st.tirs++;oeil(j,o1);if(lo){o1.y+=balY;avant(j.a+balA,j.i+balI,d1)}else avant(j.a,j.i,d1);dr.set(Math.cos(j.a),0,-Math.sin(j.a));du.crossVectors(dr,d1);const a=Math.random()*6.283,r=Math.sqrt(Math.random())*j.disp;d1.addScaledVector(dr,Math.cos(a)*r).addScaledVector(du,Math.sin(a)*r).normalize();
  const w=m.rayon(o1,d1,220);let v=null,b=null;for(const e of j.adv){if(!e.vivant)continue;const q=vise(o1,d1,e,lo&&cmd.source!=='clavier'?.06:lo?.02:0);if(q&&(!b||q.d<b.d)){b=q;v=e}}let h=0,fin,nf=0;if(b&&(!w||b.d<w.d)){h=b.z;fin=o1.clone().addScaledVector(d1,b.d)}else{v=null;if(w){fin=w.p.clone();nf=faceDe(w.n)}else fin=o1.clone().addScaledVector(d1,140)}
  if(h){j.st.touches++;if(h===2)j.st.tetes++;j.st.best=Math.max(j.st.best,b.d);if(lo&&ma.p===JEU){const x=h===2?A.tete:h===3?A.jambes:A.corps,pr=v.prot>0;if(!pr)v.pris=(v.pris||0)+x;E.touche(h===2?1:0);E.chiffre(fin,pr?'PROTÉGÉ':h===2?'TÊTE '+x:String(x),pr?'#9fd8ff':h===2?'#ffd21f':'#ffffff',h===2);M.son(h===2?'tete':'chair',h===2?.95:.6,null,.96+Math.random()*.08)}}
  j.perso.joue('tire',.16);j.disp=Math.min(.12,j.disp+A.recul*.55);
  if(lo){recu=1;cul=j.arme===2?1:.45;j.i=borne(j.i+A.recul*(j.vise>.5?.8:1),-1.45,1.45);j.a+=(Math.random()-.5)*A.recul*.6;M.secousse=DO(A.recul*1.1);cmd.vibre(j.arme===2?90:30,.4)}else if(j.bot)j.i+=A.recul*.6;
  if(ligne){fileT.push([j.n,j.arme,r2(fin.x),r2(fin.y),r2(fin.z),nf,v?v.n:-1,h]);if(lo&&!A.auto)videTirs()}
  effetTir(j,fin,nf,h,v);if(!h&&w&&w.b.pan)frappeMur(w.b,A.corps,fin);if(h&&mien(v))blesse(v,h,j,j.arme,b.d);
  if(j.mun[j.arme]<=0)j.autoR=j.arme===2?.9:.25}
 let tirT=0;const videTirs=()=>{if(fileT.length){R.evt('tir',{j:jeton,l:fileT.splice(0,30)});tirT=.11}};
 const faceDe=n=>{const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);return y>=x&&y>=z?(n.y>0?3:4):x>=z?(n.x>0?1:2):n.z>0?5:6};
 const NF=[null,V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)];
 function effetTir(j,fin,nf,h,vi){j.bru=1.6;const A=ARMES[j.arme],b=V();if(j===moi&&montre>.5){VA[j.arme].bouche.getWorldPosition(b)}else if(j===moi&&moi.vivant){avant(j.a,j.i,b);b.multiplyScalar(4).add(oeil(j,V()));b.y-=.32}else{j.perso.groupe.updateMatrixWorld(true);j.armes3[j.arme].bouche.getWorldPosition(b)}
  trace(b,fin,j===moi||moi&&ami(j,moi)?'#9fe8ff':'#ffb060',j.arme===2,j===moi&&montre<.5?.4:1);lum.position.copy(b);lum.intensity=j.arme===2?70:j.arme===3?22:40;lumT=.07;const d=fin.clone().sub(b).normalize();if(j!==moi||montre>.5){M.part.jet(b.x,b.y,b.z,{n:j.arme===2?9:5,c:['#ffe6a0','#ffb040','#ffffff'],v:5,dir:d,cone:.35,t:.16,s:.13,g:0,lum:2.2});M.part.jet(b.x,b.y,b.z,{n:4,c:'#cfd6e4',v:1.4,dir:d,cone:.5,t:.55,s:.16,g:-.5})}
  if(j===moi){eclairG.visible=true;eclairG.rotation.z=Math.random()*6}
  {const[n,v,f]=A.son,r=.96+Math.random()*.08;if(j===moi)M.son(n,v*.8,null,r);else{const d=cam.position.distanceTo(j.p);M.son(n,v,j.p,r,{ref:f,portee:95});if(d>16&&A.id!=='frelon')M.son('loin',v*Math.min(1,(d-16)/24)*1.3,j.p,r*(A.id==='tonnerre'?.85:1.1),{ref:30,portee:130})}}
  if(h){M.part.jet(fin.x,fin.y,fin.z,{n:h===2?20:11,c:h===2?['#ffd21f','#ffffff','#ff9d3a']:['#ffffff','#ffe28a','#7fe3ff'],v:3.6,haut:1.2,t:.5,s:.13,lum:1.5});if(vi&&!mien(vi)){vi.perso.eclair(.9);vi.perso.joue('touche',.3)}}
  else{let n=NF[nf];if(n){const r=m.rayon(V().copy(fin).addScaledVector(d,-.3),d,.6);if(r)n=r.n;trou(fin,n);M.part.jet(fin.x,fin.y,fin.z,{n:j.arme===3?5:12,c:[carte.col,'#ffffff','#8a8f9c'],v:3,dir:n,cone:.7,t:.55,s:.11});M.part.jet(fin.x,fin.y,fin.z,{n:4,c:carte.col,v:.8,dir:n,cone:.6,t:.8,s:.34,g:-.3})}M.son(ci===2?'tole':Math.random()<.5?'mur1':'mur2',j.arme===3?.35:.6,fin,.9+Math.random()*.25,{ref:5,portee:40});if(moi&&j!==moi&&moi.vivant&&!ami(j,moi)){ // sifflement d'une balle qui passe près
    const o=oeil(moi,V()).sub(b),u=borne(o.dot(d),0,b.distanceTo(fin)),e=o.addScaledVector(d,-u).length();if(e<1.6&&u>4){M.son('souffle',.8,V().copy(b).addScaledVector(d,u),2.1);M.secousse=DO(.05)}}}
  entend(j.p,A.bruit,j,true)}
 function recharge(j){const A=ARMES[j.arme];if(j.rech>0||j.mun[j.arme]>=A.char)return;j.rech=A.rech;j.vise=Math.min(j.vise,.5);if(j===moi){visTog=false;M.son('sort',.8)}else M.son('sort',.8,j.p,1,{ref:3.5,portee:18});entend(j.p,9,j)}
 function change(j,n){if(n===j.arme)return;j.arme=n;j.rech=0;j.autoR=0;j.tT=Math.max(j.tT*.5,.28);if(j===moi){visTog=false;vmT=1;M.son('verrou',.55,null,1.15)}}
 function gadget(j,k){if(j.cd[k]>0||ma.p!==JEU)return;const f=V(-Math.sin(j.a),0,-Math.cos(j.a));let p=null,ax=0;
  if(k===0){ax=Math.abs(f.z)>=Math.abs(f.x)?1:0;p=j.p.clone().addScaledVector(f,1.75);if(!mur(p,!!ax)){if(j===moi)M.son('bois',.4,null,.7);return}}
  else if(k===1){oeil(j,o1);avant(j.a,j.i+.06,d1);const r=m.rayon(o1,d1,15),l=r?Math.max(.6,r.d-.7):15;p=o1.clone().addScaledVector(d1,l);const y=m.sol(p.x,p.y+.2,p.z,.1);p.y=y>-50?y:0;p.x=borne(p.x,-LX+.5,LX-.5);p.z=borne(p.z,-LZ+.5,LZ-.5);lance(j,p)}
  else{const l=Math.hypot(j.v.x,j.v.z);j.rd.copy(l>.8?V(j.v.x/l,0,j.v.z/l):f);j.ruee=.19;j.rech=0;j.gl=0;p=j.p.clone();effetRuee(j)}
  j.cd[k]=GADGETS[k].cd;if(ligne)R.evt('gad',{j:jeton,n:j.n,k,x:r2(p.x),y:r2(p.y),z:r2(p.z),a:ax})}
 const effetRuee=j=>{M.son('souffle',.6,j===moi?null:j.p,1.3);entend(j.p,18,j);M.part.jet(j.p.x,j.p.y+.8,j.p.z,{n:22,c:['#ffd21f','#fff3b0','#ffffff'],v:2.4,t:.5,s:.18,g:0,rayon:.8,lum:1.6})};
 const lance=(j,p)=>{const a=oeil(j,V());vols.push({a,b:p,t:0,d:.25+a.distanceTo(p)*.03});M.son('souffle',.4,j===moi?null:j.p,1.6)};


 // ---------- Corps ----------
 /** les joueurs ne se traversent plus : ils se poussent doucement */
 function ecarte(j,dt){for(const e of J){if(e===j||!e.vivant||Math.abs(e.p.y-j.p.y)>1.5)continue;const x=j.p.x-e.p.x,z=j.p.z-e.p.z,l=Math.hypot(x,z);if(l>=.66||l<1e-4)continue;const k=(.66-l)*Math.min(1,dt*14)/l,X=j.p.x+x*k,Z=j.p.z+z*k;if(m.librer(X,j.p.y+.03,Z,j.r-.02,j.h)){j.p.x=X;j.p.z=Z}}}
 function simule(j,c,dt,lib){const A=ARMES[j.arme],vivant=j.vivant&&lib;let l=Math.hypot(c.x,c.y);if(l>1){c.x/=l;c.y/=l;l=1}
  // glissade : s'accroupir en pleine course
  j.glT=Math.max(0,j.glT-dt);if(vivant&&c.accP&&j.sol&&j.vit>6.2&&j.glT<=0&&j.gl<=0){j.gl=.72;j.glT=1.5;j.rd.set(j.v.x/j.vit,0,j.v.z/j.vit);if(j===moi)M.son('glisse',.35,null,1.3);else M.son('glisse',.3,j.p,1.3);entend(j.p,14,j)}if(j.gl>0&&(!vivant||c.saut&&j.sol)){j.gl=0;c.acc=0}
  let k=vivant&&(c.acc||j.gl>0)?1:0;if(!k&&j.acc>.3&&!m.libre(j.p.x,j.p.y,j.p.z,j.r-.04,1.7))k=1;j.acc=lisse(j.acc,k,j.gl>0?20:14,dt);if(Math.abs(j.acc-k)<.01)j.acc=k;j.h=melange(1.72,1.25,j.acc);
  const co=vivant&&c.cours&&c.y>.35&&!c.tir&&!c.vise&&j.acc<.5&&j.tT<A.cad*.6?1:0;j.cours=lisse(j.cours,co,co?11:18,dt);if(j.cours<.02&&!co)j.cours=0;
  const vz=vivant&&c.vise&&j.rech<=0&&j.ruee<=0&&(j!==moi||vmT<.5)?1:0;j.vise=borne(j.vise+(vz?1:-1.4)*dt/(A.lunette?.19:.12),0,1);
  const vm0=A.vit*(1+.42*j.cours)*(1-.5*j.acc)*(1-(A.lunette?.45:.2)*j.vise),s=Math.sin(j.a),q=Math.cos(j.a),tx=vivant?(c.x*q-c.y*s)*vm0:0,tz=vivant?(-c.x*s-c.y*q)*vm0:0,g=j.sol?15:4.5;
  if(j.ruee>0){j.ruee-=dt;j.v.x=j.rd.x*19;j.v.z=j.rd.z*19;j.v.y=Math.max(j.v.y,0);if(j.ruee<=0){j.v.x*=.45;j.v.z*=.45}if(Math.random()<.8)M.part.jet(j.p.x,j.p.y+.7,j.p.z,{n:3,c:['#ffd21f','#fff'],v:.6,t:.45,s:.2,g:0,rayon:.6,lum:1.5})}
  else if(j.gl>0){j.gl-=dt;const u=melange(6.5,13.5,borne(j.gl/.72,0,1));j.v.x=j.rd.x*u;j.v.z=j.rd.z*u;if(Math.random()<.5)M.part.jet(j.p.x,j.p.y+.08,j.p.z,{n:2,c:carte.col,v:1.2,haut:.8,t:.4,s:.2,g:2})}
  else{j.v.x=lisse(j.v.x,tx,g,dt);j.v.z=lisse(j.v.z,tz,g,dt)}
  if(c.saut)j.sautB=.13;else j.sautB=Math.max(0,(j.sautB||0)-dt);if(vivant&&j.sautB>0&&j.sol){j.sautB=0;j.v.y=6;j.sol=false;if(j===moi)M.son('souffle',.12,null,1.8)}const vy=j.v.y;j.v.y=Math.max(-24,j.v.y-17*dt);const avS=j.sol;m.glisse(j,dt,.5,.3);if(vivant)ecarte(j,dt);j.monteV=Math.max(-.5,Math.min(.5,j.monte||0));if(j.p.y<-6){const d=depart(j);j.p.copy(d);j.v.set(0,0,0)}
  if(j.sol&&!avS&&vy<-3.5){sonPas(j,1.15);if(j===moi)vmY-=.02;M.part.jet(j.p.x,j.p.y+.05,j.p.z,{n:6,c:carte.col,v:1.4,t:.4,s:.2,g:1})}
  j.vit=Math.hypot(j.v.x,j.v.z);if(j.sol&&j.vit>.6&&j.vivant&&j.gl<=0){j.pas+=j.vit*dt;if(j.pas>(j.cours>.5?2.5:1.9)){j.pas=0;if(j.acc<.5)sonPas(j,borne(j.vit/6,.6,1.15))}}
  const u=j.vit/A.vit,ci2=melange(A.disp[0],A.disp[1],j.vise*j.vise)*(1-.35*j.acc)+Math.max(0,u-.12)*A.mouv*(j.acc>.5?.6:1)*(1-.6*j.vise)+(j.sol?0:A.lunette?.05:.015);j.disp=lisse(j.disp,ci2,ci2>j.disp?22:j.vise>.6?12:9,dt);
  j.tT=Math.max(0,j.tT-dt);j.prot=Math.max(0,j.prot-dt);j.tC+=dt;if(j.vivant&&j.tC>4&&j.vie<100)j.vie=Math.min(100,j.vie+30*dt);for(let i=0;i<3;i++)if(j.cd[i]>0)j.cd[i]=Math.max(0,j.cd[i]-dt);
  if(j.rech>0){j.rech-=dt;if(j.rech<=0){j.rech=0;j.mun[j.arme]=A.char;if(j===moi)M.son('culasse',.75);else M.son('culasse',.75,j.p,1,{ref:3.5,portee:18})}}else if(j.autoR>0){j.autoR-=dt;if(j.autoR<=0)recharge(j)}
  if(!vivant)return;if(c.arme!==null&&c.arme!==undefined)change(j,c.arme);if(c.rech)recharge(j);if(c.g>=0)gadget(j,c.g);if(c.tir&&ma.p===JEU)tire(j)}
 function distant(j,dt){const e=j.lis.lit();if(!e)return;const x=j.p.x,z=j.p.z;j.p.set(e.x,e.y||0,e.z);j.v.set(dt>0?(e.x-x)/dt:0,0,dt>0?(e.z-z)/dt:0);j.vit=lisse(j.vit,Math.min(11,e.v||0),12,dt);if(typeof e.a==='number')j.a=e.a;if(typeof e.i==='number')j.i=borne(e.i,-1.5,1.5);const s=j.drap|0;j.acc=lisse(j.acc,s&1,12,dt);j.vise=lisse(j.vise,s&2?1:0,12,dt);j.sol=!!(s&4);j.cours=s&8?1:0;j.gl=s&64?1:0;j.prot=s&32?1:0;if(j.sol&&j.vit>.6&&j.vivant){j.pas+=j.vit*dt;if(j.pas>1.9){j.pas=0;if(j.vit>2.75&&j.acc<.5)sonPas(j,borne(j.vit/5,.6,1.1))}}}
 /** pose le personnage 3D d'un joueur */
 function pose(j,dt,vu){const p=j.perso,g=p.groupe;if(fini&&!podium.includes(j)||!j.vivant&&t-(j.dM||0)>1.9)vu=false;g.visible=vu;if(!vu)return;for(let i=0;i<4;i++)j.armes3[i].g.visible=i===j.arme&&j.vivant&&!fini;g.position.set(j.p.x,j.p.y-(j.monteV||0),j.p.z);j.vue=j.vue+angle(j.vue,j.a)*(j.lis?1:Math.min(1,dt*18));g.rotation.y=j.vue+Math.PI;
  const co=j.cours>.5&&!fini,an=fini?(j===podium[0]&&ma.g>=0||equipes&&ma.g>=0?'danse':'repos'):!j.vivant?'ko':co?'repos':'vise';p.maj(dt,{v:j.vivant&&!fini?j.vit:0,anim:an,tangage:an==='vise'?j.i:0});if(j.prot>0)p.eclair(.35+Math.sin(t*14)*.25,'#7fe3ff');
  if(an==='vise'){const c=j.acc,s=j.sol?0:1;if(c>.01){p.hanches.position.y-=.42*c;p.jambeG.rotation.x-=1.55*c;p.jambeD.rotation.x-=1.05*c;p.genouG.rotation.x+=(j.gl>0?.6:2.15)*c;p.genouD.rotation.x+=2.25*c;p.torse.rotation.x+=(j.gl>0?-.35:.12)*c;p.brasD.rotation.x-=.12*c}if(s&&!c){p.jambeG.rotation.x-=.7;p.genouG.rotation.x+=1;p.genouD.rotation.x+=.6}if(j.rech>0){p.brasG.rotation.x+=.5+Math.sin(t*9)*.25;p.brasD.rotation.x+=.45}}else if(co)p.torse.rotation.x+=.16}

 // ---------- Joueur local ----------
 const cAss=V();let assT=0,cible=null,tirB=0,balA=0,balI=0,balY=0;
 function moiMaj(dt){const e=cmd.lis(dt),mode=cmd.source;
  if(!ma.p){if(!choixOk&&equipes){if(e.x<-.5||cmd.bp&&cmd.bp(14))choisit(0);else if(e.x>.5||cmd.bp&&cmd.bp(15))choisit(1);if(e.p.saut||e.p.ok)pret()}return}
  if(ma.p===FIN){if((e.p.ok||e.p.saut)&&ma.t<14.4)termine();return}
  E.scoresT(e.t.sco?lignes():null,equipes,'Premier à '+BUT);
  let ar=null;for(let i=1;i<=4;i++)if(e.p['m'+i])ar=ORDRE[i-1];if(e.p.arme||e.molette)ar=ORDRE[(ORDRE.indexOf(moi.arme)+(e.molette<0?3:1))%4];
  if(!moi.vivant){if(ar!==null){moi.arme=ar;E.medaille('Tu reviens avec : '+ARMES[ar].nom,'p')}return}
  // regard : plus lent dans la lunette, et freiné près de la cible au doigt ou à la manette
  let k=Math.tan(cam.fov*Math.PI/360)/Math.tan(fovB*Math.PI/360),aide=0;if((mode==='tactile'||mode==='manette')&&ma.p===JEU){assT-=dt;oeil(moi,o1);const viseA=q=>{const x=q.p.x-o1.x,z=q.p.z-o1.z,l=Math.hypot(x,z);/* l'aide ne tire jamais la visée de la tête vers le corps */cAss.set(q.p.x,borne(o1.y+Math.tan(moi.i)*l,q.p.y+melange(.8,.45,q.acc),q.p.y+melange(1.5,1.02,q.acc)),q.p.z);const y=cAss.y-o1.y;return[angle(moi.a,Math.atan2(-x,-z)),Math.atan2(y,l)-moi.i,l]};if(assT<=0){assT=.09;cible=null;let b=.4;for(const q of moi.adv){if(!q.vivant)continue;const[da,di]=viseA(q),x=Math.hypot(da,di);if(x<b&&!dansBrume(o1,cAss)&&m.voit(o1,cAss)){b=x;cible=q}}}
   if(cible&&cible.vivant){const[da,di,l]=viseA(cible),c=melange(.15,.055,moi.vise)+.6/Math.max(4,l);if(Math.hypot(da,di)<c&&(Math.abs(e.rx)+Math.abs(e.ry)>1e-5||Math.hypot(e.x,e.y)>.2)){aide=1;const q=dt*(mode==='tactile'?2.6:2);moi.a+=da*q;moi.i+=di*q*.6}}}
  k*=aide?.55:1;if(mode==='tactile')k*=1.2;else if(mode==='manette')k*=1.15;moi.a+=e.rx*k;moi.i=borne(moi.i+e.ry*k,-1.45,1.45);vmX=lisse(vmX,borne(e.rx*.8,-.05,.05),12,dt);vmY=lisse(vmY,borne(-e.ry*.8,-.05,.05),12,dt);
  if(mode==='clavier'){visTog=accTog=couTog=false}else{if(e.p.acc&&moi.cours<.5)accTog=!accTog;if(e.p.saut)accTog=false;if(mode==='tactile'){if(e.p.vise)visTog=!visTog;couTog=e.y>.9;if(couTog)accTog=false}else{if(e.p.cours){couTog=!couTog;fondT=couTog?0:-1.5;accTog=false}if(e.y<.3)couTog=false;fondT=e.y>.93&&!e.t.tir&&!e.t.vise&&!accTog?fondT+dt:Math.min(0,fondT);if(fondT>.3)couTog=true} /* manette : stick à fond = course, L3 marche aussi */}
  tirB=e.p.tir?.22:Math.max(0,tirB-dt); /* un tir demandé en pleine course ou juste avant la fin de la cadence part dès que possible */
  const A=ARMES[moi.arme],c={x:e.x,y:e.y,vise:e.t.vise&&mode!=='tactile'||visTog,acc:mode==='clavier'?e.t.acc:accTog,accP:e.p.acc,cours:mode==='clavier'?e.t.cours:couTog,saut:e.p.saut,rech:e.p.rech,tir:tirB>0||e.t.tir,arme:ar,g:e.p.g0?0:e.p.g1?1:e.p.g2?2:-1};
  if(c.tir||c.vise&&!couTog)couTog=false;simule(moi,c,dt,ma.p===JEU)}
 let fovB=72;M.surTaille=(w,h)=>{const f=72;fovB=w<h?Math.min(96,2*Math.atan(Math.tan(f*Math.PI/360)*Math.min(1.55,h/w*.72))*180/Math.PI):f;H2=M.part.m.uniforms.h.value;if(carte.halos)carte.halos.uniforms.h.value=H2};let H2=700;M.surTaille(M.w,M.h);
 function majArme(dt){const j=moi,A=ARMES[j.arme],w=VA[j.arme],L=A.lunette&&j.vise>.86,on=j.vivant&&!fini&&ma.p>0&&!L;montre=on?1:0;vm.visible=on;VA.forEach((x,i)=>x.o.visible=i===j.arme);vmT=Math.max(0,vmT-dt*3.6);recu=lisse(recu,0,j.arme===2?6:10,dt);cul=Math.max(0,cul-dt/(j.arme===2?1.05:.3));
  const u=j.vise*j.vise*(3-2*j.vise),P0=POS[j.arme],b=borne(j.vit/5,0,1)*(j.sol?1:.2)*(1-u*.85),ph=t*(6+j.vit*1.05);vmL.copy(P0[0]).lerp(P0[1],u);
  vmI.position.set(Math.cos(ph)*.014*b-vmX*.9,Math.abs(Math.sin(ph))*-.018*b+Math.sin(t*1.7)*.004*(1-u)-vmY*.6-vmT*.3-(j.sol?0:.02),recu*[.06,.07,.13,.035][j.arme]);vmI.rotation.set(recu*(j.arme===2?.2:.13)*(1-u*.6)-vmT*.9+vmY*.7,vmX*1.6+.035*(1-u),Math.sin(ph)*.02*b+vmX*1.5);vmI.position.add(vmL);const co=j.cours*(1-u);if(co>.01){vmI.rotation.x-=.22*co;vmI.rotation.y+=.62*co;vmI.rotation.z+=.16*co;vmI.position.x-=.05*co;vmI.position.y-=(.05+Math.abs(Math.sin(ph))*.03)*co;vmI.position.x+=Math.cos(ph)*.03*co}if(j.gl>0){vmI.rotation.z+=.25;vmI.position.y+=.02}
  // rechargement : l'arme bascule, la main gauche change le chargeur, puis la culasse claque
  if(j.rech>0){const v=1-j.rech/A.rech,k=Math.sin(Math.min(1,v*1.08)*Math.PI),bosse=(a,c)=>v>a&&v<c?Math.sin((v-a)/(c-a)*Math.PI):0,ch=v<.2?0:v<.42?(v-.2)/.22:v<.62?1:v<.78?1-(v-.62)/.16:0;vmI.rotation.x+=.32*Math.min(1,k*1.6);vmI.rotation.z+=.42*Math.min(1,k*1.6);vmI.position.y+=.02*k;w.chargeur.position.set(0,-ch*.34,ch*.06);w.chargeur.visible=!(v>.42&&v<.62)||j.arme===1||j.arme===2;const s=Math.min(1,k*2.2);w.bg.position.copy(w.pg).lerp(V(-.01,-.2-ch*.34,-.1),s);w.culasse.position.z=bosse(.8,.99)*.1;if(v>.62&&chg<.62)M.son('entre',.75);chg=v}
  else{chg=0;w.chargeur.position.set(0,0,0);w.chargeur.visible=true;w.bg.position.copy(w.pg);const q=j.arme===2?(cul<.8&&cul>.15?Math.sin((.8-cul)/.65*Math.PI):0):cul*1.6;w.culasse.position.z=q*(j.arme===2?.11:.05);if(j.arme===2){w.bd.position.copy(w.pd).add(V(q*.05,q*.1,q*.1-0));if(q>0)vmI.rotation.z-=q*.09;if(cul<.8&&cul>.75&&chg===0&&!majArme.k){majArme.k=1;M.son('verrou',.7)}if(cul<=.1)majArme.k=0}}
  if(eclairG.visible){w.bouche.updateWorldMatrix(true,false);const p=w.bouche.getWorldPosition(o1);cam.updateMatrixWorld();vm.worldToLocal(p);eclairG.position.copy(p);eclairG.scale.setScalar((j.arme===2?1.6:1)*(.8+Math.random()*.5));if(lumT<.025)eclairG.visible=false}}
 let penche=0;
 function majCam(dt){const a=fovB;let f=a;
  if(!J.length||!moi&&!suivi){const b=t*.08;cam.position.set(Math.sin(b)*24,13,Math.cos(b)*34);cam.lookAt(0,0,0)}
  else if(fini){const j=podium[0],b=t*.12,k=M.w>M.h?.95:0;cam.position.set(j.p.x+Math.sin(b)*.9+.2,j.p.y+1.5,j.p.z+4.4);cam.lookAt(j.p.x+k,j.p.y+(M.w>M.h?.95:.35),j.p.z);f=M.w>M.h?50:64}
  else if(!moi){const j=suivi;avant(j.a,borne(j.i,-.5,.5),d1);oeil(j,o1);o1.y+=.55;dr.copy(d1).multiplyScalar(-1);const r=m.rayon(o1,dr,3.4),l=r?Math.max(.4,r.d-.25):3.4;du.copy(o1).addScaledVector(dr,l);cam.position.lerp(du,cam.position.distanceTo(du)>9?1:Math.min(1,dt*12));o1.addScaledVector(d1,12);cam.lookAt(o1)}
  else if(!moi.vivant){mortT+=dt;const c=tueur&&tueur.vivant?tueur.p:moi.p,x=c.x-moi.p.x,z=c.z-moi.p.z,l=Math.hypot(x,z)||1;o1.set(moi.p.x,moi.p.y+1.1,moi.p.z);dr.set(-x/l*.8+z/l*.45,.62,-z/l*.8-x/l*.45).normalize();const r=m.rayon(o1,dr,3.2),d=(r?Math.max(.5,r.d-.25):3.2)*Math.min(1,.35+mortT*1.6);cam.position.copy(o1).addScaledVector(dr,d);cam.lookAt(V(moi.p.x,moi.p.y+.7,moi.p.z).lerp(V(c.x,c.y+1.2,c.z),borne((mortT-.4)*1.2,0,.82)));f=melange(a,a*.6,borne(mortT-.6,0,1))}
  else{const j=moi,A=ARMES[j.arme],b=borne(j.vit/6,0,1.2)*(j.sol&&j.gl<=0?1:0)*(1-j.vise*.8)*(doux?.3:1);oeil(j,cam.position);balY=Math.abs(Math.sin(t*(3+j.vit*.52)))*-.035*b;cam.position.y+=balY;const s=j.vise*(j.acc>.5?.3:.8)*(A.lunette?.0011:0);penche=lisse(penche,doux?0:j.gl>0?.07:0,10,dt);balI=Math.sin(t*1.3)*s;balA=Math.sin(t*.9+1)*s;cam.rotation.set(j.i+balI,j.a+balA,penche);const u=j.vise*j.vise*(3-2*j.vise);f=2*Math.atan(Math.tan(a*Math.PI/360)/melange(1,A.zoom,u))*180/Math.PI;if(!doux)f*=1+.08*j.cours+(j.ruee>0||j.gl>0?.1:0)}
  if(Math.abs(cam.fov-f)>.02){cam.fov=moi&&moi.vivant&&!fini?lisse(cam.fov,f,cam.fov-f>8||f-cam.fov>8?26:12,dt||.016):f;cam.updateProjectionMatrix()}}

 // ---------- Boucle ----------
 let fluxT=0,pubT=0,brT=0,litT=0,radT=0,quiT=0,vuNom='',vuAmi=false,annonce1=false;
 function maj(dt){const n=performance.now()/1000,dr2=ligne?borne(n-horl,0,20):dt;horl=n;t+=dt;
  if(ligne&&(litT-=dr2)<=0){litT=.25;if(!R.chef)for(const h of HU)litMatch((R.etat(h.id)||{}).ar);if(J.length)litEtats();adopte();for(const j of J)if(j.id&&j!==moi){const q=R.etat(j.id);if(q&&q.parti)parti(j.id)}verdict()}
  if(!ma.p){attente+=dr2;if(solo){compose(forme());adopte();entre(COMPTE,-1)}
   else{if(!annonce1){annonce1=true;publie();if(!equipes||spect)M.annonce('EN ATTENTE','Les joueurs arrivent',30,'#fff')}const o=HU.map((j,i)=>j.id===R.moi?{n:j.n,e:choixE,ok:choixOk}:{n:j.n,e:(etatDe(j.id)||{e:i%2}).e,ok:!!(etatDe(j.id)||{}).ok});if(equipes&&!spect)E.equipes(o,choixE,Math.max(0,Math.ceil(15-attente)),choixOk);if(attente>15&&!choixOk)pret();
    if(R.chef&&(attente>1&&HU.every(j=>j.id===R.moi?choixOk||spect:!R.present(j.id)&&attente>5||(etatDe(j.id)||{}).ok)||attente>19)){compose(forme());adopte();entre(COMPTE,-1)}}
   if(moi===null&&!spect&&!J.length&&im>=0)moiMaj(dt);else cmd.lis(dt);pubT-=dr2;if(ligne&&pubT<=0){pubT=1;publie()}carte.anime(dt,t);return}
  ma.t-=dr2;const a=Math.ceil(ma.t);if(a!==compte){compte=a;if(ma.p===COMPTE&&a>0&&a<4){M.annonce(String(a),'',.6);M.son('cloche',.3,null,1.1)}if(ma.p===JEU&&a===30){E.medaille('PLUS QUE 30 SECONDES','g');M.son('cloche',.5,null,.8)}else if(ma.p===JEU&&a<=5&&a>0)M.son('bois',.4,null,1.2)}
  if(ma.t<=0){if(ma.p===COMPTE)entre(JEU,-1);else if(ma.p===FIN)termine();else if(!R.chef)ma.t=0}if(ma.p===JEU)verdict();
  if(moi)moiMaj(dt);else{const e=cmd.lis(dt);if(e.p.tir||e.p.saut||e.p.ok)suivi=J[(suivi.n+1)%J.length]}
  for(const j of J){j.tMu+=dt;j.bru=Math.max(0,j.bru-dt);if(fini)continue;
   if(mien(j)&&!j.vivant){j.tM-=dt;if(j.tM<=0&&ma.p===JEU)nait(j)}
   if(j===moi){if(!moi.vivant)simule(moi,{x:0,y:0},dt,false)}
   else if(j.cer){const c=j.cer.pense(dt);if(cible0){c.tir=0;c.g=-1}if(j.vivant&&ma.p===JEU){j.a=c.a;j.i=c.i}simule(j,c,dt,ma.p===JEU)}
   else if(j.lis)distant(j,dt)}
  // objets
  for(let i=0;i<aJouer.length;i++){const q=aJouer[i];q.t-=dt;if(q.t>0)continue;aJouer.splice(i--,1);if(fini)continue;q.j.arme=q.w;effetTir(q.j,q.b,q.h?0:q.f,q.h,q.v);if(!q.h){const d=V().subVectors(q.b,oeil(q.j,pA)).normalize(),r=m.rayon(V().copy(q.b).addScaledVector(d,-.3),d,.8);if(r&&r.b.pan)frappeMur(r.b,ARMES[q.w].corps,q.b)}}
  for(const e of pans)if(e.b){e.n+=dt;e.t-=dt;e.q.scale.y=e.n<.25?Math.max(.02,Math.sin(e.n/.25*1.9)/.946):1;if(e.t<=0)casse(e)}
  for(let i=vols.length-1;i>=0;i--){const v=vols[i];v.t+=dt;const u=Math.min(1,v.t/v.d);fiole.visible=true;fiole.position.copy(v.a).lerp(v.b,u);fiole.position.y+=Math.sin(u*Math.PI)*1.3;if(u>=1){vols.splice(i,1);fiole.visible=vols.length>0;brume(v.b);entend(v.b,16,null)}}
  for(const e of brumes)if(e.t>0){e.t-=dt;const k=Math.min(1,(8-e.t)*2.4),b=e.t<1.4?e.t/1.4:1,q=k*(2-k)*b;e.r=2.9*q;if(e.t<=0){e.q.visible=false;e.r=0;continue}for(let i=0;i<NB;i++){const l=e.l[i];dum.position.set(l[0]*q,l[1]*q+Math.sin(t*.9+l[4])*.09,l[2]*q);dum.rotation.set(l[4],t*.15+l[4],0);dum.scale.setScalar(Math.max(.01,l[3]*q*(1+Math.sin(t*1.3+l[4])*.05)));dum.updateMatrix();e.q.setMatrixAt(i,dum.matrix)}e.q.instanceMatrix.needsUpdate=true}
  for(const e of traces)if(e.t>0){e.t-=dt;const u=Math.max(0,e.t/e.d);e.q.material.opacity=u;e.q.scale.set(e.e*(.4+u*.6),e.e*(.4+u*.6),e.l);if(e.t<=0)e.q.visible=false}
  if(lumT>0){lumT-=dt;if(lumT<=0)lum.intensity=0}
  if(fini&&Math.random()<dt*7){const w=podium[0].p;M.part.jet(w.x+(Math.random()-.5)*4,w.y+3.2,w.z+(Math.random()-.5)*2,{n:4,c:['#ffd21f','#ff5a7a','#5ad8ff','#8dff7a'],v:1.4,t:2,s:.11,g:1.6})}
  carte.anime(dt,t);
  if(ligne&&!fini){tirT-=dr2;if(tirT<=0&&fileT.length)videTirs();fluxT-=dr2;if(fluxT<=0){fluxT=delai();const l=J.filter(mien).map(j=>[j.n,r2(j.p.x),r2(j.p.y),r2(j.p.z),r3(j.a%6.28318),r3(j.i),(j.acc>.5?1:0)|(j.vise>.5?2:0)|(j.sol?4:0)|(j.cours>.5?8:0)|(j.vivant?16:0)|(j.prot>0?32:0)|(j.gl>0?64:0),j.arme]);if(l.length)R.flux({j:jeton,l})}}
  pubT-=dr2;if(ligne&&pubT<=0){pubT=1.2;publie()}}
 function dessine(dt){
  image++;majCam(dt);for(const j of J)pose(j,dt,j!==moi||!moi.vivant||fini);if(moi&&J.length)majArme(dt);else vm.visible=false;
  let no=0;for(const j of J){if(!j.perso.groupe.visible&&j!==moi)continue;const y=j.sol?j.p.y-(j.monteV||0):m.sol(j.p.x,j.p.y+.1,j.p.z,.2);if(y<-5)continue;dum.position.set(j.p.x,y+.025,j.p.z);dum.rotation.set(0,0,0);dum.scale.setScalar(borne(1-(j.p.y-y)*.3,.3,1));dum.updateMatrix();omb.setMatrixAt(no++,dum.matrix)}omb.count=no;omb.instanceMatrix.needsUpdate=true;
  if(J.length){const j=moi||suivi,A=ARMES[j.arme],v=!!moi&&j.vivant&&!fini,lun=v&&A.lunette?borne((j.vise-.8)/.14,0,1):0,ec=Math.tan(j.disp)/Math.tan(cam.fov*Math.PI/360)*M.h/2;
   let br=0;for(const e of brumes)if(e.t>0){const d=Math.hypot(cam.position.x-e.p.x,(cam.position.y-e.p.y-1.1)*1.1,cam.position.z-e.p.z);br=Math.max(br,borne((e.r+.25-d)/.6,0,1))}
   if(v&&(quiT-=dt)<=0){quiT=.1;oeil(j,o1);if(v){o1.y+=balY;avant(j.a+balA,j.i+balI,d1)}else avant(j.a,j.i,d1);const w=m.rayon(o1,d1,150);dessine.d=w?Math.round(w.d):0;let b=null,q=null;for(const e of J){if(e===j||!e.vivant)continue;const x=vise(o1,d1,e);if(x&&(!w||x.d<w.d)&&(!b||x.d<b.d)){b=x;q=e}}if(q&&dansBrume(o1,pB.copy(q.p).setY(q.p.y+1)))q=null;vuNom=q?q.nom:'';vuAmi=!!q&&ami(q,j);if(q)dessine.d=Math.round(b.d)}
   if((radT-=dt)<=0){radT=.06;const L=[];for(const e of J){if(e===j||!e.vivant)continue;if(ami(e,j)&&equipes)L.push({x:e.p.x,z:e.p.z,c:CAMPS[e.e].c});else if(e.bru>0||!moi)L.push({x:e.p.x,z:e.p.z,c:ROUGE,g:1})}if(!fini)E.radar(j.p.x,j.p.z,j.a,L)}
   if(moi&&!moi.vivant&&!fini)E.retour(moi.tM);const l=equipes?0:rang().indexOf(moi)+1;
   E.temps(ma.p===JEU?ma.t:ma.p===COMPTE?DUREE:0,fini?'':!moi?'Tu regardes '+suivi.nom:equipes?'Premier à '+BUT:(l===1?'1er':l+'e')+' sur '+J.length+', premier à '+BUT);
   E.maj(dt,{a:cam.rotation.y,lun,vis:v&&!lun&&!(A.lunette&&j.vise>.5)?1-j.cours*.7:0,ecart:ec,dist:dessine.d||0,brume:br,vie:j.vie,bas:v,arme:j.arme,mun:j.mun[j.arme],rech:j.rech>0,cd:j.cd,qui:v&&ma.p===JEU?vuNom:'',ami:vuAmi})}
  if((fini||!ma.p)&&cmd.inv.style.display!=='none')cmd.inv.style.display='none';if(cadre)cadre();M.rend(dt)}
 let cadre=null;
 // prépare toutes les matières maintenant pour éviter une saccade au premier tir
 function prechauffe(){const l=[],c=[];S.traverse(q=>{if(!q.visible){l.push(q);q.visible=true}if(q.frustumCulled){c.push(q);q.frustumCulled=false}});const p=cam.position.clone();cam.position.set(0,2,20);window.IMAGE=1;M.rend(0);for(const q of l)q.visible=false;for(const q of c)q.frustumCulled=true;cam.position.copy(p);M.ombreNeuve=true}
 M.suit(V(0,0,0));cam.position.set(9,7,31);cam.lookAt(0,1,0);if(ligne)publie();
 return{maj,dessine,recoit,parti,pairs(){for(const j of J)if(ligne&&j.id&&j!==moi&&!R.present(j.id))parti(j.id)},
  pause(o){cmd.active(!o)},
  stop(){cmd.detruit();for(const j of J)j.perso.detruit();const l=document.getElementById('css-sniper');if(l)l.remove();M.detruit()},
  essai:{M,m,get J(){return J},get D(){return D},get K(){return K},get moi(){return moi},ma,cmd,E,T,carte,entre,tire,mur,brume,pans,get stats(){return M.rendu.info},set cadre(f){cadre=f},simule,gadget,blesse,vise,zones,pose,oeil,nait,choisit,pret}}}
