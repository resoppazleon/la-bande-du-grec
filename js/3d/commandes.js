// Commandes communes : clavier (AZERTY et QWERTY), souris, écran tactile et manette. Même résultat pour tous.
import {borne} from './outils.js';
const IC={manette:['A','B','X','Y','LB','RB','LT','RT','SELECT','START','L3','R3','HAUT','BAS','GAUCHE','DROITE']};
/**
 * new Commandes(zone, {regard:true|false, verrou:true (souris capturée, jeux de tir/3e personne), sens:1,
 *  boutons:[{id:'saut',nom:'SAUT',touches:['Space'],souris:null|0|1|2,pad:[0],tactile:{d:20,b:30,t:76,gros:1}|null}] })
 * tactile : d/g distance au bord droit/gauche, b/h bas/haut (px), t taille.
 * À chaque image : const e=cmd.lis(dt) => {x,y (−1..1, y=+1 avance), rx,ry (rotation du regard en radians), t:{id:tenu}, p:{id:vient d'être appuyé}, r:{id:vient d'être relâché}}
 */
export class Commandes{
 constructor(zone,o={}){this.z=zone;this.o=o;this.B=o.boutons||[];this.k=new Set();this.actif=true;this.source=matchMedia('(pointer:coarse)').matches?'tactile':'clavier';this.dx=this.dy=0;this.sou=new Set();this.doigts=new Map();this.tenu={};this.tap=new Set();this.sens=(o.sens||1)*(+localStorage.getItem('bdg_sens')||1);this.ab=[];
  const on=(c,n,f,q)=>{c.addEventListener(n,f,q);this.ab.push(()=>c.removeEventListener(n,f,q))};this.cv=zone.querySelector('.c3d')||zone;
  const libre=e=>!this.actif||/INPUT|TEXTAREA|SELECT/.test(e.target&&e.target.tagName||'');
  on(window,'keydown',e=>{if(libre(e)||e.ctrlKey||e.metaKey)return;if(document.querySelector('#voile.on'))return;if(/^(Arrow|Space|Tab)/.test(e.code))e.preventDefault();this.k.add(e.code);this.change('clavier');if(!e.repeat)for(const b of this.B)if((b.touches||[]).includes(e.code))this.tap.add(b.id)});
  on(window,'keyup',e=>this.k.delete(e.code));on(window,'blur',()=>this.vide());
  on(this.cv,'contextmenu',e=>e.preventDefault());
  on(this.cv,'pointerdown',e=>{if(!this.actif)return;const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur();if(e.pointerType==='touch'){this.tT=performance.now();this.change('tactile');this.doigt(e)}});
  // Souris : mousedown et non pointerdown, sinon le 2e bouton (tirer pendant qu'on vise) n'est jamais signalé par le navigateur.
  on(this.cv,'mousedown',e=>{if(!this.actif||performance.now()-(this.tT||-1e9)<900)return;e.preventDefault();const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur();this.change('clavier');if(o.verrou&&!this.verrouille&&!this.refus){this.prendSouris();if(document.pointerLockElement===undefined)return;this.sou.add(e.button);if(e.button===0)this.prem=true;return}this.sou.add(e.button);for(const b of this.B)if(b.souris===e.button)this.tap.add(b.id)});
  on(window,'mouseup',e=>this.sou.delete(e.button));on(window,'mousemove',e=>{if(this.sou.size)for(const[b,m]of[[0,1],[1,4],[2,2]])if(!(e.buttons&m))this.sou.delete(b)});on(window,'auxclick',e=>{if(this.verrouille)e.preventDefault()});
  on(window,'pointerup',e=>{if(e.pointerType==='touch')this.tT=performance.now();this.leve(e)});on(window,'pointercancel',e=>this.leve(e));
  on(window,'pointermove',e=>{if(e.pointerType==='touch'){this.bouge(e);return}if(!this.actif)return;const r=this.cv.getBoundingClientRect();this.sx=(e.clientX-r.left)/r.width*2-1;this.sy=-((e.clientY-r.top)/r.height*2-1);if(o.regard&&(this.verrouille||!o.verrou&&this.sou.size||this.refus&&this.sou.size)){this.dx+=borne(e.movementX||0,-180,180);this.dy+=borne(e.movementY||0,-180,180)}});
  on(window,'bdg_sens',()=>{this.sens=(o.sens||1)*(+localStorage.getItem('bdg_sens')||1)});
  on(document,'pointerlockchange',()=>{const v=this.verrouille;if(v){this.eu=true;this.nref=0}else this.sou.clear();this.invite(!v);if(this.surVerrou)this.surVerrou(v)});
  on(this.cv,'wheel',e=>{e.preventDefault();this.molette=(this.molette||0)+Math.sign(e.deltaY)},{passive:false});
  this.tac=document.createElement('div');this.tac.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:3';zone.append(this.tac);
  this.man=document.createElement('div');this.man.className='man3d';this.man.innerHTML='<i></i>';this.man.style.display='none';this.tac.append(this.man);this.el={};
  for(const b of this.B)if(b.tactile){const q=b.tactile,e=document.createElement('div');e.className='tac3d'+(q.gros?' gros':'');e.textContent=q.nom||b.nom||b.id;const t=q.t||66;e.style.width=e.style.height=t+'px';e.style[q.g!==undefined?'left':'right']='calc('+(q.g??q.d??16)+'px + env(safe-area-inset-'+(q.g!==undefined?'left':'right')+'))';e.style[q.h!==undefined?'top':'bottom']='calc('+(q.h??q.b??16)+'px + env(safe-area-inset-'+(q.h!==undefined?'top':'bottom')+'))';e.dataset.b=b.id;
   on(e,'pointerdown',v=>{if(!this.actif)return;v.preventDefault();v.stopPropagation();try{e.setPointerCapture(v.pointerId)}catch(x){}this.change('tactile');e.classList.add('app');this.tenu[b.id]=v.pointerId;this.tap.add(b.id);if(b.vise)this.doigts.set(v.pointerId,{r:'regard',x:v.clientX,y:v.clientY})});for(const n of['pointerup','pointercancel'])on(e,n,v=>{e.classList.remove('app');if(this.tenu[b.id]===v.pointerId)delete this.tenu[b.id];this.doigts.delete(v.pointerId)});this.tac.append(e);this.el[b.id]=e}
  this.inv=document.createElement('div');this.inv.className='inv3d';this.inv.textContent='Clique dans le jeu pour jouer';this.inv.style.display='none';zone.append(this.inv);
  this.montre();if(o.verrou&&this.source!=='tactile')this.invite(true)}
 get verrouille(){return document.pointerLockElement===this.cv}
 /** capture la souris, sans l'accélération de Windows si le navigateur sait le faire. Juste après Échap il refuse : on réessaie. */
 prendSouris(brut=true){const rate=()=>{if(brut)return this.prendSouris(false);this.nref=(this.nref||0)+1;if(!this.eu&&this.nref>2){this.refus=true;this.invite(false);return}if(this.nref<5)setTimeout(()=>{if(this.actif&&!this.verrouille&&this.z.isConnected&&!document.querySelector('#voile.on'))this.prendSouris(false)},450);else this.nref=0};
  try{const p=this.cv.requestPointerLock(brut?{unadjustedMovement:true}:undefined);p&&p.catch&&p.catch(rate)}catch(e){rate()}}
 lacheSouris(){if(this.verrouille)document.exitPointerLock()}
 invite(o){this.inv.style.display=o&&this.o.verrou&&this.actif&&this.source==='clavier'&&!this.verrouille&&!this.refus?'':'none'}
 change(s){if(s===this.source)return;this.source=s;this.montre();this.surSource&&this.surSource(s)}
 montre(){this.tac.style.display=this.source==='tactile'?'':'none';this.invite(true)}
 /** nom du bouton à afficher dans les aides selon ce que le joueur utilise */
 nom(id){const b=this.B.find(x=>x.id===id);if(!b)return'';if(this.source==='manette')return IC.manette[(b.pad||[0])[0]];if(this.source==='tactile')return b.tactile&&b.tactile.nom||b.nom;if(b.souris===0)return'Clic';if(b.souris===2)return'Clic droit';const c=(b.touches||[''])[0];return({Space:'Espace',ShiftLeft:'Maj',ControlLeft:'Ctrl',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→'})[c]||(window.Clavier?Clavier.nom(c):c.replace(/^(Key|Digit)/,''))}
 vide(){this.k.clear();this.sou.clear();this.tap.clear();this.tenu={};this.doigts.clear();this.man.style.display='none';this.manI=null}
 /** coupe les commandes (pause, menu, fin) */
 active(o){this.actif=o;this.vide();if(!o){this.lacheSouris()}this.invite(o)}
 doigt(e){const r=this.cv.getBoundingClientRect(),x=e.clientX-r.left,g=x<r.width*.45;try{this.cv.setPointerCapture(e.pointerId)}catch(q){}if((g||!this.o.regard)&&!this.manI&&this.o.manche!==false){this.manI={id:e.pointerId,x:e.clientX,y:e.clientY,vx:0,vy:0};this.man.style.display='';this.man.style.left=x+'px';this.man.style.top=e.clientY-r.top+'px';this.man.firstChild.style.transform=''}else this.doigts.set(e.pointerId,{r:'regard',x:e.clientX,y:e.clientY})}
 bouge(e){const m=this.manI;if(m&&m.id===e.pointerId){let x=e.clientX-m.x,y=e.clientY-m.y;const l=Math.hypot(x,y),M=52;if(l>M){x*=M/l;y*=M/l}m.vx=x/M;m.vy=y/M;this.man.firstChild.style.transform=`translate(${x}px,${y}px)`;return}const d=this.doigts.get(e.pointerId);if(d){this.dx+=(e.clientX-d.x)*2.1;this.dy+=(e.clientY-d.y)*2.1;d.x=e.clientX;d.y=e.clientY}}
 leve(e){if(this.manI&&this.manI.id===e.pointerId){this.manI=null;this.man.style.display='none'}this.doigts.delete(e.pointerId)}
 vibre(ms=60,f=.6){if(this.source==='tactile'&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}}
 lis(dt=.016){const s={x:0,y:0,rx:0,ry:0,t:{},p:{},r:{},molette:this.molette||0,sx:this.sx||0,sy:this.sy||0};this.molette=0;const K=(...l)=>l.some(q=>this.k.has(q))?1:0;if(!this.actif){this.dx=this.dy=0;this.anc={};this.tap.clear();return s}
  s.x=K('KeyD')-K('KeyA');s.y=K('KeyW')-K('KeyS');if(this.o.fleches!==false){s.x+=K('ArrowRight')-K('ArrowLeft');s.y+=K('ArrowUp')-K('ArrowDown')}if(this.manI){s.x+=this.manI.vx;s.y-=this.manI.vy}
  s.rx=-this.dx*.0023*this.sens;s.ry=-this.dy*.0023*this.sens;this.dx=this.dy=0;
  const pads=navigator.getGamepads?navigator.getGamepads():[];let gp=null;for(const q of pads)if(q&&q.connected&&q.mapping==='standard'){gp=q;break}if(!gp)for(const q of pads)if(q&&q.connected&&q.axes.length>=2){gp=q;break}this.gp=gp;const z=(v,m=.17)=>Math.abs(v)<m?0:(v-Math.sign(v)*m)/(1-m);
  if(gp){const a=gp.axes.map(v=>z(v)),bp=i=>gp.buttons[i]&&(gp.buttons[i].pressed||gp.buttons[i].value>.4);if(a.some(v=>Math.abs(v)>.25)||gp.buttons.some(b=>b.pressed))this.change('manette');s.x+=a[0]||0;s.y-=a[1]||0;if(this.o.croix!==false){s.x+=(bp(15)?1:0)-(bp(14)?1:0);s.y+=(bp(12)?1:0)-(bp(13)?1:0)}const c=v=>Math.sign(v)*v*v;s.rx-=c(a[2]||0)*3.4*dt*this.sens;s.ry-=c(a[3]||0)*2.4*dt*this.sens;this.bp=bp}else this.bp=null;
  const l=Math.hypot(s.x,s.y);if(l>1){s.x/=l;s.y/=l}
  for(const b of this.B){const h=(b.touches||[]).some(q=>this.k.has(q))||b.souris!=null&&this.sou.has(b.souris)&&!(this.prem&&b.souris===0)||this.tenu[b.id]!==undefined||!!this.bp&&(b.pad||[]).some(this.bp),q=(this.anc||{})[b.id];s.t[b.id]=!!h;s.p[b.id]=h&&!q||this.tap.has(b.id);s.r[b.id]=!h&&!!q}if(this.prem&&!this.sou.has(0))this.prem=false;this.tap.clear();this.anc=s.t;return s}
 detruit(){this.lacheSouris();for(const f of this.ab)f();this.tac.remove();this.inv.remove()}
}
