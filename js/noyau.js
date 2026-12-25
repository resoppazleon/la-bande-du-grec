// Cœur de l'appli : écrans, salon en ligne, chat, lancement des mini-jeux.
{
const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const MEM='bande_du_grec_2';let mem={rec:{}};try{mem=Object.assign(mem,JSON.parse(localStorage.getItem(MEM)))}catch(e){}
{const T={...JEUX};for(const k in JEUX)delete JEUX[k];for(const k of ['survie','duel','neige','glace','luge','rythme','dessin','quiz','echecs','navale','puissance4','mot','briques','penalty','commande','saut','course','reflexe','serpent','paires'])JEUX[k]=T[k]}
const PAL={duel:[60,100,150],survie:[100,300,700],neige:[3,8,15],glace:[150,300,480],luge:[2500,2800,3000],rythme:[700,1400,2200],quiz:[400,800,1150],mot:[250,600,1000],briques:[1500,4000,9000],penalty:[500,900,1300],commande:[600,1500,2600],saut:[300,900,2000],course:[500,1500,3500],reflexe:[400,900,1500],serpent:[150,350,700],paires:[500,700,850]};
const medaille=(id,v)=>PAL[id]?PAL[id].filter(x=>v>=x).length:0,NOMM=['','Médaille de bronze !','Médaille d\'argent !','Médaille d\'or !'];
const garde=()=>{try{localStorage.setItem(MEM,JSON.stringify(mem))}catch(e){}};
if(!HEROS[mem.h])mem.h='resop';
const image=k=>{const i=new Image();i.src='img/'+k+'.webp';i.alt='';if(k==='wotoz')i.className='w';return i};
const propre=(s,n)=>String(s===undefined||s===null?'':s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').slice(0,n);

// ---------- Musique ----------
const pistes={},base={};let courante=null;mem.vm=mem.vm??.5;mem.vb=mem.vb??.5;window.VOLB=()=>mem.vb*2;
window.Musique={joue(n,v=.35){if(courante&&courante!==n&&pistes[courante])pistes[courante].pause();courante=n;if(!n||mem.muet)return;const a=pistes[n]||(pistes[n]=Object.assign(new Audio('son/'+n+'.mp3?3'),{loop:true}));base[n]=v;a.volume=Math.min(1,v*1.6*Musique.vol);const p=a.play();p&&p.catch(()=>{})},get muet(){return !!mem.muet},get vol(){return mem.vm*2}};window.MUET=()=>!!mem.muet;addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b)Bruit('touche',.7)});
addEventListener('pointerup',()=>{const a=courante&&pistes[courante];if(a&&a.paused&&!mem.muet&&!document.hidden&&!(P&&P.gele))a.play().catch(()=>{})},true);
function boutonSon(){$('#bson').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h5l6-5v16l-6-5H3z" fill="currentColor"/>'+(mem.muet?'<path d="m16 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2.5"/>':'<path d="M17 8q4 4 0 8" stroke="currentColor" stroke-width="2.5" fill="none"/>')+'</svg>'}
function appliqueSon(){garde();boutonSon();for(const k in pistes){pistes[k].volume=Math.min(1,(base[k]||.2)*1.6*Musique.vol);if(mem.muet)pistes[k].pause()}if(!mem.muet&&courante&&pistes[courante]&&!(P&&P.gele))pistes[courante].play().catch(()=>{});if(P&&P.inst&&P.inst.muet)P.inst.muet(mem.muet)}
function reglage(nom,k){const l=el('label','reglage'),i=el('input');i.type='range';i.min=0;i.max=100;i.value=mem[k]*100;i.setAttribute('aria-label',nom);i.oninput=()=>{mem[k]=i.value/100;mem.muet=false;appliqueSon()};i.onchange=()=>{if(k==='vb')Bruit('cloche',.7)};l.append(el('span','',nom),i);return l}
function fenetreSon(){const b=bouton('',()=>{mem.muet=!mem.muet;appliqueSon();n()},'b2'),n=()=>b.textContent=mem.muet?'REMETTRE LE SON':'COUPER TOUT LE SON';n();const l=[reglage('Musique','vm'),reglage('Bruitages','vb')];for(const x of l)x.addEventListener('input',n);fenetre(el('h2','','LE SON'),...l,rang(bouton("C'EST BON",ferme),b))}
$('#bson').onclick=()=>{if(!$('#voile').classList.contains('on'))fenetreSon()};boutonSon();
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const k in pistes)pistes[k].pause();else if(courante&&!mem.muet&&pistes[courante]&&!(P&&P.gele))pistes[courante].play().catch(()=>{})});

// ---------- Écrans ----------
let ecran='accueil';
function va(e){ecran=e;document.body.dataset.e=e;document.querySelectorAll('.ecran').forEach(x=>x.classList.toggle('on',x.id===e));if(e!=='jeu')Musique.joue(null);if(e==='ligne'){Net.ecouteSalons(true);majLien()}else if(Net.connecte||e==='salon')Net.ecouteSalons(false);
 if(e==='salon'||e==='jeu')$('#tiroir').classList.remove('on');placeChat();if(e==='salon')majSalon();if(e==='accueil')accueil()}
document.querySelectorAll('[data-va]').forEach(b=>b.onclick=()=>va(b.dataset.va));
function fenetre(...l){const f=$('#fenetre');f.textContent='';f.append(...l);$('#voile').classList.add('on');$('#voile').scrollTop=0}
function ferme(){$('#voile').classList.remove('on')}
const bouton=(t,f,c='')=>{const b=el('button','btn '+c,t);b.onclick=f;return b};const rang=(...l)=>{const r=el('div','rang');r.append(...l);return r};

function vignette(id,clic){const J=JEUX[id],b=el('button','carte');b.style.setProperty('--f',J.fond);const c=el('canvas');b.append(c,el('span','n',J.nom),el('span','r',J.genre));b.onclick=()=>clic(id);b.dataset.jeu=id;
 const des=()=>{const w=420,h=300;c.width=w;c.height=h;const g=c.getContext('2d');const peint=()=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';if(f.naturalWidth){g.imageSmoothingQuality='high';g.drawImage(f,0,0,w,h)}try{J.vignette(g,w,h)}catch(e){console.error(e)}},f=new Image();f.onload=peint;f.src='img/v_'+id+'.webp';peint()};
 const att=IDS.filter(k=>!im[k].complete);if(att.length)Promise.all(att.map(k=>new Promise(r=>{im[k].addEventListener('load',r);im[k].addEventListener('error',r)}))).then(des);else des();return b}
function accueil(){$('#profil img').src='img/'+mem.h+'.webp';$('#profil b').textContent=mem.n||'Ton pseudo';if(!$('#grille').firstChild)for(const id in JEUX)$('#grille').append(vignette(id,fiche));
 for(const c of $('#grille').children){const r=mem.rec[c.dataset.jeu];c.querySelector('.r').textContent=r?'Record : '+r:JEUX[c.dataset.jeu].genre;const m=medaille(c.dataset.jeu,r||0);let e=c.querySelector('.med');if(!e)c.append(e=el('span','med'));e.className='med m'+m;e.title=NOMM[m]}
 const or=Object.keys(PAL).reduce((a,k)=>a+medaille(k,mem.rec[k]||0),0);$('#medailles').textContent='Médailles : '+or+' / '+Object.keys(PAL).length*3}

function profil(suite){const i=el('input');i.maxLength=12;i.placeholder='Ton pseudo';i.value=mem.n||'';i.setAttribute('aria-label','Pseudo');i.style.width='100%';const z=el('div');z.id='heros';let h=mem.h;
 for(const k of IDS){const b=el('button','j'+(k===h?' on':''));b.append(image(k),el('span','',HEROS[k].nom));b.onclick=()=>{h=k;[...z.children].forEach(x=>x.classList.toggle('on',x===b))};z.append(b)}
 const ok=()=>{mem.h=h;mem.n=propre(i.value,12).trim()||HEROS[h].nom+(10+Math.random()*89|0);garde();ferme();if(Net.code){Net.publie({n:mem.n,h:mem.h});majSalon()}accueil();if(typeof suite==='function')suite()};
 i.onkeydown=e=>{if(e.key==='Enter')ok()};fenetre(el('h2','','TON HÉROS'),i,z,rang(bouton("C'EST BON",ok)))}
$('#profil').onclick=()=>profil();$('#sonaccueil').onclick=fenetreSon;
$('#versligne').onclick=()=>{const f=()=>va(Net.code?'salon':'ligne');mem.n?f():profil(f)};

function options(id){const J=JEUX[id],o={},l=[];for(const p of J.opts||[]){o[p.cle]=(mem.opt||{})[id+p.cle]??p.def??0;const d=el('div','choix');d.append(p.nom);const r=el('div');p.choix.forEach((c,i)=>{const b=el('button','puce'+(i===o[p.cle]?' on':''),c);b.onclick=()=>{o[p.cle]=i;mem.opt={...mem.opt,[id+p.cle]:i};garde();[...r.children].forEach((x,k)=>x.classList.toggle('on',k===i))};r.append(b)});d.append(r);l.push([p,d])}return{o,l}}
function fiche(id){const J=JEUX[id],{o,l}=options(id),b=[];
 if(!J.potes)b.push(bouton('JOUER',()=>{ferme();lance(id,o,null)}));if(J.adeux)b.push(bouton('À DEUX SUR CET ÉCRAN',()=>{ferme();lance(id,{...o,adeux:1},null)},'b2'));
 b.push(bouton('AVEC MES POTES',()=>{ferme();$('#versligne').onclick()},J.potes?'':'b2'));b.push(bouton('Retour',ferme,'b2'));
 fenetre(el('h2','',J.nom.toUpperCase()),el('p','',J.desc),el('p','petit',J.cmd),...l.filter(x=>!x[0].ligne).map(x=>x[1]),rang(...b))}

// ---------- Salon ----------
let ouvert=false,chefId=null,entree=0,S=null,vuNo=0,annonceT=0; // S : état du salon, tenu par le chef
const chef=()=>chefId===Net.moi;
const infos=id=>{const e=id===Net.moi?Net.etat:(Net.pairs.get(id)||{}).etat||{};return{id,n:propre(e.n,12)||'…',h:HEROS[e.h]?e.h:'resop'}};
const presents=()=>[Net.moi,...Net.pairs.keys()].filter(k=>k===Net.moi||Net.pairs.get(k).etat.n).sort();
async function entre(code,o,creer){if(!crypto.subtle){fenetre(el('h2','','OUPS'),el('p','','Le jeu en ligne ne marche que depuis le lien (adresse en https).'),rang(bouton('OK',ferme)));return}
 ouvert=!!o;chefId=creer?Net.moi:null;S=creer?{no:0,pts:{},ouvert:ouvert?1:0,phase:'salon'}:null;vuNo=0;entree=Date.now();$('#messages').textContent='';nonLu=0;onglet('s');
 await Net.rejoindre(code,{n:mem.n,h:mem.h,c:chefId,s:S});dit(null,creer?'Salon créé. Envoie le code ou le lien à tes potes !':'Tu arrives dans le salon.');try{history.replaceState(null,'','#'+code)}catch(e){}va('salon')}
function quitteSalon(){if(chef()&&S&&S.ouvert)Net.annonce({fin:1});Net.partir();S=null;chefId=null;nonLu=0;onglet('g');try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}va('ligne')}
$('#quittesalon').onclick=quitteSalon;$('#cree').onclick=()=>entre(Net.nouveauCode(),false,true);$('#creeouvert').onclick=()=>entre(Net.nouveauCode(),true,true);
$('#fcode').onsubmit=e=>{e.preventDefault();const c=$('#code').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length===5)entre(c,false,false);else $('#relie').textContent='Le code fait 5 lettres.'};
if(navigator.share){$('#partage').style.display='';$('#partage').onclick=()=>navigator.share({title:'La Bande du Grec',text:'Viens jouer avec moi ! Code : '+Net.code,url:location.href.split('#')[0]+'#'+Net.code}).catch(()=>{})}
$('#copielien').onclick=async()=>{const u=location.href.split('#')[0]+'#'+Net.code,b=$('#copielien');let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch(e){}b.textContent=ok?'Lien copié !':u;setTimeout(()=>b.textContent="Copier le lien d'invitation",ok?1800:15000)};
function publieS(){Net.publie({c:chefId,s:S})}
function regleChef(){ // qui dirige le salon ? celui qui l'a créé, puis un autre s'il part
 if(!Net.code)return;const l=presents();
 for(const k of l){const e=k===Net.moi?null:Net.pairs.get(k).etat;if(e&&e.c===k&&chefId!==k){if(chef()&&Net.moi<k)continue;chefId=k;Net.publie({c:k,s:null})}}
 if(chefId&&!l.includes(chefId)||!chefId&&Date.now()-entree>4500){const c=l[0];if(c===Net.moi){chefId=c;if(!S)S={no:0,pts:{},ouvert:0,phase:'salon'};publieS();dit(null,'Tu diriges maintenant le salon : à toi de choisir les jeux.')}else chefId=null,entree=Date.now()}
 if(!chef()&&chefId){const s=(Net.pairs.get(chefId)||{etat:{}}).etat.s;if(s&&typeof s==='object')S=s}}
function suit(){ // réagit à ce que dit le chef
 if(!S)return;if(S.phase==='jeu'&&S.no!==vuNo&&JEUX[S.jeu]&&Array.isArray(S.joueurs)){const dedans=S.joueurs.includes(Net.moi);if(dedans||JEUX[S.jeu].regarde){vuNo=S.no;ferme();lance(S.jeu,S.opt||{},{no:S.no,graine:S.graine>>>0,joueurs:S.joueurs.slice(0,8),spect:!dedans})}}
 else if(S.phase==='fini'&&P&&P.ligne&&P.ligne.no===S.no&&!P.montre){P.montre=true;resultatLigne()}
 else if(S.phase==='salon'&&P&&P.ligne){arrete();va('salon')}}
function majSalon(){if(!Net.code)return;$('#lecode').textContent=Net.code;const l=presents(),z=$('#joueurs');z.textContent='';for(const k of l){const i=infos(k),d=el('div','j');d.append(image(i.h),el('span','',i.n+(k===Net.moi?' (toi)':'')));if(k===chefId)d.append(el('em','','chef'));const p=S&&S.pts&&S.pts[k];if(p)d.append(el('i','',p+'★'));z.append(d)}
 const attend=!chefId;$('#etatsalon').textContent=!Net.connecte?'Connexion au salon…':attend?'Recherche du salon… (vérifie le code si personne n\'apparaît)':l.length<2?'En attente de tes potes : envoie-leur le lien.':S&&S.phase==='jeu'&&!P?'Une partie est en cours, tu joues à la prochaine.':'';
 $('#btournoi').style.display=chef()&&l.length>1?'':'none';$('#quoi').textContent=chef()?'À toi de choisir le jeu':chefId?infos(chefId).n+' choisit le jeu':'';
 const g=$('#grillesalon');if(!g.firstChild)for(const id in JEUX)g.append(vignette(id,choisit));for(const c of g.children){const J=JEUX[c.dataset.jeu];c.classList.toggle('non',!!(!chef()||l.length<(J.min||1)||(J.prive&&S&&S.ouvert)))}}
function choisit(id){if(!chef())return;const J=JEUX[id],{o,l}=options(id),tous=presents();let sel=tous.slice(0,J.max||8);if(J.max&&tous.length>J.max)sel=[Net.moi,...tous.filter(k=>k!==Net.moi)].slice(0,J.max);const ext=[];
 if(J.max&&tous.length>J.max){const d=el('div','choix','Qui joue ? Les autres regardent.'),r=el('div');for(const k of tous){const b=el('button','puce'+(sel.includes(k)?' on':''),infos(k).n);b.onclick=()=>{if(sel.includes(k))return;sel.push(k);sel=sel.slice(-J.max);[...r.children].forEach((x,i)=>x.classList.toggle('on',sel.includes(tous[i])))};r.append(b)}d.append(r);ext.push(d)}
 fenetre(el('h2','',J.nom.toUpperCase()),el('p','',J.desc),el('p','petit',J.cmd),...l.filter(x=>!x[0].seul).map(x=>x[1]),...ext,rang(bouton('LANCER POUR TOUT LE MONDE',()=>{ferme();S={...S,no:Math.max(S.no,vuNo)+1,phase:'jeu',jeu:id,opt:o,graine:Math.random()*4e9>>>0,joueurs:sel,res:null,tour:null};publieS();suit()}),bouton('Retour',ferme,'b2')))}
function lancePourTous(id,o,joueurs,plus){S={...S,no:Math.max(S.no,vuNo)+1,phase:'jeu',jeu:id,opt:o||{},graine:Math.random()*4e9>>>0,joueurs,res:null,...plus};publieS();suit()}
const tournoiFini=()=>!!(S&&S.tour&&S.tour.i>=S.tour.l.length-1);
function defauts(id){const o={};for(const p of JEUX[id].opts||[])o[p.cle]=p.cle==='m'?Math.random()*p.choix.length|0:p.def??0;return o}
function tournoi(){if(!chef()||presents().length<2)return;let nb=5;const r=el('div','choix','Combien de jeux ?'),z=el('div');[3,5,8].forEach(n=>{const b=el('button','puce'+(n===nb?' on':''),n+' jeux');b.onclick=()=>{nb=n;[...z.children].forEach(x=>x.classList.toggle('on',x===b))};z.append(b)});r.append(z);
 fenetre(el('h2','','TOURNOI'),el('p','','Des jeux tirés au hasard qui s\'enchaînent. Premier 3 étoiles, deuxième 2, troisième 1. Celui qui a le plus d\'étoiles à la fin est le champion.'),r,rang(bouton('C\'EST PARTI',()=>{ferme();const l=Object.keys(JEUX).filter(k=>!JEUX[k].max&&k!=='survie'&&!(JEUX[k].prive&&S.ouvert)).sort(()=>Math.random()-.5).slice(0,nb);lancePourTous(l[0],defauts(l[0]),presents().slice(0,8),{pts:{},tour:{l,i:0}})}),bouton('Retour',ferme,'b2')))}
$('#btournoi').onclick=tournoi;
function bilanChef(force){if(!chef()||!S||S.phase!=='jeu'||!P||!P.ligne)return;const r=[];for(const k of S.joueurs){const e=k===Net.moi?Net.etat:(Net.pairs.get(k)||{}).etat;if(!e)continue;const ici=e.no===S.no;if(!force&&!(ici&&e.fini))return;r.push([k,ici?+e.sc||0:0])}
 r.sort((a,b)=>b[1]-a[1]);const pts={...S.pts};for(const x of r){const rg=r.filter(y=>y[1]>x[1]).length;if(x[1]>0||rg===0&&r.length>1&&JEUX[S.jeu].max!==2)pts[x[0]]=(pts[x[0]]||0)+([3,2,1][rg]||0)}S={...S,phase:'fini',res:r,pts};publieS();suit()}
function resultatLigne(){const J=JEUX[P.id],r=Array.isArray(S.res)?S.res.slice(0,8):[],z=el('div');z.id='podium';for(const[k,v]of r){const i=infos(k),d=el('div','j'),rg=r.filter(y=>y[1]>v).length;d.append(image(i.h),el('b','',String(rg+1)),el('span','',i.n+(J.max===2?'':' : '+(+v||0))));if(S.pts&&S.pts[k])d.append(el('i','',(+S.pts[k]||0)+'★'));z.append(d)}
 const t=!r.length?'FINI':J.max===2?(r[0][1]===r[1]?.[1]?'MATCH NUL':infos(r[0][0]).n+' GAGNE'):r[0][1]===r[1]?.[1]?'ÉGALITÉ':infos(r[0][0]).n+' GAGNE';
 const b=[],T=S.tour,der=T&&tournoiFini();if(chef()&&T&&!der){b.push(bouton('JEU SUIVANT',()=>{ferme();const i=S.tour.i+1,k=S.tour.l[i],l=presents().slice(0,8);if(l.length<2){S={...S,phase:'salon',tour:null};publieS();arrete();va('salon');return}lancePourTous(k,defauts(k),l,{tour:{l:S.tour.l,i}})}));b.push(bouton('Arrêter le tournoi',()=>{ferme();S={...S,phase:'salon',tour:null};publieS();arrete();va('salon')},'b2'))}
 else if(chef()){b.push(bouton(T?'RETOUR AU SALON':'UN AUTRE JEU',()=>{ferme();S={...S,phase:'salon',tour:null};publieS();arrete();va('salon')}));if(!T)b.push(bouton('REJOUER',()=>{ferme();S={...S,no:S.no+1,phase:'jeu',graine:Math.random()*4e9>>>0,res:null,joueurs:S.joueurs.filter(k=>presents().includes(k))};if(S.joueurs.length<(J.min||1)){S.phase='salon';arrete();va('salon')}publieS();suit()},'b2'))}else b.push(bouton('RETOUR AU SALON',()=>{ferme();arrete();va('salon')}));
 let champ=null;if(der){const c=Object.entries(S.pts||{}).map(([k,v])=>[k,+v||0]).sort((a,b)=>b[1]-a[1]),h=c.filter(x=>x[1]===c[0][1]);champ=el('p','champion',(h.length>1?'Champions à égalité : ':'Champion du tournoi : ')+h.map(x=>infos(x[0]).n).join(', ')+' avec '+c[0][1]+' étoiles !')}
 Bruit('victoire',.8);if(der)Bruit('grelots',.6);fenetre(el('h2','',(der?'FIN DU TOURNOI':t).toUpperCase()),...(T?[el('p','petit',der?t:'Tournoi : jeu '+(T.i+1)+' sur '+T.l.length)]:[]),...(champ?[champ]:[]),...(P.phrase?[el('p','',P.phrase)]:[]),z,...(chef()?[]:[el('p','petit',infos(chefId).n+' choisit la suite.')]),rang(...b))}

Net.sur.lien=()=>{majLien();majSalon();if(P&&P.ligne){const c=Net.connecte;$('#titrejeu').textContent=c?P.J.nom:'Reconnexion…'}};
Net.sur.pairs=neuf=>{regleChef();if(neuf){dit(null,infos(neuf).n+' est arrivé !');Bruit('grelots',.5)}if(chef())publieS();majSalon();suit();if(P&&P.ligne){bilanChef();classement();P.inst&&P.inst.pairs&&P.inst.pairs()}};
Net.sur.parti=(k,e)=>{if(e&&e.n)dit(null,propre(e.n,12)+' est parti.');regleChef();majSalon();suit();if(P&&P.ligne){P.inst&&P.inst.parti&&P.inst.parti(k);bilanChef();classement()}};
Net.sur.evt=(t,d,de)=>{if(t==='chat'){if(PHRASES[d]&&typeof d==='number')recoitChat(de,PHRASES[d]);else if(typeof d==='string'&&!(S&&S.ouvert&&Tchat.contact(d)))recoitChat(de,S&&S.ouvert?Tchat.masque(propre(d,140)):propre(d,140))}else if(P&&P.ligne&&P.inst&&P.inst.recoit&&d&&d.no===P.ligne.no)P.inst.recoit(t,d,de)};
Net.sur.salons=()=>{if(ecran!=='ligne')return;const z=$('#ouverts'),l=Net.salons;z.textContent=l.length?'':'Aucun pour le moment. Crée le tien !';for(const s of l.slice(0,20)){const b=el('button');b.append(image(HEROS[s.h]?s.h:'resop'),el('span','','Salon de '+propre(s.chef,12)+' : '+s.n+' joueur'+(s.n>1?'s':'')+(JEUX[s.jeu]?', '+JEUX[s.jeu].nom:'')));b.disabled=s.n>=8;b.onclick=()=>entre(s.code,true,false);z.append(b)}};
let debutLien=0;function majLien(){debutLien=debutLien||Date.now();$('#relie').textContent=Net.connecte?'Connecté.':Date.now()-debutLien>12000?"Pas de connexion. Vérifie ton internet. Si tu es sur la version d'essai, le jeu en ligne n'y marche pas : il faut le vrai lien.":'Connexion…'}
setInterval(()=>{if(ecran==='ligne'){Net.sur.salons();if(!Net.connecte)majLien()}if(!Net.code)return;regleChef();majSalon0();if(chef()&&S&&S.ouvert&&Date.now()-annonceT>4000){annonceT=Date.now();Net.annonce({chef:mem.n,h:mem.h,n:presents().length,jeu:S.phase==='jeu'?S.jeu:''})}suit();if(P&&P.ligne)bilanChef()},1000);
let avant='';function majSalon0(){if(ecran!=='salon')return;const k=presents().map(x=>infos(x).n+infos(x).h).join()+chefId+JSON.stringify(S&&[S.pts,S.phase,S.ouvert])+Net.connecte;if(k!==avant){avant=k;majSalon()}}

// ---------- Chat ----------
const PHRASES=['Salut !','GG !','Encore une !','Bien joué','Aïe aïe aïe','Trop fort','Attends-moi','On change de jeu ?','MDR','Joyeux Noël !','Merci !','Je dois y aller'];
let nonLu=0,derniers=[];const caches=new Set();
const trop=()=>{const t=Date.now();derniers=derniers.filter(x=>t-x<6000);if(derniers.length>=5)return true;derniers.push(t);return false};
function dit(id,t){const p=el('p',id?'':'s');if(id){const i=infos(id),b=el('b','',i.n+' : ');b.style.setProperty('--c',{resop:'#c99bff',waytoto:'#7fbcff',mitzer:'#ff8f87',purple:'#d59bff',wotoz:'#ffe066',koro:'#ffa07a',joker:'#a9bcf0'}[i.h]);if(id!==Net.moi){b.title='Masquer ce joueur';b.onclick=()=>{caches.add(id);dit(null,i.n+' est masqué pour toi.')}}p.append(b)}p.append(t);const m=$('#messages'),bas=m.scrollHeight-m.scrollTop-m.clientHeight<60;m.append(p);while(m.children.length>120)m.firstChild.remove();if(bas)m.scrollTop=1e6}
function recoitChat(id,t){t=t.trim();if(!t||caches.has(id))return;if(P&&P.inst&&P.inst.message){const r=P.inst.message(id,t);if(r===false)return;if(typeof r==='string'){dit(null,r);return}}dit(id,t);if(id!==Net.moi)Bruit('bouchon',.4);
 if(id!==Net.moi){const vu=visible()&&ong==='s';if(!vu)nonLu++;badges();if(ecran==='jeu'&&!vu)bulle(infos(id).n,t)}}
// Deux onglets : g = tout le site, s = le salon
let ong='g',nonLuG=0;const petit=()=>innerWidth<=900;
const visible=()=>$('#tiroir').classList.contains('on')||ecran==='salon'||ecran==='jeu'&&($('#jeu').classList.contains('parle')||!!(P&&P.ligne)&&!petit());
function badges(){const vu=visible();if(vu&&ong==='g')nonLuG=0;if(vu&&ong==='s')nonLu=0;const m=(q,n)=>{const i=$(q);i.textContent=n>99?'99+':n;i.style.display=n?'block':'none'};m('#og i',nonLuG);m('#os i',nonLu);m('#bchat i',nonLu+nonLuG);m('#btchat i',nonLu+nonLuG);$('#btchat span').textContent='TCHAT';$('#og b').textContent=(Net.code?'Tous (':'Tout le monde (')+Tchat.nombre+')'}
function onglet(o){if(o==='s'&&!Net.code&&!P?.ligne)o=ecran==='ligne'||ecran==='accueil'?o:'g';ong=o;const c=$('#chat');c.classList.toggle('gen',o==='g');$('#og').classList.toggle('on',o==='g');$('#os').classList.toggle('on',o==='s');$('#texte').placeholder=o==='g'?'Parle à tout le monde…':P&&P.id==='dessin'?'Écris ta réponse…':'Écris à tes potes…';bas();badges()}
const bas=()=>{$('#messages').scrollTop=1e6;$('#messagesg').scrollTop=1e6};
function placeChat(){const z=$('#tiroir').classList.contains('on')?$('#tiroir'):ecran==='salon'?$('#placechat'):ecran==='jeu'?$('#placechat2'):$('#tiroir');if($('#chat').parentNode!==z)z.append($('#chat'));$('#os').style.display=Net.code?'':'none';if(!Net.code&&ong==='s')onglet('g');bas();badges()}
function tiroir(o){$('#tiroir').classList.toggle('on',o);placeChat();if(o&&!petit())$('#texte').focus();if(!o)$('#texte').blur()}
$('#og').onclick=()=>onglet('g');$('#os').onclick=()=>onglet('s');$('#btchat').onclick=()=>tiroir(true);
$('#tferme').onclick=()=>{if($('#tiroir').classList.contains('on'))tiroir(false);else{$('#jeu').classList.remove('parle');$('#texte').blur();badges();gerePause()}};
let infoT=0;function info(t){const z=$('#tinfo');z.textContent=t;z.style.display=t?'block':'none';clearTimeout(infoT);if(t)infoT=setTimeout(()=>info(''),4500)}
if(!mem.u){mem.u=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>(b%36).toString(36)).join('');garde()}
async function parle(t,n){ // t : texte, n : numéro de phrase toute prête
 if(ong==='s'&&Net.code){if(trop()){info('Doucement ! Attends quelques secondes.');return false}if(S&&S.ouvert&&n===undefined&&Tchat.contact(t)){info('Pas de lien, de numéro ni de réseau social dans un salon ouvert.');return false}Net.evt('chat',n===undefined?t:n);recoitChat(Net.moi,S&&S.ouvert?Tchat.masque(t):t);return true}
 if(!mem.n){const jeu=$('#tiroir').classList.contains('on');if(jeu)tiroir(false);profil(()=>{if(jeu)tiroir(true);$('#texte').value=t});return false}
 const e=await Tchat.envoie(t,{u:mem.u,n:mem.n,h:mem.h});if(e){info(e);return false}aParle=true;return true}
let aParle=false;
PHRASES.forEach((p,i)=>{const b=el('button','',p);b.type='button';b.onclick=()=>parle(p,i);$('#phrases').append(b)});
$('#fchat').onsubmit=async e=>{e.preventDefault();const i=$('#texte'),t=propre(i.value,140).trim();if(!t)return;i.value='';if(!await parle(t)&&!i.value)i.value=t;bas()};
$('#bchat').onclick=()=>{const o=$('#jeu').classList.toggle('parle');if(!o)$('#texte').blur();else if(!petit())$('#texte').focus();bas();badges();gerePause()};
const TEINTE={resop:'#c99bff',waytoto:'#7fbcff',mitzer:'#ff8f87',purple:'#d59bff',wotoz:'#ffe066',koro:'#ffa07a',joker:'#a9bcf0'};
function ligneG(m){const p=el('p',m.s?'chefsite':''),b=el('b','',m.n+' : ');b.style.setProperty('--c',TEINTE[m.h]||'#ffd84a');if(m.s)p.append(el('em','','CHEF DU SITE'));if(m.u!==mem.u||Tchat.chef){b.title='Options';b.onclick=()=>optionsG(m)}p.append(b,m.t);return p}
function optionsG(m){const l=[];if(m.u!==mem.u)l.push(bouton('MASQUER POUR MOI',()=>{mem.masques=[...(mem.masques||[]).slice(-200),m.u];garde();ferme();refaitG()},'b2'));
 if(Tchat.chef){l.push(bouton('EFFACER CE MESSAGE',()=>{ferme();Tchat.ordre({k:'del',i:m.i})}));if(!m.s)l.push(bouton('COUPER 24 H',()=>{ferme();Tchat.ordre({k:'muet',u:m.u})}))}
 const o=$('#tiroir').classList.contains('on');fenetre(el('h2','',m.n.toUpperCase()),el('p','',m.t),rang(...l,bouton('Retour',ferme,'b2')))}
const montreG=m=>!(mem.masques||[]).includes(m.u);
function refaitG(){const z=$('#messagesg');z.textContent='';z.append(el('p','s','Reste cool avec les autres. Ne donne jamais ton vrai nom, ton adresse ou ton numéro. Touche un pseudo pour masquer quelqu\'un.'));for(const m of Tchat.liste)if(montreG(m))z.append(ligneG(m));if(Tchat.ferme)z.append(el('p','s','Le tchat est fermé pour le moment.'));$('#tchef').style.display=Tchat.chef?'':'none';$('#tchef').textContent=Tchat.ferme?'Rouvrir le tchat':'Fermer le tchat à tous';z.scrollTop=1e6;badges()}
$('#tchef').onclick=()=>Tchat.ordre({k:'ferme',v:Tchat.ferme?0:1});
Tchat.sur.refait=refaitG;Tchat.sur.nombre=badges;
Tchat.sur.message=(m,vieux)=>{if(!montreG(m))return;const z=$('#messagesg'),b=z.scrollHeight-z.scrollTop-z.clientHeight<80;if(vieux)refaitG();else{z.append(ligneG(m));while(z.children.length>100)z.children[1].remove();if(b||m.u===mem.u)z.scrollTop=1e6}
 if(vieux||m.u===mem.u)return;nonLuG++;badges();if(visible()&&ong==='g')Bruit('bouchon',.3);if(aParle&&ecran==='jeu'&&!visible())bulle(m.n,m.t)};
function bulle(n,t){const p=el('p');p.append(el('b','',n+' : '),t);$('#bulles').append(p);setTimeout(()=>p.remove(),5000);while($('#bulles').children.length>3)$('#bulles').firstChild.remove()}
// clavier du téléphone : le tchat reste au-dessus
function clavier(){const v=window.visualViewport;if(!v)return;const o=document.activeElement===$('#texte')&&(innerHeight-v.height>110||v.offsetTop>20),r=document.documentElement;r.style.setProperty('--vh',v.height+'px');r.style.setProperty('--vt',v.offsetTop+'px');if(r.classList.contains('clavier')!==o){r.classList.toggle('clavier',o);bas()}}
if(window.visualViewport)for(const n of['resize','scroll'])visualViewport.addEventListener(n,clavier);for(const n of['focusin','focusout'])document.addEventListener(n,()=>{clavier();setTimeout(clavier,300);gerePause()});
// seul, le jeu se met en pause pendant qu'on écrit
function gerePause(){const p=P;if(!p||p.ligne)return;const o=!p.fini&&ecran==='jeu'&&(document.hidden||document.activeElement===$('#texte')||petit()&&$('#jeu').classList.contains('parle')||$('#voile').classList.contains('on')||$('#tiroir').classList.contains('on'));if(o===!!p.gele)return;p.gele=o;touches.clear();if(p.inst&&p.inst.pause)p.inst.pause(o);const a=courante&&pistes[courante];if(a){if(o)a.pause();else if(!mem.muet)a.play().catch(()=>{})}}
document.addEventListener('visibilitychange',gerePause);
refaitG();Tchat.demarre();
{const h=/^#chef=([\w-]{40,46})$/.exec(location.hash);if(h){mem.chefsite=h[1];garde();history.replaceState(null,'',location.pathname)}if(mem.chefsite)Tchat.devientChef(mem.chefsite).then(ok=>{if(ok){refaitG();if(h){tiroir(true);info('Mode modérateur activé sur cet appareil.')}}})}

// ---------- Une partie ----------
let P=null;const cv=$('#c'),g=cv.getContext('2d',{alpha:false});let W=1,H=1,dpr=1;
const taille=()=>{const z=$('#zone');W=z.clientWidth||1;H=z.clientHeight||1;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr};new ResizeObserver(taille).observe($('#zone'));
const touches=window.touches=new Set();
const hasard=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function lance(id,opt,ligne){arrete();const J=JEUX[id];Decor.va(id);va('jeu');touches.clear();$('#jeu').className='ecran on'+(ligne?' enligne':'')+(id==='dessin'?' dessin':'');$('#titrejeu').textContent=J.nom;$('#classe').textContent='';onglet(ligne?'s':'g');
 P={id,J,opt,ligne,sc:0,fini:false,t:J.table?0:3.2};const p=P;
 const R=p.ctx={J,opt,g,ligne:!!ligne,spect:!!(ligne&&ligne.spect),heros:mem.h,nom:mem.n||'Toi',rnd:hasard(ligne?ligne.graine:Math.random()*4e9>>>0),moi:ligne?Net.moi:'moi',touches,w:420,h:640,v:{x0:0,y0:0,x1:420,y1:640},
  get chef(){return !ligne||chef()},joueurs:ligne?ligne.joueurs.map(infos):[{id:'moi',n:mem.n||'Toi',h:mem.h}],infos,
  present:k=>k===Net.moi||Net.pairs.has(k),etat:k=>{if(!ligne)return p.pub||{};const e=k===Net.moi?Net.etat:(Net.pairs.get(k)||{}).etat;return e&&e.no===ligne.no?e:{}},
  publie(x){if(ligne)Net.publie(x);else p.pub={...p.pub,...x}},evt(t,d){if(ligne)Net.evt(t,{...d,no:ligne.no})},
  score(v){v=Math.round(v);if(v===p.sc||p.fini)return;p.sc=v;if(ligne&&!R.spect){Net.publie({sc:v});classement()}},
  fin(v,phrase){if(p.fini||P!==p)return;if(v!==undefined)p.sc=J.max===2?v:Math.round(v);p.fini=true;p.phrase=phrase;if(ligne){if(!R.spect)Net.publie({sc:p.sc,fini:1});classement();bilanChef();if(!p.montre&&!J.table&&P===p)attente()}else setTimeout(()=>{if(P===p)resultat()},J.table?1400:500)}};
 if(ligne){Net.publie({no:ligne.no,sc:0,fini:0,l:[],a:null,bots:null,tr:null,g:null});classement()}
 if(J.iframe){cv.style.display='none';const f=p.frame=el('iframe');f.src=J.iframe+'?h='+mem.h+(ligne?'&ligne=1&lim=180':'')+(mem.muet?'&muet=1':'')+'&vm='+mem.vm+'&vb='+mem.vb;f.title=J.nom;$('#zone').prepend(f);p.t=0;p.inst={muet(m){f.contentWindow.postMessage({muet:m,vm:mem.vm,vb:mem.vb},'*')},pause(o){if(o)f.contentWindow.postMessage({pause:1},'*')}}}
 else{cv.style.display='';cv.style.cursor=J.curseur||'';taille();p.inst=J.cree(R);if(J.musique)Musique.joue(J.musique,J.volume)}}
function arrete(){if(!P)return;const p=P;P=null;if(p.inst&&p.inst.stop)p.inst.stop();if(p.frame)p.frame.remove();$('#bulles').textContent='';badges();Musique.joue(null)}
function attente(){fenetre(el('h2','','FINI !'),el('p','','Ton score : '+P.sc+'. On attend les autres…'),...(chef()?[rang(bouton('Ne plus attendre',()=>{ferme();bilanChef(true)},'b2'))]:[el('p','petit','Le classement arrive dès que tout le monde a fini.')]))}
function resultat(){const J=P.J,id=P.id,o=P.opt,sc=P.sc;let neuf=false;if(!J.table&&sc>(mem.rec[id]||0)){mem.rec[id]=sc;neuf=true;garde()}Musique.joue(null);if(neuf||/Tu (as gagné|gagnes)|Dernier debout/.test(P.phrase||''))Bruit('victoire',.8);
 fenetre(el('h2','',P.phrase&&J.table?P.phrase.toUpperCase():neuf?'NOUVEAU RECORD !':'FINI !'),...(J.table?[]:[el('p','','Score : '+sc+(neuf?'':' (record : '+mem.rec[id]+')'))]),...(P.phrase&&!J.table?[el('p','',P.phrase)]:[]),...(!J.table&&PAL[id]?[(()=>{const m=medaille(id,sc),d=el('p','gain');if(m)d.append(el('span','med m'+m));d.append(m?NOMM[m]:'',m<3?(m?' ':'')+'Prochaine à '+PAL[id][m]+' points.':'');return d})()]:[]),rang(bouton('REJOUER',()=>{ferme();lance(id,o,null)}),bouton('Autres jeux',()=>{ferme();arrete();va('accueil')},'b2')))}
function classement(){const z=$('#classe');if(!P||!P.ligne||P.J.table||P.id==='dessin'){z.textContent='';return}const l=P.ligne.joueurs.map(k=>[infos(k),P.ctx.etat(k)]).sort((a,b)=>(+b[1].sc||0)-(+a[1].sc||0));z.textContent='';for(const[i,e]of l){const d=el('div');d.append(image(i.h),el('span','',i.n),el('b','',String(+e.sc||0)));if(e.fini)d.style.opacity=.55;z.append(d)}}
$('#sort').onclick=()=>{if(!P)return;if(P.ligne){const c=chef();fenetre(el('h2','','ARRÊTER ?'),el('p','',c?'Tu diriges le salon : la partie s\'arrête pour tout le monde.':'Tu retournes au salon, les autres continuent.'),rang(bouton('OUI',()=>{ferme();if(!P)return;if(c){S={...S,phase:'salon'};publieS()}else if(!P.fini&&!P.ctx.spect)Net.publie({fini:1,parti:1});arrete();va('salon')}),bouton('Continuer',ferme,'b2')))}else{arrete();va('accueil')}};
addEventListener('message',e=>{if(!P||!P.frame||e.source!==P.frame.contentWindow||!e.data)return;const d=e.data;if(d.survie==='score'){P.ctx.score(+d.v||0);if(!P.ligne&&P.sc>(mem.rec.survie||0)){mem.rec.survie=P.sc;garde()}}else if(d.survie==='fin'&&P.ligne)P.ctx.fin(+d.v||0)});

let avantT=0,fps=0;
function boucle(t){requestAnimationFrame(boucle);const dt=Math.min(.05,(t-avantT)/1000||0);avantT=t;image1(dt)}
function image1(dt){gerePause();if(!P||P.frame||!P.inst||ecran!=='jeu')return;const p=P,R=p.ctx,I=p.inst;
 if(p.gele){dessine(p,R,I);return}
 if(p.t>0){const a=Math.ceil(p.t-.2);p.t-=dt;const b=Math.ceil(p.t-.2);if(a!==b)Bruit(b>0?'bois':'cloche',.7)}else if(!p.demarre){p.demarre=true;I.debut&&I.debut()}
 try{if(p.t<=0&&!p.fini||p.J.table)I.maj&&I.maj(dt);if(P!==p)return;dessine(p,R,I)}catch(e){if(!p.err){p.err=1;console.error(e)}}}
function dessine(p,R,I){const e=Math.min(W/R.w,H/R.h),v=R.v;v.e=e;v.x0=-(W/e-R.w)/2;v.x1=R.w-v.x0;v.y0=-(H/e-R.h)/2;v.y1=R.h-v.y0;
 g.setTransform(dpr*e,0,0,dpr*e,-v.x0*dpr*e,-v.y0*dpr*e);g.lineJoin=g.lineCap='round';g.globalAlpha=1;I.dessine(g,v);lumiere(g,cv.width,cv.height);g.setTransform(dpr*e,0,0,dpr*e,-v.x0*dpr*e,-v.y0*dpr*e);
 if(p.t>0){g.fillStyle='#0b162680';g.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);const n=Math.ceil(p.t-.2);txt(g,n>0?String(n):'GO !',210,300,120,'#ffd21f');txt(g,p.J.court||'',210,390,24,'#fff')}
 if(p.gele){g.fillStyle='#0b1626a0';g.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);txt(g,'PAUSE',210,Math.max(v.y0+130,120),84,'#ffd21f');txt(g,'Touche le jeu pour reprendre',210,Math.max(v.y0+130,120)+66,24,'#fff')}}
window.txt=(g,s,x,y,t,c='#fff',al='center',gr=.22)=>{g.font='900 '+t+'px Impact,"Arial Black","Roboto Condensed",sans-serif';g.textAlign=al;g.textBaseline='middle';if(gr){g.lineJoin='round';g.lineWidth=t*gr;g.strokeStyle='#120d1f';if(t>24)g.strokeText(s,x,y+t*.07);g.strokeText(s,x,y);if(t>24&&c[0]==='#'&&c.length<8){const q=g.createLinearGradient(0,y-t*.45,0,y+t*.45);q.addColorStop(.1,ton(c,.55));q.addColorStop(.75,c);q.addColorStop(1,ton(c,-.08));c=q}}g.fillStyle=c;g.fillText(s,x,y);g.textBaseline='alphabetic'};
const pt=e=>{const r=cv.getBoundingClientRect(),v=P.ctx.v;return[(e.clientX-r.left)/v.e+v.x0,(e.clientY-r.top)/v.e+v.y0]};
const actif=()=>P&&P.inst&&P.ctx.v.e&&(P.t<=0)&&!P.fini&&!P.gele;
cv.addEventListener('pointerdown',e=>{if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();if(P&&P.gele){if(petit())$('#jeu').classList.remove('parle');gerePause();return}if(!actif())return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}P.inst.bas&&P.inst.bas(...pt(e),e.pointerId,e.pointerType)});
cv.addEventListener('pointermove',e=>{if(actif()&&P.inst.glisse)P.inst.glisse(...pt(e),e.pointerId,e.buttons)});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(P&&P.inst&&P.inst.haut)P.inst.haut(...pt(e),e.pointerId)});
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(/INPUT/.test(e.target.tagName))return;if(ecran!=='jeu'||$('#voile').classList.contains('on'))return;if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.repeat)return;touches.add(e.code);if(actif()&&P.inst.touche)P.inst.touche(e.code,e.key)});
addEventListener('keyup',e=>{touches.delete(e.code);if(P&&P.inst&&P.inst.relache)P.inst.relache(e.code)});addEventListener('blur',()=>touches.clear());
window.axe=()=>{const t=(...k)=>k.some(q=>touches.has(q))?1:0;return[t('ArrowRight','KeyD')-t('ArrowLeft','KeyA'),t('ArrowDown','KeyS')-t('ArrowUp','KeyW')]};

// arrivée par un lien d'invitation
document.body.dataset.e='accueil';accueil();placeChat();onglet('g');const code=location.hash.slice(1).toUpperCase();if(/^[A-Z]{5}$/.test(code)){const f=()=>entre(code,false,false);mem.n?f():profil(f)}
addEventListener('hashchange',()=>{const c=location.hash.slice(1).toUpperCase();if(/^[A-Z]{5}$/.test(c)&&c!==Net.code)entre(c,false,false)});
requestAnimationFrame(boucle);
window.APP={get P(){return P},get S(){return S},get chef(){return chef()},lance,arrete,va,mem,pas:image1};
}
