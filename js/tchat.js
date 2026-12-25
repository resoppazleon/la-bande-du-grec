// Tchat ouvert à tout le site. Passe par les mêmes relais publics que le jeu en ligne : rien n'est gardé sur un serveur.
(function(){
const PUB={kty:'EC',crv:'P-256',x:'SZjxUhh-5_6naM1YLIttNs_KmWhdnveFVhdQdLB4Bmk',y:'unWLtseP6Ai9yK8smi7B7X5uWYho4GBKfHcICfAVARM'},SUJ=/github\.io$/.test(location.hostname)?'g/1/':'g/essai/',ALG={name:'ECDSA',hash:'SHA-256'},enc=new TextEncoder();
const net=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').replace(/([\u0300-\u036f]{2})[\u0300-\u036f]+/g,'$1').slice(0,n).trim():'';
// ---------- Filtre : insultes masquées, liens et contacts refusés ----------
const LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','9':'g','@':'a','$':'s','!':'i'};
const PAREIL={'а':'a','е':'e','о':'o','р':'p','с':'c','у':'y','х':'x','і':'i','ѕ':'s','к':'k','м':'m','т':'t','в':'b','н':'h','п':'n','ո':'n','α':'a','ο':'o','ε':'e','ι':'i','υ':'u','ν':'v','τ':'t','ρ':'p','κ':'k','€':'e','£':'l','ø':'o','œ':'oe','æ':'ae','ß':'ss','ı':'i','ł':'l','ƒ':'f'};
const nu=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\x00-\x7f]/g,c=>PAREIL[c]||c);
const serre=s=>s.replace(/(.)\1{2,}/g,'$1$1');
const plat=s=>{s=nu(s);return serre(s.length>2?s.replace(/[01345789@$!]/g,c=>LEET[c]):s)};
const SALE=/^(conn?ard?e?s?|conn?asses?|connes?|salopp?e?s?|salaud?s?|putes?|putains?|pouff?iass?es?|petass?es?|grognass?es?|trouduc\w*|tepu|fdp|ntm|tg|pd|pedes?|tafioles?|tapettes?|shit\w*|putas?|putos?|gouines?|niqu\w*|encul(?!tur)\w*|batard?e?s?|negr[oe]s?|negres?s?es?|negrill\w*|bougnoul\w*|youpins?|bicots?|bamboulas?|nazis?|hitler|viol(s|er|eur|eurs)?|bites?|teubs?|couilles?|branleurs?|branlett\w*|sexe?s?|sexy|porno?s?|nudes?|suce(r|s|z|nt|urs?|uses?|moi|la)?|nigg\w*|fuck\w*|bitch\w*|faggots?|sluts?|whores?|suicid\w*|pedophil\w*)$/;
const NORMAL=/^succ/;
const DEUX=/(fils? de put\w*|nique ta mere|ta gueule|trou du cul|tue ?toi|va (te pendre|mourir|crever))/;
const sale1=p=>SALE.test(p)||!NORMAL.test(p)&&SALE.test(p.replace(/(.)\1+/g,'$1'));
// un mot est essayé tel quel, sans ses chiffres autour, et avec ses étoiles remplacées par des voyelles
const vilain=m=>{if(!m)return false;if(/[a-z][*#]+[a-z]/i.test(m))for(const v of'aeiouy')if(sale1(plat(m.replace(/[*#]+/g,v))))return true;
 const b=m.replace(/^[\d_*#]+|[\d!_*#]+$/g,'');return sale1(plat(m))||b!==m&&b.length>1&&sale1(plat(b))};
// deux moitiés séparées par une espace : seulement les mots qui ne se forment jamais par hasard
const COUPE=/^(conn?ard?s?|conn?asses?|salopes?|encule[rsz]?|enculees?|batards?|bougnoules?)$/;
const masque=s=>{s=String(s);const z=[],pose=(a,b)=>z.push([a,b]);let m;
 for(const r of s.matchAll(/[^\s,.;:?()«»"“”'’_+~/|<>\[\]{}=&\-]+/g))if(vilain(r[0]))pose(r.index,r.index+r[0].length);
 for(const r of s.matchAll(/[^\s,;:?!()«»"“”]+/g)){if(!/[.\-_*+~/|'’]/.test(r[0]))continue;const p=[];for(const q of r[0].matchAll(/[^.\-_*+~/|'’]+/g))p.push([q[0],r.index+q.index,r.index+q.index+q[0].length]);if(p.length<2||p.length>24)continue;
  for(let i=0;i<p.length;i++){let t=p[i][0];for(let j=i+1;j<p.length&&t.length<14;j++){t+=p[j][0];const tout=i===0&&j===p.length-1;if((tout||t.length>2&&!/['’]/.test(s.slice(p[i][1],p[j][2])))&&vilain(t))pose(p[i][1],p[j][2])}}}
 const mots=[...s.matchAll(/[a-z0-9@$!\u00c0-\uffff]+/gi)].map(r=>[r[0],r.index,r.index+r[0].length]);
 for(let i=0;i<mots.length;i++){const suite=j=>/^[\s.\-_*+~/|,]*$/.test(s.slice(mots[j-1][2],mots[j][1]));
  if(mots[i][0].length===1){let t=mots[i][0];for(let j=i+1;j<mots.length&&mots[j][0].length===1&&suite(j)&&t.length<14;j++){t+=mots[j][0];if(t.length>2&&vilain(t))pose(mots[i][1],mots[j][2])}}
  if(i+1<mots.length&&suite(i+1)){const t=mots[i][0]+mots[i+1][0],un=[mots[i][0],mots[i+1][0]].find(x=>x.length===1);if(COUPE.test(plat(t))||un&&!/[aàyoôl0-9]/i.test(un)&&/^(putes?|putains?|bites?|niquer?|negros?|connard|salope|encule)$/.test(plat(t)))pose(mots[i][1],mots[i+1][2])}}
 if(DEUX.test(plat(s).replace(/[^a-z]+/g,' ')))return'***';
 if(!z.length)return s;z.sort((a,b)=>a[0]-b[0]);let o='',k=0;for(const[a,b]of z){if(b<=k)continue;o+=(a>=k?s.slice(k,a)+'***':'');k=b}return o+s.slice(k)};
const contact=s=>{s=String(s);const n=nu(s),e=n.replace(/_/g,' ');return/(https?:|www\.|\b[a-z0-9-]{2,}\.(com|fr|net|org|gg|io|me|tv|xyz|ru|be|ch|ca|co|link|site|app|dev)\b|[^\s@]+@[^\s@]+\.|\b(point|dot) (com|net|gg)\b)/.test(n)||/\b(snap|snapchat|insta|instagram|telegram|whatsapp|discord|tiktok)\b/.test(e)||/\b(snapchat|insta|instagram|telegram|whatsapp|discord|tiktok)\b/.test(plat(e))||s.replace(/[\s.\-_/()+]/g,'').match(/\d{8,}/)!==null};
// pseudo : plus sévère que le tchat, on cherche aussi les mots cachés dans un mot plus long. Renvoie '' ou la raison du refus.
const RACINES=/connard|conard|connass|conass|salope(?!tt)|salaud|encul(?!tur)|batard|bougnoul|youpin|bamboula|negro|hitler|couille|tafiol|tapette|^shit|bullshit|gouine|pedophil|porno|fuck|nigg|bitch|whore|pouf+ias|trouduc|filsde|merde|branleur|daesh|sexy|niquet[ae]|niquel[ae]s|^nique|^jenique|^suce(?!tt?e)|sucemoi|sucema|^(con|cul|sexe|pd|tg|ss|kkk?)$|(gros|sale|petit|vieux|moi)(con|pd|cul)$|nazi$|^nazi(?![mhrka])|^viole?u?r?$|violeur|pute|bite/;
const SAINS=/disput|deput|reput|amput|imput|comput|supput|puteaux|arbit|orbit|habit|subit|cohabit|debit|exhibit|gambit|bitex|bitum|cucurbit/g;
const pseudo=n=>{n=net(n,12);if(!n)return'';const p=plat(n).replace(/[^a-z]/g,''),q=nu(n).replace(/[^a-z]/g,'');
 if(masque(n)!==n||nu(n).split(/[^a-z]+/).some(x=>/^(con|cul|sexe)$/.test(x))||[p,q,p.replace(/(.)\1+/g,'$1')].some(x=>RACINES.test(x.replace(SAINS,'')))) return'Ce pseudo contient un gros mot. Choisis-en un autre.';
 if(contact(n)||/snap|discord|tiktok|whatsapp|telegram|insta(?!ll|n|b|u)/.test(q))return'Pas de lien, de numéro ni de réseau social dans un pseudo.';
 if(/^(admin|moderat|chefdusite|support|staff|officiel)/.test(q))return'Ce pseudo est réservé. Choisis-en un autre.';return''};
// ---------- État ----------
const u8=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)},de8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let pub=null,priv=null,moi={},demande=0,vuH=0,ferme=false,fermeD=0;const vus=new Set(),liste=[],actes=new Map(),efface=new Set(),muets=new Map(),la=new Map(),debit=new Map();
const T={sur:{},liste,get chef(){return !!priv},get ferme(){return ferme},get nombre(){const t=Date.now();let n=1;for(const[k,v]of la)if(t-v<100000)n++;else la.delete(k);return n},masque,contact,pseudo,propre:net,muet:u=>(muets.get(u)||0)>Date.now()};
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
// ordres sur le classement mondial : même clé, mais un préfixe différent pour qu'un ordre du tchat ne serve jamais ailleurs
T.signe=async o=>{if(!priv)return null;const s=JSON.stringify(o);return{o:s,s:await signe('monde|'+s)}};
T.verifie=async a=>{if(!a||typeof a.o!=='string'||a.o.length>200||!await vrai('monde|'+a.o,a.s))return null;try{const o=JSON.parse(a.o);return o&&typeof o==='object'?o:null}catch(e){return null}};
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
