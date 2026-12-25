// Combat de Bestioles : règles pures (aucun affichage). Même équipe + mêmes choix + même graine = même combat chez tout le monde.
import {ESPECES,MATIERES,CORNES,AILES,rarete,nom,nomHasard,alea,ecritGene,litGene,nomOK,NIVMAX} from './ranch_genes.js';
const borne=(v,a,b)=>v<a?a:v>b?b:v;
// Un élément par famille du ranch, dans le même ordre.
export const ELEMENTS=[
 {n:'Mousse',c:'#6fce58',f:'#2c7a2c',fort:[1,6]},{n:'Eau',c:'#4fb4ff',f:'#1c5fb0',fort:[5,7]},{n:'Givre',c:'#a8ecff',f:'#2f8fae',fort:[4,1]},{n:'Cristal',c:'#d79bff',f:'#7a35bd',fort:[2,4]},
 {n:'Vent',c:'#e8f1ff',f:'#6d86ad',fort:[0,6]},{n:'Feu',c:'#ff8038',f:'#b5340c',fort:[0,2]},{n:'Lune',c:'#8f8cff',f:'#3b348f',fort:[3,7]},{n:'Roche',c:'#d8a566',f:'#7a5128',fort:[5,3]}];
export const FORT=1.6,FAIBLE=.65;
export const multi=(a,d)=>ELEMENTS[a].fort.includes(d)?FORT:ELEMENTS[d].fort.includes(a)?FAIBLE:1;
export const element=g=>ESPECES[g[0]].f;
// pv, force, garde, vitesse : une nature par famille
const BASE=[[1.1,.95,1,.95],[1.05,.95,1.05,.95],[1,1,1.05,.95],[.95,1,1.14,.9],[.9,1,.92,1.2],[.93,1.1,.92,1.06],[.95,1.05,.95,1.05],[1.08,1,1.1,.74]];
const VIVES=['Coup de pompon','Croche-patte','Plumeau rapide','Claque mouillée','Gifle feuillue','Pique-braise','Étoile en vitesse'];
const FORCES=['Gifle de mousse','Éclabousse','Boule de neige','Éclat pointu','Soufflette','Pluie d\'étincelles','Rayon de minuit','Caillou surprise'];
const ULTIMES=['Forêt en colère','Marée géante','Tempête de flocons','Pluie de diamants','Ouragan de coton','Feu de joie','Éclipse totale','Montagne qui roule'];
const CAPAS=[
 {n:'Sieste au soleil',d:'Rend 32 % de la vie',soi:1},{n:'Bulle protectrice',d:'Une bulle encaisse les dégâts, 3 tours',soi:1},{n:'Grand frisson',d:'Frappe, ralentit et vole 1 énergie',p:26},{n:'Miroir',d:'Renvoie 70 % du prochain coup',soi:1},
 {n:'Courant d\'air',d:'Frappe toujours en premier',p:46,prio:2},{n:'Braise collante',d:'Frappe et brûle 3 tours',p:24},{n:'Berceuse',d:'Frappe et affaiblit 3 tours',p:26},{n:'Carapace',d:'Bien plus solide, 3 tours',soi:1}];
export const EMAX=4;
/** les 5 actions d'une bestiole */
export function actions(g){const e=element(g);return[
 {id:'0',n:VIVES[g[7]]||VIVES[0],d:'Rapide, sans élément',p:36,c:0,prio:1,el:-1},{id:'1',n:FORCES[e],d:'Attaque '+ELEMENTS[e].n,p:60,c:1,prio:0,el:e},
 {id:'2',n:CAPAS[e].n,d:CAPAS[e].d,p:CAPAS[e].p||0,c:1,prio:CAPAS[e].prio||0,el:e,soi:CAPAS[e].soi},{id:'3',n:ULTIMES[e],d:'Coup ultime '+ELEMENTS[e].n,p:122,c:3,prio:-1,el:e},
 {id:'4',n:'Garde',d:'Bloque 70 % et recharge 1 énergie',p:0,c:0,prio:9,el:-1,soi:1}]}
/** niveau utilisé en ligne : les écarts comptent, mais un débutant garde sa chance */
export const nivLigne=n=>20+borne(n,1,NIVMAX)/12;
/** b : bestiole {g,n,m,f,j} ; egal : niveaux resserrés */
export function combattant(b,egal,bonus=1){const e=element(b.g),B=BASE[e],n=egal?nivLigne(b.n):b.n,k=(1+(egal?.008:.025)*rarete(b.g))*(b.g[11]?1.02:1)*bonus,kn=1+.04*n,fo=(borne(+b.f||0,0,100)+borne(+b.j||0,0,100))/200,co=CORNES[b.g[5]][1]/20,ai=AILES[b.g[6]][1]/26,ma=(MATIERES[b.g[9]].k-1)/.6,t=(b.g[10]-10)/10;
 const pv=Math.round(100*B[0]*k*kn*(1+.05*t));return{g:b.g,n:b.n,m:b.m,b,el:e,pv,max:pv,F:50*B[1]*k*(1+.05*co)*(.94+.12*fo),G:50*B[2]*k*(1+.05*ma)*(1+.02*t),V:50*B[3]*k*(1+.06*ai)*(1-.02*t),L:1+.04*n,en:1,ef:{},garde:0,forme:fo}}
export const nomDe=c=>nom(c.m);
/** un combat : deux camps de 1 à 3 bestioles */
export function creeCombat(eqA,eqB,o={}){return{c:[eqA,eqB].map((l,i)=>({eq:l.map(b=>combattant(b,o.egal,i?o.bonus||1:1)),a:0})),n:0,tour:0,fini:-1,graine:o.graine>>>0,rempl:[0,0]}}
export const actif=(E,s)=>E.c[s].eq[E.c[s].a];
export const vivants=(E,s)=>E.c[s].eq.filter(b=>b.pv>0).length;
/** ce que le camp s peut faire à cette étape ; [] s'il n'a rien à choisir */
export function permis(E,s){if(E.fini>=0)return[];const C=E.c[s],r=C.eq.map((b,i)=>b.pv>0&&i!==C.a?'c'+i:null).filter(Boolean);if(E.rempl[0]||E.rempl[1])return E.rempl[s]?r:[];const b=actif(E,s);return actions(b.g).filter(a=>a.c<=b.en&&!(a.id==='4'&&b.garde)).map(a=>a.id).concat(r)}
export const utile=(E,s,x)=>permis(E,s).includes(x);
/** dégâts attendus, sans hasard */
export function estime(E,s,a){const A=actif(E,s),D=actif(E,1-s);if(!a.p)return 0;return a.p*.6*A.F/D.G*A.L*(a.el<0?1:multi(a.el,D.el))*(A.ef.berce?.65:1)/(D.ef.carap?1.7:1)}
/** joue une étape. a, b : choix des camps. Renvoie la liste de ce qui se passe, dans l'ordre. */
export function joue(E,a,b){const h=alea((E.graine^Math.imul(++E.n,7919))>>>0),L=[],X=[a,b],met=(k,o)=>L.push({k,...o});
 // un choix impossible devient le premier choix possible : jamais de blocage
 for(const s of[0,1]){const p=permis(E,s);if(X[s]==='x'){E.fini=1-s;met('abandon',{s});return L}if(!p.includes(X[s]))X[s]=p[0]||'-'}
 const change=s=>{const C=E.c[s],i=+X[s][1];C.a=i;const q=C.eq[i];q.garde=0;delete q.ef.miroir;met('entre',{s,i,pv:q.pv,en:q.en})};
 if(E.rempl[0]||E.rempl[1]){for(const s of[0,1])if(E.rempl[s]&&X[s][0]==='c')change(s);E.rempl=[0,0];return L}
 E.tour++;for(const s of[0,1])if(X[s][0]==='c')change(s);
 const ordre=[0,1].filter(s=>X[s][0]!=='c'&&X[s]!=='-').map(s=>{const q=actif(E,s);return{s,a:actions(q.g)[+X[s]],v:q.V*(q.ef.gel?.6:1),h:h()}});
 for(const q of ordre){actif(E,q.s).en-=q.a.c;if(q.a.soi)q.a.prio=Math.max(q.a.prio,3)}
 ordre.sort((p,q)=>q.a.prio-p.a.prio||q.v-p.v||q.h-p.h);
 for(const s of[0,1])if(X[s]!=='4')actif(E,s).garde=0;
 for(const{s,a:q}of ordre){if(E.fini>=0)break;const A=actif(E,s),d=1-s,D=actif(E,d);if(A.pv<=0)continue;met('dit',{s,id:q.id,t:q.n,el:q.el,en:A.en});
  if(q.id==='4'){A.garde=1;A.en=Math.min(EMAX,A.en+1);met('garde',{s,en:A.en});continue}
  if(q.id==='2'&&q.soi){const e=A.el;if(e===0){const v=Math.min(A.max-A.pv,Math.round(A.max*.32));A.pv+=v;delete A.ef.brule;met('soin',{s,v,pv:A.pv})}else if(e===1){A.ef.bulle=3;A.bul=Math.round(A.max*.34);met('effet',{s,e:'bulle'})}else if(e===3){A.ef.miroir=1;met('effet',{s,e:'miroir'})}else{A.ef.carap=3;met('effet',{s,e:'carap'})}continue}
  if(D.pv<=0)continue;
  const el=q.el,m=el<0?1:multi(el,D.el),crit=h()<.07,gar=D.garde;let v=q.p*.6*A.F/D.G*A.L*m*(crit?1.5:1)*(.92+h()*.16)*(A.ef.berce?.65:1)/(D.ef.carap?1.7:1)*(gar?.3:1)*(E.tour>14?1+.08*(E.tour-14):1);v=Math.max(1,Math.round(v));
  let bu=0;if(D.ef.bulle){bu=Math.min(D.bul,v);D.bul-=bu;v-=bu;if(D.bul<=0)delete D.ef.bulle}
  v=Math.min(v,D.pv);D.pv-=v;met('coup',{s,d,id:q.id,el,v,m,crit,gar,bu,pv:D.pv});
  if(D.ef.miroir&&v+bu>0){delete D.ef.miroir;const r=Math.min(A.pv,Math.max(1,Math.round((v+bu)*.7)));A.pv-=r;met('renvoi',{s:d,d:s,v:r,pv:A.pv})}
  if(q.id==='2'&&D.pv>0&&!gar){if(el===2){D.ef.gel=2;const x=D.en>0?1:0;D.en-=x;A.en=Math.min(EMAX,A.en+x);met('effet',{s:d,e:'gel',en:D.en,en2:A.en})}else if(el===5){D.ef.brule=3;met('effet',{s:d,e:'brule'})}else if(el===6){D.ef.berce=3;met('effet',{s:d,e:'berce'})}}
  for(const t of[d,s])if(actif(E,t).pv<=0&&!actif(E,t).ko){actif(E,t).ko=1;met('ko',{s:t})}}
 // fin du tour
 for(const s of[0,1]){const q=actif(E,s);if(q.pv<=0)continue;if(q.ef.brule){const v=Math.min(q.pv,Math.max(1,Math.round(q.max*.07)));q.pv-=v;met('brule',{s,v,pv:q.pv});if(q.pv<=0){q.ko=1;met('ko',{s})}}for(const k of['brule','bulle','gel','berce','carap'])if(q.ef[k]&&--q.ef[k]<=0)delete q.ef[k]}
 const n=[vivants(E,0),vivants(E,1)];if(!n[0]||!n[1]){E.fini=n[0]?0:n[1]?1:h()<.5?0:1;met('fin',{s:E.fini});return L}
 if(E.tour>=60){const r=[0,1].map(s=>E.c[s].eq.reduce((t,q)=>t+q.pv/q.max,0));E.fini=r[0]>=r[1]?0:1;met('fin',{s:E.fini,temps:1});return L}
 for(const s of[0,1]){const q=actif(E,s);if(q.pv>0)q.en=Math.min(EMAX,q.en+1);else E.rempl[s]=1}
 if(E.tour===14)met('hate',{});met('tour',{en:[actif(E,0).en,actif(E,1).en]});return L}
/** choix d'un dresseur. niv 0 : au feeling, 3 : expert */
export function bot(E,s,niv,h){const p=permis(E,s);if(!p.length)return'-';if(niv===0&&h()<.55||niv===1&&h()<.22)return p[h()*p.length|0];
 const A=actif(E,s),D=actif(E,1-s),face=(q)=>multi(q.el,D.el)/multi(D.el,q.el)*(.4+.6*q.pv/q.max);
 if(E.rempl[s]){let m=null,v=-1;for(const x of p){const k=face(E.c[s].eq[+x[1]]);if(k>v){v=k;m=x}}return m}
 const L=actions(A.g),menace=Math.max(...actions(D.g).filter(a=>a.p&&a.c<=D.en).map(a=>estime(E,1-s,a)));let m='0',v=-1e9;
 for(const x of p){let k;if(x[0]==='c'){if(niv<2)continue;const q=E.c[s].eq[+x[1]];k=(face(q)-face(A))*34-26-(A.en>=3?14:0)}
  else{const a=L[+x],d=estime(E,s,a)/D.max*100;k=Math.min(d,D.pv/D.max*100+4)-a.c*3.4;if(a.p&&d*.92>=D.pv/D.max*100)k+=55+a.prio*8;
   if(x==='4')k=(A.en<3?12:-6)+(D.en>=3?20*(niv/3):0)-(menace<A.max*.2?8:0);
   if(x==='2'&&a.soi)k=A.el===0?(A.pv<A.max*.6?34:-20):A.el===1?(A.ef.bulle?-20:22):A.el===3?(A.ef.miroir?-20:D.en>=3?34:15):A.ef.carap?-20:20;
   if(x==='2'&&(A.el===5&&D.ef.brule||A.el===6&&D.ef.berce))k-=10;else if(x==='2'&&!a.soi&&A.el!==4)k+=11;
   if(x==='1'&&niv>1&&A.en===2&&multi(A.el,D.el)>1&&A.pv>A.max*.5)k-=9;if(D.garde===0&&niv>1&&x==='3'&&D.ef.miroir)k-=40}
  k+=(h()-.5)*[40,26,12,5][niv];if(k>v){v=k;m=x}}
 return m}
// ---------- Équipes ----------
/** équipe d'un dresseur : familles et raretés au choix */
export function equipe(gr,o){const h=alea(gr>>>0),l=[];for(let i=0;i<(o.nb||3);i++){const f=o.f?o.f[i%o.f.length]:h()*8|0,c=ESPECES.filter(e=>e.f===f&&e.r<=o.r&&!l.some(q=>q.g[0]===e.id)),v=c.length?c:ESPECES.filter(e=>e.r<=o.r&&!l.some(q=>q.g[0]===e.id)),k=Math.max(...v.map(e=>e.r)),w=v.filter(e=>e.r>=k-1),e=w[h()*w.length|0];const g=[e.id,...e.g,6+(h()*9|0),o.br&&h()<.3?1:0];if(h()<.4)g[1]=h()*16|0;l.push({g,n:Math.max(1,Math.round(o.n+(h()-.5)*1.6)),m:nomHasard(h),f:80,j:80})}return l}
export const ecritEquipe=l=>l.map(b=>[ecritGene(b.g),b.n,b.m,Math.round(b.f),Math.round(b.j)]);
/** équipe reçue d'un autre joueur : tout est vérifié, null si ce n'est pas valable */
export function litEquipe(t){if(!Array.isArray(t)||t.length!==3)return null;const l=t.map(q=>{if(!Array.isArray(q))return null;const g=litGene(q[0]);if(!g||!Number.isInteger(q[1])||q[1]<1||q[1]>NIVMAX||!nomOK(q[2]))return null;const v=x=>Number.isFinite(x)?borne(x,0,100):50;return{g,n:q[1],m:q[2].slice(),f:v(q[3]),j:v(q[4])}});return l.every(Boolean)?l:null}
export const choixOK=x=>typeof x==='string'&&/^([0-4x-]|c[0-2])$/.test(x);
// ---------- Ligue ----------
export const LIGUE=[
 {n:'Pistache',t:'Débutante du village',h:'koro',ile:0,f:[0,7,1],r:0,n0:3,b:0,p:120},{n:'Gaspacho',t:'Roi du barbecue',h:'waytoto',ile:0,f:[5,5,0],r:1,n0:5,b:0,p:180},{n:'Moussaka',t:'Maître-nageuse',h:'joker',ile:1,f:[1,1,7],r:1,n0:8,b:1,p:260,o:1},
 {n:'Tzatziki',t:'Reine des glaçons',h:'waytoto',ile:2,f:[2,2,1],r:2,n0:11,b:1,p:360},{n:'Loukoum',t:'Tête dans les nuages',h:'koro',ile:4,f:[4,4,6],r:2,n0:14,b:1,p:480},{n:'Baklava',t:'Collectionneuse de cailloux',h:'joker',ile:1,f:[7,3,7],r:3,n0:18,b:2,p:650,o:2},
 {n:'Falafel',t:'Mineur de fond',h:'mitzer',ile:3,f:[3,3,5],r:3,n0:22,b:2,p:900},{n:'Harissa',t:'Championne du feu',h:'mitzer',ile:0,f:[5,5,7],r:4,n0:27,b:2,p:1200},{n:'Halva',t:'Veilleur de nuit',h:'purple',ile:3,f:[6,6,4],r:4,n0:32,b:2,p:1600,o:2},
 {n:'Souvlaki',t:'Ancien champion',h:'purple',ile:2,f:[2,5,3],r:5,n0:38,b:3,p:2200},{n:'Feta',t:'Stratège du palais',h:'waytoto',ile:4,f:[4,6,1],r:5,n0:44,b:3,p:3000},{n:'Le Grand Pita',t:'Légende de la ligue',h:'wotoz',ile:4,f:[6,7,5],r:6,n0:50,b:3,p:5000,o:3}];
