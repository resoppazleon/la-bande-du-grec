// Mystère au Manoir : jeu de rôles cachés à la 3e personne. Un Masque farceur change les autres en fantômes, un Détective le cherche, les Innocents enquêtent.
import {THREE,Moteur,borne,melange,lisse,angle,mobile} from './moteur.js';
import {Perso,STYLE,CHAPEAUX} from './perso.js';
import {Commandes} from './commandes.js';
import {Lisseur} from './monde.js';
import {manoir,train,theatre} from './mystere_lieux.js';
import {Fantome,masque,gant,appareil,loupe,repere,css} from './mystere_vues.js';
import {cerveaux} from './mystere_bots.js';
const INTRO=6.5,FIN=9,VIT=4.8,REVEIL=9,NOMS=['Biscotte','Pistache','Praline','Nougat','Réglisse','Gribouille','Zéphyrine','Barnabé','Capucine','Moustique','Clafoutis','Pirouette'];
const ROLE=[{n:'INNOCENT',c:'#7fe08f',b:'Reste avec les autres, enquête et survis.'},{n:'DÉTECTIVE',c:'#6cc4ff',b:'Toi seul as l\'appareil à éclair. Démasque le bon !'},{n:'LE MASQUE',c:'#d08bff',b:'Change tout le monde en fantôme sans te faire voir.'}];
const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?borne(v,a,b):d,ent8=v=>Number.isInteger(v)&&v>=0&&v<8,r2=v=>Math.round(v*100)/100;

export function cree(R){
 const BOTS=R.bots!==false,opM=R.opt?R.opt.man:1,opD=R.opt?R.opt.dur:1,MANCHES=(Number.isInteger(opM)?borne(opM,0,2):1)+1,DUREE=[90,150][opD===0?0:1];
 css();const iTrain=+(R.opt&&R.opt.carte)===1;
 const M=new Moteur(R,iTrain?{haut:'#070d2a',horizon:'#31498c',bas:'#101a3a',etoiles:1,nuages:.22,soleil:[.42,1,.36],soleilC:'#c9d8ff',soleilI:1,brume:[26,135,'#26396f'],portee:13,bloom:.5,expo:1.12,env:.2}:{haut:'#081030',horizon:'#3a4f92',bas:'#121c3f',etoiles:1,nuages:.3,soleil:[.42,1,.34],soleilC:'#c9d8ff',soleilI:1,brume:[20,88,'#2b3f78'],portee:13,bloom:.5,expo:1.12,env:.2});
 M.ouie=26;M.hud.classList.add('mys');R.zone.classList.add('mysz');
 const L=iTrain?train(M):manoir(M),T=theatre(L);for(const[x,z,i]of[[-4,3.4,42],[4,3.4,42],[0,1.5,24]])L.lampes.push({x,y:T.Y+4.6,z,c:new THREE.Color('#ffd9a0'),i,r:15,v:0,ph:0,h:0,scene:1});
 for(const t of L.taches){let m=9;t.a=0;for(let i=0;i<16;i++){const a=i*Math.PI/8,r=L.monde.rayon({x:t.x,y:t.y+.4,z:t.z},{x:Math.sin(a),y:0,z:Math.cos(a)},3);let d=r?r.d:3;for(const b of L.monde.pres(t.x-1.6,t.x+1.6,t.z-1.6,t.z+1.6)){if(b.y1<t.y+.45||b.y0>t.y+1)continue;for(let k=1;k<9;k++){const X=t.x+Math.sin(a)*k*.2,Z=t.z+Math.cos(a)*k*.2;if(X>b.x0&&X<b.x1&&Z>b.z0&&Z<b.z1){d=Math.min(d,k*.2);break}}}if(d<m-.05){m=d;t.a=a}}}
 const doux=matchMedia('(prefers-reduced-motion:reduce)').matches,secoue=v=>{if(!doux)M.secousse=Math.max(M.secousse,v)};

 // ---------- Les 8 personnes et les rôles (tirés avec le hasard commun : pas besoin de les envoyer) ----------
 const rnd=R.rnd,mele=l=>{for(let i=l.length-1;i>0;i--){const j=rnd()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
 const hum=R.joueurs.slice(0,8),ents=[],ent8=v=>Number.isInteger(v)&&v>=0&&v<ents.length,noms=mele([...NOMS]),libres=mele(Object.keys(STYLE)).filter(h=>!hum.some(j=>j.h===h)),TEINTES=['#c2543f','#3f7fae','#4f9a57','#8f5fb8','#c98a2f','#3f8f8a','#b34f7f','#6a6f86'];
 for(let i=0;i<(BOTS?8:hum.length);i++){const j=hum[i],a=rnd(),b=rnd();let h,coul=null;if(j)h=STYLE[j.h]?j.h:'resop';else if(libres.length)h=libres.pop();else{h=Object.keys(STYLE)[a*7|0]}if(ents.some(e=>e.h===h))coul=TEINTES[i];
  ents.push({i,id:j?j.id:null,nom:j?String(j.n||'Joueur').slice(0,12):noms[i],h,k:j?(CHAPEAUX.includes(j.k)?j.k:''):b<.5?CHAPEAUX[1+(b*2*(CHAPEAUX.length-1)|0)]:'',coul,role:0,etat:0,vuEtat:0,p:new THREE.Vector3(),v:new THREE.Vector3(),r:.31,H:1.6,h0:0,a:0,ind:0,fl:0,pts:0,ptsM:0,deg:-1,degT:0,far:0,faites:new Set(),taches:[],elim:new Set(),cdG:0,cdJ:0,cdP:0,cdD:0,cdH:0,geste:0,leve:0,noirFait:false,lis:null,parti:false,prevu:0,vis:true,tvis:0,anc:new THREE.Vector3(),vit:0,bul:null})}
 const moi=R.spect?null:ents.find(e=>e.id===R.moi)||null;
 const PLAN=[];{const solo=!R.ligne,ch=solo?+(R.opt&&R.opt.role)||0:0,ordre=mele([0,1,2]),vm=new Set();for(let m=0;m<MANCHES;m++){const poids=e=>e.id?2.2:1,tire=(l)=>{let s=0;for(const e of l)s+=poids(e);let u=rnd()*s;for(const e of l){u-=poids(e);if(u<=0)return e.i}return l[l.length-1].i};let mq=tire(ents.filter(e=>!vm.has(e.i))),de=tire(ents.filter(e=>e.i!==mq));
  if(solo&&moi){const w=ch?ch-1:ordre[m],au=ents.filter(e=>e!==moi),x=au[rnd()*au.length|0].i,y=au.filter(e=>e.i!==x)[rnd()*(au.length-1)|0].i;mq=w===2?moi.i:x;de=w===1?moi.i:y}else vm.add(mq);
  PLAN.push({mq,de,ta:ents.map(()=>mele(L.taches.map((_,i)=>i)).slice(0,3))})}}

 // ---------- État commun, tenu par celui qui dirige ----------
 const W={e:R.chef?1:0,q:0,m:0,f:0,t:INTRO,ap:[-1,0,0,0],ic:[],no:0,res:null};let dirige=false,sale=true,tPub=0,tFlux=0,entendu=0,tMaj=performance.now(),termine=false,fini=false,moments=[],serie=[],vieuxRes=null,tFin=0;
 const J={L,ents,W,t:0,parole:0,app:e=>e.deg>=0?e.deg:e.i,vit:e=>e.role===2?VIT*1.05:VIT,nbFantomes:()=>ents.filter(e=>e.etat===1).length,estBot:e=>BOTS&&(!e.id||e.parti),aMoi:e=>e===moi||BOTS&&(!e.id||e.parti)&&dirige,
  arme:e=>e.role!==2&&e.etat===0&&(W.ap[0]===e.i||e.fl>0),pret:e=>W.f===1&&DUREE-W.t>REVEIL&&e.etat===0&&e.cdG<=0,dit,accuse,gant:lanceGant,jette,photo,passe,deguise,eteint,hante};
 const B=cerveaux(J),masqueur=()=>ents.find(e=>e.role===2);

 // ---------- Vues ----------
 const outil={gant:gant(L),app:appareil(L),fl:appareil(L,1)};
 function habille(e){if(e.vue)e.vue.detruit();if(e.vd){e.vd.detruit();e.vd=null}e.vue=new Perso({h:e.h,n:R.spect||e!==moi?e.nom:null,k:e.k,couleur:e.coul||undefined});e.vue.groupe.position.set(0,-99,0);M.scene.add(e.vue.groupe);e.ombres=null;e.fan=e.fan||new Fantome(L,e.h,e===moi?null:e.nom);e.fan.groupe.visible=false;M.scene.add(e.fan.groupe)}
 ents.forEach(habille);
 const loupes=new THREE.InstancedMesh(loupe(L),L.matiere('lumfixe'),12);loupes.frustumCulled=false;M.scene.add(loupes);
 const rep=[0,1,2].map(()=>{const g=repere(L,'#ffd21f');g.visible=false;M.scene.add(g);return g}),anneaux=L.passages.flat().map(q=>{const g=repere(L,'#b45cff',1);g.position.set(q.x,q.y,q.z);g.visible=false;M.scene.add(g);return g});
 const sol=appareil(L),halo=repere(L,'#6cc4ff',1);sol.scale.setScalar(1.5);sol.visible=halo.visible=false;M.scene.add(sol,halo);
 const vol=gant(L);vol.scale.setScalar(1.5);vol.visible=false;M.scene.add(vol);let tir=null;
 const flash=new THREE.PointLight('#ffffff',0,20,1.2);M.scene.add(flash);
 const maskV=masque(L),maskT=masque(L,true);maskV.visible=maskT.visible=false;M.scene.add(maskV,maskT);
 const mainV=[];

 // ---------- Commandes ----------
 const cmd=new Commandes(R.zone,{regard:true,verrou:true,croix:false,boutons:[
  {id:'agir',nom:'AGIR',souris:0,touches:['Enter'],pad:[7],tactile:{d:16,b:30,t:86,gros:1}},{id:'saut',nom:'SAUT',touches:['Space'],pad:[0],tactile:{d:22,b:126,t:62}},{id:'prendre',nom:'PRENDRE',touches:['KeyE'],pad:[2],tactile:{d:96,b:98,t:68}},
  {id:'lancer',nom:'LANCER',souris:2,touches:['KeyG'],pad:[6],tactile:{d:112,b:26,t:62}},{id:'deguise',nom:'DÉGUISE',touches:['KeyR'],pad:[3],tactile:{d:22,b:198,t:58}},{id:'noir',nom:'NOIR',touches:['KeyF'],pad:[4],tactile:{d:92,b:176,t:58}},{id:'accuse',nom:'ACCUSE',touches:['KeyC'],pad:[12,5],tactile:{d:184,b:26,t:58}}]});
 const tactile=()=>R.zone.classList.toggle('mys-tactile',cmd.source==='tactile');cmd.surSource=()=>{tactile();M.hud.classList.toggle('mys-tactile',cmd.source==='tactile')};cmd.surSource();
 let lac=0,tan=-.14,dist3=3.4,suivi=moi||ents[0],secH=0;

 // ---------- Affichage ----------
 const H={};H.voile=M.el('div','mys-voile');H.ecl=M.el('div','mys-eclair');H.vis=M.el('div','mys-vis');H.haut=M.el('div','mys-haut');H.temps=document.createElement('div');H.temps.className='mys-temps';H.qui=document.createElement('div');H.qui.className='mys-qui';H.haut.append(H.temps,H.qui);H.pas=ents.map(e=>{const i=document.createElement('i');i.textContent=e.nom.slice(0,1).toUpperCase();i.style.background=e.coul||(STYLE[e.h]||STYLE.resop).c;H.qui.append(i);return i});
 H.g=M.el('div','mys-g');H.carte=document.createElement('canvas');H.role=document.createElement('div');H.role.className='mys-role';H.ind=document.createElement('div');H.ind.className='mys-ind';H.tac=document.createElement('div');H.tac.className='mys-tac';H.g.append(H.carte,H.role,H.ind,H.tac);for(let i=0;i<5;i++)H.ind.append(document.createElement('i'));H.arme=document.createElement('b');H.ind.append(H.arme);
 H.bas=M.el('div','mys-bas');H.bas.style.display='none';H.rg=M.el('div','mys-rid g');H.rd=M.el('div','mys-rid d');
 let kc=1,fondC=null;function tailleCarte(){const b=L.bornes,w=b.x1-b.x0,h=b.z1-b.z0,zw=M.w||800,zh=M.h||600,mw=iTrain?Math.min(330,zw*.56):Math.min(150,zw*.27),mh=iTrain?40:Math.min(170,zh*.34);kc=Math.min(mw/w,mh/h);const hh=iTrain?Math.max(h*kc,24):h*kc;const d=Math.min(2,devicePixelRatio||1);H.carte.width=w*kc*d;H.carte.height=hh*d;H.carte.style.setProperty('--cw',w*kc+'px');H.carte.style.setProperty('--ch',hh+'px');H.g.style.top=iTrain&&zw<700?'74px':'';
  fondC=document.createElement('canvas');fondC.width=H.carte.width;fondC.height=H.carte.height;const g=fondC.getContext('2d');g.scale(d,d);g.translate(-b.x0*kc,-b.z0*kc+(hh-h*kc)/2);for(const s of L.salles){g.fillStyle=s.ext?'#5f7fb8':s.petit?'#5a4a5a':{hall:'#a3485a',bib:'#3f8066',cui:'#c9a45a',ser:'#5fae7a',sal:'#7f66c0',gre:'#9a7250',eto:'#3f66a8',cou:'#8f62a0',res:'#3f8f80',bag:'#8a6a4a'}[s.id]||'#a3485a';g.globalAlpha=s.ext?.45:.9;g.fillRect(s.x0*kc+.6,s.z0*kc+.6,(s.x1-s.x0)*kc-1.2,(s.z1-s.z0)*kc-1.2)}g.globalAlpha=1;H.cd=d;H.co=(hh-h*kc)/2}
 M.surTaille=()=>tailleCarte();tailleCarte();
 function dessineCarte(){const g=H.carte.getContext('2d'),b=L.bornes;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,H.carte.width,H.carte.height);g.drawImage(fondC,0,0);g.setTransform(H.cd,0,0,H.cd,-b.x0*kc*H.cd,(-b.z0*kc+H.co)*H.cd);const pt=(x,z,r,c)=>{g.fillStyle=c;g.strokeStyle='#111';g.lineWidth=1.5;g.beginPath();g.arc(x*kc,z*kc,r,0,7);g.fill();g.stroke()};
  if(moi){if(moi.etat===0)for(const t of moi.taches)if(!moi.faites.has(t))pt(L.taches[t].x,L.taches[t].z,3,'#ffd21f');if(moi.role===2&&moi.etat===0)for(const p of L.passages.flat())pt(p.x,p.z,2.6,'#b45cff');if(W.ap[0]<0&&W.f===1&&moi.role!==2)pt(W.ap[1],W.ap[3],4,'#6cc4ff');if(moi.etat===1)for(const e of ents)if(e.etat===0)pt(e.p.x,e.p.z,3.2,e.role===2?'#d08bff':'#ffffff')}
  const e=suivi;if(e){g.save();g.translate(e.p.x*kc,e.p.z*kc);g.rotate(-(e===moi?lac:e.a));g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=1.6;g.beginPath();g.moveTo(0,6.5);g.lineTo(4.4,-4);g.lineTo(0,-2);g.lineTo(-4.4,-4);g.closePath();g.fill();g.stroke();g.restore()}}
 function pop(t,c){const e=document.createElement('div');e.className='mys-pop';e.textContent=t;if(c)e.style.color=c;M.hud.append(e);pops.push([e,1.1]);if(pops.length>3)pops.shift()[0].remove()}const pops=[];
 let carteR=null;function carteRole(){if(carteR)carteR.remove();carteR=null;const d=M.el('div','mys-carte'),h3=document.createElement('h3'),h2=document.createElement('h2');h3.textContent='Manche '+(W.m+1)+' sur '+MANCHES+(moi?', tu es':'');d.append(h3,h2);const lig=(...l)=>{const p=document.createElement('p');for(const x of l){if(Array.isArray(x)){const b=document.createElement('b');b.textContent=x[0];p.append(b)}else p.append(x)}d.append(p)};
  if(!moi){h2.textContent='SPECTATEUR';h2.style.color='#ffd21f';lig('Regarde bien : qui est le Masque ?')}else{const q=ROLE[moi.role],n=x=>[cmd.nom(x)];h2.textContent=q.n;h2.style.color=q.c;lig(q.b);if(moi.role===2){lig(n('agir'),' gant de près   ',n('lancer'),' lancer le gant');lig(n('prendre'),' passages secrets   ',n('deguise'),' déguisement   ',n('noir'),' couper la lumière')}else if(moi.role===1){lig(n('agir'),' prendre la photo. Si tu te trompes, c\'est toi qui disparais !');lig(n('prendre'),' indices et corvées   ',n('accuse'),' accuser')}else{lig(n('prendre'),' indices et corvées. 5 indices = 1 éclair pour démasquer');lig(n('agir'),' éclair   ',n('accuse'),' accuser quelqu\'un')}}carteR=d}

 // ---------- Petits outils ----------
 const tete=(e,h=1.4)=>new THREE.Vector3(e.p.x,e.p.y+h,e.p.z),devant=e=>new THREE.Vector3(Math.sin(e.a),0,Math.cos(e.a));
 function gagne(e,n,t){const av=e.ptsM;e.ptsM=Math.min(1650,e.ptsM+n);const d=e.ptsM-av;e.pts=Math.min(5000,e.pts+d);if(e===moi){if(t&&d>=1)pop('+'+Math.round(d)+(t===1?'':' '+t));R.score(Math.round(e.pts));sale=true}}
 function dit(e,t,sans){if(e.bul)e.bul.el.remove();const el=M.el('div','mys-bulle'+(e.etat===1?' fan':''),String(t).slice(0,90));el.style.display='none';e.bul={el,t:3.4};if(!sans&&R.ligne&&J.aMoi(e)&&e!==moi)envoi('di',{s:e.i,t:String(t).slice(0,90)})}
 const nomVu=e=>ents[J.app(e)].nom;
 let nEvt=0;const envois=[],dejaVu=new Set();
 /** événement simple */function envoi(n,d){if(R.ligne)R.evt(n,{...d,m:W.m,i:++nEvt})}
 /** événement important : répété 2 fois (un message peut se perdre) */function sur(n,d){if(!R.ligne)return;const x={...d,m:W.m,i:++nEvt};R.evt(n,x);envois.push([.4,n,x],[1.1,n,x])}

 // ---------- Actions ----------
 function touchable(att,port,ouv){let m=null,md=port;for(const c of ents){if(c===att||c.etat!==0)continue;const dx=c.p.x-att.p.x,dz=c.p.z-att.p.z,d=Math.hypot(dx,dz);if(d>md||Math.abs(c.p.y-att.p.y)>1.2)continue;if(d>.7&&Math.abs(angle(att.a,Math.atan2(dx,dz)))>ouv)continue;if(!B.voit(att,c))continue;md=d;m=c}return m}
 function lanceGant(e){if(!J.pret(e)||e.geste>0)return;e.geste=.34;e.leve=1.1;e.cdG=1.1;montreGant(e);envoi('gt',{s:e.i})}
 function montreGant(e){e.leve=1.1;e.vue.joue('frappe',.6);if(e.vd)e.vd.joue('frappe',.6);M.son('souffle',.5,tete(e),1.25);M.part.jet(e.p.x,e.p.y+1.1,e.p.z,{n:8,c:['#c77bff','#fff'],v:1.4,g:-1,t:.5,s:.09})}
 function finGant(e){const c=touchable(e,2.15,1.25);if(c)touche(e,c,0);else if(e===moi)M.son('gifle',.3,null,.8)}
 function jette(e,c,dir){if(!J.pret(e)||e.cdJ>0||tir)return;e.cdJ=9;e.cdG=Math.max(e.cdG,.8);e.leve=1.1;const o=tete(e,1.25);let d=dir;if(c){d=tete(c,1.05).add(new THREE.Vector3(c.v.x,0,c.v.z).multiplyScalar(B.dist(e,c)/15*(.3+Math.random()*.7))).sub(o);const k=.05;d.normalize();d.x+=(Math.random()-.5)*k*2;d.z+=(Math.random()-.5)*k*2}d.normalize();e.a=Math.atan2(d.x,d.z);tir={s:e.i,p:o,d,t:0,o:o.clone()};lancerVu(e);envoi('jt',{s:e.i,x:r2(o.x),y:r2(o.y),z:r2(o.z),a:r2(d.x),b:r2(d.y),c:r2(d.z)})}
 function lancerVu(e){e.leve=1.1;e.vue.joue('lance',.45);if(e.vd)e.vd.joue('lance',.45);M.son('lame',.4,tete(e),.8)}
 function touche(e,c,k){e.cdG=k?1.4:3.2;const n=tete(c);if(!R.ligne||J.aMoi(c))change(c);else c.prevu=1.6;e.far++;gagne(e,130+(k?30:0),k?'joli lancer !':'farce !');sur('to',{s:e.i,c:c.i,k});temoins(e,c,k);if(J.estBot(e))B.apresFarce(e)}
 function temoins(e,c,k){B.farce(e,c);if(!dirige)return;const t=J.t;serie=serie.filter(x=>t-x<14);serie.push(t);if(serie.length>1)note(30*serie.length+10,nomR(e)+' a fait '+serie.length+' farces en '+Math.max(1,Math.round(t-serie[0]))+' secondes !');if(k)note(44,'Lancer de gant parfait de '+nomR(e)+' sur '+c.nom+' !');else note(12,nomR(e)+' a eu '+c.nom+' tout en douceur.')}
 const nomR=e=>e.nom,note=(p,t)=>{if(dirige)moments.push([p,t])};
 /** quelqu'un devient fantôme (chez celui qui le contrôle) */
 function change(c){if(c.etat!==0||W.f!==1)return;c.etat=1;c.deg=-1;c.pas=null;sale=true;if(dirige&&W.ap[0]===c.i)tombe(c);if(c===moi){secoue(.3);cmd.vibre(220,.9);M.annonce('POUF !','Tu es un fantôme : traverse les murs et fais voler les objets',2.6,'#b9d4ff')}}
 function tombe(c){let[x,z]=[c.p.x,c.p.z];const q=L.chemins.proche(x,z);if(q!==null){x=L.chemins.o.x0+q%L.chemins.w*.5;z=L.chemins.o.z0+(q/L.chemins.w|0)*.5}W.ap=[-1,r2(x),r2(L.hauteur(x,z,c.p.y)),r2(z)];sale=true}
 function fumee(e){const y=e.p.y;M.part.jet(e.p.x,y+.8,e.p.z,{n:34,c:['#ffffff','#d9c6ff','#b9a2ff','#ffe9a8'],v:3,g:-.8,t:1.1,s:.34,freine:3});M.part.jet(e.p.x,y+1,e.p.z,{n:18,c:['#ffd21f','#ff8ad8','#8ae0ff'],v:4.5,g:5,t:1,s:.1,lum:1.6});M.son('ballon',.7,tete(e),.8);M.son('glisse',.35,tete(e),1.3)}
 function photo(e,c){if(!J.arme(e)||e.cdP>0||W.f!==1)return;const mien=W.ap[0]===e.i;e.cdP=mien?3.6:1.2;if(!mien)e.fl=0;e.leve=1;eclairVu(e,c);if(c){sur('fl',{s:e.i,c:c.i});juge(e,c)}else{envoi('fl',{s:e.i,c:-1});if(e===moi)M.fil('Raté ! Personne sur la photo.')}sale=true}
 function eclairVu(e,c){e.vue.joue('tire',.4);if(e.vd)e.vd.joue('tire',.4);const o=tete(e,1.45).add(devant(e).multiplyScalar(.5));flash.position.copy(o);flash.intensity=190;M.part.jet(o.x,o.y,o.z,{n:14,c:['#fff','#ffe9a8'],v:5,dir:devant(e),cone:.35,t:.35,s:.12,g:0,lum:2});M.son('fer',.55,o,1.7);M.son('choc',.4,o,1.8);if(M.cam.position.distanceTo(o)<14){const f=devant(e),v=M.cam.position.clone().sub(o).normalize();H.fe=Math.max(H.fe||0,e===moi?.55:v.dot(f)>.3?.8:.3)}if(c){c.vue.eclair(1.4);c.vue.joue('touche',.5)}}
 /** l'éclair a touché c : bon ou mauvais ? */
 function juge(e,c){if(c.role===2){gagne(e,e.role===1?650:750,'démasqué !');if(J.aMoi(c))demasque(c);if(dirige)termineManche(0,0,e.i);if(dirige)note(62+(W.t<20?35:0),e.nom+' démasque '+c.nom+(W.t<30?' à '+Math.ceil(W.t)+' secondes de la fin !':' du premier coup d\'œil !'))}
  else{B.innocente(c.i);if(e===moi||c===moi)M.annonce(e===moi?'ERREUR !':'OUPS !',e===moi?c.nom+' était innocent':e.nom+' t\'a pris pour le Masque',2.2,'#ff8a6a');note(48,e.nom+' photographie '+c.nom+'… et disparaît tout seul !');if(J.aMoi(e))change(e);else e.prevu=1.6}}
 function demasque(c){if(c.etat!==0)return;c.etat=2;c.deg=-1;sale=true}
 function deguise(e){if(!J.pret(e)&&e.cdG<=0||e.etat!==0||e.cdD>0||e.deg>=0||W.f!==1)return;const l=ents.filter(j=>j!==e&&j.etat===0);if(!l.length)return;const c=l[Math.random()*l.length|0];e.deg=c.i;e.degT=13;e.cdD=38;sale=true;if(e===moi)M.fil('Tu ressembles à '+c.nom+' pendant 13 s')}
 function eteint(e){if(e.noirFait||e.etat!==0||W.f!==1||DUREE-W.t<REVEIL)return;e.noirFait=true;noircit();sur('no',{s:e.i})}
 function noircit(){W.no=30;M.son('brise',.5);M.son('chute',.3,null,.7);M.annonce('LUMIÈRES ÉTEINTES','Restez groupés !',1.8,'#b9a2ff');sale=true}
 function passe(e,q){const p=L.passages[q[0]]&&L.passages[q[0]][1-q[1]],d=L.passages[q[0]]&&L.passages[q[0]][q[1]];if(!p||e.etat!==0)return;bouffee(d);e.p.set(p.x,p.y+.02,p.z);e.v.set(0,0,0);if(e.ia)e.ia.ch=[];bouffee(p);if(e===moi){lac=Math.atan2(p.x-p.ax,p.z-p.az);e.a=lac;secH=.25}envoi('ps',{q:q[0]})}
 const bouffee=q=>{M.part.jet(q.x,q.y+.8,q.z,{n:16,c:['#b45cff','#e8d0ff'],v:1.8,g:-1,t:.7,s:.16});M.son('bois',.35,q,.7)};
 function hante(e){let o=null,m=e===moi?3:2.6;L.objets.forEach((q,i)=>{const d=Math.hypot(q.x-e.p.x,q.z-e.p.z)+Math.abs(q.y-e.p.y)*.4;if(d<m&&q.t>5){m=d;o=i}});if(o===null)return false;e.cdH=e===moi?4.5:9;danse(o,e);envoi('ha',{s:e.i,o});let n=0;for(const c of ents)if(c.etat===0&&Math.hypot(c.p.x-L.objets[o].x,c.p.z-L.objets[o].z)<5.5&&Math.abs(c.p.y-L.objets[o].y)<2.5)n++;if(n)gagne(e,18*n,'bouh !');return true}
 function danse(o,e){const q=L.objets[o];if(!q)return;q.t=0;q.sx=(Math.random()-.5)*1.4;q.sz=(Math.random()-.5)*1.4;e.fan.peur=1;M.son('souffle',.45,q,.8);M.part.jet(q.x,q.y+.3,q.z,{n:12,c:['#cfe4ff','#8ab8ff'],v:1.4,g:-1.5,t:.8,s:.12});for(const c of ents)if(c.etat===0&&Math.hypot(c.p.x-q.x,c.p.z-q.z)<5&&Math.abs(c.p.y-q.y)<2.5){if(c.role===2&&J.aMoi(c))c.peur=2.2;if(c===moi){secoue(.12);M.fil(e.nom+' fait voler '+q.nom)}if(J.estBot(c)&&J.aMoi(c)&&Math.random()<.5)dit(c,['Un fantôme !','Hiii !','Ça a bougé tout seul !','Même pas peur…'][Math.random()*4|0])}}
 function accuse(e,s,vu){if(!ent8(s))return;dit(e,(vu?['C\'est {n} ! Je l\'ai vu !','{n} a un gant bizarre !']:['Je pense que c\'est {n} !','{n} est louche…','Méfiez-vous de {n} !'])[Math.random()*(vu?2:3)|0].replace('{n}',ents[s].nom));B.accusation(e,s);if(e===moi)envoi('ac',{s:e.i,c:s})}
 function ramasse(e,s){if(!L.indices[s])return;const q=L.indices[s];if(dirige)prendIndice(s);else{envoi('ix',{s:e.i,x:s});caches.set(s,J.t+4)}M.part.jet(q[0],(q[1]||0)+.6,q[2],{n:12,c:['#ffd21f','#8fe0ff','#fff'],v:2,g:2,t:.6,s:.09,lum:1.5});if(e===moi)M.son('jeton',.5);if(e.role===2){gagne(e,8,'indice effacé');return}e.ind++;gagne(e,30,'indice');if(e.ind>=5){e.ind-=5;if(e.fl<1&&W.ap[0]!==e.i){e.fl=1;if(e===moi){M.annonce('ÉCLAIR PRÊT !','Un seul essai : vise bien le Masque',2);M.son('cloche',.5,null,1.4)}}else gagne(e,60,'bonus')}sale=true}
 const caches=new Map(),repousse=[];function prendIndice(s){const i=W.ic.indexOf(s);if(i<0)return;W.ic.splice(i,1);repousse.push(5+Math.random()*4);sale=true}
 function semeIndices(){const l=L.indices.map((_,i)=>i).filter(i=>!W.ic.includes(i));if(l.length)W.ic.push(l[Math.random()*l.length|0]);sale=true}
 function finTache(e,t,faux){const q=L.taches[t];if(!q||e.faites.has(t)&&!faux)return;e.faites.add(t);M.part.jet(q.x,q.y+q.h,q.z,{n:16,c:['#ffd21f','#7fe08f','#fff'],v:2.4,g:3,t:.8,s:.1,lum:1.4});if(e===moi)M.son('caisse',.45);if(e.role===2){gagne(e,15,'bien joué la comédie');return}gagne(e,75,'corvée faite');const l=ents.filter(j=>j!==e&&j.role!==2&&!e.elim.has(j.i));if(l.length>(BOTS?0:1)){const j=l[Math.random()*l.length|0];e.elim.add(j.i);if(e.ia)e.ia.sus[j.i]=0;if(e===moi)M.fil('Indice sûr : ce n\'est pas '+j.nom)}if(e===moi&&moi.taches.every(x=>moi.faites.has(x)))gagne(e,80,'toutes les corvées !');sale=true}

 // ---------- Manches ----------
 const suivant=(i,non)=>{for(let k=0;k<ents.length;k++){const e=ents[(i+k)%ents.length];if(!e.gone&&e.i!==non)return e.i}return i};
 function roles(mq,de){for(const e of ents)e.role=e.i===mq?2:e.i===de?1:0;W.ro=[mq,de]}
 function demarre(m){W.m=m;W.no=0;W.res=null;moments=[];serie=[];caches.clear();repousse.length=0;tir=null;vol.visible=false;T.g.visible=false;M.hud.classList.remove('mys-ferme');if(H.final){H.final.remove();H.final=null}acte=0;
  const P={...PLAN[m]};if(!BOTS){P.mq=suivant(P.mq,-1);P.de=suivant(P.de,P.mq)}roles(P.mq,P.de);for(const e of ents){const d=L.departs[e.i];e.etat=e.vuEtat=0;e.p.set(d[0],.02,d[1]);e.v.set(0,0,0);e.a=Math.atan2(-(d[0]-(iTrain?L.departs[0][0]+3:0)),-(d[1]-(iTrain?.4:1.9)));e.ind=0;e.fl=0;e.ptsM=0;e.deg=-1;e.degT=0;e.far=0;e.faites.clear();e.elim.clear();e.taches=P.ta[e.i];for(const k of['cdG','cdJ','cdP','cdD','cdH','geste','leve','prevu'])e[k]=0;e.cdD=12;e.noirFait=false;e.pas=null;e.peur=0;e.lis=null;e.ia=null;e.sol=true;if(e.vd){e.vd.detruit();e.vd=null}e.vue.groupe.rotation.set(0,e.a,0);e.vue.act=null;e.vue.fantome(1);if(e.bul){e.bul.el.remove();e.bul=null}}
  if(moi){lac=moi.a;tan=-.14}if(dirige){W.ap=[P.de,0,0,0];W.ic=[];for(let i=0;i<10;i++)semeIndices()}else{W.ap=[P.de,0,0,0]}boutons();carteRole();sale=true;M.son('cloche',.5,null,.8)}
 function boutons(){const r=moi?moi.role:-1,f=moi&&moi.etat===1,s=(i,o,t)=>{const e=cmd.el[i];if(e){e.style.display=o?'':'none';if(t)e.textContent=t}};s('agir',!!moi,f?'BOUH':r===2?'GANT':'PHOTO');s('saut',moi&&!f);s('prendre',moi&&!f);s('lancer',r===2&&!f);s('deguise',r===2&&!f);s('noir',r===2&&!f&&!moi.noirFait);s('accuse',moi&&!f)}
 /** g : 0 la bande gagne, 1 le Masque gagne ; cause 0 démasqué, 1 temps, 2 tous fantômes */
 function termineManche(g,cause,par=-1){if(W.f!==1||!dirige)return;const mq=masqueur(),viv=ents.filter(e=>e.etat===0&&e.role!==2);if(cause===1)note(30,viv.length===1?viv[0].nom+' est le dernier debout, au bout du suspense !':viv.length+' malins ont tenu jusqu\'au bout.');if(cause===2)note(40,mq.nom+' a transformé toute la bande en fantômes !');if(viv.length>5)note(20,'Le Masque a surtout eu peur, cette fois.');moments.sort((a,b)=>b[0]-a[0]);W.res=[g,cause,par,(moments[0]||[0,'Une soirée très calme.'])[1].slice(0,110)];W.f=2;W.t=W.m===MANCHES-1?FIN+2.5:FIN;sale=true;entreFin()}
 function entreFin(){const[g]=W.res;tir=null;vol.visible=false;if(carteR){carteR.remove();carteR=null}for(const e of ents)if(J.aMoi(e)){if(e.role===2){if(g===1)gagne(e,350,'victoire !')}else if(g===0){if(e.etat===0)gagne(e,200,'survivant !');else gagne(e,60,'victoire')}}acte=0;tFin=0;M.hud.classList.add('mys-ferme');M.son('neige',.5,null,.7);cmd.lacheSouris()}
 let acte=0;
 function suite(){if(W.m>=MANCHES-1){W.f=3;W.t=0;sale=true;finPartie();return}W.f=0;W.t=INTRO;demarre(W.m+1)}
 function finPartie(){if(fini)return;fini=true;if(!moi)return;const l=[...ents].sort((a,b)=>b.pts-a.pts),rg=l.findIndex(e=>e===moi)+1,sc=Math.round(borne(moi.pts,0,5000));R.mem.parties=(+R.mem.parties||0)+1;R.sauve();R.fin(sc,rg===1?'Tu gagnes la soirée, champion du mystère !':'Tu finis '+rg+'e sur '+ents.length+'. '+l[0].nom+' gagne la soirée.',{gagne:rg===1,bot:R.ligne?null:1})}

 // ---------- Réseau ----------
 const paquet=e=>[e.i,e.etat,e.ind,e.fl,Math.round(e.pts),e.deg,e.far];
 function publie(){W.q++;R.publie({mc:{e:W.e,q:W.q,m:W.m,f:W.f,t:r2(W.t),ap:W.ap,ic:W.ic,no:Math.round(W.no),r:W.res,ro:W.ro,b:ents.filter(J.estBot).map(paquet)}})}
 function litEtat(e,l){if(!Array.isArray(l))return;const et=num(l[1],0,2)|0;if(et!==e.etat&&(et>e.etat||e.prevu<=0)){e.etat=et}e.ind=num(l[2],0,9)|0;e.fl=num(l[3],0,1)|0;e.pts=num(l[4],0,5000);e.deg=ent8(l[5])?l[5]:-1;e.far=num(l[6],0,9)|0}
 function valide(c){return c&&typeof c==='object'&&Number.isInteger(c.e)&&c.e>0&&c.e<1e5&&Number.isFinite(c.q)&&Number.isInteger(c.m)&&c.m>=0&&c.m<MANCHES&&Number.isInteger(c.f)&&c.f>=0&&c.f<4&&Number.isFinite(c.t)&&Array.isArray(c.ic)&&Array.isArray(c.ap)&&Array.isArray(c.b)}
 function meilleur(){let b=null;for(const j of hum){if(j.id===R.moi)continue;const c=R.etat(j.id).mc;if(valide(c)&&(!b||c.e>b.e||c.e===b.e&&c.q>b.q))b=c}return b}
 function adopte(c){if(c.m>W.m){demarre(c.m);W.f=0}if(c.m<W.m||c.m===W.m&&c.f<W.f)return;if(!BOTS&&Array.isArray(c.ro)&&ent8(c.ro[0])&&ent8(c.ro[1])&&c.ro[0]!==c.ro[1]&&c.ro.join()!==W.ro.join()){roles(c.ro[0],c.ro[1]);boutons();if(W.f===0)carteRole()}const ap=c.ap;W.ap=[ent8(ap[0])?ap[0]:-1,num(ap[1],-60,60),num(ap[2],-2,6),num(ap[3],-60,60)];W.ic=c.ic.filter(i=>Number.isInteger(i)&&L.indices[i]).slice(0,12);if(Math.abs(num(c.no,0,30)-W.no)>4)W.no=num(c.no,0,30);for(const l of c.b.slice(0,8))if(Array.isArray(l)&&ent8(l[0])&&ents[l[0]]!==moi&&J.estBot(ents[l[0]]))litEtat(ents[l[0]],l);
  const t=num(c.t,0,DUREE);if(c.f>W.f){W.f=c.f;W.t=t;if(c.f>=2){const r=c.r;W.res=Array.isArray(r)?[r[0]===1?1:0,num(r[1],0,2)|0,ent8(r[2])?r[2]:-1,String(r[3]||'').slice(0,110)]:[0,1,-1,''];if(c.f===2)entreFin();else finPartie()}}else if(Math.abs(t-W.t)>.7&&W.f<3)W.t=t}
 let vuQ='';function synchro(dt){if(!R.ligne){if(!dirige)prend();return}for(const e of ents)if(e.id&&e!==moi){e.parti=!R.present(e.id)||!!R.etat(e.id).parti;if(!BOTS){e.abs=e.parti?(e.abs||0)+dt:0;const g=e.abs>5||!!R.etat(e.id).parti;if(g&&!e.gone)M.fil(e.nom+' est parti');e.gone=g;if(g&&e.etat===0){e.etat=e.vuEtat=e.role===2?2:1;e.deg=-1;if(dirige&&W.ap[0]===e.i)tombe(e);if(dirige&&e.role===2)note(70,e.nom+' s\'est enfui de la soirée !');sale=true}}}
  const c=meilleur();if(dirige){if(c&&c.e>W.e){if(R.chef){adopte(c);W.e=c.e+1;sale=true}else{dirige=false;R.publie({mc:null})}}}else{if(c){const k=c.e+'/'+c.q;if(k!==vuQ){vuQ=k;entendu=0;if(c.e>=W.e){W.e=c.e;adopte(c)}}}entendu+=dt;const rg=hum.filter(j=>j.id===R.moi||!ents.find(e=>e.id===j.id)?.parti).findIndex(j=>j.id===R.moi);if(moi&&(R.chef||entendu>7+rg*2.5))prend()}
  for(const e of ents)if(e.id&&e!==moi&&!e.parti){const l=R.etat(e.id).mv;if(Array.isArray(l)&&l[0]===W.m)litEtat(e,l)}}
 /** prendre la direction (début de partie, ou départ du chef) : on repart du dernier état connu */
 function prend(){const c=R.ligne?meilleur():null;if(c)adopte(c);W.e=Math.max(W.e,c?c.e:0)+1;dirige=true;sale=true;entendu=0;while(W.f<2&&W.ic.length<10)semeIndices();if(W.f===1&&W.ap[0]>=0&&ents[W.ap[0]].etat!==0)tombe(ents[W.ap[0]])}
 function code(e){const v=e.vue.act;return(e.sol===false?1:0)|(e.leve>0?2:0)|(e.pas?4:0)|(e.etat===1?8:0)}
 const pos=e=>[r2(e.p.x),r2(e.p.y),r2(e.p.z),r2(e.a%6.2832),code(e)];
 function place(e,l){if(!Array.isArray(l))return;const b=L.bornes;for(let i=0;i<4;i++)if(!Number.isFinite(l[i]))return;if(!e.lis)e.lis=new Lisseur(.16);e.lis.pousse({x:borne(l[0],b.x0-2,b.x1+2),y:borne(l[1],-3,8),z:borne(l[2],b.z0-2,b.z1+2),a:borne(l[3],-7,7),c:num(l[4],0,15)|0})}
 function recoit(t,d,de){if(!d||typeof d!=='object')return;const h=ents.find(e=>e.id===de);if(t==='f'){if(h&&d.p&&h!==moi)place(h,d.p);if(Array.isArray(d.b)&&!dirige)for(const l of d.b.slice(0,8))if(Array.isArray(l)&&ent8(l[0])){const e=ents[l[0]];if(e!==moi&&J.estBot(e))place(e,l.slice(1))}return}
  if(!h||d.m!==W.m||!Number.isInteger(d.i))return;const cle=de+':'+d.i;if(dejaVu.has(cle))return;dejaVu.add(cle);if(dejaVu.size>500)dejaVu.delete(dejaVu.values().next().value);const e=ent8(d.s)?ents[d.s]:null;const ok=e&&(e===h||J.estBot(e))&&e!==moi;
  if(t==='ps'){const q=Number.isInteger(d.q)&&L.passages[d.q];if(q)q.forEach(bouffee);return}if(!ok)return;const c=ent8(d.c)?ents[d.c]:null;
  if(t==='gt'&&e.role===2)montreGant(e);
  else if(t==='jt'&&e.role===2){lancerVu(e);const o=new THREE.Vector3(num(d.x,-60,60),num(d.y,-3,9),num(d.z,-60,60)),v=new THREE.Vector3(num(d.a,-1,1),num(d.b,-1,1),num(d.c,-1,1));if(v.length()>.1)tir={s:e.i,p:o,d:v.normalize(),t:0,o:o.clone(),vu:1}}
  else if(t==='to'&&c&&e.role===2&&W.f===1){if(e.etat===0){if(J.aMoi(c)){if(d.k||B.dist(e,c)<6)change(c)}else c.prevu=1.6;temoins(e,c,d.k?1:0)}}
  else if(t==='fl'&&e.role!==2&&e.etat===0&&W.f===1){eclairVu(e,c);if(c&&c!==e){if(c.role===2){if(J.aMoi(c))demasque(c);if(dirige){note(62+(W.t<20?35:0),e.nom+' démasque '+c.nom+(W.t<30?' à '+Math.ceil(W.t)+' secondes de la fin !':' du premier coup d\'œil !'));termineManche(0,0,e.i)}}else juge(e,c)}}
  else if(t==='no'&&e.role===2&&!e.noirFait){e.noirFait=true;noircit()}
  else if(t==='ha'&&Number.isInteger(d.o)&&L.objets[d.o])danse(d.o,e);
  else if(t==='ac'&&c){dit(e,'Je pense que c\'est '+c.nom+' !',1);B.accusation(e,c.i)}
  else if(t==='di'&&typeof d.t==='string'&&!e.id)dit(e,d.t,1);
  else if(t==='ix'&&dirige&&Number.isInteger(d.x))prendIndice(d.x)}

 // ---------- Joueur ----------
 let visee=null,invite=null,action=null,cam=new THREE.Vector3(),regard=new THREE.Vector3(),pas0=0;
 function joue(dt){const c=cmd.lis(dt);const e=moi;lac+=c.rx;tan=borne(tan+c.ry,-1.05,.8);if(!e){if(c.p.agir||c.p.prendre){const l=ents.filter(x=>x.etat===0);suivi=l[(l.indexOf(suivi)+1)%l.length]||ents[0]}return}
  if(W.f>1){e.v.set(0,0,0);return}
  const s=Math.sin(lac),k=Math.cos(lac),f=new THREE.Vector3(s,0,k),d=new THREE.Vector3(-k,0,s),mv=new THREE.Vector3().addScaledVector(f,c.y).addScaledVector(d,c.x),l=mv.length();invite=null;visee=null;
  if(e.etat===1){const v=5.4;e.v.x+=(mv.x*v-e.v.x)*Math.min(1,dt*6);e.v.z+=(mv.z*v-e.v.z)*Math.min(1,dt*6);const b=L.bornes;e.p.x=borne(e.p.x+e.v.x*dt,b.x0+.3,b.x1-.3);e.p.z=borne(e.p.z+e.v.z*dt,b.z0+.3,b.z1-.3);const h=L.monde.sol(e.p.x,e.p.y+1.3,e.p.z,.1);let y=h>-50?h:0;if(!L.train){if(e.p.z<-12&&Math.abs(e.p.x)<7)y=2.4;else if(y>2.45||y>.9&&!(Math.abs(e.p.x)<2.1&&e.p.z<-6.5)&&!(e.p.z<-15.9&&e.p.x<-7))y=0}else y=0;e.p.y+=(y-e.p.y)*Math.min(1,dt*5);if(l>.1)e.a+=angle(e.a,Math.atan2(mv.x,mv.z))*Math.min(1,dt*8);
   let o=null,m=3;for(const q of L.objets){const D=Math.hypot(q.x-e.p.x,q.z-e.p.z)+Math.abs(q.y-e.p.y)*.4;if(D<m){m=D;o=q}}if(o&&o.t>5)invite=[cmd.nom('agir'),e.cdH>0?'Recharge…':'Faire voler '+o.nom,0];if((c.p.agir||c.p.prendre)&&e.cdH<=0){if(!hante(e)){e.fan.peur=1;M.son('souffle',.3,null,1.2);e.cdH=.8}}return}
  if(e.etat!==0){e.v.set(0,0,0);return}
  const bloque=e.geste>0||W.f===0&&W.t>INTRO-.6,vt=J.vit(e)*(e.peur>0?.55:1)*(e.leve>0&&e.role!==2?.7:1);let vx=bloque?0:mv.x*vt,vz=bloque?0:mv.z*vt;const ac=e.sol?14:5;e.v.x+=(vx-e.v.x)*Math.min(1,dt*ac);e.v.z+=(vz-e.v.z)*Math.min(1,dt*ac);
  if(c.p.saut&&e.sol&&!e.pas){e.v.y=5.6;e.sol=false;M.son('gifle',.15,null,.6)}
  const vise=e.leve>0;if(vise)e.a+=angle(e.a,lac)*Math.min(1,dt*18);else if(l>.12)e.a+=angle(e.a,Math.atan2(mv.x,mv.z))*Math.min(1,dt*12);
  // agir
  if(e.role===2){const p=J.pret(e);visee=touchable(Object.assign(Object.create(e),{a:lac}),2.15,1.1);if(c.p.agir){if(p){e.a=lac;lanceGant(e)}else if(DUREE-W.t<REVEIL&&W.f===1)M.fil('Ton gant se réveille dans '+Math.ceil(REVEIL-(DUREE-W.t))+' s')}if(c.p.lancer&&p&&e.cdJ<=0){e.a=lac;const o=tete(e,1.25),v=mireDir().multiplyScalar(18).add(M.cam.position);const a=aide(15,.12);jette(e,null,(a?tete(a,1.05):v).sub(o))}if(c.p.deguise)deguise(e);if(c.p.noir){eteint(e);boutons()}}
  else{const a=J.arme(e);if(a)visee=aide(15,cmd.source==='clavier'?.1:.19);if(c.p.agir){if(a&&e.cdP<=0&&W.f===1){e.a=lac;photo(e,visee)}else if(!a){e.vue.joue('salut',.9)}}}
  if(c.p.accuse&&W.f===1&&(e.cdA||0)<=J.t){const a=aide(20,.3);if(a){e.cdA=J.t+3;accuse(e,J.app(a))}else M.fil('Regarde quelqu\'un pour l\'accuser')}
  if(W.f===0&&W.t>INTRO-1)return;
  // indices, appareil, passages, corvées
  let ps=null,pd=1.95;for(const x of W.ic){if(caches.get(x)>J.t)continue;const q=L.indices[x],D=Math.hypot(q[0]-e.p.x,q[2]-e.p.z);if(Math.abs((q[1]||0)-e.p.y)<1&&D<pd){pd=D;ps=x}}
  if(ps!==null){invite=[cmd.nom('prendre'),'Ramasser l\'indice',0];if(c.p.prendre||pd<.85){ramasse(e,ps);return}}
  let pa=null;if(e.role===2)L.passages.forEach((p,i)=>p.forEach((q,j)=>{if(Math.hypot(q.x-e.p.x,q.z-e.p.z)<1.15&&Math.abs(q.y-e.p.y)<1)pa=[i,j]}));if(pa&&!e.pas){invite=[cmd.nom('prendre'),'Passer par '+L.passages[pa[0]][pa[1]].nom,0];if(c.p.prendre){passe(e,pa);return}}
  let ta=-1;if(!pa)for(const x of e.taches)if(!e.faites.has(x)){const q=L.taches[x];if(Math.hypot(q.x-e.p.x,q.z-e.p.z)<1.55&&Math.abs(q.y-e.p.y)<1)ta=x}
  if(ta>=0){if(ps===null&&c.t.prendre&&l<.25&&W.f===1){if(!e.pas||e.pas.q!==ta)e.pas={t:0,d:2.6,q:ta};}else if(e.pas&&(!c.t.prendre||l>.25))e.pas=null;if(ps===null)invite=['Maintiens '+cmd.nom('prendre'),L.taches[ta].nom,e.pas?e.pas.t/e.pas.d:0]}else e.pas=null}
 const mireDir=()=>new THREE.Vector3(0,0,-1).applyQuaternion(M.cam.quaternion);
 /** personne la plus proche du centre de l'écran */
 function aide(port,ouv){const o=M.cam.position,d=mireDir();let m=null,b=ouv;for(const c of ents){if(c===moi||c.etat!==0||c.vis===false)continue;const D=B.dist(moi,c);if(D>port)continue;for(const h of[1.35,.8]){const v=tete(c,h).sub(o),n=v.length(),a=Math.acos(borne(v.dot(d)/n,-1,1))-Math.atan(.32/n);if(a<b&&B.voit(moi,c)){b=a;m=c}}}return m}

 // ---------- Boucle ----------
 function physique(e,dt){if(e.etat!==0)return;e.v.y=Math.max(-14,e.v.y-17*dt);const c={p:e.p,v:e.v,r:e.r,h:e.H,sol:e.sol,monte:e.monte};L.monde.bouge(c,dt);e.sol=c.sol;e.monte=c.monte;if(e.p.y<-3||!isFinite(e.p.x+e.p.y+e.p.z)){const d=L.departs[e.i];e.p.set(d[0],.1,d[1]);e.v.set(0,0,0)}}
 function maj(dt){const n=performance.now();if(R.ligne&&n-tMaj>3500&&dirige){dirige=false;vuQ=''}tMaj=n;J.t+=dt;if(termine)return;synchro(dt);
  for(let i=envois.length-1;i>=0;i--)if((envois[i][0]-=dt)<=0){const[,a,b]=envois.splice(i,1)[0];R.evt(a,b)}
  joue(dt);if(dirige&&W.f<2)B.maj(dt);
  for(const e of ents){for(const k of['cdG','cdJ','cdP','cdD','cdH','leve','peur','prevu'])if(e[k]>0)e[k]-=dt;if(!J.aMoi(e)){const l=e.lis&&e.lis.lit();if(l){e.v.set((l.x-e.p.x)/Math.max(dt,.004),0,(l.z-e.p.z)/Math.max(dt,.004));if(e.v.length()>9)e.v.setLength(l.v||0);e.p.set(l.x,l.y,l.z);e.a=l.a;e.sol=!(l.c&1);if(l.c&2)e.leve=Math.max(e.leve,.12);e.fait=!!(l.c&4)}continue}
   if(e.geste>0&&(e.geste-=dt)<=0){e.geste=0;if(e.etat===0)finGant(e)}if(W.f<2)physique(e,dt);if(e.degT>0&&(e.degT-=dt)<=0){e.deg=-1;sale=true}
   if(e.pas){e.pas.t+=dt;const q=L.taches[e.pas.q];e.a+=angle(e.a,q.a)*Math.min(1,dt*8);e.pas.s=(e.pas.s||0)-dt;if(e.pas.s<=0){e.pas.s=.62;M.son(q.son,.28,q,.9+Math.random()*.25);M.part.jet(q.x+Math.sin(q.a)*.6,q.y+q.h-.2,q.z+Math.cos(q.a)*.6,{n:3,c:['#ffd21f','#fff'],v:1,g:1,t:.5,s:.07})}if(e.pas.t>=e.pas.d){const x=e.pas;e.pas=null;if(e.etat===0)finTache(e,x.q,x.faux)}}
   if(W.f===1&&e.etat===0){gagne(e,dt*(e.role===2?1:1.6));if(e!==moi&&J.estBot(e))for(const s of W.ic){const q=L.indices[s];if(Math.hypot(q[0]-e.p.x,q[2]-e.p.z)<.85&&Math.abs((q[1]||0)-e.p.y)<1){ramasse(e,s);break}}}}
  if(tir)voler(dt);
  // temps et décisions
  if(W.f<3){W.t-=dt;if(W.no>0)W.no=Math.max(0,W.no-dt)}
  if(W.f===0&&W.t<=0&&(dirige||W.t<-1.5)){W.f=1;W.t=DUREE;sale=true;M.annonce('C\'EST PARTI !',moi?(moi.role===2?'Attends d\'être seul avec quelqu\'un':'Qui est le Masque ?'):'',1.5);M.son('grelots',.5)}
  if(dirige&&W.f===1){for(let i=repousse.length-1;i>=0;i--)if((repousse[i]-=dt)<=0){repousse.splice(i,1);semeIndices()}
   const a=W.ap[0];if(a>=0){if(ents[a].etat!==0)tombe(ents[a])}else for(const e of ents)if(e.etat===0&&e.role!==2&&Math.hypot(e.p.x-W.ap[1],e.p.z-W.ap[3])<1.15&&Math.abs(e.p.y-W.ap[2])<1.2){W.ap=[e.i,0,0,0];sale=true;note(16,e.nom+' a repris l\'enquête en ramassant l\'appareil.');break}
   const mq=masqueur();if(mq.etat===2)termineManche(0,0,-1);else if(!ents.some(e=>e.role!==2&&e.etat===0))termineManche(1,2,mq.i);else if(W.t<=0)termineManche(0,1)}
  if(W.f===2&&W.t<=0&&(dirige||W.t<-3))suite();
  if(moi&&apPrec!==W.ap[0]){if(W.f===1){if(W.ap[0]<0)M.fil('L\'appareil du Détective est tombé !');else if(W.ap[0]===moi.i){M.annonce('APPAREIL RÉCUPÉRÉ','À toi de démasquer le Masque',1.9,'#6cc4ff');M.son('jeton',.6);gagne(moi,60,'relève')}else if(apPrec<0)M.fil('Quelqu\'un a repris l\'appareil')}apPrec=W.ap[0]}
  // envois
  if(R.ligne&&!R.spect){tFlux-=dt;if(tFlux<=0){tFlux=hum.length>2?.13:.09;const o={};if(moi)o.p=pos(moi);if(dirige){o.b=ents.filter(J.estBot).map(e=>[e.i,...pos(e)])}R.flux(o)}tPub-=dt;if(tPub<=0&&(sale||tPub<-1.2)){tPub=.22;sale=false;if(moi)R.publie({mv:[W.m,...paquet(moi).slice(1)]});if(dirige)publie()}}}
 let apPrec=-2;
 function voler(dt){const q=tir;q.t+=dt;const s=17*dt,m=ents[q.s];vol.visible=true;const mur=L.monde.rayon(q.p,q.d,s+.1);if(J.aMoi(m)&&!q.vu)for(const c of ents){if(c===m||c.etat!==0)continue;const dx=c.p.x-q.p.x,dz=c.p.z-q.p.z,k=borne(dx*q.d.x+dz*q.d.z,0,s),x=q.p.x+q.d.x*k-c.p.x,z=q.p.z+q.d.z*k-c.p.z;if(Math.hypot(x,z)<.52&&q.p.y+q.d.y*k>c.p.y-.1&&q.p.y+q.d.y*k<c.p.y+1.85){touche(m,c,1);tir=null;vol.visible=false;return}}
  q.p.addScaledVector(q.d,mur?Math.max(0,mur.d-.1):s);q.d.y-=dt*.16;vol.position.copy(q.p);vol.rotation.set(q.t*15,Math.atan2(q.d.x,q.d.z),0);M.part.jet(q.p.x,q.p.y,q.p.z,{n:2,c:['#c77bff','#fff'],v:.5,g:0,t:.4,s:.12,lum:1.4});if(mur||q.t>1.15){if(mur){M.son('coup1',.35,q.p,1.4);M.part.jet(q.p.x,q.p.y,q.p.z,{n:10,c:['#c77bff','#fff'],v:2.4,t:.4,s:.1})}tir=null;vol.visible=false}}

 // ---------- Image ----------
 const cible=new THREE.Vector3(),dirC=new THREE.Vector3(),mt=new THREE.Matrix4(),qt=new THREE.Quaternion(),e1=new THREE.Euler(),un=new THREE.Vector3(1,1,1);let noirK=0,ext=0,tCarte=0,tScene=0;
 function camera(dt){const e=suivi;if(!moi&&e.etat!==0){const n=ents.find(x=>x.etat===0);if(n)suivi=n}const p=suivi.p,port=M.h>M.w,D=suivi.etat===1?4.2:port?3.9:3.3;if(!moi)lac+=angle(lac,suivi.a)*Math.min(1,dt*1.6);const s=Math.sin(lac),k=Math.cos(lac),cp=Math.cos(tan),lat=port?.28:.46;secH+=((suivi.monte||0)-secH)*Math.min(1,dt*14);const y=p.y-Math.min(.5,secH)+(suivi.etat===1?1.5:1.52);cible.set(p.x,y,p.z);dirC.set(-k,0,s);const m0=L.monde.rayon(cible,dirC,lat+.2),la=m0?Math.max(0,m0.d-.22):lat;cible.addScaledVector(dirC,la);dirC.set(-s*cp,-Math.sin(tan),-k*cp);
  const m=L.monde.rayon(cible,dirC,D+.3);let d=m?Math.max(.35,m.d-.26):D;if(d<dist3)dist3+=(d-dist3)*Math.min(1,dt*30);else dist3+=(d-dist3)*Math.min(1,dt*5);cam.copy(cible).addScaledVector(dirC,dist3);const salle=suivi.etat===0?L.ou(p.x,p.z):null;if(salle&&salle.cam){const q=salle.cam;if(q.x1!==undefined)cam.x=Math.min(cam.x,q.x1);if(q.x0!==undefined)cam.x=Math.max(cam.x,q.x0);if(q.z0!==undefined)cam.z=Math.max(cam.z,q.z0);if(q.z1!==undefined)cam.z=Math.min(cam.z,q.z1)}cam.y=Math.max(cam.y,p.y+.25);M.cam.position.copy(cam);if(L.train&&!doux){M.cam.position.y+=Math.sin(M.t*9)*.006;M.cam.position.x+=Math.sin(M.t*3.1)*.01}regard.copy(M.cam.position).addScaledVector(dirC,-10);M.cam.lookAt(regard);if(L.train&&!doux)M.cam.rotateZ(Math.sin(M.t*1.3)*.006);
  if(suivi===moi&&moi.etat===0){const a=M.cam.position.distanceTo(tete(moi,1));const o=borne((a-.75)/.6,.12,1);if(Math.abs(o-(moi.op??1))>.02){moi.op=o;vueDe(moi).fantome(o)}}}
 const vueDe=e=>e.vd||e.vue;
 function visible(e){if(e===suivi)return true;const o=M.cam.position,d=o.distanceTo(e.p);if(d>(e.etat===1?26:34))return false;if(d<2.2)return true;const x=(e.p.z-o.z)/d*.4,z=-(e.p.x-o.x)/d*.4,a=new THREE.Vector3();for(const[h,k]of[[1.35,0],[.7,0],[1.1,1],[1.1,-1]]){a.set(e.p.x+x*k,e.p.y+h,e.p.z+z*k);if(L.monde.voit(o,a))return true}return false}
 function pose(e,dt){const scene=W.f>=2&&T.g.visible;
  if(e.vuEtat!==e.etat){const av=e.vuEtat;e.vuEtat=e.etat;if(av===0&&W.f<2){if(e.etat===1)fumee(e);else{M.part.jet(e.p.x,e.p.y+1.2,e.p.z,{n:40,c:['#d08bff','#ffd21f','#ff8ad8'],v:4,t:1.1,s:.12,lum:1.5});secoue(.2)}if(e.etat===1&&moi&&e!==moi&&moi.etat===1)M.fil(e.nom+' est un fantôme aussi')}if(e===moi)boutons()}
  // déguisement
  const dg=e.deg>=0&&e.etat===0&&!scene?e.deg:-1;if(dg!==(e.vdi??-1)){e.vdi=dg;if(e.vd){e.vd.detruit();e.vd=null}if(dg>=0){const c=ents[dg];e.vd=new Perso({h:c.h,k:c.k,couleur:c.coul||undefined,n:e===moi?null:c.nom});M.scene.add(e.vd.groupe)}if(e.vis!==false)M.part.jet(e.p.x,e.p.y+.9,e.p.z,{n:18,c:['#b45cff','#fff'],v:2,g:-.5,t:.6,s:.2})}
  if(e.gone&&!scene){e.vue.groupe.visible=e.fan.groupe.visible=false;if(e.vd)e.vd.groupe.visible=false;return}
  const v=vueDe(e),fant=(e.etat===1||e.prevu>0)&&!scene;if(e.vd)e.vue.groupe.visible=false;
  if(scene){e.fan.groupe.visible=false;return}
  e.tvis-=dt;if(e.tvis<=0){e.tvis=.1+Math.random()*.05;const o=visible(e);if(o)e.tcache=0;e.vis=o||(e.tcache=(e.tcache||0)+1)<3}
  const vx=(e.p.x-e.anc.x)/Math.max(dt,1e-3),vz=(e.p.z-e.anc.z)/Math.max(dt,1e-3);let vv=Math.hypot(vx,vz);if(vv>12)vv=0;e.vit+=(vv-e.vit)*Math.min(1,dt*12);e.anc.copy(e.p);
  if(fant){v.groupe.visible=false;const g=e.fan.groupe;g.position.set(e.p.x,e.p.y,e.p.z);g.rotation.y=e.a;const jeVois=!moi||moi.etat!==0;e.fan.maj(dt,e.vit,e.vis?(jeVois?1:.42):0);return}
  e.fan.groupe.visible=false;v.groupe.visible=e.vis;if(!e.vis)return;v.groupe.position.set(e.p.x,e.p.y-Math.min(.45,e.monte||0),e.p.z);v.groupe.rotation.y=e.a;const loin=M.cam.position.distanceTo(e.p);if(e!==suivi&&Math.hypot(M.cam.position.x-e.p.x,M.cam.position.z-e.p.z)<.85)v.groupe.visible=false;if(e.net!==(loin<13)){e.net=loin<13;for(const q of[e.vue,e.vd])if(q)q.contour(e.net)}if(v.nom)v.nom.visible=loin<13&&!(W.no>0&&loin>5);
  const an=!e.sol&&Math.abs(e.v.y)>1.5?(e.v.y>0?'saut':'chute'):e.leve>.15&&e.role!==2?'vise':e.pas||e.fait?'porte':'repos';if((e.pas||e.fait)&&!v.act&&Math.random()<dt*3)v.joue(Math.random()<.5?'frappe':'frappe2',.5);v.maj(dt,{v:e.etat===0?e.vit:0,anim:an,tangage:e===moi&&e.leve>0?tan:0})}
 function accessoires(){for(const q of mainV)q.removeFromParent();mainV.length=0;maskV.visible=maskT.visible=false;const scene=W.f>=2&&T.g.visible;if(scene)return;let ng=0,na=0,nf=0;for(const e of ents){if(e.etat!==0||e.prevu>0)continue;const v=vueDe(e);if(e.role===2&&(e.leve>0||e===moi)&&!ng){ng=1;outil.gant.visible=!(tir&&tir.s===e.i);v.mainD.add(outil.gant);mainV.push(outil.gant);const k=e.leve>0?1.35:1;outil.gant.scale.setScalar(k)}if(e.role===2&&e.leve>0){const m=(e.vd?ents[e.deg].h:e.h)==='wotoz'?maskT:maskV;m.visible=true;v.tete.add(m);mainV.push(m)}
   if(e.role!==2&&(e.leve>0||e===moi&&J.arme(e))){const o=W.ap[0]===e.i;if(o&&!na){na=1;outil.app.visible=true;v.mainD.add(outil.app);outil.app.rotation.x=e.leve>0?1.45:.4;mainV.push(outil.app)}else if(!o&&!nf){nf=1;outil.fl.visible=true;v.mainD.add(outil.fl);outil.fl.rotation.x=e.leve>0?1.45:.4;mainV.push(outil.fl)}}}}

 // révélation au théâtre
 function scene(dt){tFin+=dt;const mq=masqueur();if(acte===0&&tFin>.7){acte=1;T.g.visible=true;M.hud.classList.remove('mys-ferme');if(carteR){carteR.remove();carteR=null}for(const e of ents){if(e.vd){e.vd.detruit();e.vd=null;e.vdi=-1}e.vue.act=null;e.vue.groupe.visible=true;e.vue.fantome(1);e.vue.contour(true);e.net=true;if(e.vue.nom)e.vue.nom.visible=true;if(e.bul){e.bul.el.remove();e.bul=null}}for(const p of L.pool){p.q=null;p.k=0;p.l.intensity=0}M.annonce('QUI ÉTAIT LE MASQUE ?','',2,'#ffd21f');M.son('grelots',.5,null,.7)}
  if(acte<1)return false;const x0=T.places[mq.i],u=tFin-.7,rev=u>2.5;for(const e of ents){const X=T.places[e.i],z=e===mq&&rev?melange(-1.1,1.2,Math.min(1,(u-2.5)*1.6)):-1.1-(e.i%2)*.5,g=e.vue.groupe;g.position.set(e===mq&&rev?melange(X,X*.45,Math.min(1,(u-2.5)*1.6)):X,T.Y,z);g.rotation.y=(e===mq?0:rev?Math.atan2(x0*.45-X,2.3):0)*Math.min(1,Math.max(0,u-2.5)*3);const gm=W.res&&W.res[0]===1;e.vue.maj(dt,{v:e===mq&&rev&&u<3.1?1.8:0,anim:!rev?'repos':e===mq?(u<3.2?'repos':gm?'victoire':u<4.4?'repos':'accroupi'):u<3.3?'repos':gm?'accroupi':(e.i%2?'victoire':'danse')})}
  const m=mq.h==='wotoz'?maskT:maskV;if(rev&&u<3.6){if(m.parent!==mq.vue.tete){mq.vue.tete.add(m);m.position.set(mq.h==='wotoz'?-.02:0,mq.h==='wotoz'?-.21:0,mq.h==='wotoz'?-.1:0);m.rotation.set(0,0,0)}m.visible=true}
  const bal=u<2.5?Math.sin(u*3.4)*5.2*(1-u*.12):x0*.45;T.centre(rev?melange(T.places[7],x0*.45,Math.min(1,(u-2.4)*5)):bal,rev?.9:-1.1);
  if(acte===1&&rev){acte=2;M.son('cloche',.8,null,.6);cmd.vibre(120,.7)}
  if(acte===2&&u>=3.6){acte=3;const p=new THREE.Vector3();m.getWorldPosition(p);M.scene.attach(m);masqueVol={m,v:new THREE.Vector3(1.6,4.2,1.8)};M.part.jet(p.x,p.y+.3,p.z,{n:70,c:['#ffd21f','#ff5fae','#5ad0ff','#8affa0','#d08bff'],v:5,haut:2,t:2.2,s:.12,g:5});M.son('victoire',.6);M.son('ballon',.5);M.annonce('C\'ÉTAIT '+mq.nom.toUpperCase()+' !','',2.2,'#d08bff');secoue(.12)}
  if(masqueVol){const q=masqueVol;q.v.y-=9*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=dt*7;q.m.rotation.z+=dt*4;if(q.m.position.y<T.Y+.1){q.m.position.y=T.Y+.1;q.v.set(0,0,0);masqueVol=null}}
  if(acte===3&&u>5){acte=4;tableau()}
  if(acte===4&&Math.random()<dt*14)M.part.jet((Math.random()-.5)*10,T.Y+5.5,(Math.random()-.5)*3,{n:1,c:['#ffd21f','#ff5fae','#5ad0ff','#8affa0'],v:.6,t:3,s:.12,g:1.4});
  const pr=M.h>M.w,zc=pr?11.5:8.4,ez=rev?Math.min(1,(u-2.5)*.9):0,ea=ez*ez*(3-2*ez)*(u>5?Math.max(0,1-(u-5)*1.4):1);M.cam.position.set(melange(0,x0*.4,ea),T.Y+melange(2.1,1.55,ea),melange(zc,pr?6.2:4.9,ea));M.cam.lookAt(melange(0,x0*.45,ea),T.Y+melange(u>5?.9:1.5,1.15,ea),0);return true}
 let masqueVol=null;
 function tableau(){const[g,cause,par,mo]=W.res,d=H.final=M.el('div','mys-final'),h=document.createElement('h2'),p=document.createElement('p');h.textContent=W.m===MANCHES-1?'CLASSEMENT DE LA SOIRÉE':g?'LE MASQUE GAGNE !':cause===0?'DÉMASQUÉ !':'LA BANDE A TENU !';if(g)h.style.color='#d08bff';p.textContent=(par>=0&&cause===0?ents[par].nom+' a pris la bonne photo. ':'')+'Meilleur moment : '+mo;const z=document.createElement('div');z.className='mys-pts';for(const e of[...ents].sort((a,b)=>b.pts-a.pts)){const l=document.createElement('div');if(e===moi)l.className='moi';const i=document.createElement('i');i.style.background=e.coul||(STYLE[e.h]||STYLE.resop).c;const n=document.createElement('span');n.textContent=e.nom;const r=document.createElement('em');r.textContent=e.role===2?'Masque':e.role===1?'Détective':'';const b=document.createElement('b');b.textContent=Math.round(e.pts);l.append(i,n,r,b);z.append(l)}d.append(h,p,z)}

 function affiche(dt){const enScene=W.f>=2;for(const k of['haut','g','bas','vis'])H[k].style.visibility=enScene?'hidden':'';
  if(carteR&&(W.f>0||W.t<.6)){carteR.classList.add('part');carteR.t=(carteR.t||0)+dt;if(carteR.t>.35){carteR.remove();carteR=null}}
  for(let i=pops.length-1;i>=0;i--)if((pops[i][1]-=dt)<=0)pops.splice(i,1)[0][0].remove();
  H.fe=Math.max(0,(H.fe||0)-dt*1.9);H.ecl.style.opacity=H.fe;
  H.voile.className='mys-voile'+(enScene?'':moi&&moi.etat===1?' f':W.no>0?' n':'');
  for(const e of ents){if(!e.bul)continue;e.bul.t-=dt;if(e.bul.t<=0){e.bul.el.remove();e.bul=null;continue}const q=e.vis!==false&&!enScene&&!(e===moi)?M.ecran(tete(e,e.etat===1?2.1:2.45)):null;const st=e.bul.el.style;if(q&&q.x>-20&&q.x<M.w+20&&q.y>20&&M.cam.position.distanceTo(e.p)<20){st.display='';st.transform='translate(-50%,-100%) translate('+borne(q.x,M.w>620&&q.y<290?355:90,Math.max(90,M.w-90)).toFixed(1)+'px,'+Math.max(q.y-8,110).toFixed(1)+'px)'}else st.display='none'}
  if(enScene)return;const t=Math.max(0,Math.ceil(W.f===0?W.t:W.t)),s=W.f===0?'Manche '+(W.m+1):(t/60|0)+':'+String(t%60).padStart(2,'0');if(H.ts!==s){H.ts=s;H.temps.textContent=s;H.temps.classList.toggle('vite',W.f===1&&t<=20);if(W.f===1&&t<=10&&t>0)M.son('bois',.4,null,1.3)}
  if(invite){H.bas.style.display='';const k=invite[0]+'|'+invite[1];if(H.ik!==k){H.ik=k;H.bas.textContent='';const b=document.createElement('b');b.textContent=invite[0];H.bu=document.createElement('u');H.bas.append(b,invite[1],H.bu)}H.bu.style.width=(invite[2]*100).toFixed(0)+'%'}else{H.bas.style.display='none';H.ik=null}
  const ar=moi&&moi.etat===0&&(moi.role===2||J.arme(moi));H.vis.style.display=ar?'':'none';if(ar){H.vis.classList.toggle('ok',!!visee);H.vis.classList.toggle('non',moi.role===2?!J.pret(moi):moi.cdP>0)}
  tCarte-=dt;if(tCarte>0)return;tCarte=.12;dessineCarte();
  ents.forEach((e,i)=>{const p=H.pas[i],mq=e.role===2&&(e===moi||moi&&moi.etat===1),c=(e.etat===1?'f ':'')+(e===moi?'moi ':mq?'mq ':'')+(moi&&moi.elim.has(i)&&e.etat===0?'ok':'');if(p.className!==c)p.className=c});
  if(moi){const f=moi.etat===1,q=ROLE[moi.role],k=[f,moi.role,Math.round(moi.pts),moi.ind,moi.fl,W.ap[0]===moi.i,moi.cdJ>0?Math.ceil(moi.cdJ):0,moi.cdD>0?Math.ceil(moi.cdD):0,moi.deg,[...moi.faites].join(),cmd.source,moi.cdP>0].join();if(k!==H.k){H.k=k;H.role.textContent=f?'FANTÔME':q.n;H.role.style.color=f?'#b9d4ff':q.c;const sm=document.createElement('small');sm.textContent=Math.round(moi.pts)+' pts';H.role.append(sm);H.ind.style.display=f?'none':'';[...H.ind.children].slice(0,5).forEach((x,i)=>{x.style.display=moi.role===2?'none':'';x.classList.toggle('on',i<moi.ind)});H.arme.textContent=moi.role===2?(moi.deg>=0?'Déguisé en '+ents[moi.deg].nom:'Gant '+(moi.cdJ>0?Math.ceil(moi.cdJ)+' s':'prêt')+', déguisement '+(moi.cdD>0?Math.ceil(moi.cdD)+' s':'prêt')):W.ap[0]===moi.i?(moi.cdP>0?'Appareil…':'Appareil prêt'):moi.fl?'Éclair prêt !':'';H.tac.textContent='';if(!f)for(const t of moi.taches){const l=document.createElement(moi.faites.has(t)?'s':'span');l.textContent=L.taches[t].nom;H.tac.append(l,document.createElement('br'))}}}}

 function dessine(dt){M.t;const enScene=W.f>=2&&scene(dt);if(!enScene&&W.f<3)camera(dt);
  for(const e of ents)pose(e,dt);if(!enScene)accessoires();
  const foyer=enScene?new THREE.Vector3(0,T.Y+3,1):suivi.p;noirK+=((W.no>0&&!enScene?1:0)-noirK)*Math.min(1,dt*5);const s=enScene?null:L.ou(M.cam.position.x,M.cam.position.z),de=enScene?0:s&&s.ext||!s?1:s.id==='eto'||s.id==='ser'?.45:0;ext+=(de-ext)*Math.min(1,dt*4);
  L.racine.visible=true;L.fixe.visible=!enScene;L.maj(dt,M.t,foyer,noirK);const k=1-noirK*.72,so=M.soleil;so.color.setRGB(melange(1,.62,ext),melange(.83,.74,ext),melange(.62,1,ext));so.intensity=melange(.75,1.5,ext)*k*(L.train&&!enScene?1+.35*Math.max(0,Math.sin(M.t*5.34))**8:1);M.hemi.color.setRGB(melange(1,.5,ext),melange(.8,.62,ext),melange(.62,1,ext));M.hemi.groundColor.setRGB(melange(.42,.4,ext),melange(.26,.47,ext),melange(.3,.75,ext));M.hemi.intensity=melange(.62,1.05,ext)*k;M.scene.environmentIntensity=.2*k;M.suit(enScene?new THREE.Vector3(0,T.Y,0):suivi.p);
  if(flash.intensity>0)flash.intensity=Math.max(0,flash.intensity-dt*620);if(noirK>.3&&!enScene&&flash.intensity<9){flash.position.set(suivi.p.x+Math.sin(lac)*.6,suivi.p.y+1.7,suivi.p.z+Math.cos(lac)*.6);flash.intensity=8.5*noirK}
  // objets
  let n=0;if(!enScene)for(const x of W.ic){if(n>11)break;if(caches.get(x)>J.t||moi&&moi.etat===1)continue;const q=L.indices[x];mt.compose(cible.set(q[0],(q[1]||0)+.22+Math.sin(M.t*2.4+x)*.07,q[2]),qt.setFromEuler(e1.set(0,M.t*1.5+x,0)),un);loupes.setMatrixAt(n++,mt)}loupes.count=n;loupes.visible=n>0;loupes.instanceMatrix.needsUpdate=true;
  rep.forEach((g,i)=>{const t=moi&&moi.etat===0&&W.f<2?moi.taches[i]:undefined;g.visible=t!==undefined&&!moi.faites.has(t);if(g.visible){const q=L.taches[t];g.position.set(q.x+Math.sin(q.a)*.35,q.y+q.h+.55+Math.sin(M.t*3)*.07,q.z+Math.cos(q.a)*.35);g.rotation.y=M.t*2}});
  anneaux.forEach(g=>{g.visible=!!moi&&moi.role===2&&moi.etat===0&&W.f<2;g.rotation.y=M.t});const ts=W.ap[0]<0&&W.f===1;sol.visible=halo.visible=ts;if(ts){sol.position.set(W.ap[1],W.ap[2]+.55+Math.sin(M.t*3)*.08,W.ap[3]);sol.rotation.y=M.t*1.6;halo.position.set(W.ap[1],W.ap[2],W.ap[3]);halo.rotation.y=-M.t}
  for(const o of L.objets){if(o.t<4.2){o.t+=dt;const u=o.t/4.2,b=Math.sin(Math.min(1,u*1.0)*Math.PI),g=o.g;g.position.set(o.x+o.sx*b,o.y+b*1.15+Math.sin(o.t*7)*.06*b,o.z+o.sz*b);g.rotation.set(Math.sin(o.t*5)*.5*b,o.ry+o.t*3*b,Math.cos(o.t*4)*.4*b);if(o.t>=4.2){g.position.set(o.x,o.y,o.z);g.rotation.set(0,o.ry,0);M.son('bois',.3,o,1.1)}}else if(o.t<20)o.t+=dt}
  affiche(dt);M.rend(dt)}

 // ---------- Départ ----------
 if(!R.ligne||R.chef){W.e=1;dirige=true}demarre(0);maj0();function maj0(){for(const e of ents)e.anc.copy(e.p)}
 return{maj,dessine,recoit,pairs(){},parti(id){const e=ents.find(x=>x.id===id);if(e&&e!==moi){e.parti=true;if(BOTS)M.fil(e.nom+' est parti, un robot le remplace');else e.abs=9}},pause(o){cmd.active(!o)},debut(){},
  message(id,t){const e=ents.find(x=>x.id===id);if(!e)return;if(W.f===1&&e.etat===1&&moi&&moi.etat===0&&e!==moi)return false;if(e!==moi)dit(e,String(t).slice(0,80),1)},
  stop(){termine=true;cmd.detruit();for(const e of ents){e.vue.detruit();if(e.vd)e.vd.detruit();e.fan.detruit()}for(const o of[outil.gant,outil.app,outil.fl,maskV,maskT])o.traverse(q=>q.geometry&&q.geometry.dispose());R.zone.classList.remove('mys-tactile','mysz');M.detruit()},
  // pour les essais
  _:{M,L,T,W,ents,J,B,cmd,get moi(){return moi},vue(a,b){if(a!==undefined)lac=a;if(b!==undefined)tan=b},change,termineManche,get dirige(){return dirige},cam:M.cam}}
}
