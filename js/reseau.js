// Jeu en ligne sans serveur à nous : deux relais MQTT publics en même temps (si l'un tombe, l'autre suffit).
// Tout ce qui passe dans un salon est chiffré avec le code du salon.
(function(){
const RELAIS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],RAC='bandedugrec26v1/';
const enc=new TextEncoder(),dec=new TextDecoder();
const colle=(...l)=>{const n=new Uint8Array(l.reduce((a,b)=>a+b.length,0));let i=0;for(const a of l){n.set(a,i);i+=a.length}return n};
const chaine=s=>{const b=enc.encode(s);return colle([b.length>>8,b.length&255],b)};
const paquet=(t,...c)=>{const b=colle(...c),l=[];let n=b.length;do{let o=n%128;n=n/128|0;l.push(n?o|128:o)}while(n);return colle([t],l,b)};
class Relais{
 constructor(url,recoit,change){this.url=url;this.recoit=recoit;this.change=change;this.abos=new Set();this.pret=false;this.att=1000;this.ouvre()}
 ouvre(){clearTimeout(this.rt);this.buf=new Uint8Array(0);let w;try{w=this.w=new WebSocket(this.url,'mqtt')}catch(e){return this.perdu()}
  w.binaryType='arraybuffer';this.garde=setTimeout(()=>{if(!this.pret)w.close()},9000);
  w.onopen=()=>w.send(paquet(16,chaine('MQTT'),[4,2,0,45],chaine('bdg'+Math.random().toString(36).slice(2,14))));
  w.onmessage=e=>{if(w!==this.w)return;this.buf=colle(this.buf,new Uint8Array(e.data));this.lit()};
  w.onclose=()=>{if(w===this.w)this.perdu()};w.onerror=()=>{}}
 perdu(){clearTimeout(this.garde);clearInterval(this.ping);const a=this.pret;this.pret=false;this.w=null;if(a)this.change();this.rt=setTimeout(()=>this.ouvre(),this.att);this.att=Math.min(15000,this.att*1.7)}
 reveille(){if(!this.w){this.att=1000;this.ouvre()}else if(this.pret&&Date.now()-this.vu>50000){const w=this.w;this.w=null;try{w.close()}catch(e){}this.pret=false;this.ouvre()}}
 lit(){for(;;){const b=this.buf;if(b.length<2)return;let n=0,m=1,i=1,o;do{if(i>=b.length)return;o=b[i++];n+=(o&127)*m;m*=128}while(o&128);if(b.length<i+n)return;
   const t=b[0]>>4,c=b.subarray(i,i+n);this.buf=b.slice(i+n);this.vu=Date.now();
   if(t===2){if(c[1]){this.w.close();return}this.pret=true;this.att=1000;clearTimeout(this.garde);for(const a of this.abos)this.sub(a);this.ping=setInterval(()=>this.env(new Uint8Array([192,0])),20000);this.change()}
   else if(t===3){const l=c[0]<<8|c[1];if(c.length<20000)this.recoit(dec.decode(c.subarray(2,2+l)),c.slice(2+l+((b[0]>>1&3)?2:0)))}}}
 env(p){if(this.w&&this.w.readyState===1)this.w.send(p)}
 sub(s){this.env(paquet(130,[0,1+(Math.random()*200|0)],chaine(s),[0]))}
 abonne(s){this.abos.add(s);if(this.pret)this.sub(s)}
 quitte(s){this.abos.delete(s);if(this.pret)this.env(paquet(162,[0,7],chaine(s)))}
 publie(s,d,retenu){if(!this.pret)return false;this.env(paquet(retenu?49:48,chaine(s),d));return true} // retenu : le relais garde le dernier message du sujet
}
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>(b%36).toString(36)).join('')+Date.now().toString(36).slice(-4);
// même joueur après une recharge de la page (mais pas dans un onglet dupliqué)
let garde0=null;try{garde0=sessionStorage.getItem('bdg_id');sessionStorage.removeItem('bdg_id')}catch(e){}
const vusIv=new Set();
let relais=null,cle=null,sujet=null,seq=Date.now(),etat={},pairs=new Map(),prevu=0,dernier=0,bat=0,envoi=Promise.resolve(),recu=Promise.resolve(),salonsVus=new Map(),gen=0;
const canaux=new Map(),vusZ=new Set();let enLigne=false;
const N={moi:/^[a-z0-9]{6,16}$/.test(garde0||'')?garde0:id(),code:null,sur:{},get pairs(){return pairs},get etat(){return etat},
 get connecte(){return !!relais&&relais.some(r=>r.pret)},
 demarre(){if(relais){relais.forEach(r=>r.reveille());return}relais=RELAIS.map((u,i)=>new Relais(u,(s,b)=>arrive(s,b,i),()=>{dis('relais',i,!!(relais&&relais[i]&&relais[i].pret));dis('lien');if(N.code)N.publie({});if(N.connecte&&!enLigne)canaux.forEach(c=>setTimeout(c.pret,500));enLigne=N.connecte}))},
 ouvreCanal(s,recoit,pret){canaux.set(s,{recoit,pret});N.demarre();relais.forEach(r=>r.abonne(RAC+s+'+'));if(N.connecte)pret()},
 canal(s,o){if(!relais)return;const b=enc.encode(JSON.stringify({...o,z:++seq}));if(b.length<14000)relais.forEach(r=>r.publie(RAC+s+N.moi,b))},
 // classement mondial (js/monde-scores.js) : petits messages gardés par les relais, sujet = RAC+'w/'+s
 get prets(){return relais?relais.map(r=>r.pret):[]},
 suisMonde(f){N.demarre();relais.forEach(r=>r.abonne(RAC+'w/'+f))},
 laisseMonde(f){if(relais)relais.forEach(r=>r.quitte(RAC+'w/'+f))},
 retient(s,d,i){return !!(relais&&relais[i]&&d.length<14000&&relais[i].publie(RAC+'w/'+s,d,true))},
 nouveauCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ';return Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>A[b%23]).join('')},
 async rejoindre(code,debut){N.demarre();N.partir();const g=++gen;const h=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('bande-du-grec/'+code)));if(g!==gen)return;
  cle=await crypto.subtle.importKey('raw',h.slice(0,16),'AES-GCM',false,['encrypt','decrypt']);sujet=RAC+'s/'+Array.from(h.slice(16,28),b=>b.toString(16).padStart(2,'0')).join('')+'/';
  N.code=code;pairs=new Map();etat={...debut};relais.forEach(r=>r.abonne(sujet+'+'));N.publie({});clearInterval(bat);bat=setInterval(()=>{menage();N.publie({},true)},2500)},
 partir(){if(!N.code)return;const s=sujet;envoie('x',0);clearInterval(bat);clearTimeout(prevu);prevu=0;N.code=null;pairs=new Map();const l=relais;setTimeout(()=>{if(sujet!==s||!N.code)l.forEach(r=>r.quitte(s+'+'))},400)},
 publie(p,batt){Object.assign(etat,p);if(!N.code)return;const d=Date.now()-dernier;if(prevu)return;prevu=setTimeout(()=>{prevu=0;dernier=Date.now();envoie('e',etat)},batt?0:Math.max(0,125-d))},
 evt(t,d){if(N.code)envoie('m',{t,d})},
 ecouteSalons(o){N.demarre();relais.forEach(r=>o?r.abonne(RAC+'l/+'):r.quitte(RAC+'l/+'));if(!o)salonsVus.clear()},
 annonce(d){if(N.code&&relais){const b=enc.encode(JSON.stringify({...d,code:N.code}));relais.forEach(r=>r.publie(RAC+'l/'+N.code,b))}},
 get salons(){const t=Date.now();return[...salonsVus.values()].filter(s=>t-s.vu<13000)}};
const dis=(k,...a)=>{const f=N.sur[k];if(f)try{f(...a)}catch(e){console.error(e)}};
function envoie(t,d){const s=sujet,k=cle,m=enc.encode(JSON.stringify({q:++seq,t,d}));if(m.length>14000)return;
 envoi=envoi.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,m)),b=colle(iv,c);relais.forEach(r=>r.publie(s+N.moi,b))}).catch(()=>{})}
function arrive(s,b,i){
 if(s.startsWith(RAC+'w/')){dis('monde',s.slice(RAC.length+2),b,i);return}
 if(s.startsWith(RAC+'l/')){try{const d=JSON.parse(dec.decode(b)),c=s.slice(RAC.length+2);if(/^[A-Z]{5}$/.test(c)){if(d.fin)salonsVus.delete(c);else salonsVus.set(c,{code:c,chef:String(d.chef||'').slice(0,14),h:String(d.h||''),n:+d.n||1,jeu:String(d.jeu||''),vu:Date.now()});dis('salons')}}catch(e){}return}
 for(const[c,f]of canaux)if(s.startsWith(RAC+c)){const de=s.slice(RAC.length+c.length);if(de===N.moi||!/^[a-z0-9]{6,16}$/.test(de))return;try{const o=JSON.parse(dec.decode(b)),z=de+o.z;if(vusZ.has(z))return;vusZ.add(z);if(vusZ.size>1500)vusZ.delete(vusZ.values().next().value);f.recoit(de,o)}catch(e){}return}
 if(!N.code||!s.startsWith(sujet))return;const de=s.slice(sujet.length),k=cle,g=gen;if(de===N.moi||!/^[a-z0-9]{6,16}$/.test(de))return;
 const iv0=String.fromCharCode(...b.subarray(0,12));if(vusIv.has(iv0))return;vusIv.add(iv0);if(vusIv.size>1500)vusIv.delete(vusIv.values().next().value);
 recu=recu.then(async()=>{let m;try{m=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))))}catch(e){return}
  if(g!==gen||!N.code)return;let p=pairs.get(de);
  if(m.t==='x'){if(p){pairs.delete(de);dis('pairs');dis('parti',de,p.etat)}return}
  if(!p){if(pairs.size>11)return;p={etat:{},q:0,vus:new Set()};pairs.set(de,p);N.publie({})}
  p.vu=Date.now();
  if(m.t==='e'){if(m.q<=p.q||!m.d||typeof m.d!=='object')return;p.q=m.q;const neuf=!p.etat.n;p.etat=m.d;dis('pairs',neuf?de:null)}
  else if(m.t==='m'){if(p.vus.has(m.q))return;p.vus.add(m.q);if(p.vus.size>300)p.vus.delete(p.vus.values().next().value);dis('evt',m.d.t,m.d.d,de)}})}
function menage(){const t=Date.now();for(const[k,p]of pairs)if(t-p.vu>20000){pairs.delete(k);dis('pairs');dis('parti',k,p.etat)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&relais){relais.forEach(r=>r.reveille());if(N.code)N.publie({})}});
addEventListener('pagehide',()=>{try{sessionStorage.setItem('bdg_id',N.moi)}catch(e){}if(N.code)try{envoie('x',0)}catch(e){}});
addEventListener('pageshow',()=>{try{sessionStorage.removeItem('bdg_id')}catch(e){}if(relais){relais.forEach(r=>r.reveille());if(N.code)N.publie({})}});
addEventListener('online',()=>{if(relais)relais.forEach(r=>r.reveille())});
N._relais=()=>relais;window.Net=N;
})();
