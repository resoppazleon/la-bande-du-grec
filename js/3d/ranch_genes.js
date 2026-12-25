// Ranch des Bestioles : espèces, gènes, œufs, croisement, valeur et sauvegarde (calcul pur, aucun affichage).
export const RARETES=[
 {n:'Commune',c:'#b9c6d6',f:'#5d6f86'},{n:'Inhabituelle',c:'#7be07a',f:'#2c7d3b'},{n:'Rare',c:'#5cb8ff',f:'#1f5fb0'},{n:'Épique',c:'#c98bff',f:'#6b2fb0'},
 {n:'Légendaire',c:'#ffb53a',f:'#b3620c'},{n:'Fabuleuse',c:'#ff6f9f',f:'#a81f56'},{n:'Mythique',c:'#6ff5e2',f:'#127a83'}];
export const ENCLOS=[
 {n:'Prairie',prix:0,x:0,z:0},{n:'Plage',prix:500,x:37,z:0},{n:'Neige',prix:3000,x:0,z:-37},{n:'Grotte de cristal',prix:12000,x:-37,z:0},{n:'Nuage',prix:40000,x:0,z:37}];
export const PLACES=12,MAXI=60;
// ---------- Couleurs ----------
export const COULEURS=['#7fc65a','#f3f0e4','#ff9a4a','#ff6f7d','#ff9fcb','#b57bf0','#5b7bf0','#4fc3f0','#3fcfb0','#f7d14a','#a9744a','#8d9aae','#3a3f63','#e8503a','#ffd9a8','#c7ecff'];
// ---------- Gènes : [nom, points] ----------
export const YEUX=[['ronds',0],['rêveurs',4],['malicieux',6],['immenses',10],['étoilés',18],['vairons',22]];
export const OREILLES=[['lisse',0],['rondes',2],['pointues',3],['tombantes',5],['de lapin',6],['en feuilles',8],['en nageoires',9],['à pompons',12]];
export const CORNES=[['aucune',0],['petites',4],['unique',12],['en bois',14],['enroulées',12],['antennes',7],['de cristal',20]];
export const AILES=[['aucune',0],['de plumes',14],['de papillon',18],['de membrane',16],['de fée',22],['de nuage',26]];
export const QUEUES=[['pompon',1],['longue',2],['touffue',4],['nageoire',5],['feuille',5],['flamme',10],['étoile',14]];
export const MOTIFS=[['uni',0],['ventre clair',2],['taches',5],['rayures',6],['dégradé',8],['masque',9],['étoilé',16]];
export const MATIERES=[{n:'douce',k:1},{n:'nacrée',k:1.15},{n:'lueur',k:1.25},{n:'cristal',k:1.35},{n:'dorée',k:1.5},{n:'étoilée',k:1.6}];
const POINTS=22+12+20+26+14+16; // total des plus gros points
// ---------- Familles et espèces ----------
export const FAMILLES=[{n:'Mousselins',d:'boules de mousse des prairies',i:0},{n:'Clapotins',d:'glisseurs des lagons',i:1},{n:'Givrelins',d:'douillets des neiges',i:2},{n:'Cristallins',d:'habitants des grottes',i:3},{n:'Nuagins',d:'flotteurs du ciel',i:4},{n:'Tisonnins',d:'petits foyers à pattes',i:0},{n:'Luniers',d:'veilleurs de nuit',i:3},{n:'Galetins',d:'porteurs de cailloux',i:1}];
// nom, rareté, c1, c2, yeux, oreilles, cornes, ailes, queue, motif, matière, ornement
const L=[
 ['Moussiflon',0,0,1,0,1,0,0,0,1,0,'pousse'],['Tréflou',0,8,1,0,5,0,0,4,1,0,'trefle'],['Fougerette',1,0,9,2,5,0,0,4,3,0,'fougere'],['Champidor',2,14,13,3,1,0,0,0,2,0,'champignon'],['Rosépine',3,4,3,1,5,1,2,4,4,0,'rose'],['Chênemousse',4,0,10,2,3,3,0,4,5,0,'arbre'],
 ['Clapotou',0,7,1,0,6,0,0,3,1,0,'bulle'],['Vaguelin',0,6,15,0,6,0,0,3,4,0,'vague'],['Nacrilou',1,15,4,3,6,0,0,3,2,1,'coquille'],['Médusine',2,5,15,1,0,5,0,3,4,0,'meduse'],['Corallune',3,3,14,3,6,3,0,3,3,0,'corail'],['Marémiel',5,8,9,4,6,5,4,3,6,1,'perles'],
 ['Flocouille',0,1,7,0,1,0,0,0,1,0,'flocon'],['Grésilou',0,15,6,0,3,0,0,0,2,0,'houppe'],['Bonnetin',1,1,3,1,7,0,0,0,5,0,'bonnet'],['Glaçonnet',2,7,15,2,2,1,0,2,4,0,'glacons'],['Aurorin',3,8,5,3,4,0,2,2,4,2,'aurore'],['Polairéal',4,1,6,4,1,4,0,2,5,1,'couronne'],
 ['Caillouette',0,11,14,0,1,0,0,0,2,0,'cristalpetit'],['Quartzinou',1,4,1,0,2,0,0,1,1,0,'cristalpetit2'],['Améthou',2,5,4,2,2,6,0,1,3,0,'cristaldos'],['Géodine',3,12,5,3,3,1,0,1,5,3,'geode'],['Prismélia',4,15,4,4,4,2,4,1,4,3,'prisme'],['Diamiroir',6,15,7,5,2,6,4,6,4,3,'diamant'],
 ['Cumulette',0,1,15,0,7,0,0,0,1,0,'houppe2'],['Brumichon',1,11,1,1,3,0,0,2,4,0,'brume'],['Zéphirou',1,7,1,0,4,0,5,2,3,0,'spirale'],['Arcombrelle',2,4,9,3,7,0,5,2,4,0,'arcenciel'],['Tonneroux',4,12,9,2,2,1,5,6,3,0,'eclair'],['Célestuage',5,1,9,4,7,2,1,2,6,1,'aureole'],
 ['Tisonnet',0,2,14,0,2,0,0,5,1,0,'meche'],['Cendrillou',0,11,2,0,1,0,0,5,4,0,'cendre'],['Flambinette',1,13,9,2,4,0,0,5,3,0,'crete'],['Lavandrou',2,12,2,2,2,1,0,5,3,0,'lave'],['Solairou',3,9,2,3,1,0,0,5,4,2,'soleil'],['Brasiréal',4,13,9,4,2,4,3,5,5,4,'couronnefeu'],
 ['Luciolin',1,12,9,0,0,5,4,0,1,0,'lanterne'],['Noctibulle',2,6,5,1,3,0,3,1,5,0,'croissant'],['Comètin',3,6,15,2,2,0,0,6,4,0,'comete'],['Éclipsou',3,12,9,5,4,1,0,1,5,0,'eclipse'],['Nébulin',5,5,4,4,7,5,2,6,6,5,'anneau'],['Galaxandre',6,12,5,5,4,3,2,6,6,5,'orbite'],
 ['Galetou',0,14,10,0,0,0,0,1,1,0,'galets'],['Argilou',0,2,10,1,1,0,0,1,2,0,'pot'],['Graviclou',1,11,0,2,1,1,0,1,3,0,'piquants'],['Menhirou',2,11,8,1,3,0,0,1,5,0,'menhir'],['Obsidou',3,12,13,2,2,4,0,5,3,0,'obsidienne'],['Doréroc',6,9,1,5,3,3,1,6,6,4,'temple']];
export const ESPECES=L.map((a,i)=>({id:i,n:a[0],r:a[1],f:i/6|0,g:a.slice(2,11),orn:a[11]}));
// un gène complet : [espèce, c1, c2, yeux, oreilles, cornes, ailes, queue, motif, matière, taille 0..20, brillante 0/1]
export const BORNES=[ESPECES.length,16,16,YEUX.length,OREILLES.length,CORNES.length,AILES.length,QUEUES.length,MOTIFS.length,MATIERES.length,21,2];
export const geneOK=g=>Array.isArray(g)&&g.length===12&&g.every((v,i)=>Number.isInteger(v)&&v>=0&&v<BORNES[i]);
export const espece=g=>ESPECES[g[0]],rarete=g=>ESPECES[g[0]].r;
export const taille=g=>.8+g[10]*.025;
// ---------- Hasard rejouable ----------
export const alea=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const graine=()=>{try{return crypto.getRandomValues(new Uint32Array(1))[0]}catch(e){return Math.random()*4294967296>>>0}};
export const empreinte=s=>{let a=0x811c9dc5,b=0x1b873593;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c,2246822519)^(b>>>13)}return(a>>>0).toString(36)+(b>>>0).toString(36)};
export const identifiant=()=>{let s='';while(s.length<12)s+=graine().toString(36);return s.slice(0,12)};
// ---------- Œufs : chances en % par rareté, dans l'ordre (somme = 100) ----------
export const OEUFS=[
 {n:'Œuf des champs',prix:40,d:40,ch:[62,25,9.5,2.8,.6,.09,.01],br:2,c:['#f6e3bd','#c98f4d']},
 {n:'Œuf tacheté',prix:260,d:120,ch:[34,34,21,8,2.4,.5,.1],br:2,c:['#8fd8ff','#2f7fd0']},
 {n:'Œuf de cristal',prix:2000,d:300,ch:[8,28,34,21,7,1.6,.4],br:3,c:['#e2b8ff','#8d3fe0']},
 {n:'Œuf doré',prix:0,d:480,ch:[0,8,33,36,17,4.8,1.2],br:8,c:['#ffe37a','#e79a12']},
 {n:'Œuf de famille',prix:0,d:180,ch:null,br:4,c:['#ffc4d8','#e0487f']}];
export const pourcent=v=>(v<1?String(v).replace('.',','):String(Math.round(v*10)/10).replace('.',','))+' %';
/** créature contenue dans un œuf ordinaire : dépend seulement du type et de la graine */
export function eclot(t,s){const h=alea(s),ch=OEUFS[t].ch||OEUFS[0].ch;let v=h()*100,r=0;while(r<6&&v>=ch[r]){v-=ch[r];r++}while(r>0&&!ch[r])r--;
 const l=ESPECES.filter(e=>e.r===r),e=l[h()*l.length|0],g=[e.id,...e.g,0,0];
 if(h()<.35)g[1]=h()*16|0;if(h()<.35)g[2]=h()*16|0;if(h()<.12)g[3]=h()*YEUX.length|0;if(h()<.1)g[8]=h()*MOTIFS.length|0;
 g[10]=Math.round((h()+h()+h())/3*20);g[11]=h()*100<OEUFS[t].br?1:0;return g}
// ---------- Croisement ----------
export const MUTE=6; // % de mutation pour chaque gène
/** espèces possibles d'un croisement : [[id espèce, chance en %], …] (somme 100) */
export function lignee(a,b){const A=ESPECES[a[0]],B=ESPECES[b[0]],m=new Map(),plus=(k,v)=>m.set(k,(m.get(k)||0)+v);
 const sup=E=>{const l=ESPECES.filter(e=>e.f===E.f&&e.r>E.r).sort((x,y)=>x.r-y.r);return l.length?l[0].id:null};
 plus(A.id,44);plus(B.id,44);for(const E of[A,B]){const s=sup(E),v=[6,5,4,3,1.5,.5,0][E.r];if(s!==null&&v){plus(s,v);plus(E.id,6-v)}else plus(E.id,6)}
 return[...m].sort((x,y)=>y[1]-x[1])}
export function croise(a,b,s){const h=alea(s),l=lignee(a,b);let v=h()*100,e=l[0][0];for(const[k,p]of l){if(v<p){e=k;break}v-=p}
 const g=[e];for(let i=1;i<10;i++){let x=h()<.5?a[i]:b[i];if(h()*100<MUTE)x=h()*BORNES[i]|0;g.push(x)}
 g.push(borne(Math.round((a[10]+b[10])/2+(h()-.5)*8),0,20));g.push(h()*100<(a[11]&&b[11]?25:a[11]||b[11]?10:3)?1:0);return g}
const borne=(v,a,b)=>v<a?a:v>b?b:v;
export const prixCroise=(a,b)=>[60,110,220,480,1000,2200,4500][Math.max(rarete(a),rarete(b))];
// ---------- Valeur : Éclat, de 1 à 100000, recalculable par n'importe qui ----------
export const BASE=[40,120,400,1200,3600,9000,20000],NIVMAX=50;
export function detail(g,n){const pts=YEUX[g[3]][1]+OREILLES[g[4]][1]+CORNES[g[5]][1]+AILES[g[6]][1]+QUEUES[g[7]][1]+MOTIFS[g[8]][1],kg=1+.25*pts/POINTS,km=MATIERES[g[9]].k,kb=g[11]?1.25:1,kn=1+(borne(n,1,NIVMAX)-1)/(NIVMAX-1);
 return{base:BASE[rarete(g)],pts,kg,km,kb,kn,eclat:borne(Math.round(BASE[rarete(g)]*kg*km*kb*kn),1,100000)}}
export const eclat=(g,n)=>detail(g,n).eclat;
export const besoin=n=>10+n*6; // expérience pour passer du niveau n au suivant
export const revenu=b=>[4,6,9,14,22,34,50][rarete(b.g)]*(1+.04*(b.n-1))*(.55+b.f/250+b.j/250); // pièces par minute
// ---------- Gène écrit : 0K-3F21-04A1-K0 ----------
const A32='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export function ecritGene(g){let s=A32[g[0]>>5]+A32[g[0]&31];for(let i=1;i<12;i++)s+=A32[g[i]];return s.slice(0,2)+'-'+s.slice(2,6)+'-'+s.slice(6,10)+'-'+s.slice(10)}
export function litGene(t){if(typeof t!=='string'||t.length>24)return null;const s=t.replace(/-/g,''),v=[...s].map(c=>A32.indexOf(c));if(v.length!==13||v.some(x=>x<0))return null;const g=[v[0]*32+v[1],...v.slice(2)];return geneOK(g)?g:null}
// ---------- Noms : syllabes choisies pour ne jamais rien donner de vulgaire ----------
export const SYL=[['Lu','Mo','Ty','Zé','Fli','Or','Vel','Nim','Bril','Sou','Aro','Jo','Kéo','Plu','Éli','Dro','Stel','Ma','Gal','Rou'],['','mi','la','ra','li','no','va','do','ri'],['lou','nio','rin','dor','mia','vel','zar','line','ky','méo','lune','tou','bou','xi','flore','ciel']];
export const nomOK=m=>Array.isArray(m)&&m.length===3&&m.every((v,i)=>Number.isInteger(v)&&v>=0&&v<SYL[i].length);
export const nom=m=>SYL[0][m[0]]+SYL[1][m[1]]+SYL[2][m[2]];
export const nomHasard=(h=Math.random)=>SYL.map(l=>h()*l.length|0);
// ---------- Décorations ----------
export const DECOS=[['Lampion',60,'lampion'],['Bac à fleurs',80,'fleurs'],['Botte de foin',90,'foin'],['Barrière fleurie',70,'barriere'],['Banc',120,'banc'],['Ballon géant',180,'ballon'],['Parasol',220,'parasol'],['Sapin à boules',350,'sapin'],['Fontaine',700,'fontaine'],['Toboggan',900,'toboggan'],['Arche de roses',1100,'arche'],['Champignon-lampe',1500,'champi'],['Statue de bestiole',3500,'statue'],['Manège',8000,'manege']];
export const MAXDECO=30;
// ---------- Missions du jour ----------
export const MISSIONS=[
 {k:'calin',t:'Fais 40 câlins',n:40,p:80},{k:'nourrir',t:'Nourris 6 fois',n:6,p:90},{k:'piece',t:'Ramasse 60 pièces au sol',n:60,p:70},{k:'jouer',t:'Lance la balle 4 fois',n:4,p:90},{k:'eclore',t:'Fais éclore 2 œufs',n:2,p:120},
 {k:'baie',t:'Cueille 8 baies',n:8,p:80},{k:'niveau',t:'Gagne 2 niveaux',n:2,p:120},{k:'etoile',t:'Attrape 8 étoiles',n:8,p:140},{k:'combo',t:'Fais un combo de 15 câlins',n:15,p:100},{k:'croiser',t:'Croise deux bestioles',n:1,p:160}];
export const jour=(d=new Date())=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
export function missionsDu(j,peutCroiser){const h=alea(j*7+13),l=MISSIONS.map((m,i)=>i).filter(i=>peutCroiser||MISSIONS[i].k!=='croiser'),r=[];while(r.length<3)r.push(l.splice(h()*l.length|0,1)[0]);return r}
export const CADEAUX=[['120 pièces',{p:120}],['10 baies',{b:10}],['Œuf des champs',{o:0}],['300 pièces',{p:300}],['3 gâteaux',{g:3}],['Œuf tacheté',{o:1}],['Œuf de cristal',{o:2}]];
// ---------- Sauvegarde ----------
export const VERSION=1,HORSLIGNE=8*3600;
const ent=(v,a,b,d=a)=>Number.isFinite(+v)&&typeof v!=='object'?borne(Math.floor(+v),a,b):d;
const reel=(v,a,b,d=a)=>Number.isFinite(+v)&&typeof v!=='object'?borne(+v,a,b):d;
export const neuve=()=>({v:VERSION,p:60,b:6,g:0,no:1,B:[],N:[null,null,null],S:[{t:0,s:graine()}],Z:[1,0,0,0,0],D:[],C:Array(48).fill(0),V:null,F:0,t:0,j:{d:0,c:0,ca:0,l:[],f:[0,0,0],pr:[0,0,0],bo:0,or:0},tu:0,T:[],re:0,nb:{e:0,c:0,x:0},A:{l:0,t:0,m:0,v:0,e:[]}});
export const nouvelleBete=(g,no,o={})=>({u:identifiant(),g,n:1,x:0,m:nomHasard(),f:70,j:70,i:0,o:no,r:0,...o});
/** relit une créature d'origine inconnue ; null si elle n'est pas valable */
export function litBete(b){if(!b||typeof b!=='object'||!geneOK(b.g))return null;return{u:/^[a-z0-9]{12}$/.test(b.u)?b.u:identifiant(),g:b.g.slice(),n:ent(b.n,1,NIVMAX,1),x:reel(b.x,0,400,0),m:nomOK(b.m)?b.m.slice():[0,0,0],f:reel(b.f,0,100,60),j:reel(b.j,0,100,60),i:ent(b.i,0,4,0),o:ent(b.o,0,1e6,0),r:reel(b.r,0,1e14,0)}}
const litOeuf=o=>{if(!o||typeof o!=='object')return null;const t=ent(o.t,0,OEUFS.length-1,0),r={t,s:ent(o.s,0,4294967295,0)};if(t===4){if(!geneOK(o.g))return null;r.g=o.g.slice()}if(o.d!==undefined)r.d=reel(o.d,0,OEUFS[t].d,0);return r};
/** relit une ferme entière (appareil ou code). Tout ce qui est faux est réparé ou ignoré. */
export function lit(o){const s=neuve();if(!o||typeof o!=='object'||!o.v)return s;const vus=new Set();
 s.p=ent(o.p,0,999999999,0);s.b=ent(o.b,0,99999,0);s.g=ent(o.g,0,9999,0);s.Z=s.Z.map((v,i)=>i===0||Array.isArray(o.Z)&&o.Z[i]?1:0);
 const places=s.Z.map(v=>v?PLACES:0);for(const b of(Array.isArray(o.B)?o.B:[]).slice(0,MAXI+1)){const q=litBete(b);if(!q||vus.has(q.u)||s.B.length>=MAXI)continue;if(places[q.i]<=0){const k=places.findIndex(v=>v>0);if(k<0)continue;q.i=k}places[q.i]--;vus.add(q.u);if(typeof b.v==='string'&&b.v.length<40)q.v=b.v;s.B.push(q)}
 s.no=Math.max(ent(o.no,1,1e6,1),...s.B.map(b=>b.o+1));s.N=[0,1,2].map(i=>{const q=litOeuf(Array.isArray(o.N)&&o.N[i]);if(q&&q.d===undefined)q.d=0;return q});s.S=(Array.isArray(o.S)?o.S:[]).slice(0,40).map(litOeuf).filter(Boolean);for(const q of s.S)delete q.d;
 s.D=(Array.isArray(o.D)?o.D:[]).slice(0,MAXDECO).filter(d=>d&&typeof d==='object').map(d=>({k:ent(d.k,0,DECOS.length-1,0),x:reel(d.x,-60,60,0),z:reel(d.z,-60,60,0),r:reel(d.r,-7,7,0)}));
 s.C=s.C.map((v,i)=>ent(Array.isArray(o.C)&&o.C[i],0,3,0));for(const b of s.B)s.C[b.g[0]]|=b.g[11]?3:1;s.V=s.B.some(b=>b.u===o.V)?o.V:null;s.F=ent(o.F,0,255,0);s.t=reel(o.t,0,1e14,0);s.tu=ent(o.tu,0,9,0);s.re=ent(o.re,0,100000,0);
 const j=o.j&&typeof o.j==='object'?o.j:{},tr=(l,b)=>[0,1,2].map(i=>ent(Array.isArray(l)&&l[i],0,b,0));s.j={d:ent(j.d,0,99999999,0),c:ent(j.c,0,1e6,0),ca:ent(j.ca,0,1,0),l:Array.isArray(j.l)&&j.l.length===3&&j.l.every(v=>Number.isInteger(v)&&MISSIONS[v])?j.l.slice():[],f:tr(j.f,9999),pr:tr(j.pr,1),bo:ent(j.bo,0,1,0),or:ent(j.or,0,9,0)};if(!s.j.l.length)s.j.d=0;
 const n=o.nb&&typeof o.nb==='object'?o.nb:{};s.nb={e:ent(n.e,0,1e9,0),c:ent(n.c,0,1e9,0),x:ent(n.x,0,1e9,0)};
 const a=o.A&&typeof o.A==='object'?o.A:{};s.A={l:ent(a.l,0,12,0),t:ent(a.t,0,9999,0),m:ent(a.m,0,9999,0),v:ent(a.v,0,1e6,0),e:(Array.isArray(a.e)?a.e:[]).filter(u=>s.B.some(b=>b.u===u)).slice(0,3)};
 s.T=(Array.isArray(o.T)?o.T:[]).slice(-40).filter(q=>q&&typeof q==='object'&&/^[a-z0-9]{24}$/.test(q.t)&&['a','p','c','x'].includes(q.e)).map(q=>({t:q.t,e:q.e,m:typeof q.m==='string'?q.m.slice(0,12):'',r:litBete(q.r),n:typeof q.n==='string'?q.n.slice(0,14):'',q:reel(q.q,0,1e14,0)})).filter(q=>q.e!=='p'||q.r);
 for(const b of s.B)if(b.v&&!s.T.some(q=>q.e==='p'&&q.t===b.v))delete b.v;
 return s}
// ---------- Code texte de la ferme ----------
const b64=u=>{let s='';for(let i=0;i<u.length;i+=4096)s+=String.fromCharCode(...u.subarray(i,i+4096));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},deb64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
/** Les bestioles en plein échange ne partent pas dans le code : elles ne doivent exister qu'à un seul endroit. */
export function ecritCode(s){const c=JSON.stringify([VERSION,s.p,s.b,s.g,s.no,s.B.filter(b=>!b.v).map(b=>[b.u,ecritGene(b.g).replace(/-/g,''),b.n,Math.round(b.x),b.m,Math.round(b.f),Math.round(b.j),b.i,b.o]),s.N,s.S,s.Z,s.D.map(d=>[d.k,+d.x.toFixed(1),+d.z.toFixed(1),+d.r.toFixed(2)]),s.C.join(''),s.V,s.F,s.t,s.j,s.tu,s.re,s.nb,s.A]);return'RANCH1.'+b64(new TextEncoder().encode(c))+'.'+empreinte(c)}
export function litCode(t){try{const m=/^RANCH1\.([\w-]+)\.([a-z0-9]+)$/.exec(String(t).replace(/\s+/g,''));if(!m||m[1].length>90000)return null;const c=new TextDecoder().decode(deb64(m[1]));if(empreinte(c)!==m[2])return null;const a=JSON.parse(c);
 return lit({v:a[0],p:a[1],b:a[2],g:a[3],no:a[4],B:a[5].map(b=>({u:b[0],g:litGene(b[1]),n:b[2],x:b[3],m:b[4],f:b[5],j:b[6],i:b[7],o:b[8]})),N:a[6],S:a[7],Z:a[8],D:a[9].map(d=>({k:d[0],x:d[1],z:d[2],r:d[3]})),C:[...a[10]].map(Number),V:a[11],F:a[12],t:a[13],j:a[14],tu:a[15],re:a[16],nb:a[17],A:a[18],T:[]})}catch(e){return null}}
