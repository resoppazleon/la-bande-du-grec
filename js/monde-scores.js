// Classement mondial et progression du joueur (objet window.Monde).
// Classement : aucun serveur à nous. Les deux relais publics de reseau.js gardent de petits messages « retenus » :
//   w/<espace>/<jeu>/<t | s0..s3>/<part 0..3>   t = toujours, s = semaine (4 sujets réutilisés à tour de rôle)
//   w/<espace>/_o/<part>                        ordres du chef du site (effacer un score, bannir)
// Chaque ligne est signée par la clé du joueur. Tout le monde vérifie, fusionne, et republie ce qui manque : personne ne peut effacer les autres pour de bon.
(function(){
const VRAI=/github\.io$/.test(location.hostname),ESP=VRAI?'1/':'essai/',MARQUE=VRAI?'v1':'essai';
const PARTS=4,GARDE=42,MAXLOCAL=260,TAILLE=13600,ALG={name:'ECDSA',hash:'SHA-256'},EC={name:'ECDSA',namedCurve:'P-256'};
const enc=new TextEncoder(),dec=new TextDecoder();
const CHAPS=['','bonnet','casquette','couronne','cornes','aureole','hautdeforme','casque','oreilleslapin','flamme'];
const b64=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const de64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const semaine=(d=Date.now())=>Math.floor((d/864e5+3)/7); // numéro de semaine, du lundi au dimanche (heure universelle), comme la semaine ISO
const M={sur:{}};
const dis=(k,...a)=>{const f=M.sur[k];if(f)try{f(...a)}catch(e){console.error(e)}};

// ---------- Jeux et scores plausibles ----------
const TABLE={echecs:1,puissance4:1,navale:1};
const COTES=['sniper','choc','batons','arene'];
const MAXI={duel:150000,clic10:400,visee:60000,survie:30000,neige:150,glace:2600,luge:3900,rythme:4000,quiz:1500,mot:6000,briques:300000,penalty:3000,commande:30000,saut:80000,course:80000,reflexe:20000,serpent:20000,paires:1500,dessin:20000,sniper:100000,choc:100000,batons:100000,cache:100000,mystere:100000,arene:100000,ranch:10000000};
const connu=j=>j==='_tous'||(j.endsWith('.c')?COTES.includes(j.slice(0,-2)):typeof JEUX!=='undefined'&&Object.prototype.hasOwnProperty.call(JEUX,j));
const maxi=(j,per)=>j==='_tous'?per==='s'?60000:5e6:j.endsWith('.c')?3000:TABLE[j]?per==='s'?1500:60000:(typeof JEUX!=='undefined'&&JEUX[j]&&+JEUX[j].maxi)||MAXI[j]||100000;
const niveau=xp=>Math.max(1,Math.min(100,Math.floor((1+Math.sqrt(1+4*Math.max(0,xp)/50))/2+1e-9))),xpDe=n=>50*(n-1)*n;

// ---------- Mémoire de l'appareil ----------
let base=null;const ouvreBase=()=>base||(base=new Promise(r=>{try{const q=indexedDB.open('bdg_monde',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>r(q.result);q.onerror=q.onblocked=()=>r(null);setTimeout(()=>r(null),4000)}catch(e){r(null)}}));
const lit=async k=>{const b=await ouvreBase();if(!b)return;return new Promise(r=>{try{const q=b.transaction('k').objectStore('k').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()}catch(e){r()}})};
const ecrit=async(k,v)=>{const b=await ouvreBase();if(!b)return false;return new Promise(r=>{try{const t=b.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=()=>r(true);t.onerror=t.onabort=()=>r(false)}catch(e){r(false)}})};
let mien={};try{mien=JSON.parse(localStorage.getItem('bdg_monde_moi'))||{}}catch(e){}
let mienT=0;const gardeMien=()=>{try{localStorage.setItem('bdg_monde_moi',JSON.stringify(mien))}catch(e){}clearTimeout(mienT);mienT=setTimeout(()=>ecrit('c|bdg_monde_moi',mien),1500)};
if(!Object.keys(mien).length)lit('c|bdg_monde_moi').then(c=>{if(!c||typeof c!=='object')return;for(const k in c)if(!mien[k])mien[k]={...c[k],ok:0};gardeMien();enAttente=true});
/** deuxième copie de la mémoire du site, dans l'autre coffre du navigateur */
M.copie=(k,v)=>ecrit('c|'+k,JSON.parse(JSON.stringify(v)));M.relit=k=>lit('c|'+k);
M.exporte=async()=>{let cle=null;try{cle=JSON.parse(localStorage.getItem('bdg_cle'))}catch(e){}return{scores:mien,cle}};
/** reprend un fichier de sauvegarde : meilleurs scores des deux, et la même clé si le fichier l'a (donc la même ligne au classement) */
M.reprend=async d=>{const s=d.scores&&typeof d.scores==='object'?d.scores:{};for(const k in s){const a=s[k],b=mien[k];if(a&&Number.isFinite(a.s)&&(!b||k.includes('.c|')?!b:a.s>b.s))mien[k]={s:a.s,d:+a.d||Date.now(),x:typeof a.x==='string'?a.x:'',w:+a.w||0,ok:0}}for(const k in mien)mien[k].ok=0;try{localStorage.setItem('bdg_monde_moi',JSON.stringify(mien))}catch(e){}await ecrit('c|bdg_monde_moi',mien);
 const l=d.cle;if(l&&l.d&&l.x&&l.y){const p=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:l.x,y:l.y,d:l.d},EC,false,['sign']);localStorage.setItem('bdg_cle',JSON.stringify({kty:'EC',crv:'P-256',x:l.x,y:l.y,d:l.d}));await ecrit('cle',{priv:p,pub:xy(l)})}};

// ---------- Clé du joueur ----------
let priv=null,pub='',uid='';
const uids=new Map(),uidDe=async p=>{let u=uids.get(p);if(!u){u=b64(await crypto.subtle.digest('SHA-256',de64(p))).slice(0,16);if(uids.size>4000)uids.clear();uids.set(p,u)}return u};
const part=u=>u.charCodeAt(0)%PARTS;
const xy=j=>{const a=de64(j.x),b=de64(j.y),n=new Uint8Array(64);n.set(a,32-a.length);n.set(b,64-b.length);return b64(n)};
const pret=(async()=>{if(!window.crypto||!crypto.subtle)return false;try{
  let c=await lit('cle');
  if(!c||!c.priv||!c.pub){let l=null;try{l=JSON.parse(localStorage.getItem('bdg_cle'))}catch(e){}
   if(l&&l.d)c={priv:await crypto.subtle.importKey('jwk',l,EC,false,['sign']),pub:xy(l)};
   else{const k=await crypto.subtle.generateKey(EC,true,['sign','verify']),j=await crypto.subtle.exportKey('jwk',k.privateKey);c={priv:k.privateKey,pub:xy(j)};try{localStorage.setItem('bdg_cle',JSON.stringify({kty:j.kty,crv:j.crv,x:j.x,y:j.y,d:j.d}))}catch(e){}}
   await ecrit('cle',c)} // gardée à deux endroits : si l'un est vidé, l'autre la rend
  priv=c.priv;pub=c.pub;uid=await uidDe(pub);return true}catch(e){console.warn('Classement mondial indisponible',e);return false}})();

// ---------- Lignes : [clé, signature, pseudo, héros, chapeau, niveau, score, date, détail] ----------
const texte=(j,w,n,h,k,v,s,d,x)=>MARQUE+'|'+JSON.stringify([j,w,n,h,k,v,s,d,x]);
const vuesOk=new Set(),clesP=new Map();
async function verifie(p,g,t){const c=g+t;if(vuesOk.has(c))return true;try{let k=clesP.get(p);if(!k){const b=de64(p);if(b.length!==64)return false;const r=new Uint8Array(65);r[0]=4;r.set(b,1);k=await crypto.subtle.importKey('raw',r,EC,false,['verify']);if(clesP.size>1500)clesP.clear();clesP.set(p,k)}
  if(!await crypto.subtle.verify(ALG,k,de64(g),enc.encode(t)))return false;if(vuesOk.size>6000)vuesOk.clear();vuesOk.add(c);return true}catch(e){return false}}
const entier=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
/** ligne reçue -> ligne sûre, ou null (forme, bornes, semaine, signature) */
async function ligne(j,per,a){if(!Array.isArray(a)||a.length!==9)return null;const[p,g,n,h,k,v,s,d,x]=a;
 if(typeof p!=='string'||!/^[\w-]{86}$/.test(p)||typeof g!=='string'||!/^[\w-]{86}$/.test(g)||typeof n!=='string'||!n||n.length>12||typeof x!=='string'||x.length>24)return null;
 if(!Object.prototype.hasOwnProperty.call(HEROS,h)||!CHAPS.includes(k)||!entier(v,1,100)||!entier(s,1,maxi(j,per))||!entier(d,17e11,Date.now()+72e5))return null;
 const w=per==='s'?semaine():0;if(w&&semaine(d)!==w)return null;if(j==='_tous'&&per==='t'&&v>niveau(s))return null;
 if(!await verifie(p,g,texte(j,w,n,h,k,v,s,d,x)))return null;return{u:await uidDe(p),p,g,n,h,k,v,s,d,x}}
const brut=r=>[r.p,r.g,r.n,r.h,r.k,r.v,r.s,r.d,r.x];

// ---------- Sujets : même mécanique de fusion pour les tableaux et pour les ordres ----------
const sujets=new Map(); // clé -> sujet
const relais=[]; // relais[i]=heure de connexion, ou 0
class Sujet{
 constructor(cle){this.cle=cle;this.r=new Map();this.recu={};this.minu={};this.der={};this.jeton={};this.ec=new Set();this.abo=false;this.deb=0;this.usage=Date.now();this.ch=this.lisLocal()}
 get prets(){const t=Date.now();return Net.prets.some((p,i)=>p&&(relais[i]&&t-Math.max(relais[i],this.deb)>3200||[0,1,2,3].every(k=>this.recu[i+'/'+k])))}
 suis(){this.usage=Date.now();if(this.abo)return;this.abo=true;this.prevenu=false;this.deb=Date.now();this.recu={};this.ch.then(()=>{if(this.abo)Net.suisMonde(this.filtre())})}
 laisse(){if(!this.abo)return;this.abo=false;this.recu={};for(const k in this.minu)clearTimeout(this.minu[k]);this.minu={};Net.laisseMonde(this.filtre())}
 /** ce que la part k devrait contenir : Map(id -> ligne), les mêmes lignes dans le même ordre chez tout le monde */
 voulu(k){return this.meilleurs(k)}
 manque(i,k){const v=this.voulu(k),q=this.recu[i+'/'+k];if(!q)return v.length>0;if(q.sale)return true;return v.some(r=>{const e=q.m.get(this.id(r));return!e||this.mieux(r,e)})}
 async recoit(i,k,b){const c=i+'/'+k,t=Date.now(),J=this.jeton[c]||(this.jeton[c]={n:14,t});J.n=Math.min(14,J.n+(t-J.t)/1500);J.t=t;if(J.n<1)return;J.n--;
  await this.ch;let l=[],sale=false;if(b.length)try{const o=JSON.parse(dec.decode(b));if(o&&Array.isArray(o.l))l=o.l;else sale=true}catch(e){sale=true}
  if(l.length>90){l=l.slice(0,90);sale=true}const m=new Map();let neuf=false;
  for(const a of l){const r=await this.lisLigne(a);if(!r||part(r.u)!==k||this.refuse(r)){sale=true;continue}const id=this.id(r);m.set(id,r);const e=this.r.get(id);if(!e||this.mieux(r,e)){this.r.set(id,r);neuf=true}}
  if(!this.abo)return;this.recu[c]={m,sale};if(neuf){this.gardeLocal();this.change()}else if(!this.prevenu&&this.prets){this.prevenu=true;this.change()}this.envoye(m);
  Net.prets.forEach((p,z)=>{if(p&&this.recu[z+'/'+k]&&this.manque(z,k))this.planifie(z,k,500+Math.random()*(z===i&&sale?9000:3500))})} // un relais peut ignorer ce que l'autre sait
 planifie(i,k,dans){const c=i+'/'+k;if(this.minu[c]||!this.abo)return;dans=Math.max(dans,(this.der[c]||0)+7000-Date.now());this.minu[c]=setTimeout(()=>{delete this.minu[c];if(!this.abo||!this.manque(i,k))return;
   const v=this.voulu(k).map(r=>this.brut(r));let o;do{o=enc.encode(JSON.stringify({l:v}))}while(o.length>TAILLE&&v.pop());if(debit())return this.planifie(i,k,900+Math.random()*900);this.der[c]=Date.now();
   if(Net.retient(this.sujet(k),o,i)){const q=this.recu[c];this.recu[c]={m:new Map(this.voulu(k).map(r=>[this.id(r),r])),sale:false};if(!q&&!v.length)delete this.recu[c]}},Math.max(0,dans))}
 /** une ligne à nous a changé : on l'envoie vite aux relais dont on connaît déjà le contenu */
 pousse(k){for(let i=0;i<Net.prets.length;i++)if(Net.prets[i]&&this.recu[i+'/'+k]&&this.manque(i,k))this.planifie(i,k,150+Math.random()*500)}
 vide(){ // relais connecté mais rien reçu pour une part : elle est vide
  const t=Date.now();Net.prets.forEach((p,i)=>{if(!p||!relais[i]||t-Math.max(relais[i],this.deb)<3200)return;for(let k=0;k<PARTS;k++)if(!this.recu[i+'/'+k]){this.recu[i+'/'+k]={m:new Map(),sale:false};if(this.manque(i,k))this.planifie(i,k,200+Math.random()*2500)}});
  if(!this.prevenu&&this.prets){this.prevenu=true;this.change()}}
 change(){for(const f of[...this.ec])try{f()}catch(e){console.error(e)}}
 gardeLocal(){clearTimeout(this.gl);this.gl=setTimeout(()=>ecrit('l|'+this.cle,this.copie()),1500)}
 envoye(){}
}
let bloc=[];const debit=()=>{const t=Date.now();bloc=bloc.filter(x=>t-x<10000);if(bloc.length>=16)return true;bloc.push(t);return false};
const ordres=new Map(); // uid|jeu -> ordre du chef
class Tableau extends Sujet{
 constructor(j,per){super(j+'|'+per);this.j=j;this.per=per;this.w=per==='s'?semaine():0;this.cote=j.endsWith('.c')}
 fente(){return this.per==='t'?'t':'s'+semaine()%4}
 filtre(){return this.f=ESP+this.j+'/'+this.fente()+'/+'}
 sujet(k){return ESP+this.j+'/'+this.fente()+'/'+k}
 id(r){return r.u}brut(r){return brut(r)}
 lisLigne(a){return ligne(this.j,this.per,a)}
 /** a est-elle à garder plutôt que b ? */
 mieux(a,b){if(this.cote&&a.d!==b.d)return a.d>b.d;if(a.s!==b.s)return a.s>b.s;if(a.d!==b.d)return this.j==='_tous'?a.d>b.d:a.d<b.d;return a.g<b.g}
 refuse(r){const o=ordres.get(r.u+'|*'),e=ordres.get(r.u+'|'+this.j);return!!(o&&o.o.k==='ban'||e&&e.o.k==='del'&&r.d<=e.o.d)}
 trie(l){return l.sort((a,b)=>b.s-a.s||a.d-b.d||(a.u<b.u?-1:1))}
 meilleurs(k){const l=[];for(const r of this.r.values())if(part(r.u)===k&&!this.refuse(r))l.push(r);return this.trie(l).slice(0,GARDE)}
 tout(){this.semaineNeuve();const l=[];for(const r of this.r.values())if(!this.refuse(r))l.push(r);return this.trie(l)}
 semaineNeuve(){if(this.per==='s'&&this.w!==semaine()){const a=this.abo;if(a){this.abo=false;Net.laisseMonde(this.f)}this.w=semaine();this.r.clear();this.recu={};if(a)this.suis()}}
 envoye(m){const c=mien[this.cle],r=this.r.get(uid);if(c&&!c.ok&&r&&(m.has(uid)&&m.get(uid).s===r.s&&m.get(uid).d===r.d||!this.meilleurs(part(uid)).includes(r))){c.ok=1;gardeMien()}}
 copie(){const l=this.tout().slice(0,MAXLOCAL),r=this.r.get(uid);if(r&&!l.includes(r))l.push(r);if(this.r.size>MAXLOCAL*2)this.r=new Map(l.map(x=>[x.u,x]));return{w:this.w,l:l.map(x=>({...x}))}}
 async lisLocal(){const c=await lit('l|'+this.cle);if(c&&Array.isArray(c.l)&&(this.per==='t'||c.w===semaine()))for(const r of c.l)if(r&&r.u&&!this.r.has(r.u)&&HEROS[r.h])this.r.set(r.u,r);if(this.r.size)setTimeout(()=>this.change())}
}
class Ordres extends Sujet{
 filtre(){return ESP+'_o/+'}sujet(k){return ESP+'_o/'+k}
 id(r){return r.u+'|'+r.j}brut(r){return r.a}
 async lisLigne(a){if(!a||typeof a!=='object')return null;const o=await Tchat.verifie(a);if(!o||typeof o.u!=='string'||!/^[\w-]{16}$/.test(o.u)||typeof o.j!=='string'||o.j.length>18||!['del','ban','libre'].includes(o.k)||!entier(o.d,17e11,Date.now()+6e5))return null;return{u:o.u,j:o.j,d:o.d,o,a:{o:a.o,s:a.s}}}
 mieux(a,b){return a.d>b.d}refuse(){return false}
 meilleurs(k){return[...this.r.values()].filter(r=>part(r.u)===k).sort((a,b)=>b.d-a.d).slice(0,60)}
 change(){ordres.clear();for(const[k,r]of this.r)ordres.set(k,r);super.change();for(const s of sujets.values())if(s!==this)s.change();dis('ordres')}
 copie(){return{l:[...this.r.values()].slice(0,400).map(r=>({...r}))}}
 async lisLocal(){const c=await lit('l|'+this.cle);if(c&&Array.isArray(c.l)&&c.l.length){for(const r of c.l)if(!this.r.has(this.id(r)))this.r.set(this.id(r),r);setTimeout(()=>this.change())}}
}
const tableau=(j,per)=>{const c=j+'|'+per;let s=sujets.get(c);if(!s)sujets.set(c,s=new Tableau(j,per));return s};
let lesOrdres=null;
let file=Promise.resolve(),enFile=0;
Net.sur.monde=(s,b,i)=>{if(!s.startsWith(ESP)||enFile>400)return;const m=/^([a-z0-9_.]{1,18})\/(?:(t|s[0-3])\/)?([0-3])$/.exec(s.slice(ESP.length));if(!m)return;const k=+m[3];
 const q=m[1]==='_o'&&!m[2]?lesOrdres:m[2]&&connu(m[1])?sujets.get(m[1]+'|'+m[2][0]):null;if(!q||!q.abo||m[2]&&q.fente()!==m[2])return;enFile++;file=file.then(()=>q.recoit(i,k,b)).catch(e=>console.error(e)).then(()=>{enFile--})};
Net.sur.relais=(i,p)=>{relais[i]=p?Date.now():0;for(const s of tous())for(let k=0;k<PARTS;k++)delete s.recu[i+'/'+k]};
const tous=()=>lesOrdres?[lesOrdres,...sujets.values()]:[...sujets.values()];
setInterval(()=>{if(!lesOrdres)return;const t=Date.now();for(const s of tous()){if(s.semaineNeuve)s.semaineNeuve();if(!s.abo)continue;s.vide();if(s!==lesOrdres&&!s.ec.size&&t-s.usage>120000&&!Object.keys(s.minu).length)s.laisse()}suivant(t)},1000);

// ---------- Mes scores ----------
const moi=()=>{const p=M.profil?M.profil():{},T=window.Tchat;let n=T?T.propre(p.n,12):'';if(!n||T.pseudo(n))return null;return{n,h:HEROS[p.h]?p.h:'resop',k:CHAPS.includes(p.k)?p.k:'',v:Math.max(1,Math.min(100,p.v|0))}};
const banni=()=>{const o=ordres.get(uid+'|*');return!!(o&&o.o.k==='ban')};
async function pousse(j,per){if(!await pret)return;const c=mien[j+'|'+per],p=moi();if(!c||!p||banni())return;if(per==='s'&&c.w!==semaine()){delete mien[j+'|s'];gardeMien();return}
 const b=tableau(j,per);await b.ch;b.semaineNeuve();const e=b.r.get(uid),w=per==='s'?semaine():0;if(j==='_tous'&&per==='t')p.v=Math.min(p.v,niveau(c.s));
 if(!e||b.mieux({s:c.s,d:c.d,g:e.g},e)){const t=[p.n,p.h,p.k,p.v,c.s,c.d,c.x],g=b64(await crypto.subtle.sign(ALG,priv,enc.encode(texte(j,w,...t)))),r=await ligne(j,per,[pub,g,...t]);if(!r){c.ok=1;gardeMien();return}const f=b.r.get(uid);if(!f||b.mieux(r,f)){b.r.set(uid,r);b.gardeLocal()}}
 b.suis();b.change();b.pousse(part(uid))}
/** propose un score : garde le meilleur, le signe et l'envoie. x : petit détail affiché (24 lettres) */
M.propose=(j,s,x='',per)=>{s=Math.round(+s);if(!connu(j)||!Number.isFinite(s)||s<1)return false;const T=window.Tchat;x=T?T.propre(String(x??''),24):'';if(x&&(T.masque(x)!==x||T.contact(x)))x='';let neuf=false;
 for(const p of per?[per]:j.endsWith('.c')?['t']:['s','t']){if(s>maxi(j,p))continue;const c=j+'|'+p,a=mien[c],w=p==='s'?semaine():0;if(a&&a.w===w&&!j.endsWith('.c')&&a.s>=s)continue;mien[c]={s,d:Date.now(),x,w,ok:0};neuf=true;pousse(j,p)}
 if(neuf)gardeMien();return neuf};
/** pseudo, héros, chapeau ou niveau changé : la ligne « tous jeux » est refaite, les autres reprennent son nom */
M.refaitProfil=()=>{for(const p of['s','t']){const c=mien['_tous|'+p];if(c){c.d=Date.now();c.ok=0;pousse('_tous',p)}}gardeMien();for(const k in mien)if(!mien[k].ok)enAttente=true};
let enAttente=true,derS=0; // au démarrage, on renvoie tranquillement ce qui n'était pas encore parti
function suivant(t){if(!enAttente||t-derS<5000||!Net.connecte||!M.profil)return;derS=t;const k=Object.keys(mien).find(k=>!mien[k].ok&&(!mien[k].t||t-mien[k].t>60000));if(!k){enAttente=false;return}mien[k].t=t;const[j,p]=k.split('|');if(connu(j))pousse(j,p);else delete mien[k]}
M.demarre=()=>{if(lesOrdres||!window.crypto||!crypto.subtle)return;const T0=Date.now();for(const k in mien){const c=mien[k];delete c.t;if(c.ok&&!(T0-(c.r||0)<2e7)){c.ok=0;c.r=T0}} // toutes les 6 h environ, on revérifie que chaque record est toujours au classement et on le remet sinon
  gardeMien();lesOrdres=new Ordres('_o');lesOrdres.suis();enAttente=true};

// ---------- Lecture ----------
const noms=new Map();
const sur=(n,u)=>{const T=window.Tchat;n=T.propre(n,12);return!n||T.pseudo(n)?'Joueur '+(u.charCodeAt(1)*7+u.charCodeAt(2))%90:T.masque(n)},cNoms=new Map();
const nomSur=(n,u)=>{const c=u+n;let r=cNoms.get(c);if(r===undefined){r=sur(n,u);if(cNoms.size>3000)cNoms.clear();cNoms.set(c,r)}return r};
const xSur=x=>{const c='x'+x;let r=cNoms.get(c);if(r===undefined){const T=window.Tchat;r=T.contact(x)?'':T.masque(T.propre(x,24));cNoms.set(c,r)}return r};
function carnet(){for(const p of['s','t']){const b=sujets.get('_tous|'+p);if(b)for(const r of b.r.values()){const e=noms.get(r.u);if(!e||r.d>=e.d)noms.set(r.u,r)}}}
const montre=(r,i)=>{const e=noms.get(r.u),q=e&&e.d>r.d?e:r;return{u:r.u,n:nomSur(q.n,r.u),h:q.h,k:q.k,v:Math.max(q.v,r.v),s:r.s,d:r.d,x:xSur(r.x),rang:i+1,moi:r.u===uid}};
/** lignes triées : {u,n,h,k,v(niveau),s,d,x,rang,moi} */
M.liste=(j,per='s',max=50)=>{if(!connu(j))return[];carnet();const l=tableau(j,per).tout().map(montre),t=l.slice(0,max),m=l.find(r=>r.moi);if(m&&m.rang>max)t.push(m);return t};
/** place pour un score (le mien par défaut) : {rang,total,dessus:{n,ecart},dessous:{n,ecart},pret} */
M.place=(j,per='s',score)=>{if(!connu(j))return null;carnet();const b=tableau(j,per),l=b.tout(),m=l.find(r=>r.u===uid),s=score??(m?m.s:0),a=l.filter(r=>r.u!==uid),i=a.findIndex(r=>m&&s===m.s?b.trie([r,m])[0]===m:r.s<s),k=i<0?a.length:i,q=a[k-1],z=a[k],v=x=>montre(x,0).n;
 return{rang:k+1,total:a.length+1,dessus:q?{n:v(q),s:q.s,ecart:q.s-s+1}:null,dessous:z?{n:v(z),ecart:s-z.s}:null,pret:b.prets,moi:m?m.s:0}};
/** prévient quand le tableau change ; renvoie la fonction pour arrêter */
M.ecoute=(j,per,f)=>{if(!connu(j))return()=>{};const b=tableau(j,per);b.ec.add(f);b.suis();b.ch.then(()=>f());return()=>{b.ec.delete(f);b.usage=Date.now()}};
M.enPlace=(j,per)=>tableau(j,per).prets;
Object.defineProperties(M,{uid:{get:()=>uid},banni:{get:banni},cle:{get:()=>pub}});
M.pret=pret;M.semaine=semaine;M.maxi=maxi;M.connu=connu;M.TABLE=TABLE;M.COTES=COTES;M._sujets=sujets;M._mien=()=>mien;
/** chef du site seulement : M.ordre('del',uid,jeu) | M.ordre('ban',uid) | M.ordre('libre',uid) */
M.ordre=async(k,u,j='*')=>{const a=await Tchat.signe({k,u,j,d:Date.now()});if(!a||!lesOrdres)return false;const r=await lesOrdres.lisLigne(a);if(!r)return false;lesOrdres.r.set(lesOrdres.id(r),r);lesOrdres.gardeLocal();lesOrdres.change();lesOrdres.pousse(part(u));for(const b of sujets.values())if(b.abo)for(let i=0;i<Net.prets.length;i++){const c=i+'/'+part(u),q=b.recu[c];if(q&&q.m.has(u)&&b.refuse(q.m.get(u))){q.sale=true;b.planifie(i,part(u),300)}}return true};
M.interdits=()=>[...ordres.values()].filter(r=>r.o.k==='ban').map(r=>({u:r.u,d:r.d,n:noms.has(r.u)?nomSur(noms.get(r.u).n,r.u):r.u.slice(0,6)}));

// ---------- Cote façon échecs ----------
M.RANGS=[{nom:'Caillou',min:0,c:['#aab6c6','#5d6b80']},{nom:'Bronze',min:950,c:['#f0a868','#8f4a1c']},{nom:'Argent',min:1080,c:['#f4f8ff','#8496b0']},{nom:'Or',min:1220,c:['#ffe98a','#d08a00']},{nom:'Cristal',min:1380,c:['#a8f4ff','#1482c8']},{nom:'Comète',min:1560,c:['#e0b0ff','#6a22c9']},{nom:'Légende',min:1780,c:['#ff9a7a','#c3102f']}];
M.rang=c=>{let i=0;while(i+1<M.RANGS.length&&c>=M.RANGS[i+1].min)i++;return{...M.RANGS[i],i,suite:M.RANGS[i+1]||null}};
const COTEBOT=[800,1000,1250,1500];
/** nouvelle cote. duels : [{c:cote de l'autre, r:1 gagné | .5 | 0}] en ligne ; ou {bot,nb,gagne} contre les ordinateurs */
const calculeCote=(c,n,o)=>{const K=n<10?40:24;let d=0;if(Array.isArray(o)){for(const q of o){const e=1/(1+Math.pow(10,Math.max(-600,Math.min(600,q.c-c))/400));d+=K*(q.r-e)}d/=Math.max(1,o.length)}
 else{const b=COTEBOT[o.bot]??1000;if(o.gagne&&c>=b+400)d=0;else d=K*((o.gagne?1:0)-1/(1+Math.max(1,o.nb||1)*Math.pow(10,(b-c)/400)))}
 return Math.max(100,Math.min(3000,Math.round(c+d)))};
M.calculeCote=calculeCote;

// ---------- Progression ----------
M.niveau=niveau;M.xpDe=xpDe;
M.CHAPEAUX=[['bonnet',2,'Bonnet de Noël'],['casquette',3,'Casquette'],['casque',5,'Casque'],['oreilleslapin',7,'Oreilles de lapin'],['cornes',10,'Cornes'],['hautdeforme',13,'Haut-de-forme'],['aureole',17,'Auréole'],['couronne',22,'Couronne'],['flamme',30,'Flamme']];
let mem=null,sauve=()=>{},medailleDe=()=>0,PALIERS={};
const jourDe=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const G=()=>{const p=mem.prog||(mem.prog={});p.xp=p.xp||0;p.parties=p.parties||0;p.gagnees=p.gagnees||0;p.jeux=p.jeux||{};p.vic=p.vic||{};p.cote=p.cote||{};p.suc=p.suc||{};p.jours=p.jours||{der:'',serie:0,max:0,n:0};if(p.sem!==semaine()){p.sem=semaine();p.xs=0;p.vs={}}p.xs=p.xs||0;p.vs=p.vs||{};
 const j=jourDe();if(!p.q||p.q.j!==j)p.q={j,a:[0,0,0],ok:[0,0,0],v:[],xp:0};return p};
/** relie la progression à la mémoire du site */
M.branche=o=>{mem=o.mem;sauve=o.garde;medailleDe=o.medaille;PALIERS=o.paliers;const g=G();if(mem.k&&!M.debloque(mem.k))mem.k='';
 if(!g.reprise){g.reprise=1;for(const k in mem.rec||{})if(connu(k)&&!TABLE[k])M.propose(k,mem.rec[k],'','t');sauve()}};
Object.defineProperty(M,'prog',{get:()=>mem?G():null});
M.debloque=k=>!k||!!mem&&(M.CHAPEAUX.find(c=>c[0]===k)||[0,999])[1]<=niveau(G().xp);
const melange=a=>{let h=2166136261;for(const c of a)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/** les 3 quêtes du jour, tirées de la date : les mêmes pour tout le monde */
M.quetes=(j=mem?G().q.j:jourDe())=>{const r=melange('bdg'+j),n=l=>l[r()*l.length|0],PTS=['duel','neige','luge','rythme','quiz','mot','briques','penalty','commande','saut','course','reflexe','serpent','paires','glace'],TAB=['echecs','puissance4','navale'];const l=[];
 l.push(n([{t:'Joue 3 parties',n:3,f:()=>1},{t:'Joue à 3 jeux différents',n:3,f:(e,g)=>g.q.v.includes(e.id)?0:1},{t:'Joue 2 parties dans les grands jeux',n:2,f:e=>JEUX[e.id].d3?1:0}]));
 if(r()<.2){const id=n(TAB);l.push({t:'Gagne une partie de '+JEUX[id].nom,n:1,id,f:e=>e.id===id&&e.gagne?1:0})}else{const id=n(PTS),but=(PALIERS[id]||[100,200])[1];l.push({t:'Fais '+but+' points à '+JEUX[id].nom,n:1,id,f:e=>e.id===id&&e.sc>=but?1:0})}
 l.push(n([{t:'Gagne 2 parties',n:2,f:e=>e.gagne?1:0},{t:'Décroche une médaille d\'argent ou d\'or',n:1,f:e=>e.med>1?1:0},{t:'Gagne 150 XP en jouant',n:150,f:e=>e.xp}]));return l};
M.SUCCES=[['p1','Premier pas','Termine ta première partie',g=>g.parties>=1],['p25','Habitué','Termine 25 parties',g=>g.parties>=25],['p100','Pilier de la bande','Termine 100 parties',g=>g.parties>=100],['p500','Infatigable','Termine 500 parties',g=>g.parties>=500],
 ['g1','Première victoire','Gagne une partie',g=>g.gagnees>=1],['g25','Vainqueur','Gagne 25 parties',g=>g.gagnees>=25],['g100','Champion','Gagne 100 parties',g=>g.gagnees>=100],['v5','Curieux','Joue à 5 jeux différents',g=>Object.keys(g.jeux).length>=5],['v15','Touche-à-tout','Joue à 15 jeux différents',g=>Object.keys(g.jeux).length>=15],
 ['d6','En relief','Joue à 6 grands jeux',g=>Object.keys(g.jeux).filter(k=>JEUX[k]&&JEUX[k].d3).length>=6],['l1','Entre potes','Joue une partie en ligne',g=>(g.enligne||0)>=1],['o1','En or','Décroche une médaille d\'or',()=>Object.keys(PALIERS).some(k=>medailleDe(k,mem.rec[k]||0)>2)],['o8','Coffre plein','Décroche 8 médailles d\'or',()=>Object.keys(PALIERS).filter(k=>medailleDe(k,mem.rec[k]||0)>2).length>=8],
 ['q1','Journée réussie','Finis les 3 quêtes d\'un jour',g=>(g.qj||0)>=1],['n10','Niveau 10','Atteins le niveau 10',g=>niveau(g.xp)>=10],['r3','Doré','Atteins le rang Or dans un jeu classé',g=>Object.values(g.cote).some(c=>c.c>=1220)]];
/** une partie finie. e : {id,sc,gagne,ligne,duree,bot,nb,duels,record,detail} -> bilan à afficher */
M.partie=e=>{if(!mem)return null;const g=G(),J=JEUX[e.id],n0=niveau(g.xp),x0=g.xp;e.med=medailleDe(e.id,e.sc||0);const b={id:e.id,n0,x0,quetes:[],succes:[],chapeaux:[]};
 let xp=Math.round((e.duree<8?4:15)+Math.min(45,Math.max(0,e.duree||0)/4));if(e.gagne)xp+=15;if(e.record)xp+=10;if(e.ligne)xp+=10;xp+=e.med*4;xp=Math.min(100,xp);e.xp=xp;b.xpPartie=xp;
 g.parties++;if(e.gagne)g.gagnees++;if(e.ligne)g.enligne=(g.enligne||0)+1;g.jeux[e.id]=(g.jeux[e.id]||0)+1;
 const j=jourDe(),D=g.jours;if(D.der!==j){const h=new Date();h.setDate(h.getDate()-1);D.serie=D.der===jourDe(h)?D.serie+1:1;D.max=Math.max(D.max,D.serie);D.n++;D.der=j}
 M.quetes(g.q.j).forEach((q,i)=>{if(g.q.ok[i])return;const p=q.f(e,g);if(!p)return;g.q.a[i]=Math.min(q.n,g.q.a[i]+p);const fini=g.q.a[i]>=q.n;if(fini){g.q.ok[i]=1;xp+=50}b.quetes.push({t:q.t,a:g.q.a[i],n:q.n,fini})});
 if(!g.q.v.includes(e.id))g.q.v.push(e.id);if(b.quetes.some(q=>q.fini)&&g.q.ok.every(Boolean)){xp+=50;g.qj=(g.qj||0)+1;b.toutes=true}
 if(TABLE[e.id]&&e.gagne){g.vic[e.id]=(g.vic[e.id]||0)+1;g.vs[e.id]=(g.vs[e.id]||0)+1;M.propose(e.id,g.vs[e.id],'','s');M.propose(e.id,g.vic[e.id],'','t')}
 else if(!TABLE[e.id]&&e.sc>0&&!J.libre)M.propose(e.id,e.sc,e.detail||'');
 if(COTES.includes(e.id)&&(Array.isArray(e.duels)?e.duels.length:typeof e.gagne==='boolean')){const c=g.cote[e.id]||(g.cote[e.id]={c:1000,n:0}),a=c.c;c.c=calculeCote(a,c.n,Array.isArray(e.duels)?e.duels:e);c.n++;b.cote={a,c:c.c,rang:M.rang(c.c),avant:M.rang(a)};M.propose(e.id+'.c',c.c,b.cote.rang.nom)}
 for(const[k,nom,desc,f]of M.SUCCES)if(!g.suc[k]&&f(g)){g.suc[k]=Date.now();xp+=25;b.succes.push({nom,desc})}
 g.xp+=xp;g.xs+=xp;b.xp=xp;b.x1=g.xp;b.n1=niveau(g.xp);for(const c of M.CHAPEAUX)if(c[1]>n0&&c[1]<=b.n1)b.chapeaux.push(c);
 M.propose('_tous',g.xs,'','s');M.propose('_tous',g.xp,'','t');sauve();dis('prog');return b};
M.cote=id=>{const c=mem&&G().cote[id];return c?{...c,rang:M.rang(c.c)}:null};

// ---------- Dessins (rangs et chapeaux) ----------
M.svgRang=i=>{const r=M.RANGS[i],[a,b]=r.c,id='r'+i,P=[ // forme centrale de chaque rang
 '<path d="M20 40 26 26l13-5 9 8 3 13-9 9H27z"/>','<path d="M34 20l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z"/>','<path d="M20 34 34 20l14 14-5 3-9-9-9 9zM20 46l14-14 14 14-5 3-9-9-9 9z"/>','<path d="M20 48V28l8 7 6-14 6 14 8-7v20z"/>','<path d="M34 16 47 31 34 54 21 31z"/>','<path d="M43 20a10 10 0 1 1-8 16L18 52l8-14-6 2 10-12a10 10 0 0 1 13-8z"/>','<path d="M34 14c3 9 13 11 12 23a12 12 0 0 1-24 1c0-6 3-8 4-13 3 2 4 4 4 6 4-4 5-10 4-17z"/>'][i];
 return'<svg viewBox="0 0 68 68" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs>'+(i>4?'<path d="M4 20 18 26 14 44 2 34zM64 20 50 26 54 44 66 34z" fill="'+b+'" stroke="#111" stroke-width="3" stroke-linejoin="round"/>':'')+'<path d="M34 3 58 11v24C58 50 47 60 34 65 21 60 10 50 10 35V11z" fill="url(#'+id+')" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M34 8 53 14.500v20C53 47 44 55 34 59.500" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><g fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round">'+P+'</g></svg>'};
const HAT={bonnet:'<path d="M9 34C10 18 20 6 36 8c4 1 6 6 5 12-4-3-7-3-9-1l3 15z" fill="#e2231a"/><rect x="5" y="31" width="34" height="9" rx="4.500" fill="#fff"/><circle cx="41" cy="22" r="5" fill="#fff"/>',
 casquette:'<path d="M8 34C8 18 16 11 25 11s16 7 16 23z" fill="#2f6fd6"/><path d="M24 32h22c1 5-3 7-9 7H24z" fill="#1d4795"/><circle cx="25" cy="11" r="3" fill="#fff"/>',casque:'<path d="M7 36C6 18 14 9 24 9s18 9 17 27h-9V27H16v9z" fill="#9aa8bf"/><path d="M21 6h6v20h-6z" fill="#ffce2e"/>',
 oreilleslapin:'<path d="M20 38C11 26 9 6 16 5s9 16 8 32zM28 38C37 26 39 6 32 5s-9 16-8 32z" fill="#fff"/><path d="M19 30c-4-9-4-18-2-19s4 9 4 19zM29 30c4-9 4-18 2-19s-4 9-4 19z" fill="#ff9dbd" stroke="none"/>',
 cornes:'<path d="M18 38C6 36 3 20 9 8c1 9 6 13 14 15zM30 38c12-2 15-18 9-30-1 9-6 13-14 15z" fill="#e2231a"/>',hautdeforme:'<path d="M13 9h22l-2 25H15z" fill="#2b2636"/><path d="M14.500 26h19l-.7 8H15z" fill="#e2231a"/><rect x="5" y="33" width="38" height="6" rx="3" fill="#2b2636"/>',
 aureole:'<ellipse cx="24" cy="22" rx="18" ry="8" fill="none" stroke="#111" stroke-width="10"/><ellipse cx="24" cy="22" rx="18" ry="8" fill="none" stroke="#fff2a0" stroke-width="5"/>',couronne:'<path d="M6 37V13l10 9 8-14 8 14 10-9v24z" fill="#ffce2e"/><circle cx="24" cy="30" r="3.500" fill="#e2231a"/><circle cx="13" cy="31" r="2.500" fill="#3db7ff"/><circle cx="35" cy="31" r="2.500" fill="#3db7ff"/>',
 flamme:'<path d="M24 4c3 10 15 13 14 25-1 9-7 13-14 13S11 38 10 29c0-7 4-9 5-15 3 2 4 5 4 7 4-4 6-10 5-17z" fill="#ff5a1f"/><path d="M24 22c2 6 7 7 6 13-1 4-3 5-6 5s-6-2-6-6 5-6 6-12z" fill="#ffe66b" stroke="none"/>'};
M.svgChapeau=k=>HAT[k]?'<svg viewBox="0 0 48 46" aria-hidden="true"><g stroke="#111" stroke-width="3" stroke-linejoin="round">'+HAT[k]+'</g></svg>':'';
window.Monde=M;
})();
