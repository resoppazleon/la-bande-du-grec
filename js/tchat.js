// Tchat ouvert à tout le site. Passe par les mêmes relais publics que le jeu en ligne : rien n'est gardé sur un serveur.
(function(){
const PUB={kty:'EC',crv:'P-256',x:'SZjxUhh-5_6naM1YLIttNs_KmWhdnveFVhdQdLB4Bmk',y:'unWLtseP6Ai9yK8smi7B7X5uWYho4GBKfHcICfAVARM'},SUJ=/github\.io$/.test(location.hostname)?'g/1/':'g/essai/',ALG={name:'ECDSA',hash:'SHA-256'},enc=new TextEncoder();
const net=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').replace(/([\u0300-\u036f]{2})[\u0300-\u036f]+/g,'$1').slice(0,n).trim():'';
// ---------- Filtre : insultes masquées, liens et contacts refusés ----------
const LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s','!':'i'};
const plat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[013457@$!]/g,c=>LEET[c]).replace(/(.)\1{2,}/g,'$1$1');
const SALE=/^(conn?ard?e?s?|conn?asses?|salopp?e?s?|salaud?s?|putes?|putains?|fdp|ntm|tg|pd|pedes?|tafioles?|gouines?|niqu\w*|encul\w*|batard?e?s?|negr\w*|bougnoul\w*|youpins?|bicots?|bamboulas?|nazis?|hitler|viol(s|er|eur|eurs)?|bites?|couilles?|sexe?s?|sexy|porno?s?|nudes?|suce\w*|nigg\w*|fuck\w*|bitch\w*|faggots?|sluts?|whores?|suicid\w*)$/;
const DEUX=/(fils? de put\w*|nique ta mere|ta gueule|tue ?toi|va (te pendre|mourir))/;
const masque=s=>{s=s.replace(/(^|\s)((?:[a-z][.\-_]){1,}[a-z][.]?)(?=$|\s|[,!?])/gi,(m,a,b)=>SALE.test(plat(b.replace(/[.\-_]/g,'')))?a+'***':m);let r=s.replace(/[^\s,.;:?()«»"'’*-]+/g,m=>{const p=plat(m);return SALE.test(p)||!/^succ/.test(p)&&SALE.test(p.replace(/(.)\1/g,'$1'))||SALE.test(plat(m.replace(/!+$/,'')))?'***':m});if(DEUX.test(plat(r)))r='***';if(/^(\S[\s.\-_]){2,}\S$/.test(r)&&SALE.test(plat(r.replace(/[\s.\-_]/g,''))))r='***';return r};
const contact=s=>/(https?:|www\.|\b[a-z0-9-]{2,}\.(com|fr|net|org|gg|io|me|tv|xyz|ru|be|ch|ca|co|link|site|app|dev)\b|[^\s@]+@[^\s@]+\.|\b(snap|snapchat|insta|instagram|telegram|whatsapp|discord|tiktok)\b)/i.test(s)||(s.replace(/[\s.\-_/()]/g,'').match(/\d{8,}/)!==null);
// ---------- État ----------
const u8=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)},de8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let pub=null,priv=null,moi={},demande=0,vuH=0,ferme=false,fermeD=0;const vus=new Set(),liste=[],actes=new Map(),efface=new Set(),muets=new Map(),la=new Map(),debit=new Map();
const T={sur:{},liste,get chef(){return !!priv},get ferme(){return ferme},get nombre(){const t=Date.now();let n=1;for(const[k,v]of la)if(t-v<100000)n++;else la.delete(k);return n},masque,contact,muet:u=>(muets.get(u)||0)>Date.now()};
const dis=(k,...a)=>{const f=T.sur[k];if(f)try{f(...a)}catch(e){console.error(e)}};
const cle=async()=>pub||(pub=await crypto.subtle.importKey('jwk',PUB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']));
const signe=async s=>u8(await crypto.subtle.sign(ALG,priv,enc.encode(s)));
const vrai=async(s,b)=>{try{return typeof b==='string'&&b.length<120&&await crypto.subtle.verify(ALG,await cle(),de8(b),enc.encode(s))}catch(e){return false}};
const env=o=>Net.canal(SUJ,o);
T.devientChef=async d=>{try{const k=await crypto.subtle.importKey('jwk',{...PUB,d},{name:'ECDSA',namedCurve:'P-256'},false,['sign']);priv=k;const s=await signe('essai');if(!await vrai('essai',s)){priv=null;return false}return true}catch(e){priv=null;return false}};
async function range(m,vieux){ // vérifie puis ajoute un message
 if(!m||typeof m!=='object'||!/^[a-z0-9]{8,24}$/.test(m.i)||vus.has(m.i)||efface.has(m.i))return;vus.add(m.i);
 const brut=net(m.t,160),d=+m.d||0,o={i:m.i,u:net(m.u,24),n:masque(net(m.n,12))||'…',h:net(m.h,10),t:brut,d,s:undefined};
 if(m.s){if(await vrai(m.i+'|'+brut+'|'+d,m.s))o.s=m.s;else return}
 if(!brut||efface.has(o.i)||!o.s&&(ferme||T.muet(o.u)||contact(brut)))return;if(!o.s)o.t=masque(brut);
 const t=Date.now();if(o.d>t+60000||!vieux&&t-o.d>120000){if(o.s)return;o.d=t}if(t-o.d>6*36e5)return;
 liste.push(o);liste.sort((a,b)=>a.d-b.d);while(liste.length>80)liste.shift();dis('message',o,vieux)}
async function acte(a){if(!a||typeof a.o!=='string'||a.o.length>200||actes.has(a.o)||!await vrai('acte|'+a.o,a.s))return;let o;try{o=JSON.parse(a.o)}catch(e){return}if(Date.now()-o.d>864e5||o.d>Date.now()+6e5)return;actes.set(a.o,a);
 if(o.k==='del'){efface.add(o.i);const j=liste.findIndex(x=>x.i===o.i);if(j>=0)liste.splice(j,1)}
 else if(o.k==='muet'){muets.set(o.u,o.d+864e5);for(let j=liste.length;j--;)if(liste[j].u===o.u&&!liste[j].s)liste.splice(j,1)}
 else if(o.k==='ferme'&&o.d>fermeD){fermeD=o.d;ferme=!!o.v}
 dis('refait')}
T.ordre=async o=>{if(!priv)return;const s=JSON.stringify({...o,d:Date.now()}),a={o:s,s:await signe('acte|'+s)};await acte(a);env({k:'a',a})};
T.envoie=async(t,qui)=>{t=net(t,160);if(!t)return'';if(!Net.connecte)return'Pas encore connecté, réessaie dans un instant.';
 if(!priv){if(ferme)return'Le tchat est fermé pour le moment.';if(T.muet(qui.u))return'Tu ne peux plus écrire pour le moment.';if(contact(t))return'Pas de lien, de numéro ni de réseau social ici.';
  const n=Date.now(),l=(debit.get('moi')||[]).filter(x=>n-x<12000);if(l.length>=4||l.length&&n-l[l.length-1]<900)return'Doucement ! Attends quelques secondes.';l.push(n);debit.set('moi',l)}
 const m={i:Math.random().toString(36).slice(2,10).padEnd(8,'0')+Date.now().toString(36),u:qui.u,n:qui.n,h:qui.h,t,d:Date.now()};if(priv)m.s=await signe(m.i+'|'+t+'|'+m.d);env({k:'m',...m});await range(m);return''};
T.recoit=(de,o)=>{const t=Date.now();if(la.size<600||la.has(de))la.set(de,t);const l=(debit.get(de)||[]).filter(x=>t-x<10000);if(o.k==='q'){la.delete(de);dis('nombre');return}
 if(l.length>=(o.k==='a'?40:9))return;l.push(t);debit.set(de,l);if(debit.size>800)debit.clear();
 if(o.k==='m')range(o);else if(o.k==='a')acte(o.a);
 else if(o.k==='h'){const a=t;if(liste.length||actes.size)setTimeout(()=>{if(vuH<a)env({k:'H',l:liste.slice(-25),a:[...actes.values()].slice(-20)})},150+Math.random()*1300)}
 else if(o.k==='H'){vuH=t;if(t-demande<9000){(async()=>{for(const a of(Array.isArray(o.a)?o.a:[]).slice(0,20))await acte(a);for(const m of(Array.isArray(o.l)?o.l:[]).slice(0,25))await range(m,true)})()}}
 dis('nombre')};
T.demarre=()=>{if(!crypto.subtle)return;Net.ouvreCanal(SUJ,T.recoit,()=>{demande=Date.now();env({k:'h'})});setInterval(()=>{env({k:'p'});dis('nombre')},30000);addEventListener('pagehide',()=>env({k:'q'}))};
window.Tchat=T;
})();
