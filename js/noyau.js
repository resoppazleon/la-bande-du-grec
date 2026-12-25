// Cœur de l'appli : écrans, salon en ligne, chat, lancement des mini-jeux.
{
const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const MEM='bande_du_grec_2';let mem={rec:{}};try{mem=Object.assign(mem,JSON.parse(localStorage.getItem(MEM)))}catch(e){}
{const T={...JEUX};for(const k in JEUX)delete JEUX[k];for(const k of ['sniper','choc','batons','cache','mystere','arene','ranch','survie','duel','neige','glace','luge','rythme','dessin','quiz','echecs','navale','puissance4','mot','briques','penalty','commande','saut','course','reflexe','serpent','paires',...Object.keys(T)])if(T[k])JEUX[k]=T[k]}
const PAL={duel:[60,100,150],survie:[100,300,700],neige:[3,8,15],glace:[150,300,480],luge:[2500,2800,3000],rythme:[700,1400,2200],quiz:[400,800,1150],mot:[250,600,1000],briques:[1500,4000,9000],penalty:[500,900,1300],commande:[600,1500,2600],saut:[300,900,2000],course:[500,1500,3500],reflexe:[400,900,1500],serpent:[150,350,700],paires:[500,700,850]};
for(const k in JEUX)if(Array.isArray(JEUX[k].paliers))PAL[k]=JEUX[k].paliers; // un jeu peut donner ses propres paliers de médailles
const medaille=(id,v)=>PAL[id]?PAL[id].filter(x=>v>=x).length:0,NOMM=['','Médaille de bronze !','Médaille d\'argent !','Médaille d\'or !'];
let copieT=0;const garde=()=>{try{localStorage.setItem(MEM,JSON.stringify(mem))}catch(e){}clearTimeout(copieT);copieT=setTimeout(()=>{if(window.Monde&&Monde.copie)Monde.copie(MEM,mem)},1200)};
if(!HEROS[mem.h])mem.h='resop';const memVide=!mem.n&&!mem.prog;
if(window.Monde)try{Monde.profil=()=>({n:mem.n,h:mem.h,k:mem.k||'',v:Monde.prog?Monde.niveau(Monde.prog.xp):1});Monde.branche({mem,garde,medaille,paliers:PAL})}catch(e){console.error(e)}
const image=k=>{const i=new Image();i.src='img/'+k+'.webp';i.alt='';if(k==='wotoz')i.className='w';return i};
const propre=(s,n)=>String(s===undefined||s===null?'':s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').slice(0,n);

// ---------- Musique ----------
const pistes={},base={};let courante=null;mem.vm=mem.vm??.5;mem.vb=mem.vb??.5;window.VOLB=()=>mem.vb*2;
window.Musique={joue(n,v=.35){if(courante&&courante!==n&&pistes[courante])pistes[courante].pause();courante=n;if(!n||mem.muet)return;const a=pistes[n]||(pistes[n]=Object.assign(new Audio('son/'+n+'.mp3?3'),{loop:true}));base[n]=v;a.volume=Math.min(1,v*1.6*Musique.vol);const p=a.play();p&&p.catch(()=>{})},get muet(){return !!mem.muet},get vol(){return mem.vm*2}};window.MUET=()=>!!mem.muet;addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b)Bruit('touche',.7)});
addEventListener('pointerup',()=>{const a=courante&&pistes[courante];if(a&&a.paused&&!mem.muet&&!document.hidden&&!(P&&P.gele))a.play().catch(()=>{})},true);
function boutonSon(){$('#bson').innerHTML=ICO.reglages;$('#bson').classList.toggle('muet',!!mem.muet)}
function appliqueSon(){garde();boutonSon();for(const k in pistes){pistes[k].volume=Math.min(1,(base[k]||.2)*1.6*Musique.vol);if(mem.muet)pistes[k].pause()}if(!mem.muet&&courante&&pistes[courante]&&!(P&&P.gele))pistes[courante].play().catch(()=>{});if(P&&P.inst&&P.inst.muet)P.inst.muet(mem.muet)}
function reglage(nom,k){const l=el('label','reglage'),i=el('input');i.type='range';i.min=0;i.max=100;i.value=mem[k]*100;i.setAttribute('aria-label',nom);i.oninput=()=>{mem[k]=i.value/100;mem.muet=false;appliqueSon()};i.onchange=()=>{if(k==='vb')Bruit('cloche',.7)};l.append(el('span','',nom),i);return l}
function reglages(suite){const b=bouton('',()=>{mem.muet=!mem.muet;appliqueSon();n()},'b2'),n=()=>b.textContent=mem.muet?'REMETTRE LE SON':'COUPER LE SON';n();const l=[reglage('Musique','vm'),reglage('Bruitages','vb')];for(const x of l)x.addEventListener('input',n);
 const lis=k=>{try{return localStorage.getItem(k)}catch(e){return null}},met=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
 const q=el('div','choix','Images des jeux 3D'),z=el('div');for(const[v,t]of[[null,'Auto'],['0','Basse'],['1','Moyenne'],['2','Haute']]){const p=el('button','puce'+(lis('bdg_qualite')===v?' on':''),t);p.onclick=()=>{met('bdg_qualite',v);[...z.children].forEach(x=>x.classList.toggle('on',x===p))};z.append(p)}q.append(z);
 const v=el('label','reglage'),i=el('input'),c=el('b','');i.type='range';i.min=20;i.max=300;i.step=5;i.value=Math.round((+lis('bdg_sens')||1)*100);const m=()=>c.textContent=(i.value/100).toLocaleString('fr-FR');m();i.setAttribute('aria-label','Vitesse de visée');i.oninput=()=>{m();met('bdg_sens',String(i.value/100));dispatchEvent(new Event('bdg_sens'))};v.append(el('span','','Visée'),i,c);
 const cl=el('div','choix','Ton clavier'),zc=el('div'),ex=el('p','petit'),mx=()=>ex.textContent='Pour bouger : '+Clavier.depl+' ou les flèches.';for(const[a,t]of[['','Auto'],['azerty','AZERTY'],['qwerty','QWERTY'],['qwertz','QWERTZ']]){const p=el('button','puce'+(Clavier.choix===a?' on':''),t);p.onclick=()=>{Clavier.met(a);[...zc.children].forEach(x=>x.classList.toggle('on',x===p));mx();if(P&&P.inst&&P.inst.clavier)P.inst.clavier()};zc.append(p)}mx();cl.append(zc,ex);
 fenetre(el('h2','','RÉGLAGES'),...l,q,...(sansCarte()?[el('p','petit','Ton navigateur n\'utilise pas ta carte graphique : la 3D est allégée.'),rang(bouton('RENDRE LA 3D FLUIDE',()=>aideCarte(()=>reglages(suite)),'b2'))]:[]),v,cl,...(P&&P.J.d3?[el('p','petit','Le choix des images compte à la prochaine partie.')]:[]),rang(retour("C'EST BON",()=>{ferme();if(typeof suite==='function')suite()}),b,...(pleinOk()?[bouton('PLEIN ÉCRAN',plein,'b2')]:[]),...(P?[]:[bouton('MA SAUVEGARDE',()=>sauvegarde(()=>reglages(suite)),'b2')])))}
/** scores et progression : fichier à garder, ou à reprendre sur un autre appareil */
function sauvegarde(suite){const e=el('p','petit'),i=el('input');i.type='file';i.accept='.json,application/json';i.style.display='none';
 i.onchange=async()=>{const f=i.files[0];if(!f)return;try{if(f.size>3e6)throw 0;const d=JSON.parse(await f.text());if(!d||d.type!=='bande-du-grec'||!d.mem||typeof d.mem!=='object')throw 0;const a=mem,b=d.mem,plus=(+((b.prog||{}).xp)||0)>(+((a.prog||{}).xp)||0),m=plus?{...a,...b}:{...b,...a};delete m.chefsite;if(a.chefsite)m.chefsite=a.chefsite;m.rec={...(b.rec||{})};for(const k in a.rec)m.rec[k]=Math.max(+m.rec[k]||0,+a.rec[k]||0);if(m.prog)delete m.prog.reprise;mem=m;garde();await Monde.reprend(d);e.textContent='C\'est repris ! La page se recharge…';setTimeout(()=>location.reload(),900)}catch(x){e.textContent='Ce fichier n\'est pas une sauvegarde du site.'}};
 fenetre(el('h2','','MA SAUVEGARDE'),el('p','','Tes records, ton niveau et tes bestioles sont gardés tout seuls sur cet appareil, en deux exemplaires. Garde aussi un fichier si tu veux changer de PC ou vider ton navigateur.'),el('p','petit','Ce fichier est à toi : ne le donne à personne.'),e,i,rang(bouton('TÉLÉCHARGER MA SAUVEGARDE',async()=>{const c={...mem};delete c.chefsite;const d={type:'bande-du-grec',date:new Date().toISOString().slice(0,10),mem:c,...(await Monde.exporte())},a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='bande-du-grec-'+d.date+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);e.textContent='Fichier téléchargé.'}),bouton('REPRENDRE UN FICHIER',()=>i.click(),'b2'),retour('Retour',suite||ferme)))}
/** navigateur sans carte graphique : comment la rallumer */
function aideCarte(suite,jouer){const u='chrome://settings/system',ff=/firefox/i.test(navigator.userAgent),l=el('ol','etapes');for(const t of ff?['Ouvre les Paramètres de Firefox, partie Général, Performances.','Coche « Utiliser l\'accélération graphique matérielle si disponible ».','Ferme et rouvre Firefox.']:['Copie cette adresse et colle-la dans la barre du haut : '+u,'Active « Utiliser l\'accélération graphique si disponible ».','Clique sur Relancer, puis reviens ici.'])l.append(el('li','',t));
 fenetre(el('h2','','TES JEUX 3D RAMENT ?'),el('p','','Ton navigateur dessine la 3D sans ta carte graphique. Même un gros PC rame comme ça. Ça se règle en 20 secondes :'),l,rang(...(ff?[]:[bouton('COPIER L\'ADRESSE',async e=>{const b=e.target;try{await navigator.clipboard.writeText(u);b.textContent='COPIÉE !'}catch(x){b.textContent=u}})]),retour(jouer?'Jouer quand même':'Retour',suite)))}
let carteVue=false;const avecCarte=(id,f)=>{const J=JEUX[id];if(!carteVue&&J.module&&J.module!=='choc'&&sansCarte()){carteVue=true;aideCarte(()=>{ferme();f()},1)}else f()};
$('#bson').onclick=()=>{if(!$('#voile').classList.contains('on'))reglages()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const k in pistes)pistes[k].pause();else if(courante&&!mem.muet&&pistes[courante]&&!(P&&P.gele))pistes[courante].play().catch(()=>{})});

// ---------- Écrans ----------
let ecran='accueil';
function va(e){ecran=e;document.body.dataset.e=e;document.querySelectorAll('.ecran').forEach(x=>x.classList.toggle('on',x.id===e));if(e!=='jeu')Musique.joue(null);if(e==='ligne'){Net.ecouteSalons(true);majLien()}else if(Net.connecte||e==='salon')Net.ecouteSalons(false);
 if(e==='salon'||e==='jeu')$('#tiroir').classList.remove('on');placeChat();if(e!=='monde'&&arretM){arretM();arretM=null}if(e==='monde')majMonde();if(e==='salon')majSalon();if(e==='accueil')accueil()}
document.querySelectorAll('[data-va]').forEach(b=>b.onclick=()=>va(b.dataset.va));
// ---------- Fenêtres : clavier, retour, focus ----------
let surFerme=[],avantF=null,ouvertT=0;
function fenetre(...l){const f=$('#fenetre'),v=$('#voile'),o=v.classList.contains('on');if(!o)avantF=document.activeElement;const q=surFerme;surFerme=[];for(const g of q)try{g()}catch(e){console.error(e)}
 f.className='';f.textContent='';f.append(...l);v.classList.add('on');v.scrollTop=0;ouvertT=performance.now();const h=f.querySelector('h2');if(h)f.setAttribute('aria-label',h.textContent);f.tabIndex=-1;f.focus({preventScroll:true});
 if(document.pointerLockElement)document.exitPointerLock();gerePause()}
function ferme(){const v=$('#voile');if(!v.classList.contains('on'))return;v.classList.remove('on');const q=surFerme;surFerme=[];for(const g of q)try{g()}catch(e){console.error(e)}$('#fenetre').textContent='';const a=avantF;avantF=null;if(a&&a.isConnected&&a!==document.body&&a.offsetParent&&ecran!=='jeu')a.focus({preventScroll:true});else if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur()}
const bouton=(t,f,c='')=>{const b=el('button','btn '+c,t);b.type='button';b.onclick=f;return b},retour=(t,f,c='')=>bouton(t,f,'b2 retour '+c),rang=(...l)=>{const r=el('div','rang');r.append(...l);return r};
/** Échap ou bouton B : ferme ce qui est ouvert, sinon revient en arrière. Renvoie true si quelque chose a changé */
function enArriere(){const v=$('#voile').classList.contains('on');if(v){const b=$('#fenetre .retour');if(b)b.click();return true}if($('#tiroir').classList.contains('on')){tiroir(false);return true}
 if(ecran==='jeu'){if($('#jeu').classList.contains('parle')&&petit()){$('#tferme').onclick();return true}return false}
 if(ecran==='ligne'||ecran==='monde'){va('accueil');return true}if(ecran==='salon'){fenetre(el('h2','','QUITTER LE SALON ?'),rang(bouton('QUITTER',()=>{ferme();quitteSalon()}),retour('Rester',ferme)));return true}return false}
/** pause d'un jeu solo, ou petit menu d'une partie en ligne (qui continue) */
function pause(){const p=P;if(!p||ecran!=='jeu'||$('#voile').classList.contains('on')||p.fini)return;const L=!!p.ligne;fenetre(el('h2','',L?'MENU':'PAUSE'),...(L?[el('p','petit','En ligne, la partie continue pendant que tu es ici.')]:[]),el('p','petit',Clavier.texte(p.J.cmd)),rang(retour('REPRENDRE',ferme),...(L?[]:[bouton('RECOMMENCER',()=>{ferme();lance(p.id,p.opt,null)},'b2')]),bouton('RÉGLAGES',()=>reglages(pause),'b2'),bouton('QUITTER',()=>{ferme();$('#sort').onclick()},'b2')))}
{const D=Document.prototype,x=D.exitPointerLock;let v=-1e9;if(x)D.exitPointerLock=function(){v=performance.now();return x.call(this)}; // souris lâchée par Échap (et pas par le jeu) = pause
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement||performance.now()-v<700)return;const q=P;setTimeout(()=>{if(q===P&&P&&P.J.d3&&!P.ligne&&!P.fini&&P.inst&&!menuOuvert()&&!document.pointerLockElement)pause()},60)})}
const pleinOk=()=>!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen),plein=()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p&&p.catch&&p.catch(()=>{})}catch(e){}};
for(const q of['#plein','#bplein']){const b=$(q);b.style.display=pleinOk()?'':'none';b.onclick=plein}

// ---------- Déplacement au clavier (flèches) et à la manette dans les menus ----------
const boiteMenu=()=>$('#voile').classList.contains('on')?$('#fenetre'):$('#tiroir').classList.contains('on')?$('#tiroir'):ecran==='jeu'?null:$('#'+ecran);
const visibles=z=>[...z.querySelectorAll('button,a[href],input')].filter(e=>!e.disabled&&e.offsetParent&&e.getClientRects().length&&!e.classList.contains('non'));
function vise(e){e.focus({preventScroll:true,focusVisible:true});e.scrollIntoView({block:'nearest',inline:'nearest'});const z=e.closest('.ecran,#voile'),r=e.getBoundingClientRect();if(z){if(r.top<70)z.scrollTop-=90-Math.max(0,r.top);else if(r.bottom>innerHeight-80)z.scrollTop+=90}}
function deplace(dx,dy){const z=boiteMenu();if(!z)return false;const a=document.activeElement,L=visibles(z);if(!L.length)return false;if(!z.contains(a)||a===z){const h=L.filter(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.top<innerHeight});vise(h.find(e=>e.classList.contains('btn'))||h[0]||L[0]);return true}
 if(a.type==='range'&&dx){a.value=+a.value+dx*(+a.max-+a.min)/20;a.dispatchEvent(new Event('input',{bubbles:true}));a.dispatchEvent(new Event('change',{bubbles:true}));return true}
 const r=a.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;let m=null,mv=1e9;for(const e of L){if(e===a)continue;const q=e.getBoundingClientRect(),X=(q.left+q.right)/2,Y=(q.top+q.bottom)/2;let av,la;if(dx){av=(X-x)*dx;if(av<6||(dx>0?q.left<r.right-8:q.right>r.left+8))continue;la=Math.max(0,q.top-r.bottom,r.top-q.bottom)+Math.abs(Y-y)*.25}else{av=(Y-y)*dy;if(av<6||(dy>0?q.top<r.bottom-8:q.bottom>r.top+8))continue;la=Math.max(0,q.left-r.right,r.left-q.right)*1.5+Math.abs(X-x)*.25}const v=av+la*2.4;if(v<mv){mv=v;m=e}}
 if(m){vise(m);Bruit('touche',.35,1.2);return true}return false}
addEventListener('keydown',e=>{if(e.defaultPrevented)return;const v=$('#voile').classList.contains('on'),T=e.target,txt=/INPUT|TEXTAREA/.test(T.tagName)&&T.type!=='range';
 if(e.key==='Escape'){if(document.activeElement===$('#texte')&&!$('#tiroir').classList.contains('on')&&ecran!=='jeu'){$('#texte').blur();return}if(enArriere()){e.preventDefault();return}if(ecran==='jeu'&&P&&!P.frame){e.preventDefault();pause()}return}
 if(e.key==='Tab'&&v){const l=visibles($('#fenetre'));if(!l.length)return;const i=l.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===l.length-1||i<0){e.preventDefault();l[e.shiftKey?l.length-1:0].focus()}return}
 if(txt||e.ctrlKey||e.altKey||e.metaKey)return;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code],z=boiteMenu();if(!d||!z||T.type==='range'&&d[0])return;const a=document.activeElement;if(!v&&(!z.contains(a)||a===z))return;if(deplace(...d))e.preventDefault()});
const pad={b:[],d:'',t:0,tient:false},TOUCHE={h:'ArrowUp',b:'ArrowDown',g:'ArrowLeft',d:'ArrowRight',0:'Space',1:'Enter'};let simule=new Set();
const simul=(c,o)=>{if(o===simule.has(c))return;o?simule.add(c):simule.delete(c);let w=window;if(P&&P.frame)try{w=P.frame.contentWindow}catch(e){}try{w.dispatchEvent(new w.KeyboardEvent(o?'keydown':'keyup',{code:c,key:c==='Space'?' ':c,bubbles:true}))}catch(e){}};
function manette(t){let g=null;for(const q of navigator.getGamepads?navigator.getGamepads():[])if(q&&q.connected&&q.buttons.length>9&&(!g||q.mapping==='standard'))g=q;if(!g){pad.tient=false;return}
 const b=i=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.5)),x=g.axes[0]||0,y=g.axes[1]||0,neuf=i=>b(i)&&!pad.b[i],d=b(12)||y<-.55&&Math.abs(y)>Math.abs(x)?'h':b(13)||y>.55&&Math.abs(y)>Math.abs(x)?'b':b(14)||x<-.55?'g':b(15)||x>.55?'d':'';
 const A=neuf(0),B=neuf(1),S=neuf(9),z=boiteMenu();if(d||A||B||S)document.body.classList.add('manette');if(pad.tient&&!b(0)&&!b(1)&&!b(9))pad.tient=false;
 if(!z){if(S&&P&&!P.frame){pause();pad.tient=true}else if(P&&P.frame&&!pad.tient)for(const k in TOUCHE)simul(TOUCHE[k],k.length===1&&k>='0'&&k<='1'?b(+k):d===k)}
 else{if(simule.size)for(const c of[...simule])simul(c,false);if(d&&(d!==pad.d||t>pad.t)){pad.t=t+(d!==pad.d?380:110);deplace(d==='d'?1:d==='g'?-1:0,d==='b'?1:d==='h'?-1:0)}
  const s=g.axes[3]||0;if(Math.abs(s)>.2){const q=$('#voile').classList.contains('on')?$('#voile'):$('#tiroir').classList.contains('on')?$('#messagesg'):z;q.scrollTop+=s*18}
  if(performance.now()-ouvertT>450){if(A){const a=document.activeElement;pad.tient=true;if(z.contains(a)&&a!==z&&a.click)a.click();else deplace(0,1)}else if(B){pad.tient=true;enArriere()}else if(S&&$('#fenetre .retour')&&$('#voile').classList.contains('on')){pad.tient=true;$('#fenetre .retour').click()}}}
 pad.d=d;for(const i of[0,1,9])pad.b[i]=b(i)}
addEventListener('pointerdown',()=>document.body.classList.remove('manette'),true);

function vignette(id,clic){const J=JEUX[id],b=el('button','carte');b.style.setProperty('--f',J.fond);const c=el('canvas');b.append(c,el('span','n',J.nom),el('span','r',J.genre));b.onclick=()=>clic(id);b.dataset.jeu=id;
 const des=()=>{const w=420,h=300;c.width=w;c.height=h;const g=c.getContext('2d');const peint=()=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';if(f.naturalWidth){g.imageSmoothingQuality='high';g.drawImage(f,0,0,w,h)}else if(J.d3){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,ton(J.fond,.45));q.addColorStop(1,ton(J.fond,-.35));g.fillStyle=q;g.fillRect(0,0,w,h);const n=Object.keys(JEUX).indexOf(id);[n+3,n].forEach((k,i)=>{const m=im[IDS[k%IDS.length]],e=h*.92/m.naturalHeight;if(e<9)g.drawImage(m,i*170+(i?20:0),h*.1,m.naturalWidth*e,h*.92)})}try{J.vignette(g,w,h)}catch(e){console.error(e)}},f=new Image();f.onload=peint;f.src='img/v_'+id+'.webp';peint()};
 const att=IDS.filter(k=>!im[k].complete);if(att.length)Promise.all(att.map(k=>new Promise(r=>{im[k].addEventListener('load',r);im[k].addEventListener('error',r)}))).then(des);else des();return b}
// ---------- Accueil ----------
const nb=v=>Math.round(+v||0).toLocaleString('fr-FR'),place=n=>n===1?'1er':nb(n)+'e',svg=(h,c)=>{const e=el('span',c||'');e.innerHTML=h;return e};
const ICO={monde:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v2h4v3a5 5 0 0 1-4.500 5A5 5 0 0 1 13 15.900V18h4v3H7v-3h4v-2.100A5 5 0 0 1 7.500 13 5 5 0 0 1 3 8V5h4zm0 4H5v1a3 3 0 0 0 2 2.800zm10 0v3.800A3 3 0 0 0 19 8V7z" fill="currentColor"/></svg>',
 reglages:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="m10 1.500-.6 2.700-1.700.7-2.400-1.500L2.500 6.200 4 8.600l-.7 1.700-2.800.6v4l2.800.6.7 1.700-1.500 2.400 2.800 2.800 2.400-1.500 1.700.7.6 2.800h4l.6-2.800 1.700-.7 2.400 1.500 2.800-2.800-1.500-2.400.7-1.700 2.800-.6v-4l-2.800-.6-.7-1.700 1.500-2.400-2.800-2.800-2.400 1.500-1.700-.7-.6-2.700zM12 8.500a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" transform="scale(.96)" fill="currentColor"/></svg>',
 plein:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="3.500"/></svg>'};
/** portrait d'un héros avec son chapeau en petit dans le coin */
const portrait=(h,k)=>{const z=el('span','portrait');z.append(image(HEROS[h]?h:'resop'));if(k&&window.Monde&&Monde.svgChapeau(k))z.append(svg(Monde.svgChapeau(k),'chap'));return z};
const doux=(f,d=250)=>{let t=0;return()=>{if(!t)t=setTimeout(()=>{t=0;f()},d)}};
const TROIS=Object.keys(JEUX).filter(k=>JEUX[k].d3),GENRES=[['Action',['survie','duel','neige','glace','luge']],['Adresse et réflexes',['course','saut','reflexe','visee','clic10','serpent','briques','penalty','commande']],['Réflexion',['echecs','puissance4','navale','paires']],['Quiz, musique et dessin',['quiz','mot','rythme','dessin']]];
{const l=GENRES.flatMap(g=>g[1]),r=Object.keys(JEUX).filter(k=>!JEUX[k].d3&&!l.includes(k));if(r.length)GENRES.push(['Autres',r])}
function photo(id){const z=el('span','photo'),i=new Image(),n=Math.max(0,TROIS.indexOf(id));i.alt='';i.decoding='async';i.onerror=()=>{i.remove();z.classList.add('sans');for(const q of[n,n+3,n+5])z.append(image(IDS[q%IDS.length]))};i.src='img/v_'+id+'.webp';z.append(i);return z}
function badges3(b,id){const r=mem.rec[id],c=window.Monde&&Monde.cote(id),z=b.querySelector('.r');z.textContent='';if(c)z.append(svg(Monde.svgRang(c.rang.i),'rg'),el('span','',c.rang.nom+' · cote '+c.c));else z.append(el('span','',r&&!JEUX[id].libre?'Record : '+nb(r):JEUX[id].genre))}
function carte3(id){const J=JEUX[id],b=el('button','c3');b.dataset.jeu=id;b.style.setProperty('--f',J.fond);b.append(photo(id),el('span','n',J.nom),el('span','r'));b.onclick=()=>fiche(id);return b}
function vedette(){const id=TROIS[Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)%TROIS.length],J=JEUX[id],z=$('#vedette');z.dataset.jeu=id;z.style.setProperty('--f',J.fond);z.textContent='';const n=el('div','neige');n.setAttribute('aria-hidden','true');for(let i=0;i<9;i++){const f=el('i');f.style.cssText='left:'+(i*11.3+3)%100+'%;animation-duration:'+(7+i*37%8)+'s;animation-delay:-'+i*13%15+'s;--t:'+(4+i%4*2)+'px';n.append(f)}
 const t=el('div','vt');t.append(el('small','','JEU DU JOUR'),el('h3','',J.nom),el('p','',J.desc),rang(bouton('JOUER',()=>fiche(id)),...(J.libre?[]:[bouton('CLASSEMENT',()=>voirMonde(id),'b2')])));z.append(photo(id),n,t);
 $('#cartes3d').textContent='';for(const k of TROIS)if(k!==id)$('#cartes3d').append(carte3(k))}
let filtre=0;
function grille(){const z=$('#grille'),f=$('#filtres');['Tous',...GENRES.map(g=>g[0])].forEach((n,i)=>{const b=el('button','puce'+(i===filtre?' on':''),n);b.setAttribute('aria-pressed',i===filtre);b.onclick=()=>{filtre=i;[...f.children].forEach((x,k)=>{x.classList.toggle('on',k===i);x.setAttribute('aria-pressed',k===i)});[...z.children].forEach((x,k)=>x.hidden=!!i&&k!==i-1)};f.append(b)});
 for(const[n,l]of GENRES){const s=el('section','groupe'),g=el('div','grille');s.append(el('h3','',n),g);for(const id of l)if(JEUX[id])g.append(vignette(id,fiche));z.append(s)}}
function accueil(){if(!$('#grille').firstChild){grille();vedette()}majProfil();
 for(const c of document.querySelectorAll('#grille .carte')){const id=c.dataset.jeu,r=mem.rec[id],v=window.Monde&&Monde.prog&&Monde.prog.vic[id];c.querySelector('.r').textContent=r?'Record : '+nb(r):v?v+(v>1?' victoires':' victoire'):JEUX[id].genre;const m=medaille(id,r||0);let e=c.querySelector('.med');if(!e)c.append(e=el('span','med'));e.className='med m'+m;e.title=NOMM[m]}
 for(const c of document.querySelectorAll('.c3'))badges3(c,c.dataset.jeu);const or=Object.keys(PAL).reduce((a,k)=>a+medaille(k,mem.rec[k]||0),0);$('#medailles').textContent='Médailles : '+or+' / '+Object.keys(PAL).length*3;$('#nbautres').textContent=Object.keys(JEUX).length-TROIS.length+' autres jeux';majQuetes();majSemaine()}
function barreXP(z,xp){const n=Monde.niveau(xp),a=Monde.xpDe(n),b=Monde.xpDe(n+1);z.style.width=Math.min(100,(xp-a)/(b-a)*100)+'%';return n}
function majProfil(){const b=$('#profil');b.querySelector('.portrait').replaceWith(portrait(mem.h,mem.k));b.querySelector('b').textContent=mem.n||'Ton pseudo';if(!window.Monde||!Monde.prog)return;const n=barreXP(b.querySelector('.barre i'),Monde.prog.xp);b.querySelector('small').textContent='Niveau '+n}
function majQuetes(){const z=$('#quetes ul');if(!window.Monde||!Monde.prog)return;z.textContent='';const q=Monde.prog.q;Monde.quetes().forEach((d,i)=>{const l=el('li',q.ok[i]?'ok':''),t=el('span','qt',d.t),b=el('span','barre'),j=el('i');j.style.width=q.a[i]/d.n*100+'%';b.append(j);l.append(t,el('b','',q.ok[i]?'Fini !':q.a[i]+' / '+d.n),b);if(d.id&&!q.ok[i]){const g=el('button','lien','Y jouer');g.setAttribute('aria-label','Jouer à '+JEUX[d.id].nom);g.onclick=()=>fiche(d.id);l.append(g)}z.append(l)})}
/** une ligne de classement */
function ligneMonde(r,j){const l=el('li','lm'+(r.moi?' moi':'')+(r.rang<4?' p'+r.rang:''));l.append(el('b','rg0',String(r.rang)),portrait(r.h,r.k));const t=el('span','qui');t.append(el('b','',r.n),el('small','','Niveau '+r.v+(r.x&&!j.endsWith('.c')?' · '+r.x:'')));l.append(t);if(j.endsWith('.c'))l.append(svg(Monde.svgRang(Monde.rang(r.s).i),'rg'));l.append(el('b','pts',nb(r.s)+(j==='_tous'?' XP':'')));
 if(Tchat.chef){const b=el('button','puce chefb','Modérer');b.onclick=()=>modere(r,j);l.append(b)}return l}
function modere(r,j){const f=k=>async()=>{ferme();if(!await Monde.ordre(...k))info('Ordre refusé : clé du chef absente.')};fenetre(el('h2','',r.n.toUpperCase()),el('p','',nb(r.s)+' à '+nomTab(j)),rang(bouton('EFFACER CE SCORE',f(['del',r.u,j])),bouton('BANNIR CE JOUEUR',f(['ban',r.u])),retour('Retour',ferme)))}
const nomTab=j=>j==='_tous'?'Tous les jeux':(JEUX[j.replace('.c','')]||{nom:j}).nom;
const attendMonde=(j,p,vide)=>Monde.enPlace(j,p)?vide:Net.connecte?'On cherche les scores…':'Pas de connexion pour le moment. Les scores gardés sur ton appareil s\'affichent ici.';
const majSemaine=doux(()=>{if(ecran!=='accueil'||!window.Monde)return;const z=$('#semaine ol'),l=Monde.liste('_tous','s',5);z.textContent='';for(const r of l)z.append(ligneMonde(r,'_tous'));if(!l.length)z.append(el('li','vide',attendMonde('_tous','s','Personne pour l\'instant. Joue une partie et prends la première place !')))},60);

// ---------- Classement mondial ----------
let mj='_tous',mp='s',arretM=null;
function voirMonde(j,p){ferme();mj=j||'_tous';mp=p||(mj.endsWith('.c')?'t':'s');va('monde')}
function majMonde(){const z=$('#mjeux');if(!z.firstChild)for(const k of['_tous',...Object.keys(JEUX)]){if(k!=='_tous'&&!Monde.connu(k))continue;const b=el('button','puce',k==='_tous'?'Meilleurs joueurs':JEUX[k].nom);b.dataset.j=k;b.onclick=()=>{mj=k;if(mp==='c')mp='s';majMonde()};z.append(b)}
 const base=mj.replace('.c','');for(const b of z.children){const o=b.dataset.j===base;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o);if(o&&(z.scrollWidth>z.clientWidth+4||z.scrollHeight>z.clientHeight+4))z.scrollTo({left:b.offsetLeft-z.clientWidth/2+b.offsetWidth/2,top:b.offsetTop-z.clientHeight/2})}
 const o=$('#mper');o.textContent='';for(const[k,n]of[['s','Cette semaine'],['t','Toujours'],...(Monde.COTES.includes(base)?[['c','Cote']]:[])]){const on=k==='c'?mj.endsWith('.c'):!mj.endsWith('.c')&&mp===k,b=el('button','puce'+(on?' on':''),n);b.setAttribute('aria-pressed',on);b.onclick=()=>{mj=k==='c'?base+'.c':base;mp=k==='c'?'t':k;majMonde();const x=[...$('#mper').children].find(x=>x.textContent===n);x&&x.focus({preventScroll:true})};o.append(b)}
 if(arretM)arretM();arretM=Monde.ecoute(mj,mp,peintMonde);peintMonde()}
const peintMonde=doux(()=>{if(ecran!=='monde')return;const z=$('#mliste'),l=Monde.liste(mj,mp),p=Monde.place(mj,mp),T=Monde.TABLE[mj];z.textContent='';$('#mtitre').textContent=nomTab(mj);
 $('#mtoi').textContent=Monde.banni?'Tu ne participes plus au classement.':!mem.n?'Choisis un pseudo et joue une partie pour entrer dans le classement.':p&&p.moi?'Tu es '+place(p.rang)+' sur '+nb(p.total)+(p.dessus?'. '+devant(p,mj,p.moi):'. Personne devant toi !'):T?'Chaque victoire compte.':mj.endsWith('.c')?'Joue une partie classée pour avoir ta cote.':'Joue une partie pour apparaître ici.';
 let av=0;for(const r of l){if(r.rang>av+1)z.append(el('li','vide','…'));av=r.rang;z.append(ligneMonde(r,mj))}if(!l.length)z.append(el('li','vide',attendMonde(mj,mp,'Personne pour l\'instant. La première place est libre !')));
 if(Tchat.chef&&Monde.interdits().length){const b=bouton('JOUEURS BANNIS ('+Monde.interdits().length+')',()=>fenetre(el('h2','','BANNIS'),...Monde.interdits().slice(0,60).map(q=>rang(el('span','',q.n),bouton('Redonner l\'accès',()=>{ferme();Monde.ordre('libre',q.u)},'b2'))),rang(retour('Retour',ferme))),'b2');const q=el('li','vide');q.append(b);z.append(q)}},120);
/** « Encore 40 points pour passer devant Mimi. » */
function devant(p,j,s){const d=p.dessus;if(!d)return'';if(j==='_tous')return'Encore '+nb(d.ecart)+' XP pour passer devant '+d.n+'.';if(j.endsWith('.c'))return'Encore '+nb(d.ecart)+' de cote pour passer devant '+d.n+'.';if(Monde.TABLE[j])return'Encore '+nb(d.ecart)+(d.ecart>1?' victoires':' victoire')+' pour passer devant '+d.n+'.';
 return s===undefined||s>=p.moi?'Encore '+nb(d.ecart)+(d.ecart>1?' points':' point')+' pour passer devant '+d.n+'.':'Il faut '+nb(d.s+1)+' points pour passer devant '+d.n+'.'}

function profil(suite){const i=el('input');i.maxLength=12;i.placeholder='Ton pseudo';i.value=mem.n||'';i.setAttribute('aria-label','Pseudo');i.autocomplete='off';i.style.width='100%';const z=el('div');z.id='heros';let h=mem.h;const e=el('p','refus');e.setAttribute('role','alert');
 for(const k of IDS){const b=el('button','j'+(k===h?' on':''));b.append(image(k),el('span','',HEROS[k].nom));b.setAttribute('aria-pressed',k===h);b.onclick=()=>{h=k;[...z.children].forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)})};z.append(b)}
 const ok=()=>{const n=propre(i.value,12).trim(),r=n&&Tchat.pseudo(n);if(r){e.textContent=r;i.classList.add('non');i.focus();Bruit('choc',.4);return}
  mem.h=h;mem.n=n||HEROS[h].nom+(10+Math.random()*89|0);garde();ferme();changeProfil();accueil();if(typeof suite==='function')suite()};
 i.oninput=()=>{e.textContent='';i.classList.remove('non')};i.onkeydown=e=>{if(e.key==='Enter')ok()};fenetre(el('h2','','TON HÉROS'),i,e,z,rang(bouton("C'EST BON",ok),...(mem.n?[retour('Retour',ferme)]:[])));if(!petit()&&!mem.n)i.focus()}
function changeProfil(){if(Net.code){Net.publie({n:mem.n,h:mem.h,k:mem.k||''});majSalon()}if(window.Monde)Monde.refaitProfil()}
$('#profil').onclick=()=>carteJoueur();
$('#versligne').onclick=()=>{const f=()=>va(Net.code?'salon':'ligne');mem.n?f():profil(f)};$('#rapide').onclick=partieRapide;$('#versmonde').onclick=()=>voirMonde();$('#toutmonde').onclick=()=>voirMonde();

// ---------- Carte du joueur ----------
async function apercu(z){ // héros en 3D, chargé seulement ici
 const c=el('canvas'),im0=image(mem.h);z.append(im0);let p=null,neuf=true,Pm;try{const m=await Promise.all([import('./3d/moteur.js'),import('./3d/perso.js')]),T=m[0].THREE;Pm=m[1];if(!z.isConnected)return;z.append(c);
  const r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true}),s=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,30),l=new T.DirectionalLight('#fff4dd',2.6);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;l.position.set(2,4,4);s.add(l,new T.HemisphereLight('#cfe4ff','#8a6a9a',2.1));cam.position.set(0,1.35,5.1);cam.lookAt(0,1.12,0);
  const q=new T.Mesh(new T.CylinderGeometry(.75,.85,.14,32),new T.MeshStandardMaterial({color:'#ffd21f',roughness:.5}));q.position.y=-.07;s.add(q);let W=0,H=0,av=performance.now(),a=.35,tire=null;const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;c.onpointerdown=e=>{tire=e.clientX;try{c.setPointerCapture(e.pointerId)}catch(x){}};c.onpointermove=e=>{if(tire!==null){a+=(e.clientX-tire)*.012;tire=e.clientX}};c.onpointerup=c.onpointercancel=()=>{tire=null};
  const tour=t=>{if(!z.isConnected){if(p)p.detruit();q.geometry.dispose();q.material.dispose();r.dispose();r.forceContextLoss();return}requestAnimationFrame(tour);const dt=Math.min(.05,Math.max(0,(t-av)/1000));av=t;if(neuf){neuf=false;if(p)p.detruit();p=new Pm.Perso({h:mem.h,k:mem.k});s.add(p.groupe);im0.remove()}
   const w=z.clientWidth,h=z.clientHeight;if(w!==W||h!==H){W=w;H=h;r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}if(tire===null&&!calme)a+=dt*.45;p.groupe.rotation.y=a;p.maj(dt,{anim:'repos'});r.render(s,cam)};tour(av);
 }catch(e){console.warn('Aperçu 3D indisponible',e)}
 return{change(){neuf=true;if(im0.isConnected)im0.src='img/'+mem.h+'.webp'},salue(){p&&p.joue('salut',1.1)}}}
function carteJoueur(){if(!mem.n)return profil(carteJoueur);const g=Monde.prog,z=el('div','carteJ'),a=el('div','apercu'),d=el('div','cote');let ap=null;const n=Monde.niveau(g.xp),b=el('span','barre'),i=el('i');barreXP(i,g.xp);b.append(i);
 d.append(el('h3','',mem.n),el('p','niv','Niveau '+n+(n<100?' · '+nb(Monde.xpDe(n+1)-g.xp)+' XP avant le '+(n+1):'')),b);
 const rs=el('div','rangs');for(const k of Monde.COTES){const c=Monde.cote(k),e=el('div');e.append(svg(Monde.svgRang(c?c.rang.i:0),'rg'+(c?'':' gris')),el('b','',c?c.rang.nom:'Pas classé'),el('small','',JEUX[k].nom+(c?' · '+c.c:'')));rs.append(e)}d.append(rs);
 const st=el('dl','stats');for(const[k,v]of[['Parties',g.parties],['Victoires',g.gagnees],['Jours joués',g.jours.n],['Jours de suite',g.jours.serie]]){const e=el('div');e.append(el('dt','',k),el('dd','',nb(v)));st.append(e)}d.append(st);
 const ch=el('div','chaps');for(const[k,nv,nom]of[['',0,'Sans chapeau'],...Monde.CHAPEAUX]){const o=Monde.debloque(k),e=el('button','puce'+((mem.k||'')===k?' on':'')+(o?'':' ferme'));e.append(k?svg(Monde.svgChapeau(k)):el('span','rien','Aucun'),el('small','',o?nom:'Niveau '+nv));e.title=nom;e.setAttribute('aria-label',nom+(o?'':', se débloque au niveau '+nv));e.disabled=!o;e.onclick=()=>{mem.k=k;garde();[...ch.children].forEach(x=>x.classList.toggle('on',x===e));changeProfil();majProfil();ap&&ap.change()};ch.append(e)}
 const rec=Object.keys(mem.rec).filter(k=>JEUX[k]&&mem.rec[k]>0&&!JEUX[k].libre).sort((x,y)=>medaille(y,mem.rec[y])-medaille(x,mem.rec[x])),lr=el('ul','recs');for(const k of rec){const e=el('li');e.append(el('span','med m'+medaille(k,mem.rec[k])),el('span','',JEUX[k].nom),el('b','',nb(mem.rec[k])));lr.append(e)}for(const k in g.vic){const e=el('li');e.append(el('span','',JEUX[k]?JEUX[k].nom:k),el('b','',g.vic[k]+(g.vic[k]>1?' victoires':' victoire')));lr.append(e)}
 const su=el('ul','succ');for(const[k,nom,desc]of Monde.SUCCES){const e=el('li',g.suc[k]?'ok':'');e.append(el('b','',nom),el('small','',desc));su.append(e)}
 z.append(a,d);fenetre(el('h2','','TA CARTE'),z,el('h3','','Chapeaux'),ch,...(lr.firstChild?[el('h3','','Tes records'),lr]:[]),el('h3','','Succès : '+Object.keys(g.suc).length+' / '+Monde.SUCCES.length),su,rang(bouton('CHANGER DE HÉROS OU DE PSEUDO',()=>profil(carteJoueur)),retour('Retour',ferme)));$('#fenetre').classList.add('grand');apercu(a).then(x=>{ap=x;x&&x.salue()})}

// ---------- Partie rapide ----------
let cherche=0;
function partieRapide(){if(!mem.n)return profil(partieRapide);if(Net.code)return va('salon');if(!window.crypto||!crypto.subtle)return entre('AAAAA',true,true);const n=++cherche,z=el('p','','On cherche un salon ouvert…'),t0=Date.now();let co=0;Net.ecouteSalons(true);
 const fin=()=>{cherche++;if(ecran!=='ligne')Net.ecouteSalons(false)};fenetre(el('h2','','PARTIE RAPIDE'),el('div','cherche'),z,rang(retour('Annuler',ferme)));surFerme.push(()=>{if(n===cherche)fin()});
 const s=()=>{if(n!==cherche)return;if(Net.connecte&&!co)co=Date.now();const l=Net.salons.filter(x=>x.n<8&&x.code!==Net.code).sort((a,b)=>(a.jeu?1:0)-(b.jeu?1:0)||b.n-a.n);
  if(l.length&&Date.now()-co>1300&&(!l[0].jeu||Date.now()-co>4500)){cherche++;ferme();entre(l[0].code,true,false);return}
  if(co&&Date.now()-co>5500){cherche++;ferme();entre(Net.nouveauCode(),true,true).then(()=>{if(Net.code)dit(null,'Personne n\'attendait : tu ouvres un salon à tous. Lance un jeu en attendant, les autres peuvent arriver.')});return}
  if(!co&&Date.now()-t0>15000){z.textContent='Pas de connexion. Vérifie ton internet, ou joue seul en attendant.';return}setTimeout(s,250)};s()}
$('#reglages').innerHTML=ICO.reglages;$('#versmonde').innerHTML=ICO.monde;$('#plein').innerHTML=$('#bplein').innerHTML=ICO.plein;$('#reglages').onclick=()=>reglages();boutonSon();

/** réglages d'un jeu. enLigne : montre ceux du salon (robots, joueurs…) ; p.si=[clé,valeur] : visible seulement si l'autre réglage vaut ça */
function options(id,enLigne){const J=JEUX[id],o={},l=[],vus=()=>{for(const[p,d]of l)if(p.si&&enLigne)d.style.display=o[p.si[0]]===p.si[1]?'':'none'};for(const p of J.opts||[]){o[p.cle]=choixDe(id,p);const d=el('div','choix');d.append(p.nom);const r=el('div');p.choix.forEach((c,i)=>{const b=el('button','puce'+(i===o[p.cle]?' on':''),c);b.onclick=()=>{o[p.cle]=i;mem.opt={...mem.opt,[id+p.cle]:i};garde();[...r.children].forEach((x,k)=>x.classList.toggle('on',k===i));vus()};r.append(b)});d.append(r);l.push([p,d])}vus();return{o,l}}
const choixDe=(id,p)=>{const v=(mem.opt||{})[id+p.cle];return Number.isInteger(v)&&v>=0&&v<p.choix.length?v:p.def??0};
function fiche(id){const J=JEUX[id];if(J.module)setTimeout(()=>import('./3d/'+J.module+'.js?13').catch(()=>{}),250); /* le jeu se charge pendant que tu lis sa fiche */
 const {o,l}=options(id),b=[],w=el('p','petit record');
 if(!J.potes)b.push(bouton('JOUER',()=>avecCarte(id,()=>{ferme();lance(id,o,null)})));if(J.adeux)b.push(bouton('À DEUX SUR CET ÉCRAN',()=>{ferme();lance(id,{...o,adeux:1},null)},'b2'));
 b.push(bouton('AVEC MES POTES',()=>{ferme();$('#versligne').onclick()},J.potes?'':'b2'));if(window.Monde&&Monde.connu(id))b.push(bouton('CLASSEMENT',()=>voirMonde(id),'b2'));b.push(retour('Retour',ferme));
 fenetre(el('h2','',J.nom.toUpperCase()),el('p','',J.desc),el('p','petit',Clavier.texte(J.cmd)),w,...l.filter(x=>!x[0].ligne).map(x=>x[1]),rang(...b));
 if(window.Monde&&Monde.connu(id)){const f=()=>{const p=Monde.liste(id,'s',1)[0];w.textContent=p?'À battre cette semaine : '+p.n+', '+nb(p.s)+(Monde.TABLE[id]?p.s>1?' victoires':' victoire':'')+'.':''};surFerme.push(Monde.ecoute(id,'s',f));f()}}

// ---------- Salon ----------
let ouvert=false,chefId=null,entree=0,S=null,vuNo=0,annonceT=0; // S : état du salon, tenu par le chef
const chef=()=>chefId===Net.moi;
const nomsOk=new Map(),nomPropre=n=>{n=propre(n,12);if(!n)return'';let r=nomsOk.get(n);if(r===undefined){const m=Tchat.masque(n);r=Tchat.pseudo(n)?m!==n&&!Tchat.contact(n)?m:'Joueur':n;if(nomsOk.size>300)nomsOk.clear();nomsOk.set(n,r)}return r},cotes=()=>{const c={};if(window.Monde)for(const k of Monde.COTES){const x=Monde.cote(k);if(x)c[k]=x.c}return c};
const infos=id=>{const e=id===Net.moi?Net.etat:(Net.pairs.get(id)||{}).etat||{};return{id,n:nomPropre(e.n)||'…',h:HEROS[e.h]?e.h:'resop',k:propre(e.k,16)}};
const presents=()=>[Net.moi,...Net.pairs.keys()].filter(k=>k===Net.moi||Net.pairs.get(k).etat.n).sort();
async function entre(code,o,creer){if(!crypto.subtle){fenetre(el('h2','','OUPS'),el('p','','Le jeu en ligne ne marche que depuis le lien (adresse en https).'),rang(bouton('OK',ferme)));return}
 ouvert=!!o;chefId=creer?Net.moi:null;S=creer?{no:0,pts:{},ouvert:ouvert?1:0,libre:ouvert?0:1,phase:'salon'}:null;vuNo=0;entree=Date.now();$('#messages').textContent='';nonLu=0;onglet('s');
 await Net.rejoindre(code,{n:mem.n,h:mem.h,k:mem.k||'',cote:cotes(),c:chefId,s:S});dit(null,creer?'Salon créé. Envoie le code ou le lien à tes potes !':'Tu arrives dans le salon.');try{history.replaceState(null,'','#'+code)}catch(e){}va('salon')}
function quitteSalon(){if(chef()&&S&&S.ouvert)Net.annonce({fin:1});Net.partir();S=null;chefId=null;nonLu=0;onglet('g');try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}va('ligne')}
$('#quittesalon').onclick=quitteSalon;$('#cree').onclick=()=>entre(Net.nouveauCode(),false,true);$('#creeouvert').onclick=()=>entre(Net.nouveauCode(),true,true);
$('#fcode').onsubmit=e=>{e.preventDefault();const c=$('#code').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length===5)entre(c,false,false);else $('#relie').textContent='Le code fait 5 lettres.'};
if(navigator.share){$('#partage').style.display='';$('#partage').onclick=()=>navigator.share({title:'La Bande du Grec',text:'Viens jouer avec moi ! Code : '+Net.code,url:location.href.split('#')[0]+'#'+Net.code}).catch(()=>{})}
$('#copielien').onclick=async()=>{const u=location.href.split('#')[0]+'#'+Net.code,b=$('#copielien');let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch(e){}b.textContent=ok?'Lien copié !':u;setTimeout(()=>b.textContent="Copier le lien d'invitation",ok?1800:15000)};
function publieS(){Net.publie({c:chefId,s:S})}
function regleChef(){ // qui dirige le salon ? celui qui l'a créé, puis un autre s'il part
 if(!Net.code)return;const l=presents();
 for(const k of l){const e=k===Net.moi?null:Net.pairs.get(k).etat;if(e&&e.c===k&&chefId!==k){if(chef()&&Net.moi<k)continue;chefId=k;Net.publie({c:k,s:null})}}
 if(chefId&&!l.includes(chefId)||!chefId&&Date.now()-entree>4500){const c=l[0];if(c===Net.moi){chefId=c;if(!S)S={no:0,pts:{},ouvert:ouvert?1:0,libre:ouvert?0:1,phase:'salon'};publieS();dit(null,'Tu diriges maintenant le salon.')}else chefId=null,entree=Date.now()}
 if(!chef()&&chefId){const s=(Net.pairs.get(chefId)||{etat:{}}).etat.s;if(s&&typeof s==='object')S=s}}
function suit(){ // réagit à ce que dit le chef
 if(!S)return;if(S.phase==='jeu'&&S.no!==vuNo&&JEUX[S.jeu]&&Array.isArray(S.joueurs)){const dedans=S.joueurs.includes(Net.moi);if(dedans||JEUX[S.jeu].regarde){vuNo=S.no;ferme();lance(S.jeu,S.opt||{},{no:S.no,graine:S.graine>>>0,joueurs:S.joueurs.slice(0,8),spect:!dedans})}}
 else if(S.phase==='fini'&&P&&P.ligne&&P.ligne.no===S.no&&!P.montre){P.montre=true;resultatLigne()}
 else if(S.phase==='salon'&&P&&P.ligne){arrete();va('salon')}}
function majSalon(){if(!Net.code)return;$('#lecode').textContent=Net.code;const l=presents(),z=$('#joueurs');z.textContent='';for(const k of l){const i=infos(k),d=el('div','j');d.append(image(i.h),el('span','',i.n+(k===Net.moi?' (toi)':'')));if(i.k&&window.Monde&&Monde.svgChapeau(i.k))d.append(svg(Monde.svgChapeau(i.k),'chap'));if(k===chefId)d.append(el('em','','chef'));const p=S&&S.pts&&S.pts[k];if(p)d.append(el('i','',p+'★'));z.append(d)}
 const attend=!chefId;$('#etatsalon').textContent=!Net.connecte?'Connexion au salon…':attend?'Recherche du salon… (vérifie le code si personne n\'apparaît)':l.length<2?'En attente de tes potes : envoie-leur le lien.':S&&S.phase==='jeu'&&!P?'Une partie est en cours, tu joues à la prochaine.':'';
 $('#btournoi').style.display=chef()&&l.length>1?'':'none';$('#quoi').textContent=!chefId?'':chef()?'Choisis ton jeu':libre()?'Choisis un jeu : tu peux le lancer pour tous':'Propose un jeu à '+infos(chefId).n;
 const bl=$('#blibre');bl.style.display=chef()&&l.length>1?'':'none';bl.textContent=libre()?'Tout le monde peut lancer un jeu. Changer':'Toi seul peux lancer un jeu. Changer';
 const g=$('#grillesalon');if(!g.firstChild)for(const id in JEUX)g.append(vignette(id,choisit));for(const c of g.children){const J=JEUX[c.dataset.jeu];c.classList.toggle('non',!!(!chefId||l.length<(J.min||1)||(J.prive&&S&&S.ouvert)))}}
const libre=()=>!!(S&&S.libre);
$('#blibre').onclick=()=>{if(!chef()||!S)return;S={...S,libre:S.libre?0:1};publieS();majSalon();dit(null,S.libre?'Tout le monde peut lancer un jeu.':'Toi seul peux lancer un jeu. Les autres peuvent proposer.')};
/** fenêtre de lancement d'un jeu en ligne : ouverte à tous dans un salon entre potes */
function choisit(id){if(!chefId)return;const J=JEUX[id],{o,l}=options(id,true),tous=presents(),peut=chef()||libre(),ref=el('p','refus');ref.setAttribute('role','alert');if(J.module)setTimeout(()=>import('./3d/'+J.module+'.js?13').catch(()=>{}),250);let sel=J.max?[Net.moi,...tous.filter(k=>k!==Net.moi)].slice(0,J.max):tous.slice(0,8);const ext=[];
 if(J.max&&tous.length>J.max){const d=el('div','choix','Qui joue ? Les autres regardent.'),r=el('div');for(const k of tous){const b=el('button','puce'+(sel.includes(k)?' on':''),infos(k).n);b.onclick=()=>{if(sel.includes(k))return;sel.push(k);sel=sel.slice(-J.max);[...r.children].forEach((x,i)=>x.classList.toggle('on',sel.includes(tous[i])))};r.append(b)}d.append(r);ext.push(d)}
 fenetre(el('h2','',J.nom.toUpperCase()),el('p','',J.desc),el('p','petit',Clavier.texte(J.cmd)),...(peut?l.filter(x=>!x[0].seul).map(x=>x[1]):[]),...(peut?ext:[]),ref,rang(peut?bouton('LANCER POUR TOUT LE MONDE',()=>{const m=pasAssez(J,o,sel.length);if(m){ref.textContent=m;return}ferme();demande(id,o,sel)}):bouton('PROPOSER À '+infos(chefId).n.toUpperCase(),()=>{ferme();Net.evt('propose',{id});dit(null,'Tu proposes : '+J.nom+'.')}),retour('Retour',ferme)))}
const pasAssez=(J,o,n)=>{const b=(J.opts||[]).some(p=>p.cle==='bots');return b&&o.bots!==1&&n<(J.sans||2)?'Sans robots, il faut au moins '+(J.sans||2)+' joueurs. Invite un pote ou mets « Avec ».':''};
// Un invité lance un jeu : sa demande va au chef du salon, qui vérifie et lance pour tous.
let demN=0;const vuDem=new Set(),dernProp=new Map(),own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
function demande(id,o,sel){if(chef()){lancePourTous(id,o,sel,{tour:null});return}const no=S?S.no:0,n=demN=1+Math.random()*1e9|0;let k=0;const f=()=>{if(demN!==n||!Net.code||S&&S.no!==no)return;if(k++>4){dit(null,'Le salon n\'a pas répondu. Réessaie.');return}if(chef()){lancePourTous(id,o,sel,{tour:null});return}Net.evt('lance',{id,o,l:sel,n});setTimeout(f,900)};f()}
function recoitDemande(t,d,de){if(!d||typeof d!=='object')return;
 if(t==='refus'){if(de===chefId&&d.n===demN){demN=0;dit(null,propre(d.m,120))}return}
 if(!own(JEUX,d.id))return;const J=JEUX[d.id];
 if(t==='propose'){const h=Date.now();if(h-(dernProp.get(de)||0)<2500)return;dernProp.set(de,h);dit(null,infos(de).n+' propose : '+J.nom+'.');Bruit('bouchon',.4);if(chef()&&ecran==='salon'&&!menuOuvert())choisit(d.id);return}
 if(!chef()||!S||vuDem.has(d.n))return;vuDem.add(d.n);const non=m=>Net.evt('refus',{n:d.n,m});if(!libre())return non('Seul '+infos(Net.moi).n+' peut lancer un jeu ici.');if(S.phase==='jeu')return non('Une partie est déjà en cours.');
 const pr=presents(),l=[...new Set(Array.isArray(d.l)?d.l:[])].filter(k=>pr.includes(k)).slice(0,J.max||8);if(l.length<(J.min||1)||J.prive&&S.ouvert)return non('Pas assez de joueurs pour ce jeu.');
 const o={};for(const p of J.opts||[]){const v=d.o&&d.o[p.cle];o[p.cle]=Number.isInteger(v)&&v>=0&&v<p.choix.length?v:p.def??0}const m=pasAssez(J,o,l.length);if(m)return non(m);dit(null,infos(de).n+' lance '+J.nom+'.');lancePourTous(d.id,o,l,{tour:null})}
function lancePourTous(id,o,joueurs,plus){S={...S,no:Math.max(S.no,vuNo)+1,phase:'jeu',jeu:id,opt:o||{},graine:Math.random()*4e9>>>0,joueurs,res:null,...plus};publieS();suit()}
const tournoiFini=()=>!!(S&&S.tour&&S.tour.i>=S.tour.l.length-1);
function defauts(id){const o={};for(const p of JEUX[id].opts||[])o[p.cle]=p.cle==='m'&&(mem.opt||{})[id+'m']===undefined?Math.random()*p.choix.length|0:choixDe(id,p);return o}
/** tournoi : on choisit soi-même les jeux et leur ordre ; le hasard n'est qu'un bouton */
function tournoi(){const n=presents().length;if(!chef()||n<2)return;const ok=Object.keys(JEUX).filter(k=>{const J=JEUX[k];return!J.libre&&k!=='survie'&&n>=(J.min||1)&&(!J.max||J.max>=Math.min(8,n))&&!(J.prive&&S.ouvert)&&!pasAssez(J,defauts(k),n)});
 let l=(mem.tour||[]).filter(k=>ok.includes(k));const z=el('div','listetour'),t=el('p','petit'),go=bouton('C\'EST PARTI',()=>{if(!l.length)return;mem.tour=l;garde();ferme();lancePourTous(l[0],defauts(l[0]),presents().slice(0,8),{pts:{},tour:{l:[...l],i:0}})}),maj=()=>{for(const b of z.children){const i=l.indexOf(b.dataset.j);b.classList.toggle('on',i>=0);b.firstChild.textContent=i>=0?i+1:''}t.textContent=l.length?l.length+(l.length>1?' jeux choisis.':' jeu choisi.'):'Touche les jeux que tu veux, dans l\'ordre.';go.disabled=!l.length};
 for(const k of ok){const b=el('button','puce');b.dataset.j=k;b.append(el('b',''),JEUX[k].nom);b.onclick=()=>{l=l.includes(k)?l.filter(x=>x!==k):[...l,k].slice(0,12);maj()};z.append(b)}
 const h=(q)=>{const b=el('button','puce',q+' au hasard');b.onclick=()=>{l=[...ok].sort(()=>Math.random()-.5).slice(0,q);maj()};return b},v=el('button','puce','Tout enlever');v.onclick=()=>{l=[];maj()};const r=el('div','choix'),rr=el('div');rr.append(h(3),h(5),v);r.append(rr);maj();
 fenetre(el('h2','','TOURNOI'),el('p','','Choisis les jeux, ils s\'enchaînent dans cet ordre. Premier 3 étoiles, deuxième 2, troisième 1.'),z,t,r,rang(go,retour('Retour',ferme)))}
$('#btournoi').onclick=tournoi;
function bilanChef(force){if(!chef()||!S||S.phase!=='jeu'||!P||!P.ligne)return;const r=[];for(const k of S.joueurs){const e=k===Net.moi?Net.etat:(Net.pairs.get(k)||{}).etat;if(!e)continue;const ici=e.no===S.no;if(!force&&!(ici&&e.fini))return;r.push([k,ici?+e.sc||0:0,ici&&e.gg?1:0])}
 r.sort(mieuxQue);const pts={...S.pts};for(const x of r){const rg=r.filter(y=>mieuxQue(y,x)<0).length;if(x[1]>0||rg===0&&r.length>1&&JEUX[S.jeu].max!==2)pts[x[0]]=(pts[x[0]]||0)+([3,2,1][rg]||0)}S={...S,phase:'fini',res:r,pts};publieS();suit()}
function resultatLigne(){const J=JEUX[P.id],p=P;if(!p.bil)p.bil=bilanEnLigne(p);const r=Array.isArray(S.res)?S.res.slice(0,8):[],z=el('div');z.id='podium';for(const x of r){const[k,v]=x,i=infos(k),d=el('div','j'),rg=r.filter(y=>mieuxQue(y,x)<0).length;d.append(image(i.h),el('b','',String(rg+1)),el('span','',i.n+(J.max===2?'':' : '+(+v||0))));if(S.pts&&S.pts[k])d.append(el('i','',(+S.pts[k]||0)+'★'));z.append(d)}
 const nul=r.length>1&&!mieuxQue(r[0],r[1]),t=!r.length?'FINI':J.max===2?(nul?'MATCH NUL':infos(r[0][0]).n+' GAGNE'):nul?'ÉGALITÉ':infos(r[0][0]).n+' GAGNE';
 const b=[],T=S.tour,der=T&&tournoiFini();if(chef()&&T&&!der){b.push(bouton('JEU SUIVANT',()=>{ferme();const i=S.tour.i+1,k=S.tour.l[i],l=presents().slice(0,8);if(l.length<2){S={...S,phase:'salon',tour:null};publieS();arrete();va('salon');return}lancePourTous(k,defauts(k),l,{tour:{l:S.tour.l,i}})}));b.push(bouton('Arrêter le tournoi',()=>{ferme();S={...S,phase:'salon',tour:null};publieS();arrete();va('salon')},'b2'))}
 else if(chef()){b.push(bouton(T?'RETOUR AU SALON':'UN AUTRE JEU',()=>{ferme();S={...S,phase:'salon',tour:null};publieS();arrete();va('salon')}));if(!T)b.push(bouton('REJOUER',()=>{ferme();S={...S,no:S.no+1,phase:'jeu',graine:Math.random()*4e9>>>0,res:null,joueurs:S.joueurs.filter(k=>presents().includes(k))};if(S.joueurs.length<(J.min||1)){S.phase='salon';arrete();va('salon')}publieS();suit()},'b2'))}else{if(libre()&&!(T&&!der)&&r.length)b.push(bouton('REJOUER',e=>{const j=S.jeu,l=S.joueurs.filter(k=>presents().includes(k));if(l.length<(J.min||1))return;e.target.disabled=true;setTimeout(()=>{e.target.disabled=false},5000);demande(j,S.opt,l)}));b.push(bouton(libre()?'UN AUTRE JEU':'RETOUR AU SALON',()=>{ferme();arrete();va('salon')},libre()?'b2':''))}
 let champ=null;if(der){const c=Object.entries(S.pts||{}).map(([k,v])=>[k,+v||0]).sort((a,b)=>b[1]-a[1]),h=c.filter(x=>x[1]===c[0][1]);champ=el('p','champion',(h.length>1?'Champions à égalité : ':'Champion du tournoi : ')+h.map(x=>infos(x[0]).n).join(', ')+' avec '+c[0][1]+' étoiles !')}
 if(!p.sonne){p.sonne=1;Bruit('victoire',.8);if(der)Bruit('grelots',.6)}fenetre(el('h2','',(der?'FIN DU TOURNOI':t).toUpperCase()),...(T?[el('p','petit',der?t:'Tournoi : jeu '+(T.i+1)+' sur '+T.l.length)]:[]),...(champ?[champ]:[]),...(P.phrase?[el('p','',P.phrase)]:[]),z,...blocBilan(p.bil,p),...(chef()||libre()&&!(T&&!der)?[]:[el('p','petit',infos(chefId).n+' choisit la suite.')]),rang(...b))}

Net.sur.lien=()=>{majLien();majSalon();majSemaine();if(ecran==='monde')peintMonde();if(P&&P.ligne){const c=Net.connecte;$('#titrejeu').textContent=c?P.J.nom:'Reconnexion…'}};
Net.sur.pairs=neuf=>{regleChef();if(neuf){dit(null,infos(neuf).n+' est arrivé !');Bruit('grelots',.5)}if(chef())publieS();majSalon();suit();if(P&&P.ligne){bilanChef();classement();P.inst&&P.inst.pairs&&P.inst.pairs()}};
Net.sur.parti=(k,e)=>{if(e&&e.n)dit(null,propre(e.n,12)+' est parti.');regleChef();majSalon();suit();if(P&&P.ligne){P.inst&&P.inst.parti&&P.inst.parti(k);bilanChef();classement()}};
Net.sur.evt=(t,d,de)=>{if(t==='lance'||t==='propose'||t==='refus')recoitDemande(t,d,de);else if(t==='chat'){if(PHRASES[d]&&typeof d==='number')recoitChat(de,PHRASES[d]);else if(typeof d==='string'&&!(S&&S.ouvert&&Tchat.contact(d)))recoitChat(de,S&&S.ouvert?Tchat.masque(propre(d,140)):propre(d,140))}else if(P&&P.ligne&&P.inst&&P.inst.recoit&&d&&d.no===P.ligne.no)P.inst.recoit(t,d,de)};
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
const menuOuvert=()=>$('#voile').classList.contains('on')||$('#tiroir').classList.contains('on')||document.activeElement===$('#texte')||petit()&&$('#jeu').classList.contains('parle');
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
 const o=$('#tiroir').classList.contains('on');fenetre(el('h2','',m.n.toUpperCase()),el('p','',m.t),rang(...l,retour('Retour',ferme)))}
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
// seul, le jeu se met en pause pendant qu'on écrit ou qu'une fenêtre est ouverte ; en ligne, seules les commandes sont coupées. La souris est toujours rendue.
function gerePause(){const p=P;if(!p)return;const m=ecran==='jeu'&&(document.hidden||menuOuvert()||pad.tient);
 if(p.J.module&&p.inst&&m!==!!p.coupe){p.coupe=m;if(m&&document.pointerLockElement)document.exitPointerLock();if(p.inst.pause)try{p.inst.pause(m)}catch(e){console.error(e)}}
 if(p.ligne)return;const o=!p.fini&&m;if(o===!!p.gele)return;p.gele=o;touches.clear();if(!p.J.module&&p.inst&&p.inst.pause)p.inst.pause(o);const a=courante&&pistes[courante];if(a){if(o)a.pause();else if(!mem.muet)a.play().catch(()=>{})}}
document.addEventListener('visibilitychange',gerePause);
refaitG();Tchat.demarre();if(window.Monde){Monde.demarre();Monde.sur.ordres=()=>{majSemaine();if(ecran==='monde')peintMonde()};Monde.ecoute('_tous','s',()=>majSemaine())}
{const h=/^#chef=([\w-]{40,46})$/.exec(location.hash);if(h){mem.chefsite=h[1];garde();history.replaceState(null,'',location.pathname)}if(mem.chefsite)Tchat.devientChef(mem.chefsite).then(ok=>{if(ok){refaitG();if(h){tiroir(true);info('Mode modérateur activé sur cet appareil.')}}})}

// ---------- Une partie ----------
let P=null;const cv=$('#c'),g=cv.getContext('2d',{alpha:false});let W=1,H=1,dpr=1;
const taille=()=>{const z=$('#zone');W=z.clientWidth||1;H=z.clientHeight||1;dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(3.7e6/(W*H)));cv.width=W*dpr;cv.height=H*dpr};new ResizeObserver(taille).observe($('#zone'));
const touches=window.touches=new Set();
const hasard=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function lance(id,opt,ligne){arrete();const J=JEUX[id];Decor.va(id);va('jeu');touches.clear();$('#jeu').className='ecran on'+(ligne?' enligne':'')+(id==='dessin'?' dessin':'');$('#titrejeu').textContent=J.nom;$('#classe').textContent='';onglet(ligne?'s':'g');
 P={id,J,opt,ligne,sc:0,fini:false,t:J.table?0:3.2,temps:0,ne:Date.now(),rec0:mem.rec[id]||0,cotes:{}};const p=P;if(ligne)for(const k of ligne.joueurs){const e=k===Net.moi?Net.etat:(Net.pairs.get(k)||{}).etat,c=e&&e.cote&&+e.cote[id];p.cotes[k]=c>=100&&c<=3000?c:1000}
 const R=p.ctx={J,opt,g,ligne:!!ligne,spect:!!(ligne&&ligne.spect),heros:mem.h,nom:mem.n||'Toi',rnd:hasard(ligne?ligne.graine:Math.random()*4e9>>>0),moi:ligne?Net.moi:'moi',touches,w:420,h:640,v:{x0:0,y0:0,x1:420,y1:640},
  get chef(){return !ligne||chef()},joueurs:ligne?ligne.joueurs.map(infos):[{id:'moi',n:mem.n||'Toi',h:mem.h,k:mem.k||''}],infos,
  present:k=>k===Net.moi||Net.pairs.has(k),etat:k=>{if(!ligne)return p.pub||{};const e=k===Net.moi?Net.etat:(Net.pairs.get(k)||{}).etat;return e&&e.no===ligne.no?e:{}},
  publie(x){if(ligne)Net.publie(x);else p.pub={...p.pub,...x}},evt(t,d){if(ligne)Net.evt(t,{...d,no:ligne.no})},flux(d){if(ligne)Net.evt('f',{...d,no:ligne.no})},get mem(){const k=J.mem||id;return(mem.jeux=mem.jeux||{})[k]=mem.jeux[k]||{}},va(k){if(!ligne&&JEUX[k])lance(k,defauts(k),null)},sauve:garde,record(v,d){v=Math.round(v);if(v>(mem.rec[id]||0)){mem.rec[id]=v;garde()}if(window.Monde)Monde.propose(id,v,d)},chapeau:mem.k||'',bots:!ligne||(opt||{}).bots===1||!(J.opts||[]).some(p=>p.cle==='bots'),quitte(){$('#sort').onclick()},
  score(v){v=Math.round(v);if(v===p.sc||p.fini)return;p.sc=v;if(ligne&&!R.spect){Net.publie({sc:v});classement()}},
  fin(v,phrase,plus){if(p.fini||P!==p)return;p.plus=plus||{};if(v!==undefined)p.sc=J.max===2?v:Math.round(v);p.fini=true;p.phrase=phrase;if(ligne){if(!R.spect)Net.publie({sc:p.sc,fini:1,gg:p.plus.gagne===true?1:0});classement();bilanChef();if(!p.montre&&!J.table&&P===p)attente()}else setTimeout(()=>{if(P===p)resultat()},J.table?1400:500)}};
 if(ligne)ditCarte(J);if(ligne){Net.publie({no:ligne.no,sc:0,fini:0,gg:0,cote:cotes(),l:[],a:null,bots:null,tr:null,g:null});classement()}
 if(J.iframe){cv.style.display='none';const f=p.frame=el('iframe');f.src=J.iframe+'?h='+mem.h+(ligne?'&ligne=1&lim=180':'')+(mem.muet?'&muet=1':'')+'&vm='+mem.vm+'&vb='+mem.vb;f.title=J.nom;$('#zone').prepend(f);p.t=0;p.inst={muet(m){f.contentWindow.postMessage({muet:m,vm:mem.vm,vb:mem.vb},'*')},pause(o){if(o)f.contentWindow.postMessage({pause:1},'*')}}}
 else if(J.module)lance3d(p,R);
 else{cv.style.display='';cv.style.cursor=J.curseur||'';taille();p.inst=J.cree(R);if(J.musique)Musique.joue(J.musique,J.volume)}}
function lance3d(p,R){cv.style.display='none';p.t=0;const z=p.zone=R.zone=el('div','zone3d'),c=el('div','charge3d');c.append(el('b','',p.J.nom),el('span','','Chargement…'));z.append(c);$('#zone').prepend(z);
 const lit=n=>import('./3d/'+p.J.module+'.js?13'+(n?'r'+n:'')).catch(e=>{if(n>1||P!==p)throw e;return new Promise(r=>setTimeout(r,900)).then(()=>lit(n+1))});lit(0).then(m=>{if(P!==p)return;p.inst=m.cree(R);c.remove();p.inst.debut&&p.inst.debut();if(p.J.musique)Musique.joue(p.J.musique,p.J.volume)}).catch(e=>{console.error(e);if(P===p)c.lastChild.textContent='Le jeu n\'a pas pu se charger. Vérifie ta connexion ou mets ton navigateur à jour, puis réessaie.'})}
function arrete(){if(!P)return;const p=P;P=null;if(p.inst&&p.inst.stop)try{p.inst.stop()}catch(e){console.error(e)}if(document.pointerLockElement)document.exitPointerLock();if(p.J.libre&&p.temps>60&&!p.compte)toastXP(compte(p,null));if(p.frame)p.frame.remove();if(p.zone)p.zone.remove();$('#bulles').textContent='';badges();Musique.joue(null)}
function attente(){fenetre(el('h2','','FINI !'),el('p','','Ton score : '+P.sc+'. On attend les autres…'),...(chef()?[rang(bouton('Ne plus attendre',()=>{ferme();bilanChef(true)},'b2'))]:[el('p','petit','Le classement arrive dès que tout le monde a fini.')]))}
function resultat(){const p=P,J=p.J,id=p.id,o=p.opt,sc=Math.round(p.sc),pl=p.plus||{},g=typeof pl.gagne==='boolean'?pl.gagne:o.adeux?null:/^(Tu (as gagné|gagnes)|Dernier debout|Victoire)/.test(p.phrase||'')?true:/gagne|perd/.test(p.phrase||'')?false:null;
 const neuf=!J.table&&!J.libre&&sc>p.rec0,b=p.bil||(p.bil=compte(p,g));Musique.joue(null);if(!p.sonne&&(neuf||g))Bruit('victoire',.8);p.sonne=1;
 const titre=J.table?p.phrase||'FINI !':g===true?neuf?'GAGNÉ, ET RECORD !':'GAGNÉ !':neuf?'NOUVEAU RECORD !':g===false?'PERDU !':'FINI !';
 fenetre(el('h2','',titre.toUpperCase()),...(p.phrase&&!J.table?[el('p','',p.phrase)]:[]),...(J.table||J.libre?[]:[el('p','score',nb(sc)),el('p','petit',neuf?(p.rec0?'Ancien record : '+nb(p.rec0):'Premier score enregistré'):'Ton record : '+nb(mem.rec[id]||0))]),
  ...(!J.table&&PAL[id]?[(()=>{const m=medaille(id,sc),d=el('p','gain');if(m)d.append(el('span','med m'+m));d.append(m?NOMM[m]:'',m<3?(m?' ':'')+'Prochaine à '+PAL[id][m]+' points.':'');return d})()]:[]),
  ...blocBilan(b,p),rang(bouton('REJOUER',()=>{ferme();lance(id,o,null)}),retour('Autres jeux',()=>{ferme();arrete();va('accueil')})));gardeClic()}
// juste après une partie où on tape vite, les premiers appuis ne comptent pas
function gardeClic(){const v=$('#voile');v.classList.add('frais');setTimeout(()=>v.classList.remove('frais'),650)}
// ---------- Fin de partie : XP, record, place mondiale ----------
/** la carte graphique est coupée : le dire une fois dans le tchat du salon */
function ditCarte(J){if(carteVue||!J.module||J.module==='choc'||!sansCarte())return;carteVue=true;dit(null,'Si la 3D rame : Réglages, puis « Rendre la 3D fluide ».')}
/** compte la partie une seule fois. gagne : true, false ou null */
function compte(p,gagne,duels){if(p.compte||!window.Monde||!Monde.prog||p.ctx.spect)return null;p.compte=true;const J=p.J,o=(J.opts||[]).find(x=>x.cle==='nb'),bot=Number.isInteger(p.plus&&p.plus.bot)?p.plus.bot:p.opt.niv,sc=Math.max(0,Math.round(+p.sc||0)),rec=!J.table&&!J.libre&&sc>p.rec0;
 if(!J.table&&!J.libre&&sc>(mem.rec[p.id]||0)){mem.rec[p.id]=sc;garde()}
 return Monde.partie({id:p.id,sc:J.table?0:sc,gagne,ligne:!!p.ligne,duree:p.frame?(Date.now()-p.ne)/1000:p.temps,bot,nb:o?(+o.choix[p.opt.nb]||2)-1:1,duels,record:rec&&p.rec0>0,detail:p.plus&&p.plus.detail})}
/** bloc affiché en fin de partie */
function blocBilan(b,p){if(!b)return[];const z=el('div','bilan'),x=el('div','gainxp'),t=el('b','','+'+b.xp+' XP'),w=el('span','barre'),i=el('i'),n=el('span','',"Niveau "+b.n0);w.append(i);x.append(t,w,n);z.append(x);barreXP(i,b.x0);setTimeout(()=>{if(b.n1>b.n0)i.style.width='100%';else barreXP(i,b.x1)},350);
 if(b.n1>b.n0)setTimeout(()=>{i.style.transition='none';i.style.width='0';n.textContent='Niveau '+b.n1;requestAnimationFrame(()=>requestAnimationFrame(()=>{i.style.transition='';barreXP(i,b.x1)}));Bruit('grelots',.5)},1300);
 if(b.n1>b.n0)z.append(el('p','fort','Tu passes au niveau '+b.n1+' !'));
 for(const c of b.chapeaux){const r=el('p','deb');r.append(svg(Monde.svgChapeau(c[0]),'chap2'),'Nouveau chapeau : '+c[2]+' ');const m=el('button','puce','Le mettre');m.onclick=()=>{mem.k=c[0];garde();changeProfil();m.textContent='Mis !';m.disabled=true};r.append(m);z.append(r)}
 if(b.cote){const c=b.cote,d=c.c-c.a,r=el('p','deb');r.append(svg(Monde.svgRang(c.rang.i),'rg'),el('span','',(c.rang.i>c.avant.i?'Tu montes au rang '+c.rang.nom+' ! ':'Rang '+c.rang.nom+'. ')+'Cote '+c.c+' ('+(d>=0?'+':'−')+Math.abs(d)+')'));z.append(r)}
 for(const q of b.quetes)if(q.fini)z.append(el('p','','Quête finie : '+q.t));if(b.toutes)z.append(el('p','fort','Les 3 quêtes du jour sont finies !'));for(const s of b.succes)z.append(el('p','','Succès : '+s.nom));
 const J=p.J;if(!J.libre&&p.id!=='dessin'||J.table){const m=el('p','pmonde','Classement mondial…');z.append(m);const c=el('button','lien','Voir le classement');c.onclick=()=>{if(p.ligne&&P===p){fenetre(el('h2','',nomTab(p.id).toUpperCase()),listeFenetre(p.id),rang(retour('Retour',()=>{ferme();if(P===p)resultatLigne()})))}else{ferme();arrete();voirMonde(p.id)}};z.append(c);
  const f=doux(()=>{if(!m.isConnected)return;phraseMonde(m,p)},150);const a=Monde.ecoute(p.id,'s',f),q=setInterval(f,1500);surFerme.push(()=>{a();clearInterval(q)});f()}return[z]}
function phraseMonde(m,p){const j=p.id,sc=p.J.table?undefined:Math.round(+p.sc||0),q=Monde.place(j,'s');m.textContent='';if(!mem.n||Tchat.pseudo(mem.n)){m.append('Choisis un pseudo pour entrer dans le classement mondial. ');const b=el('button','puce','Choisir');b.onclick=()=>{const f=P===p&&p.ligne?resultatLigne:P===p?()=>resultat():null;profil(f)};m.append(b);return}
 if(Monde.banni){m.textContent='Tu ne participes plus au classement.';return}if(!q)return;if(!q.moi){const s=Monde.place(j,'s',Math.max(1,sc||1));m.textContent=s.dessus?(Monde.TABLE[j]?'Gagne une partie pour entrer dans le classement mondial.':'Fais mieux que '+nb(s.dessus.s)+' pour passer devant '+s.dessus.n+'.'):'Classement mondial…';return}
 if(!q.pret&&q.total<2){m.textContent=Net.connecte?'Classement mondial…':'Pas de connexion : ton score partira tout seul plus tard.';return}
 m.append(el('b','',place(q.rang)+(q.rang===1?' du monde':' mondial')+' cette semaine. '),q.dessus?devant(q,j,sc):q.dessous?(Monde.TABLE[j]?'Tu devances '+q.dessous.n+'.':'Tu as '+nb(q.dessous.ecart)+(q.dessous.ecart>1?' points':' point')+' d\'avance sur '+q.dessous.n+'.'):'La première place est à toi !')}
function listeFenetre(j){const z=el('ol','lmonde'),f=()=>{z.textContent='';for(const r of Monde.liste(j,'s',20))z.append(ligneMonde(r,j))};f();setTimeout(()=>surFerme.push(Monde.ecoute(j,'s',f)));return z}
function toastXP(b){if(!b)return;const z=el('div','toast');z.setAttribute('role','status');z.append(el('b','','+'+b.xp+' XP'),b.n1>b.n0?' Niveau '+b.n1+' !':b.quetes.some(q=>q.fini)?' Quête finie !':'');document.body.append(z);setTimeout(()=>z.remove(),4200)}
/** gagné ou perdu en ligne ? d'après le bilan du salon */
const mieuxQue=(a,b)=>(+b[2]||0)-(+a[2]||0)||(+b[1]||0)-(+a[1]||0);
function bilanEnLigne(p){const r=Array.isArray(S.res)?S.res:[],m=r.find(x=>x[0]===Net.moi);if(!m)return null;const au=r.filter(x=>x[0]!==Net.moi),pl=p.plus||{},gagne=typeof pl.gagne==='boolean'?pl.gagne:au.length?au.every(x=>mieuxQue(m,x)<0):null;
 const duels=Monde.COTES.includes(p.id)?au.map(x=>{const v=mieuxQue(m,x);return{c:p.cotes[x[0]]||1000,r:au.length===1&&typeof pl.gagne==='boolean'?+pl.gagne:v<0?1:v>0?0:.5}}):null;return compte(p,gagne,duels||undefined)}
function classement(){const z=$('#classe');if(!P||!P.ligne||P.J.table||P.J.module||P.id==='dessin'){z.textContent='';return}const l=P.ligne.joueurs.map(k=>[infos(k),P.ctx.etat(k)]).sort((a,b)=>(+b[1].sc||0)-(+a[1].sc||0));z.textContent='';for(const[i,e]of l){const d=el('div');d.append(image(i.h),el('span','',i.n),el('b','',String(+e.sc||0)));if(e.fini)d.style.opacity=.55;z.append(d)}}
$('#sort').onclick=()=>{if(!P)return;if(P.ligne){const c=chef();const cl=window.Monde&&Monde.COTES.includes(P.id)&&!P.fini&&!P.ctx.spect&&P.ligne.joueurs.length>1&&P.temps>15;fenetre(el('h2','','ARRÊTER ?'),el('p','',c?'Tu diriges le salon : la partie s\'arrête pour tout le monde.':'Tu retournes au salon, les autres continuent.'),...(cl?[el('p','petit','Partie classée : partir maintenant compte comme une défaite.')]:[]),rang(bouton('OUI',()=>{ferme();if(!P)return;if(cl&&!P.fini){P.sc=0;toastXP(compte(P,false,P.ligne.joueurs.filter(k=>k!==Net.moi).map(k=>({c:P.cotes[k]||1000,r:0}))))}if(c){S={...S,phase:'salon'};publieS()}else if(!P.fini&&!P.ctx.spect)Net.publie({fini:1,parti:1});arrete();va('salon')}),retour('Continuer',ferme)))}else{arrete();va('accueil')}};
addEventListener('message',e=>{if(!P||!P.frame||e.source!==P.frame.contentWindow||!e.data)return;const d=e.data;if(d.survie==='score'){P.ctx.score(+d.v||0);if(!P.ligne&&P.sc>(mem.rec.survie||0)){mem.rec.survie=P.sc;garde()}}else if(d.survie==='fin'){if(P.ligne)P.ctx.fin(+d.v||0);else{P.sc=Math.max(0,+d.v||0);P.compte=false;toastXP(compte(P,d.gagne===true?true:null));P.ne=Date.now();P.rec0=mem.rec.survie||0}}});

let avantT=0,fps=0;
/* hors partie, le site ne tourne presque plus : 8 coups d'oeil par seconde sans manette, 30 avec */
let aPad=false,per=16.7,ech=[],avB=0,avR=0; /* per : durée d'une image de l'écran */ addEventListener('gamepadconnected',()=>aPad=true);const encore=()=>P?requestAnimationFrame(boucle):setTimeout(()=>requestAnimationFrame(boucle),aPad?30:120);
/* Images régulières sur tous les écrans : 60 Hz = 60, 75 = 75, 120 = 60, 144 = 72, 165 = 82. Avant, un 144 Hz recevait des images espacées au hasard et ça saccadait. */
function boucle(t){encore();const e=t-avR;avR=t;if(P&&e>2&&e<40){ech.push(e);if(ech.length>=90){ech.sort((a,b)=>a-b);per=ech[22];ech=[]}}if(t-avB<(P&&P.gele?250:(Math.max(1,Math.floor(17.2/per))-.5)*per))return;avB=t;try{manette(t)}catch(e){}const dt=Math.min(.05,(t-avantT)/1000||0);avantT=t;image1(dt)}
function image1(dt){gerePause();if(!P||P.frame||!P.inst||ecran!=='jeu')return;const p=P,R=p.ctx,I=p.inst;
 if(!p.gele&&!p.fini)p.temps+=dt;
 if(p.J.module){try{if(!p.gele)I.maj&&I.maj(dt);if(P===p)I.dessine&&I.dessine(p.gele?0:dt)}catch(e){if(!p.err){p.err=1;console.error(e)}}return}
 if(p.gele){dessine(p,R,I);return}
 if(p.t>0){const a=Math.ceil(p.t-.2);p.t-=dt;const b=Math.ceil(p.t-.2);if(a!==b)Bruit(b>0?'bois':'cloche',.7)}else if(!p.demarre){p.demarre=true;I.debut&&I.debut()}
 try{if(p.t<=0&&!p.fini||p.J.table)I.maj&&I.maj(dt);if(P!==p)return;dessine(p,R,I)}catch(e){if(!p.err){p.err=1;console.error(e)}}}
function dessine(p,R,I){const e=Math.min(W/R.w,H/R.h),v=R.v;v.e=e;v.x0=-(W/e-R.w)/2;v.x1=R.w-v.x0;v.y0=-(H/e-R.h)/2;v.y1=R.h-v.y0;
 g.setTransform(dpr*e,0,0,dpr*e,-v.x0*dpr*e,-v.y0*dpr*e);g.lineJoin=g.lineCap='round';g.globalAlpha=1;I.dessine(g,v);lumiere(g,cv.width,cv.height);g.setTransform(dpr*e,0,0,dpr*e,-v.x0*dpr*e,-v.y0*dpr*e);
 if(p.t>0){g.fillStyle='#0b162680';g.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);const n=Math.ceil(p.t-.2);txt(g,n>0?String(n):'GO !',210,300,120,'#ffd21f');txt(g,p.J.court||'',210,390,24,'#fff')}
 if(p.gele){g.fillStyle='#0b1626a0';g.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);txt(g,'PAUSE',210,Math.max(v.y0+130,120),84,'#ffd21f');txt(g,'Touche le jeu pour reprendre',210,Math.max(v.y0+130,120)+66,24,'#fff')}}
/* un texte qui ne change pas est dessiné une fois, puis recopié */
let TX=new Map();
window.txt=(g,s,x,y,t,c='#fff',al='center',gr=.22)=>{s=String(s);const m=g.getTransform(),e=m.a;if(!gr||m.b||m.c||e<=0||Math.abs(m.d-e)>.001||!s)return txt0(g,s,x,y,t,c,al,gr);const k=[s,t,c,gr,e].join('|');let q=TX.get(k);if(!q){if(TX.size>260)TX=new Map();TX.set(k,1);return txt0(g,s,x,y,t,c,al,gr)}
 if(q===1){g.font='900 '+t+'px Impact,"Arial Black","Roboto Condensed",sans-serif';const w=g.measureText(s).width,b=t*.3+3,W=Math.ceil((w+2*b)*e),H=Math.ceil(t*1.75*e);if(W>2600||H>900)return txt0(g,s,x,y,t,c,al,gr);q=document.createElement('canvas');q.width=W;q.height=H;const z=q.getContext('2d');z.scale(e,e);txt0(z,s,b,t*.85,t,c,'left',gr);q.l=w;q.b=b;TX.set(k,q)}
 const X=(x-(al==='center'?q.l/2:al==='right'||al==='end'?q.l:0)-q.b)*e+m.e,Y=(y-t*.85)*e+m.f;g.setTransform(1,0,0,1,0,0);g.drawImage(q,Math.round(X),Math.round(Y));g.setTransform(m)};
const txt0=(g,s,x,y,t,c,al,gr)=>{g.font='900 '+t+'px Impact,"Arial Black","Roboto Condensed",sans-serif';g.textAlign=al;g.textBaseline='middle';if(gr){g.lineJoin='round';g.lineWidth=t*gr;g.strokeStyle='#120d1f';if(t>24)g.strokeText(s,x,y+t*.07);g.strokeText(s,x,y);if(t>24&&c[0]==='#'&&c.length<8){const q=g.createLinearGradient(0,y-t*.45,0,y+t*.45);q.addColorStop(.1,ton(c,.55));q.addColorStop(.75,c);q.addColorStop(1,ton(c,-.08));c=q}}g.fillStyle=c;g.fillText(s,x,y);g.textBaseline='alphabetic'};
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
// mémoire du navigateur vidée ? la deuxième copie la remet
if(memVide&&window.Monde&&Monde.relit)Monde.relit(MEM).then(c=>{if(c&&typeof c==='object'&&(c.n||c.prog)&&!mem.n){try{localStorage.setItem(MEM,JSON.stringify(c))}catch(e){return}if(!P&&!Net.code)location.reload()}});else garde();
{const f=()=>{removeEventListener('click',f);if(window.chrome&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})};addEventListener('click',f)} // demande au navigateur de ne jamais effacer les scores tout seul
window.APP={pause,manette,voirMonde,deplace,get P(){return P},get S(){return S},get chef(){return chef()},lance,arrete,va,mem,pas:image1};
}
