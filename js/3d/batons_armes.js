// Bagarre de Bâtons : les armes (réglages) et leurs modèles 3D. Tout est inventé pour ce jeu.
import {THREE} from './moteur.js';
import {F,assemble} from './batons_outil.js';
/**
 * type : melee (coup), proj (projectile), eclat (plusieurs), rayon, corde, mine, ciel.
 * mun munitions, cad délai entre deux coups, d dégâts, kb poussée, v vitesse, g gravité, r rayon, boum rayon de l'explosion, vie durée,
 * pre début du coup (part du geste), arc angle balayé, repos angle au repos, portee, dist distance préférée des bots, son
 */
export const ARMES=[
 {id:'poing',nom:'Poings',type:'poing',d:9,kb:7.5,portee:1.15,c:'#ffffff'},
 {id:'neige',nom:'Boules de neige',type:'proj',mun:9,cad:.26,d:11,kb:7,v:21,g:15,r:.2,vie:3,froid:.5,son:'neige',boumson:'neige',c:'#dff4ff',dist:6,recul:1},
 {id:'ballon',nom:'Lance-ballons',type:'proj',mun:6,cad:.5,d:17,kb:14,v:15.5,g:13,r:.36,vie:2.2,boum:1.9,rebond:2,son:'ballon',boumson:'ballon',c:'#ff5fa8',dist:6,deux:1,recul:4},
 {id:'marteau',nom:'Marteau géant',type:'melee',mun:5,cad:.62,duree:.5,pre:.34,arc:3.1,repos:1.1,d:36,kb:20,portee:2,ray:1.05,son:'souffle',boumson:'marteau',c:'#ff8a2a',deux:1,main2:-.26,lourd:1},
 {id:'epee',nom:'Épée étoile',type:'melee',mun:10,cad:.3,duree:.26,pre:.16,arc:2.5,repos:.75,d:20,kb:10,portee:1.75,ray:.95,son:'epee',boumson:'lame',c:'#ffd21f',renvoie:1},
 {id:'arc',nom:'Arc à ventouses',type:'proj',mun:6,cad:.55,d:26,kb:9,v:33,g:8,r:.13,vie:2.5,plante:1,son:'souffle',boumson:'bouchon',c:'#5ee86a',dist:9,deux:1,main2:-.3},
 {id:'confettis',nom:'Canon à confettis',type:'eclat',mun:4,cad:.68,n:8,disp:.42,d:7,kb:5,v:24,g:4,r:.14,vie:.3,son:'boum',boumson:'touche',c:'#ff4fc3',dist:2.6,deux:1,recul:10},
 {id:'grappin',nom:'Grappin farceur',type:'corde',mun:7,cad:.5,d:9,kb:15,portee:13,son:'fer',boumson:'fer',c:'#c0c8d8',dist:7,deux:1,recul:2},
 {id:'mine',nom:'Mines à ressort',type:'mine',mun:3,cad:.4,d:18,kb:21,son:'bois',boumson:'bouchon',c:'#ff3b30',dist:1.5},
 {id:'glace',nom:'Rayon de glace',type:'rayon',mun:26,cad:.15,d:2.4,kb:1.2,portee:9.5,gel:.21,son:'glace',boumson:'glace',c:'#7fe9ff',dist:5,deux:1},
 {id:'poisson',nom:'Poisson mouillé',type:'melee',mun:11,cad:.27,duree:.25,pre:.12,arc:3,repos:.5,d:13,kb:17,portee:1.55,ray:.95,son:'souffle',boumson:'gifle',c:'#4fb8e8',renvoie:1},
 {id:'croissant',nom:'Croissant boomerang',type:'proj',mun:5,cad:.6,d:18,kb:11,v:19,g:0,r:.32,vie:1.7,retour:1,son:'souffle',boumson:'croque',c:'#f2a93b',dist:5},
 {id:'bulles',nom:'Tuba à bulles',type:'proj',mun:5,cad:.5,d:5,kb:2,v:9,g:-1.2,r:.5,vie:2.2,bulle:1.7,son:'bouchon',boumson:'plouf',c:'#8fd8ff',dist:4.5,deux:1},
 {id:'fusee',nom:'Fusée de fête',type:'proj',mun:3,cad:.8,d:34,kb:18,v:12,g:0,acc:26,r:.26,vie:2.4,boum:2.5,son:'souffle',boumson:'boum',c:'#ff4a2f',dist:8,deux:1,recul:7},
 {id:'enclume',nom:'Télécommande à enclumes',type:'ciel',mun:3,cad:.7,d:42,kb:12,v:0,g:30,r:.55,vie:3,son:'cloche',boumson:'marteau',c:'#8f9bb5',dist:6}
];
export const W={};ARMES.forEach((a,i)=>{a.i=i;W[a.id]=i;a.bras=a.type==='melee'?.46:.4});
// fréquence d'apparition
export const TIRAGE=[];ARMES.forEach((a,i)=>{if(i)for(let k=0;k<({neige:3,ballon:3,marteau:2,epee:3,arc:3,confettis:3,poisson:3,croissant:2,bulles:2,fusee:2,enclume:2}[a.id]||2);k++)TIRAGE.push(i)});

const Z=Math.PI/2,N='#1d1a2b',B='#ffffff';
const cy=(c,x,y,r,l,o={})=>[F.cyl(o.n||14,o.h||1),c,x,y,o.z||0,r,l,r,0,0,-Z,{deg:.2}]; // cylindre couché vers +x
const M={
 neige:()=>[[F.boule(),'#f4fbff',.1,.02,0,.24,.24,.24],[F.boule(),'#cfe9fb',.02,.17,.05,.13]],
 ballon:()=>[cy('#2f7fe0',.12,0,.13,.62),cy('#ffd21f',.46,0,.21,.18,{h:.7}),[F.boule(),'#ff5fa8',-.12,.24,0,.2,.23,.2],[F.boite(),'#1d4795',-.06,-.16,0,.13,.26,.12,0,0,.25],[F.tore(.3),B,.55,0,0,.17,.17,.17,0,Z,0]],
 marteau:()=>[cy('#a9683a',.42,0,.055,1.3),[F.cyl(18),'#ff8a2a',1.05,0,0,.34,.86,.34],[F.cyl(18),'#ffd21f',1.05,.36,0,.37,.12,.37],[F.cyl(18),'#ffd21f',1.05,-.36,0,.37,.12,.37],[F.boite(),N,-.12,0,0,.22,.14,.14],[F.etoile(),B,1.05,0,.33,.17,.17,.3]],
 epee:()=>[[F.tranche([[0,-.09],[1.12,-.12],[1.42,0],[1.12,.12],[0,.09]],.07),'#fff3b0',.16,0,0,1,1,1,0,0,0,{deg:.1}],[F.tranche([[0,-.03],[1.15,-.03],[1.15,.03],[0,.03]],.1),'#ffce2e',.18,0,0],[F.boite(),'#ff9d1f',.12,0,0,.1,.42,.15],[F.etoile(),'#ffd21f',.12,0,.09,.13,.13,.2],cy('#6b2f96',-.06,0,.05,.28),[F.boule(10),'#ff4fc3',-.22,0,0,.075]],
 arc:()=>[[F.tore(.075,22,2.5),'#a9683a',-.28,0,0,.62,.62,.62,0,0,-1.25],[F.cyl(6),B,-.09,0,0,.012,1.18,.012],cy('#5ee86a',.2,0,.028,.8),[F.cone(12),'#ff3b30',.62,0,0,.1,.12,.1,0,0,Z],[F.boite(),N,.33,0,0,.12,.2,.11]],
 confettis:()=>[cy('#7b3ff2',.18,0,.2,.72,{h:1.25,n:18}),[F.tore(.2),'#ffd21f',.55,0,0,.25,.25,.25,0,Z,0],[F.tore(.18),'#ffd21f',-.1,0,0,.2,.2,.2,0,Z,0],[F.boule(),'#ff4fc3',-.2,0,0,.2],[F.boite(),N,-.05,-.24,0,.12,.26,.11,0,0,.3],[F.etoile(),'#2fe0c4',.2,.02,.22,.12,.12,.2]],
 grappin:()=>[cy('#5c667a',.12,0,.11,.6),[F.boite(),'#d92b20',-.06,.02,0,.34,.24,.2],[F.cyl(16),'#ffd21f',-.02,.02,.14,.15,.08,.15,Z],[F.cone(8),'#dfe6f2',.56,0,0,.08,.26,.08,0,0,-Z],[F.tore(.25,12,2),'#dfe6f2',.46,0,0,.17,.17,.17,0,0,-1],[F.boite(),N,-.1,-.2,0,.12,.24,.11,0,0,.25]],
 mine:()=>[[F.cyl(18,.85),'#ff3b30',.12,0,0,.24,.13,.24],[F.cyl(18),'#ffd21f',.12,.09,0,.13,.07,.13],[F.tore(.25,16),N,.12,-.07,0,.22,.22,.22,Z]],
 glace:()=>[cy('#e8f6ff',.12,0,.12,.62),[F.boule(),'#7fe9ff',-.12,.05,0,.21],[F.tore(.25),'#2f8bff',.2,0,0,.17,.17,.17,0,Z,0],[F.tore(.25),'#2f8bff',.36,0,0,.15,.15,.15,0,Z,0],[F.cone(6),'#7fe9ff',.56,0,0,.11,.26,.11,0,0,-Z],[F.boite(),N,-.04,-.2,0,.12,.24,.11,0,0,.25]],
 poisson:()=>[[F.boule(16),'#4fb8e8',.62,0,0,.52,.24,.14,0,0,0,{deg:.45}],[F.boule(14),'#dff4ff',.64,-.08,0,.44,.16,.135],[F.tranche([[0,0],[-.34,.26],[-.24,0],[-.34,-.26]],.08),'#2f7fb8',.2,0,0],[F.tranche([[0,0],[.32,0],[.05,.22]],.07),'#2f7fb8',.5,.18,0],[F.boule(10),B,.93,.05,.1,.075],[F.boule(8),N,.95,.05,.155,.04],[F.tore(.3,10,2.6),'#d8586b',1.1,-.05,.02,.06,.05,.1,0,0,2]],
 croissant:()=>{const l=[];for(let i=0;i<7;i++){const a=(i-3)*.4,r=[.09,.14,.19,.21,.19,.14,.09][i];l.push([F.boule(10),i%2?'#d98b2b':'#f2b04a',.05+Math.cos(a)*.34,Math.sin(a)*.42,0,r*.8,r,r*.9,0,0,a])}return l},
 bulles:()=>[cy('#ffd21f',.1,0,.09,.5),[F.tore(.3,18,Math.PI),'#ffd21f',-.18,.13,0,.13,.13,.13,0,0,Z],[F.cyl(16,1.6),'#ff8a2a',.46,0,0,.17,.24,.17,0,0,-Z],[F.boule(12),'#bfeeff',.56,.02,0,.17],[F.boule(8),'#bfeeff',.6,.24,.08,.07],[F.cyl(8),N,.05,.12,0,.03,.13,.03],[F.cyl(8),N,.17,.12,0,.03,.13,.03]],
 fusee:()=>[cy('#2c8a4b',.08,0,.17,.95,{n:16}),[F.tore(.2),'#ffd21f',.54,0,0,.18,.18,.18,0,Z,0],[F.tore(.2),'#ffd21f',-.36,0,0,.18,.18,.18,0,Z,0],[F.cone(14),'#ff4a2f',.68,0,0,.14,.3,.14,0,0,-Z],[F.boite(),N,-.02,-.24,0,.12,.24,.11,0,0,.25],[F.boite(),N,.12,.2,0,.2,.08,.06]],
 enclume:()=>[[F.boite(.2),'#39415a',.12,.02,0,.36,.24,.16],[F.cyl(14),'#ff3b30',.17,.17,0,.08,.08,.08],[F.cyl(6),'#c0c8d8',-.04,.32,0,.015,.42,.015],[F.boule(8),'#ffd21f',-.04,.53,0,.045],[F.boite(.2),'#5ee86a',.12,.03,.085,.24,.12,.03]]
};
const enclume=()=>[[F.tranche([[-.62,.34],[.62,.34],[.95,.24],[.5,.05],[.26,-.02],[.3,-.24],[.5,-.38],[-.5,-.38],[-.3,-.24],[-.26,-.02],[-.6,.06]],.62),'#5c6786',0,0,0,1,1,1,0,0,0,{deg:.5}],[F.pave(1.1,.1,.66,.04),'#9aa6c4',0,.36,0],[F.etoile(),'#ffd21f',0,-.1,.33,.13,.13,.2]];
const PRJ={
 neige:()=>[[F.boule(),'#f4fbff',0,0,0,.21]],
 ballon:()=>[[F.boule(16),'#ff5fa8',0,.03,0,.34,.4,.34],[F.cone(8),'#d93a83',0,-.4,0,.08,.12,.08],[F.boule(8),B,-.12,.18,.24,.07,.1,.05]],
 arc:()=>[cy('#5ee86a',-.12,0,.032,.85),[F.cone(12),'#ff3b30',.34,0,0,.13,.16,.13,0,0,Z],[F.tranche([[0,0],[-.2,.13],[-.3,.13],[-.14,0],[-.3,-.13],[-.2,-.13]],.03),'#ffd21f',-.36,0,0]],
 croissant:M.croissant,
 fusee:()=>[cy('#ff4a2f',0,0,.13,.5),[F.cone(14),'#ffd21f',.36,0,0,.14,.26,.14,0,0,-Z],[F.tranche([[0,0],[-.2,.26],[-.3,.26],[-.24,0],[-.3,-.26],[-.2,-.26]],.05),'#2f7fe0',-.08,0,0],[F.boule(8),B,.1,.05,.11,.05]],
 mine:M.mine,enclume
};
const CONF=['#ff4fc3','#ffd21f','#2fe0c4','#7b3ff2','#ff8a2a','#5ee86a'];
export class Modeles{
 constructor(mats){this.mats=mats;this.g=new Map()}
 geo(k,f){if(!this.g.has(k))this.g.set(k,f());return this.g.get(k)}
 maille(g,m,contour=true,ombre=true){const q=new THREE.Mesh(g,m);q.castShadow=ombre;const G=new THREE.Group();G.add(q);if(contour)G.add(new THREE.Mesh(g,this.mats.contourF));return G}
 /** arme tenue en main (pointe vers +x) */
 arme(i){const id=ARMES[i].id;return this.maille(this.geo('a'+id,()=>assemble(M[id]())),this.mats.prend('lustre'))}
 /** projectile */
 proj(i){const id=ARMES[i].id;if(id==='bulles')return this.bulle(.5);
  if(id==='confettis'){const c=CONF[Math.random()*6|0];return this.maille(this.geo('pc'+c,()=>assemble([[F.boite(),c,0,0,0,.3,.13,.06]])),this.mats.prend('lum'),false,false)}
  return this.maille(this.geo('p'+id,()=>assemble((PRJ[id]||M[id])())),this.mats.prend('lustre'))}
 bulle(r){const G=new THREE.Group(),q=new THREE.Mesh(this.geo('bulle',()=>assemble([[F.boule(20),'#c9f1ff',0,0,0,1,1,1,0,0,0,{deg:.1}],[F.boule(8),'#ffffff',-.42,.5,.62,.16,.24,.08,0,0,.6]])),this.mats.prend('verre'));q.scale.setScalar(r);q.renderOrder=4;G.add(q);return G}
 glacon(){const G=new THREE.Group(),q=new THREE.Mesh(this.geo('glacon',()=>assemble([[F.pave(1.05,1.95,.95,.16),'#a9ecff',0,0,0]])),this.mats.prend('verre'));q.renderOrder=4;G.add(q);return G}
 parachute(){const l=[[F.boule(16),'#ff5fa8',0,1.22,0,.36,.42,.36],[F.cone(8),'#d93a83',0,.79,0,.07,.1,.07],[F.cyl(5),'#ffffff',0,.5,0,.012,.55,.012],[F.boule(8),'#ffffff',-.13,1.4,.26,.07,.11,.05]];return this.maille(this.geo('para',()=>assemble(l)),this.mats.prend('lustre'))}
 detruit(){for(const g of this.g.values())g.dispose()}
}
