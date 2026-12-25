// Choc des Potes : choix du héros, déroulement du combat, affichage et jeu en ligne. Les règles sont dans choc_combat.js.
import {borne} from './outils.js';
import {MoteurPixel} from './pixel.js';
import {Commandes} from './commandes.js';
import {DT,VIES,TERRAINS,Arene,combattant,vide} from './choc_combat.js';
import {HEROS,IDS,CLES,TIRS} from './choc_heros.js';
import {Bot} from './choc_bots.js';
import {decor} from './choc_fonds.js';
import {portrait} from './choc_sprites.js';
import {Vue,CJ} from './choc_vue.js';
const BOTS=['Biscotte','Pastèque','Moustache','Tartine','Gribouille','Cornichon','Chaussette','Raclette'],TEINTES=['#2fb5a0','#e0689b','#d9a52e'],BOUTS=['saut','frappe','spe','garde','prise','fort'],nf=Number.isFinite;
const CSS=`.choc-mot{position:absolute;left:0;top:0;font:900 22px/1 Impact,"Arial Black","Roboto Condensed",sans-serif;-webkit-text-stroke:6px #111;paint-order:stroke fill;white-space:nowrap}
.choc-temps{position:absolute;left:50%;top:8px;transform:translateX(-50%);font:900 34px/1 Impact,"Arial Black",sans-serif;-webkit-text-stroke:7px #111;paint-order:stroke fill}.choc-temps.vite{color:#ff8f87}
.choc-bas{position:absolute;left:0;right:0;bottom:max(8px,env(safe-area-inset-bottom));display:flex;justify-content:center;gap:clamp(5px,1.4vw,18px);padding:0 8px}
.choc-j{position:relative;display:flex;align-items:center;gap:6px;min-width:0;height:74px;width:clamp(80px,17vw,200px);background:linear-gradient(#16283fe8,#0b1626f0);border:4px solid #111;border-radius:16px;box-shadow:inset 0 0 0 3px var(--c);padding:4px 8px}
.choc-j img,.choc-h img,.choc-dehors img{image-rendering:pixelated}.choc-j img{height:58px;width:auto;max-width:56px;object-fit:contain;flex:none}.choc-j div{min-width:0;flex:1}.choc-j b{display:block;font:900 36px/1 Impact,"Arial Black",sans-serif;-webkit-text-stroke:6px #111;paint-order:stroke fill}.choc-j b.saute{animation:chocs .22s}.choc-j span{display:block;font-size:13px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.choc-j i{position:absolute;right:9px;top:-9px;display:flex;gap:3px}.choc-j i u{width:15px;height:15px;border-radius:50%;background:var(--c);border:3px solid #111}.choc-j.out{opacity:.45;filter:grayscale(1)}
@keyframes chocs{40%{transform:translate(2px,-3px) scale(1.28) rotate(-4deg)}}
.choc-hautbas .choc-bas{bottom:auto;top:46px}.choc-hautbas .choc-j{height:52px;width:clamp(76px,15vw,140px)}.choc-hautbas .choc-j b{font-size:25px}.choc-hautbas .choc-j span{font-size:11px}.choc-hautbas .choc-j img{height:36px;max-width:32px}.choc-hautbas .fil3d{top:108px}@media(max-height:480px){.choc-hautbas .choc-bas{top:40px}.choc-hautbas .choc-j{height:44px;width:112px}.choc-hautbas .choc-j b{font-size:21px}.choc-temps{font-size:26px}}@media(max-width:520px){.choc-hautbas .choc-j{padding:3px 5px;gap:3px;width:23vw}.choc-hautbas .choc-j b{font-size:21px;-webkit-text-stroke-width:5px}.choc-hautbas .choc-j img{height:30px;max-width:24px}.choc-hautbas .choc-bas{gap:4px}.choc-j i u{width:12px;height:12px;border-width:2px}}
.choc-aide{position:absolute;left:50%;top:56px;transform:translateX(-50%);background:#0b1626e0;border:3px solid #111;border-radius:16px;padding:8px 16px;font-size:15px;line-height:1.5;text-align:center;width:max-content;max-width:92vw;transition:opacity .5s}.choc-aide b{color:#ffd21f}.choc-hautbas .choc-aide{top:112px;font-size:13px}
.choc-dehors{position:absolute;left:0;top:0;width:40px;height:40px;border-radius:50%;border:4px solid #111;background:var(--c);display:grid;place-items:center;font:900 15px Impact,"Arial Black",sans-serif;color:#111;overflow:hidden}.choc-dehors img{height:32px}
.choc-choix{position:absolute;right:max(14px,env(safe-area-inset-right));top:10px;bottom:max(10px,env(safe-area-inset-bottom));width:min(560px,56vw);display:flex;flex-direction:column;justify-content:center;gap:10px;pointer-events:auto}.choc-choix h2{font:900 clamp(24px,4.6vmin,42px)/1 Impact,"Arial Black",sans-serif;-webkit-text-stroke:7px #111;paint-order:stroke fill;color:#ffd21f;margin:0;text-align:center}
.choc-gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(68px,1fr));gap:8px}.choc-h{position:relative;border:4px solid #111;border-radius:16px;background:linear-gradient(#2a4a72,#13263f);height:clamp(66px,14vh,96px);padding:4px;cursor:pointer;display:grid;place-items:center;overflow:hidden}.choc-h img{height:100%;min-height:0;max-width:100%;object-fit:contain}.choc-h.on{background:linear-gradient(#ffe25a,#f0a21a);transform:scale(1.07);z-index:1;box-shadow:0 0 0 3px #fff}
.choc-f{background:#0b1626e6;border:4px solid #111;border-radius:18px;padding:10px 14px;font-size:15px;line-height:1.35}.choc-f h3{font:900 28px/1 Impact,"Arial Black",sans-serif;margin:0 0 2px}.choc-f p{margin:0 0 6px}.choc-st{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;align-items:center;margin-bottom:7px}.choc-st s{display:flex;gap:4px;text-decoration:none}.choc-st s u{height:11px;flex:1;border-radius:6px;background:#ffffff26}.choc-st s u.on{background:var(--c)}.choc-sp{display:grid;grid-template-columns:1fr 1fr;gap:2px 12px;font-size:14px}.choc-sp b{color:#ffd21f}
.choc-go{border:4px solid #111;border-radius:16px;background:linear-gradient(#ff5a4a,#e2231a 45%,#b5140d);box-shadow:0 5px 0 #111,inset 0 3px 0 #ffffff50;color:#fff;font:900 26px/1 Impact,"Arial Black",sans-serif;padding:13px;min-height:54px;cursor:pointer}.choc-go:disabled{background:#35506f;cursor:default}
@media(orientation:portrait){.choc-choix{left:8px;right:8px;width:auto;top:auto;justify-content:flex-end;gap:8px}.choc-gr{grid-template-columns:repeat(7,1fr);gap:4px}.choc-h{height:58px;padding:2px;border-width:3px;border-radius:12px}}
@media(max-height:480px){.choc-choix{gap:6px;top:5px;bottom:5px}.choc-choix h2{font-size:20px}.choc-gr{grid-template-columns:repeat(7,1fr);gap:5px}.choc-h{height:54px;border-width:3px}.choc-f{padding:6px 12px;font-size:12px}.choc-f h3{font-size:20px;display:inline-block;margin-right:8px}.choc-f p{display:inline}.choc-sp{font-size:12px}.choc-st{grid-template-columns:auto 1fr auto 1fr auto 1fr;margin:4px 0}.choc-st s u{height:8px}.choc-go{font-size:20px;padding:7px;min-height:42px}}
@media(prefers-reduced-motion:reduce){.choc-j b.saute{animation:none}}`;
const h=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;for(const x of k)if(x!==null&&x!==undefined)e.append(x);return e},image=(n,g)=>{const i=new Image();i.src=portrait(n,g);i.alt='';return i};
export function cree(R){
 if(!document.getElementById('css-choc')){const s=document.createElement('style');s.id='css-choc';s.textContent=CSS;document.head.append(s)}
 const DUREE=[90,180,300][Number.isInteger(R.opt.dur)?borne(R.opt.dur,0,2):1];
 const TAG=R.rnd()*1e9|0,te=borne(R.opt.carte|0,0,2),niv=borne(R.opt.niv??1,0,3),M=new MoteurPixel(R);
 const cmd=new Commandes(R.zone,{boutons:[{id:'saut',nom:'SAUT',touches:['Space','KeyN'],pad:[0,3],tactile:{d:26,b:116,t:74}},{id:'frappe',nom:'FRAPPE',touches:['KeyJ','KeyX'],souris:0,pad:[2],tactile:{d:18,b:22,t:86,gros:1}},{id:'spe',nom:'SPÉCIAL',touches:['KeyK','KeyC'],souris:2,pad:[1],tactile:{d:112,b:16,t:74}},{id:'garde',nom:'GARDE',touches:['KeyL','KeyV','ShiftLeft','ShiftRight'],pad:[5,7],tactile:{d:110,b:98,t:62}},{id:'prise',nom:'PRISE',touches:['KeyU','KeyB'],pad:[4],tactile:{d:194,b:16,t:56}},{id:'fort',nom:'FORT',touches:['KeyI','KeyG'],pad:[6],tactile:{d:180,b:82,t:56}}]});
 const sur={},A=new Arene({terrain:te,maitre:R.chef,sur}),D=decor(M,te,A),J=R.joueurs.slice(0,4),nb=R.bots===false?J.length:Math.max(J.length,[2,3,4][R.opt.nb??2]||4),iMoi=R.spect?-1:J.findIndex(j=>j.id===R.moi);
 let mort=false,ph='choix',tp=0,acc=0,al=0,envoi=0,no=0,fini=false,conf=0,moi=null,bots=[],der='',attente={},choix=Math.max(0,IDS.indexOf(R.mem.h||R.heros)),pret=false,eli=0;const V=new Vue(M,A,te,{moi:iMoi,cmd,decor:D,fil:surKo});V.noms=false;
 // ---------- Choix du héros ----------
 const zc=h('div','choc-choix'),titre=h('h2','','CHOISIS TON HÉROS'),gr=h('div','choc-gr'),fiche=h('div','choc-f'),go=h('button','choc-go','COMBATTRE');
 IDS.forEach((id,i)=>{const b=h('button','choc-h',image(id));b.setAttribute('aria-label',id);b.onclick=()=>{if(!pret){choisit(i);M.son('touche',.35)}};gr.append(b)});go.onclick=()=>valide();
 if(iMoi>=0){zc.append(titre,gr,fiche,go);M.hud.append(zc)}else M.hud.append(h('div','choc-aide','Les joueurs choisissent leur héros…'));cmd.tac.style.visibility='hidden';
 function choisit(i){choix=(i+IDS.length)%IDS.length;const id=IDS[choix],H=HEROS[id];[...gr.children].forEach((b,k)=>b.classList.toggle('on',k===choix));fiche.textContent='';fiche.style.setProperty('--c',H.c);const t=h('h3','',id.toUpperCase());t.style.color=H.c;const st=h('div','choc-st');['Force','Vitesse','Poids'].forEach((n,k)=>{const s=h('s','');for(let q=0;q<5;q++)s.append(h('u',q<H.note[k]?'on':''));st.append(h('span','',n),s)});const sp=h('div','choc-sp');['','→ ','↑ ','↓ '].forEach((f,k)=>sp.append(h('span','',h('b','',f+'Spécial : '),H.noms[k])));fiche.append(t,h('p','',H.titre),st,sp);
  A.c=[];const c=A.ajoute(combattant(0,id,{k:R.chapeau}));c.x=c.px=0;V.equipe();V.fini=true;V.gagnant=c;if(M.part&&tp>.1)M.part.jet(0,.9,0,{n:18,c:[H.c,H.c2],v:4,t:.5,s:.2,lum:1.5})}
 function valide(){if(pret||ph!=='choix')return;pret=true;R.mem.h=IDS[choix];R.sauve();M.son('grelots',.45);if(!R.ligne){commence(tirage());return}go.disabled=true;go.textContent='ON ATTEND LES AUTRES…';R.publie({ch:[choix,TAG]})}
 const choixDe=j=>{const c=R.etat(j.id).ch;return Array.isArray(c)&&c[1]===TAG&&IDS[c[0]]?c[0]:-1};
 /** le chef fixe la liste : numéro de héros de chaque place, les places en trop sont des bots */
 function tirage(force){const l=J.map(j=>j.id===R.moi?choix:choixDe(j)>=0?choixDe(j):Math.max(0,IDS.indexOf(j.h))),r=IDS.map((_,i)=>i).filter(i=>!l.includes(i)).sort(()=>Math.random()-.5);while(l.length<nb)l.push(r.pop()??Math.random()*7|0);return l}
 function goDe(){for(const j of J){const g=R.etat(j.id).go;if(Array.isArray(g)&&g[0]===TAG&&goOK(g[1]))return g[1]}return null}
 const goOK=l=>Array.isArray(l)&&l.length===nb&&l.every(v=>Number.isInteger(v)&&v>=0&&v<IDS.length);
 // ---------- Le combat ----------
 const temps=h('div','choc-temps'),bas=h('div','choc-bas'),aide=h('div','choc-aide');let P=[];
 function commence(l){if(ph!=='choix')return;ph='jeu';tp=0;zc.remove();M.hud.querySelectorAll('.choc-aide').forEach(e=>e.remove());cmd.tac.style.visibility='';V.vise=null;V.fini=false;V.gagnant=null;V.noms=true;A.c=[];bots=[];const noms=[...BOTS].sort(()=>Math.random()-.5),vus={};
  l.forEach((k,i)=>{const j=J[i],id=IDS[k],c=combattant(i,id,j?{id:j.id,n:j.n,k:j.k,local:j.id===R.moi&&!R.spect}:{n:R.ligne?BOTS[(TAG+i)%BOTS.length]:noms[i],bot:true,niv,local:R.chef});if(vus[id]!==undefined)c.teinte=TEINTES[vus[id]%3];vus[id]=(vus[id]??-1)+1;A.ajoute(c);prepare(c);if(c.bot)bots.push(new Bot(A,c,niv))});
  moi=A.c[iMoi]||null;V.equipe();A.T=-3.4;acc=0;M.hud.append(temps,bas,aide);P=A.c.map(c=>{const b=h('b','','0%'),v=h('i',''),e=h('div','choc-j',image(c.h,1),h('div','',b,h('span','',c.n)),v);e.style.setProperty('--c',CJ[c.i]);bas.append(e);return{c,e,b,v,p:-1,k:-1}});aides();cadre()}
 function prepare(c){Object.assign(c,{nx:c.x,ny:c.y,nvx:0,nvy:0,erx:0,ery:0,age:0,pend:0,solN:c.sol,tM:0})}
 function aides(){const n=x=>h('b','',cmd.nom(x)),l=(...k)=>h('div','',...k);aide.textContent='';if(!moi){aide.append('Tu regardes ce combat');return}aide.append(l(cmd.source==='tactile'?'Glisse à gauche':cmd.source==='manette'?'Stick':Clavier.depl+' ou flèches',' : bouger. ',n('saut'),' : sauter, deux fois en l\'air'),l(n('frappe'),' : frapper. ',n('spe'),' : coup spécial (avec une direction)'),l(n('garde'),' : bouclier. ',n('prise'),' : attraper et lancer'))}
 function cadre(){const t=cmd.source==='tactile';M.hud.classList.toggle('choc-hautbas',t);const g=ph==='choix';V.basPx=g?0:t?(M.h>M.w?170:0):84;V.hautPx=g?0:t?(M.h>M.w?98:14):40}
 cmd.surSource=()=>{cadre();if(ph==='jeu')aides()};
 function surKo(e){const c=e.c,a=e.par>=0?A.c[e.par]:null;c.tM=A.T;if(ph==='jeu')M.fil(a?a.n+' éjecte '+c.n:c.n+' tombe tout seul');if(ph==='jeu'&&e.fini&&A.vivants().length>1){M.annonce(c===moi?'ÉLIMINÉ !':c.n.toUpperCase()+' EST ÉLIMINÉ',c===moi&&R.ligne?'Regarde la fin du combat':'',1.6,'#ff8f87')}if(c===moi||a===moi)points()}
 const kos=i=>A.c.reduce((s,c)=>s+(c.i===i?0:c.tueurs.filter(k=>k===i).length),0),MUL=R.ligne?1.5:[.6,1,1.4,1.8][niv];
 const total=g=>moi?Math.max(0,Math.round((kos(moi.i)*200+moi.dg*1.5+moi.vies*120+(g?500:0))*MUL)):0;
 function points(){R.score(total(false))}
 const rang=()=>[...A.c].sort((a,b)=>(a.absent?1:0)-(b.absent?1:0)||b.vies-a.vies||(a.vies<=0?b.tM-a.tM:a.pct-b.pct));
 function finit(g){if(ph!=='jeu')return;ph='fin';tp=0;V.fini=true;V.gagnant=A.c[g]||rang()[0];const w=V.gagnant;V.ralenti=0;if(w){if(w.local&&(!w.sol||w.st==='mort')){if(w.x<A.bloc.x0||w.x>A.bloc.x1||w.y<0||w.st==='mort'){w.x=w.px=0;w.y=w.py=2.5}w.vies=Math.max(1,w.vies);w.vx=w.vy=w.kx=w.ky=0;w.gel=0;A.libere(w)}w.inv=0}
  A.tirs.length=0;if(R.ligne&&R.chef)R.evt('fin',{g:w?w.i:-1});M.annonce(w===moi?'VICTOIRE !':w?w.n.toUpperCase()+' GAGNE':'ÉGALITÉ',w===moi?'Tu es le dernier debout':'',2.6,w===moi?'#ffd21f':'#ffffff');M.son(w===moi||!moi?'victoire':'cloche',.55);aide.remove()}
 function termine(){if(fini)return;fini=true;const w=V.gagnant;if(!moi){R.fin(0,w?w.n+' gagne le combat.':'Fin du combat.');return}const g=w===moi,l=rang().filter(c=>c!==w),p=g?1:l.indexOf(moi)+2,k=kos(moi.i);R.fin(total(g),(g?'Tu gagnes le combat':'Tu finis '+p+'e sur '+A.c.length)+(k?' avec '+k+' éjection'+(k>1?'s':'')+' !':'.'),{gagne:g,bot:R.ligne?null:niv})}
 // ---------- En ligne : celui qui frappe décide, celui qui reçoit applique ----------
 if(R.ligne){
  sur.annonce=(c,v,q)=>{if(v.st==='mort'||v.st==='renait'||v.inv>0||v.invE||v.invC||v.vies<=0||v.pend>30&&!q.pince&&!q.trav)return'r';if(q.prise&&['tenu','bord','couche','touche'].includes(v.st))return'r';const id=(c.i+1)*10000+(++no%9999),r=x=>Math.round(x*100)/100,gard=v.st==='bou'&&!q.trav;R.evt('tch',{v:v.i,c:c.i,id,h:[r(q.dg),r(q.ang),r(q.b),r(q.g),r(q.x),r(q.y),q.trav?1:0,q.prise?1:0,q.pince?1:0,q.ral|0,q.gros?1:0],f:q.fx||''});A.predit(v,q,id);if(!gard)c.dg+=q.dg;return gard?'g':'t'};
  sur.tir=p=>R.evt('tir',{p:[p.f,p.ty,+p.x.toFixed(2),+p.y.toFixed(2),+p.vx.toFixed(2),+p.vy.toFixed(2),+(p.ch||0).toFixed(2),p.id]});sur.boum=p=>R.evt('bm',{i:p.id,x:+p.x.toFixed(2),y:+p.y.toFixed(2),f:p.f});
  sur.objet=o=>R.evt('obj',{i:o.id,k:o.k,x:o.x});sur.donne=(i,c)=>R.evt('don',{i,c});sur.demande=(i,c)=>R.evt('dem',{i,c})}
 function flux(dt){envoi+=dt;const l=A.c.filter(c=>c.local&&!c.absent);if(!l.length)return;const k=l.map(c=>c.st+c.na).join(),min=J.length>2?.13:.085;if(envoi>=min||k!==der&&envoi>=.05){envoi=0;der=k;R.flux({t:+A.T.toFixed(2),m:R.chef?1:0,c:l.map(c=>A.paquet(c))})}}
 function reprise(){if(!R.ligne||ph!=='jeu'||!R.chef)return;if(!A.maitre){A.maitre=true;A.idO+=1000;A.proch=A.T+6}for(const c of A.c)if(c.bot&&!c.local)A.adopte(c)}
 // ---------- Chaque image ----------
 let e0=vide(),axe=0;
 function lit(dt){const e=cmd.lis(dt);e0.x=e.x;e0.y=e.y;for(const k of BOUTS){e0.t[k]=e.t[k];if(e.p[k])attente[k]=true}return e}
 function pas1(){const E={};if(moi){E[moi.i]={x:e0.x,y:e0.y,t:{...e0.t},p:attente};attente={}}if(ph==='fin'){for(const k in E)E[k]=vide()}else for(const b of bots)if(b.c.local)E[b.c.i]=b.entree();const T=A.T;A.pas(E);for(const s of[-3,-2,-1])if(T<s&&A.T>=s){M.annonce(String(-s),'',.6);M.son('cloche',.3,null,1.1)}if(T<0&&A.T>=0){M.annonce('BASTON !','',.7,'#ff5a4a');M.son('gros',.5)}const ev=A.ev;A.ev=[];for(const q of ev)V.joue(q)}
 function maj(dt){if(mort)return;tp+=dt;const e=lit(dt);
  if(ph==='choix'){attente={};if(iMoi>=0){if(A.c.length===0)choisit(choix);const x=e.x>.5?1:e.x<-.5?-1:0,y=e.y>.5?-1:e.y<-.5?1:0;if((x||y)&&!axe&&!pret){choisit(choix+(x||y*(gr.children[0].offsetWidth*7<gr.clientWidth?7:4)));M.son('touche',.3)}axe=x||y;if((e.p.saut||e.p.frappe)&&tp>.4)valide();if(R.ligne&&!pret){go.textContent='COMBATTRE ('+Math.max(0,Math.ceil(15-tp))+')';if(tp>15)valide()}}
   if(ph!=='choix')return;const pt=M.h>M.w;V.vise=pt?{x:0,y:-1.75,h:8.8}:{x:3,y:1.1,h:5};
   if(R.ligne){const g=goDe();if(g){commence(g);return}if(R.chef&&(pret||iMoi<0)&&(J.every(j=>!R.present(j.id)||j.id===R.moi||choixDe(j)>=0)||tp>19)){const l=tirage();R.publie({go:[TAG,l]});R.evt('go',{g:[TAG,l]});commence(l)}}
   al=1;return}
  reprise();const lent=!R.ligne&&V.ralenti>0?.28:1;if(V.ralenti>0)V.ralenti=Math.max(0,V.ralenti-dt*1.1);acc=Math.min(acc+dt*lent,.1);while(acc>=DT){acc-=DT;pas1()}al=acc/DT;
  if(R.ligne)flux(dt);
  if(ph==='jeu'){const v=A.vivants(),out=moi&&moi.vies<=0;if(!R.ligne){if(v.length<=1||out||A.T>=DUREE){conf+=dt;if(conf>(V.zoom?1.2:.7)||A.T>=DUREE)finit(out&&v.length>1?-1:v.length===1?v[0].i:rang()[0].i)}}
   else if(v.length<=1||A.T>=DUREE||v.every(c=>c.bot)){conf+=dt;if(conf>(R.chef?.8:3.5))finit(v.length===1?v[0].i:rang()[0].i)}else conf=0;
   if((eli+=dt)>1){eli=0;points()}aide.style.opacity=A.T>7?0:1}
  else if(tp>3)termine();tableau()}
 function tableau(){const r=Math.max(0,Math.ceil(DUREE-Math.max(0,A.T))),x=Math.floor(r/60)+':'+String(r%60).padStart(2,'0');if(temps.textContent!==x){temps.textContent=x;temps.classList.toggle('vite',r<=30)}
  for(const q of P){const c=q.c,p=Math.round(c.pct);if(p!==q.p){if(p>q.p&&q.p>=0){q.b.classList.remove('saute');void q.b.offsetWidth;q.b.classList.add('saute')}q.p=p;q.b.textContent=p+'%';const k=Math.min(1,p/150);q.b.style.color=k<.02?'#fff':`rgb(255,${Math.round(255-k*200)},${Math.round(190*(1-k*1.6)<0?20:190*(1-k*1.6)+20)})`}const v=c.absent?0:c.vies;if(v!==q.k){q.k=v;q.v.textContent='';for(let i=0;i<v;i++)q.v.append(h('u',''));q.e.classList.toggle('out',v<=0)}}}
 // repère d'un combattant sorti du cadre
 const bulles=[];const p3={x:0,y:0};function dehors(){for(const c of A.c){let b=bulles[c.i];const s=ph==='jeu'&&c.vies>0&&!c.absent&&c.st!=='mort'&&c.st!=='renait'?M.ecran({x:c.x,y:c.y+.9}):null,o=s&&(s.x<-8||s.x>M.w+8||s.y<-8||s.y>M.h+8);if(o&&!b){b=bulles[c.i]=h('div','choc-dehors',image(c.h,1));b.style.setProperty('--c',CJ[c.i]);M.hud.append(b)}if(b){b.style.display=o?'':'none';if(o)b.style.transform=`translate(${borne(s.x-20,6,M.w-46)|0}px,${borne(s.y-20,6,M.h-46)|0}px)`}}}
 function dessine(dt){if(mort)return;cadre();const d=dt*(ph==='jeu'&&!R.ligne&&V.ralenti>0?.28:1);D.maj(d,al);V.maj(d,al,dt>0);dehors();M.rend(dt)}
 // ---------- Messages reçus : tout est vérifié ----------
 const tient=(c,de)=>c&&!c.local&&(c.id===de||c.bot&&!R.chef),B=(v,a,b)=>nf(v)?borne(v,a,b):a;
 function recoit(t,d,de){if(mort||!d||!J.some(j=>j.id===de))return;
  if(t==='go'){if(ph==='choix'&&Array.isArray(d.g)&&d.g[0]===TAG&&goOK(d.g[1]))commence(d.g[1]);return}
  if(ph==='choix')return;
  if(t==='f'){if(!Array.isArray(d.c)||d.c.length>4)return;for(const a of d.c){if(!Array.isArray(a)||a.length!==20||!a.every(nf))continue;const c=A.c[a[0]];if(tient(c,de))A.applique(c,a)}if(d.m===1&&!R.chef&&nf(d.t)&&d.t>-5&&d.t<DUREE+30){const q=d.t+.06-A.T;A.T+=Math.abs(q)>1?q:q*.08}return}
  if(t==='tch'){const v=A.c[d.v],c=A.c[d.c];if(!v||!v.local||!c||c===v||!(c.id===de||c.bot)||!Array.isArray(d.h)||d.h.length!==11||!d.h.every(nf)||!Number.isInteger(d.id))return;const k=d.h,r=A.recoit(v,{de:c.i,dg:B(k[0],0,45),ang:B(k[1],-360,360),b:B(k[2],0,40),g:B(k[3],0,60),x:B(k[4],-25,25),y:B(k[5],-15,20),trav:k[6]?1:0,prise:k[7]?1:0,pince:k[8]?1:0,ral:B(k[9],0,240),gros:k[10]?1:0,fx:typeof d.f==='string'?d.f.slice(0,12):'',net:1});v.u=d.id;return r}
  if(t==='tir'){const p=d.p;if(!Array.isArray(p)||p.length!==8)return;const c=A.c[p[0]];if(!tient(c,de)||!Object.prototype.hasOwnProperty.call(TIRS,p[1])||![2,3,4,5,6].every(i=>nf(p[i]))||typeof p[7]!=='string'||p[7].length>10||A.tirs.some(q=>q.id===p[7]))return;A.ajouteTir({f:c.i,ty:p[1],x:B(p[2],-25,25),y:B(p[3],-15,20),vx:B(p[4],-40,40),vy:B(p[5],-40,40),ch:B(p[6],0,1),id:p[7]},false);return}
  if(t==='bm'){const q=A.tirs.find(q=>q.id===d.i&&!q.local);if(q&&q.D.boum&&tient(A.c[q.f],de)&&nf(d.x)&&nf(d.y)){q.x=B(d.x,-25,25);q.y=B(d.y,-15,20);A.boum(q)}return}
  if(t==='obj'){if(!R.chef&&Number.isInteger(d.i)&&Number.isInteger(d.k)&&nf(d.x))A.ajouteObjet(d.i,d.k,B(d.x,-10,10),10.5);return}
  if(t==='dem'){const o=A.objs.find(o=>o.id===d.i&&!o.mort),c=A.c[d.c];if(R.chef&&o&&c&&c.id===de&&c.vies>0){A.donne(o,c);A.objs=A.objs.filter(q=>!q.mort);sur.donne(o.id,c.i)}return}
  if(t==='don'){const o=A.objs.find(o=>o.id===d.i&&!o.mort),c=A.c[d.c];if(!R.chef&&o&&c){A.donne(o,c);A.objs=A.objs.filter(q=>!q.mort)}return}
  if(t==='fin'){if(!R.chef&&ph==='jeu'&&(A.c[d.g]||d.g===-1)&&(A.vivants().filter(c=>!c.bot).length<=1||A.vivants().length<=2||A.T>DUREE-6))finit(d.g)}}
 if(R.ligne)R.publie({ch:null,go:null});
 return{maj,dessine,recoit,pause(o){cmd.active(!o)},pairs(){reprise()},
  parti(id){const c=A.c.find(c=>c.id===id);if(c&&ph==='jeu'&&!c.absent){c.absent=true;c.tM=A.T;const q=A.c[c.prisPar];if(q&&q.st==='tient')A.libere(q);M.fil(c.n+' est parti')}reprise()},
  stop(){if(mort)return;mort=true;cmd.detruit();V.detruit();M.detruit()},essai:{A,V,M,bots,commence,tirage,get ph(){return ph},get moi(){return moi}}}}
