// Moteur commun des jeux 3D : rendu, lumière, matières, particules, sons placés, affichage.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE,RoundedBoxGeometry,mergeGeometries};
import {borne,melange,lisse,angle,style} from './outils.js';
export {borne,melange,lisse,angle};
const ESSAI=/^(localhost|127\.)/.test(location.hostname);
export const mobile=()=>matchMedia('(pointer:coarse)').matches;

// ---------- Matières ----------
// Elles sont créées par partie (le cache est vidé par moteur.detruit()).
let cache=new Map();
export const garde=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
/** Matière simple. o : r rugosité, m métal, e couleur lumineuse, ei force, t transparence 0..1, plat facettes, carte texture */
export const MOU=!!(window.sansCarte&&window.sansCarte()); // pas de carte graphique : tout est allégé
export function mat(c,o={}){return garde('m'+c+JSON.stringify({...o,carte:o.carte&&o.carte.uuid}),()=>MOU?new THREE.MeshLambertMaterial({color:c,emissive:o.e??0,emissiveIntensity:o.ei??1,transparent:o.t!==undefined,opacity:o.t??1,flatShading:!!o.plat,map:o.carte||null,side:o.double?THREE.DoubleSide:THREE.FrontSide}):new THREE.MeshStandardMaterial({color:c,roughness:o.r??.75,metalness:o.m??0,emissive:o.e??0,emissiveIntensity:o.ei??1,transparent:o.t!==undefined,opacity:o.t??1,flatShading:!!o.plat,map:o.carte||null,side:o.double?THREE.DoubleSide:THREE.FrontSide}))}
/** Texture dessinée par le code. genre : herbe pierre bois metal neige sable brique dalle beton tissu. c couleur de base, rx/ry répétitions */
export function texture(genre,c='#888',rx=1,ry=rx){return garde('t'+genre+c+rx+'/'+ry,()=>{const n=256,k=document.createElement('canvas');k.width=k.height=n;const g=k.getContext('2d');g.fillStyle=c;g.fillRect(0,0,n,n);let s=7;const h=()=>(s=(s*16807)%2147483647)/2147483647;
 const tache=(nb,t0,t1,a,cl)=>{for(let i=0;i<nb;i++){const x=h()*n,y=h()*n,t=t0+h()*(t1-t0);g.fillStyle=h()<.5?`rgba(0,0,0,${a*h()})`:cl||`rgba(255,255,255,${a*h()})`;for(const ox of[0,-n,n])for(const oy of[0,-n,n]){if(x+ox<-t||x+ox>n+t||y+oy<-t||y+oy>n+t)continue;g.beginPath();g.arc(x+ox,y+oy,t,0,7);g.fill()}}};
 if(genre==='herbe'){tache(90,10,34,.07);for(let i=0;i<1500;i++){const x=h()*n,y=h()*n;g.strokeStyle=h()<.5?'rgba(0,40,0,.16)':'rgba(230,255,140,.16)';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+(h()-.5)*5,y-4-h()*7);g.stroke()}}
 else if(genre==='pierre'||genre==='beton'){tache(130,6,40,.06);tache(700,.5,2,.18);if(genre==='pierre'){g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=1.5;for(let i=0;i<7;i++){let x=h()*n,y=h()*n;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++)g.lineTo(x+=(h()-.5)*50,y+=h()*26);g.stroke()}}}
 else if(genre==='bois'){for(let p=0;p<4;p++){const y=p*64;g.fillStyle=`rgba(${h()<.5?'0,0,0':'255,220,160'},${.05+h()*.09})`;g.fillRect(0,y,n,64);for(let i=0;i<16;i++){g.strokeStyle=`rgba(40,15,0,${.06+h()*.14})`;g.lineWidth=1+h()*1.5;const yy=y+h()*64;g.beginPath();g.moveTo(0,yy);g.bezierCurveTo(80,yy+(h()-.5)*9,170,yy+(h()-.5)*9,n,yy);g.stroke()}g.fillStyle='rgba(0,0,0,.42)';g.fillRect(0,y,n,2.5);g.fillRect((h()*n)|0,y,2.5,64)}}
 else if(genre==='metal'){for(let i=0;i<500;i++){g.fillStyle=`rgba(${h()<.5?'0,0,0':'255,255,255'},${h()*.07})`;g.fillRect(0,h()*n,n,1)}g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=3;g.strokeRect(1,1,n-2,n-2);g.fillStyle='rgba(0,0,0,.3)';for(const x of[16,n-16])for(const y of[16,n-16]){g.beginPath();g.arc(x,y,5,0,7);g.fill()}}
 else if(genre==='neige'||genre==='sable'){tache(80,14,50,genre==='neige'?.035:.05);tache(900,.5,1.6,genre==='neige'?.1:.2)}
 else if(genre==='brique'){g.fillStyle='rgba(0,0,0,.32)';g.fillRect(0,0,n,n);for(let y=0;y<8;y++)for(let x=-1;x<4;x++){const X=x*64+(y%2)*32;g.fillStyle=c;g.fillRect(X+2,y*32+2,60,28);g.fillStyle=`rgba(${h()<.5?'0,0,0':'255,255,255'},${h()*.16})`;g.fillRect(X+2,y*32+2,60,28);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(X+2,y*32+2,60,3)}tache(300,.5,2,.14)}
 else if(genre==='dalle'){tache(70,8,30,.05);for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=`rgba(${h()<.5?'0,0,0':'255,255,255'},${h()*.07})`;g.fillRect(x*128,y*128,128,128);g.strokeStyle='rgba(0,0,0,.34)';g.lineWidth=4;g.strokeRect(x*128,y*128,128,128);g.strokeStyle='rgba(255,255,255,.13)';g.lineWidth=2;g.strokeRect(x*128+4,y*128+4,120,120)}}
 else if(genre==='tissu')for(let i=0;i<n;i+=4){g.fillStyle='rgba(0,0,0,.07)';g.fillRect(i,0,2,n);g.fillRect(0,i,n,2)}
 const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t})}
/** Matière texturée prête : matT('herbe','#5cae4a',20) */
export const matT=(genre,c,rx=1,ry=rx,o={})=>mat('#ffffff',{r:genre==='metal'?.45:.9,m:genre==='metal'?.5:0,...o,carte:texture(genre,c,rx,ry)});

// ---------- Formes ----------
const ombre=(m,o)=>{m.castShadow=o.ombre!==false;m.receiveShadow=true;return m};
/** Boîte (arrondie si o.a>0) centrée en x,y,z */
export function boite(w,h,d,m,x=0,y=0,z=0,o={}){const a=o.a??0,q=new THREE.Mesh(garde('b'+[w,h,d,a],()=>a?new RoundedBoxGeometry(w,h,d,a<.03||mobile()?1:2,Math.min(a,w/2,h/2,d/2)):new THREE.BoxGeometry(w,h,d)),m);q.position.set(x,y,z);if(o.ry)q.rotation.y=o.ry;return ombre(q,o)}
export function cylindre(r1,r2,h,m,x=0,y=0,z=0,o={}){const q=new THREE.Mesh(garde('c'+[r1,r2,h,o.n||18],()=>new THREE.CylinderGeometry(r1,r2,h,o.n||18)),m);q.position.set(x,y,z);return ombre(q,o)}
export function boule(r,m,x=0,y=0,z=0,o={}){const q=new THREE.Mesh(garde('s'+[r,o.n||18],()=>new THREE.SphereGeometry(r,o.n||18,Math.max(6,(o.n||18)*.7|0))),m);q.position.set(x,y,z);return ombre(q,o)}
/** Fusionne tout un groupe FIXE par matière : indispensable pour la vitesse. Renvoie un nouveau groupe. */
export function fusionne(groupe){groupe.updateMatrixWorld(true);const inv=groupe.matrixWorld.clone().invert(),l=new Map(),reste=new THREE.Group();groupe.traverse(q=>{if(!q.isMesh||q.isInstancedMesh||q.isSkinnedMesh||Array.isArray(q.material))return;const k=q.material.uuid+(q.castShadow?1:0);if(!l.has(k))l.set(k,{m:q.material,o:q.castShadow,g:[]});let g=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,q.matrixWorld));l.get(k).g.push(g)});
 for(const e of l.values()){const g=mergeGeometries(e.g);if(!g)continue;const q=new THREE.Mesh(g,e.m);q.castShadow=e.o;q.receiveShadow=true;reste.add(q)}reste.position.copy(groupe.position);reste.quaternion.copy(groupe.quaternion);reste.scale.copy(groupe.scale);return reste}
/** Soude un groupe en UN seul objet : la couleur de chaque matière passe dans les sommets (une seule passe de dessin). */
export function soude(groupe,m){groupe.updateMatrixWorld(true);const inv=groupe.matrixWorld.clone().invert(),l=[];groupe.traverse(q=>{if(!q.isMesh||q.isInstancedMesh)return;const g=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a);g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,q.matrixWorld));const n=g.attributes.position.count,c=q.material.color,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));l.push(g)});const g=mergeGeometries(l);for(const x of l)x.dispose();return new THREE.Mesh(g,m||garde('soude',()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.12})))}
/** Beaucoup de copies identiques : places = [[x,y,z,ry,echelle],…] */
export function copies(geo,m,places,o={}){const q=new THREE.InstancedMesh(geo,m,places.length),d=new THREE.Object3D();places.forEach((p,i)=>{d.position.set(p[0],p[1],p[2]);d.rotation.set(0,p[3]||0,0);d.scale.setScalar(p[4]||1);d.updateMatrix();q.setMatrixAt(i,d.matrix)});q.instanceMatrix.needsUpdate=true;return ombre(q,o)}
// Petits décors tout prêts (à mettre dans un groupe puis fusionne())
export function arbre(x,z,e=1,c='#4fa84a',y=0){const g=new THREE.Group(),v=mat(c,{plat:1}),v2=mat(new THREE.Color(c).offsetHSL(.02,0,.07).getStyle(),{plat:1});g.add(cylindre(.16,.26,1.5,mat('#7a4d2b'),0,.75,0,{n:8}));for(const[a,b,k,r,m]of[[0,2.1,0,.95,v],[.6,1.75,.2,.62,v2],[-.55,1.85,-.25,.66,v],[.05,2.75,.1,.62,v2]])g.add(boule(r,m,a,b,k,{n:9}));g.position.set(x,y,z);g.scale.setScalar(e);g.rotation.y=x*7+z*3;return g}
export function sapin(x,z,e=1,neige=true,y=0){const g=new THREE.Group();g.add(cylindre(.14,.2,.7,mat('#6b4226'),0,.35,0,{n:8}));for(let i=0;i<4;i++){const r=1.05-i*.24,h=.6+i*.6;g.add(cylindre(0,r,.95,mat('#2f7d4a',{plat:1}),0,h+.35,0,{n:9}));if(neige)g.add(cylindre(0,r*.62,.5,mat('#f4faff',{plat:1}),0,h+.6,0,{n:9}))}g.position.set(x,y,z);g.scale.setScalar(e);return g}
export function rocher(x,z,e=1,c='#8b93a3',y=0){const q=new THREE.Mesh(garde('roc',()=>new THREE.DodecahedronGeometry(.8,0)),mat(c,{plat:1}));q.position.set(x,y+e*.35,z);q.scale.set(e,e*.8,e*.9);q.rotation.set(x,z,x+z);return ombre(q,{})}
export function caisse(x,y,z,t=1,c='#b98245',ry=0){const g=new THREE.Group(),b=matT('bois',c),s=mat('#6d4522');g.add(boite(t,t,t,b));const e=t*.12;for(const a of[-1,1])for(const k of[-1,1]){g.add(boite(e,t*1.02,e,s,a*(t-e)/2,0,k*(t-e)/2));g.add(boite(t*1.02,e,e,s,0,a*(t-e)/2,k*(t-e)/2));g.add(boite(e,e,t*1.02,s,a*(t-e)/2,k*(t-e)/2,0))}g.position.set(x,y,z);g.rotation.y=ry;return g}

// ---------- Particules ----------
class Particules{
 constructor(scene,max=700){this.max=max;this.n=0;this.p=[];const g=this.g=new THREE.BufferGeometry();this.pos=new Float32Array(max*3);this.col=new Float32Array(max*4);this.tai=new Float32Array(max);g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('couleur',new THREE.BufferAttribute(this.col,4));g.setAttribute('taille',new THREE.BufferAttribute(this.tai,1));
  this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 couleur;attribute float taille;varying vec4 c;uniform float h;void main(){c=couleur;vec4 p=modelViewMatrix*vec4(position,1.);c.a*=smoothstep(.3,1.1,-p.z);gl_PointSize=min(taille*h/max(.1,-p.z),h*.2);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.55,d);if(a*c.a<.01)discard;gl_FragColor=vec4(c.rgb,c.a*a);}'});
  this.o=new THREE.Points(g,this.m);this.o.frustumCulled=false;this.o.renderOrder=5;scene.add(this.o)}
 /** o : n nombre, c couleur ou liste, v vitesse, t durée, s taille, g gravité, haut poussée, dir Vector3, cone, freine */
 jet(x,y,z,o={}){const L=Array.isArray(o.c)?o.c:[o.c||'#ffffff'];for(let i=0;i<(o.n||10);i++){if(this.p.length>=this.max)this.p.shift();const a=Math.random()*6.283,b=Math.acos(2*Math.random()-1),v=(o.v??3)*(.4+Math.random()*.8);let vx=Math.sin(b)*Math.cos(a)*v,vy=Math.cos(b)*v+(o.haut||0),vz=Math.sin(b)*Math.sin(a)*v;if(o.dir){const k=o.cone??.25;vx=o.dir.x*v+vx*k;vy=o.dir.y*v+vy*k;vz=o.dir.z*v+vz*k}const c=new THREE.Color(L[Math.random()*L.length|0]),r=o.rayon||0;this.p.push({x:x+(Math.random()-.5)*r,y:y+(Math.random()-.5)*r,z:z+(Math.random()-.5)*r,vx,vy,vz,t:(o.t||.6)*(.6+Math.random()*.6),d:0,s:(o.s||.16)*(.6+Math.random()*.7),c,g:o.g??6,f:o.freine??1.5,lum:o.lum||1})}}
 maj(dt){let k=0;this.p=this.p.filter(q=>{q.d+=dt;if(q.d>=q.t)return false;const f=Math.exp(-q.f*dt);q.vx*=f;q.vz*=f;q.vy=q.vy*f-q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;return true});for(const q of this.p){const u=1-q.d/q.t;const a=k*3,b=k*4,P=this.pos,C=this.col;P[a]=q.x;P[a+1]=q.y;P[a+2]=q.z;C[b]=q.c.r*q.lum;C[b+1]=q.c.g*q.lum;C[b+2]=q.c.b*q.lum;C[b+3]=Math.min(1,u*2);this.tai[k]=q.s*(.5+.5*u);k++}this.g.setDrawRange(0,k);if(k||this.k0)for(const a of['position','couleur','taille']){const q=this.g.attributes[a];q.clearUpdateRanges();q.addUpdateRange(0,Math.max(1,k)*q.itemSize);q.needsUpdate=true}this.k0=k;this.o.visible=k>0}
}

// ---------- Moteur ----------
/**
 * o : haut/bas/horizon couleurs du ciel, etoiles, brume [près,loin,couleur], soleil [x,y,z] direction, soleilC, soleilI, ambiance (force), champ (fov), portee (taille de la zone d'ombre), bloom (0..1), nuages, ombresFixes (décor immobile : les ombres ne sont calculées qu'au début, ou quand M.ombreNeuve=true)
 */
// Paliers de vitesse : [finesse de l'image, une ombre toutes les n images]. Le jeu descend ou remonte seul pour rester à 60 images par seconde.
const PALIERS=[[1,1],[.86,2],[.74,2],[.64,3],[.55,4],[.47,6]];if(MOU)PALIERS.push([.4,6]);
export class Moteur{
 constructor(R,o={}){cache=new Map();this.R=R;this.o=o;const z=this.zone=R.zone;this.q=1;try{const s=localStorage.getItem('bdg_qualite');if(s!==null)this.q=+s}catch(e){}if(MOU)this.q=0;this.auto=true;this.pal=0;try{this.pal=borne((+localStorage.getItem('bdg_palier')||0)-1,0,PALIERS.length-1)}catch(e){}this.ad={s:0,n:0,max:70,bon:0,av:0,vain:0,plaf:0,att:12};this.ni=0;
  const r=this.rendu=new THREE.WebGLRenderer({antialias:this.q>0,powerPreference:'high-performance'});r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=o.expo??1;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;r.domElement.className='c3d';z.prepend(r.domElement);
  const s=this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(o.champ??62,1,.05,o.loin??400);this.t=0;this.secousse=0;
  const pm=new THREE.PMREMGenerator(r),env=new RoomEnvironment();this.envT=pm.fromScene(env,.04);if(!MOU)s.environment=this.envT.texture;s.environmentIntensity=o.env??.28;pm.dispose();
  const br=o.brume||[50,190];s.fog=new THREE.Fog(br[2]||o.horizon||'#cfe6ff',br[0],br[1]);
  this.ciel=new THREE.Mesh(new THREE.SphereGeometry(o.loin?o.loin*.9:350,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{h:{value:new THREE.Color(o.haut||'#2f7fe0')},m:{value:new THREE.Color(o.horizon||'#cfe6ff')},b:{value:new THREE.Color(o.bas||o.horizon||'#cfe6ff')},s:{value:new THREE.Vector3(...(o.soleil||[.5,.8,.35])).normalize()},sc:{value:new THREE.Color(o.soleilC||'#fff1cf')},e:{value:o.etoiles?1:0},n:{value:o.nuages??.5},t:{value:0}},
   vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform vec3 h,m,b,s,sc;uniform float e,n,t;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 q=normalize(d);float y=q.y;vec3 c=y>0.?mix(m,h,pow(min(1.,y*1.35),.62)):mix(m,b,min(1.,-y*4.));float k=max(0.,dot(q,s));c+=sc*(pow(k,700.)*3.+pow(k,18.)*.22);if(e>.5&&y>.02){vec2 g=vec2(atan(q.z,q.x)*60.,y*90.);vec2 i=floor(g);float a=r(i);c+=step(.985,a)*smoothstep(.42,.0,length(fract(g)-.5))*(.6+.4*sin(t*2.+a*90.))*smoothstep(0.,.25,y);}if(n>0.&&y>.03){vec2 p=q.xz/(y+.12)*1.6+t*.012;float w=v(p)*.55+v(p*2.1)*.28+v(p*4.3)*.17;c=mix(c,mix(vec3(1.),m,.25)*(e>.5?.32:1.),smoothstep(.52,.8,w)*n*smoothstep(.03,.22,y));}gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}));this.ciel.frustumCulled=false;this.ciel.renderOrder=-10;s.add(this.ciel);
  this.hemi=new THREE.HemisphereLight(o.haut||'#bcd9ff',o.sol||'#7a6a55',(o.ambiance??.75)*(MOU?1.25:1));s.add(this.hemi);
  const l=this.soleil=new THREE.DirectionalLight(o.soleilC||'#fff1d8',o.soleilI??2.1);this.dirS=new THREE.Vector3(...(o.soleil||[.5,.8,.35])).normalize();const p=this.portee=o.portee??26;l.castShadow=true;Object.assign(l.shadow.camera,{left:-p,right:p,top:p,bottom:-p,near:1,far:p*5});l.shadow.bias=-.0006;l.shadow.normalBias=.035;s.add(l,l.target);this.suit(new THREE.Vector3());
  this.part=new Particules(s,mobile()?400:800);
  const h=this.hud=document.createElement('div');h.className='hud3d';z.append(h);style();
  this.ro=new ResizeObserver(()=>this.taille());this.ro.observe(z);this.regle();
  this.perdu=e=>{e.preventDefault()};r.domElement.addEventListener('webglcontextlost',this.perdu)}
 /** centre la zone d'ombre (à appeler chaque image avec la position du joueur) */
 suit(v){const p=this.portee,k=p*2/1024*4,x=Math.round(v.x/k)*k,z=Math.round(v.z/k)*k;this.soleil.target.position.set(x,v.y||0,z);this.soleil.position.copy(this.soleil.target.position).addScaledVector(this.dirS,p*2.4)}
 regle(){const q=this.q,l=this.soleil;l.castShadow=q>0;const t=(q>1?2048:1024)*(this.o.ombresFixes?2:1);if(l.shadow.mapSize.x!==t){l.shadow.mapSize.set(t,t);if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null}}if(this.comp){this.comp.dispose();this.comp=null}
  if(q>1&&(this.o.bloom??.35)>0){this.comp=new EffectComposer(this.rendu);this.comp.renderTarget1.samples=2;this.comp.renderTarget2.samples=2;this.pr=new RenderPass(this.scene,this.cam);this.comp.addPass(this.pr);this.comp.addPass(new UnrealBloomPass(new THREE.Vector2(256,256),this.o.bloom??.35,.45,1.15));this.comp.addPass(new OutputPass())}this.ombreNeuve=true;this.taille(true)}
 taille(force){const w=this.zone.clientWidth||1,h=this.zone.clientHeight||1;if(force!==true&&w===this.w&&h===this.h)return;this.w=w;this.h=h;const d=Math.max(MOU?.2:.4,Math.min(devicePixelRatio||1,[.8,1.1,1.5][this.q],Math.sqrt((MOU?4.2e5:[1.1e6,2.4e6,4e6][this.q])/(w*h)))*PALIERS[this.pal][0]);this.rendu.setPixelRatio(d);this.rendu.setSize(w,h,false);if(this.comp){this.comp.setPixelRatio(d);this.comp.setSize(w,h)}this.cam.aspect=w/h;const f=this.o.champ??62;this.cam.fov=this.champLibre?this.cam.fov:w<h&&this.o.elargit!==false?Math.min(95,2*Math.atan(Math.tan(f*Math.PI/360)*Math.min(1.7,h/w*.85))*180/Math.PI):f;this.cam.updateProjectionMatrix();this.part.m.uniforms.h.value=h*d*.9;this.surTaille&&this.surTaille(w,h)}
 /** à appeler une fois par image. Baisse seul la qualité si ça rame. */
 rend(dt){this.t+=dt;/* essais sur le PC, onglet cache : 2 images par seconde au plus, pour ne rien faire chauffer (window.IMAGE=1 force une image) */if(ESSAI&&document.hidden&&!window.IMAGE){const h=performance.now();if(h-(this.hR||0)<500){this.part.maj(dt);return}this.hR=h}window.IMAGE=0;this.ciel.material.uniforms.t.value=this.t;this.ciel.position.copy(this.cam.position);this.part.maj(dt);const n=performance.now();if(this.der&&dt>0&&!document.hidden&&this.auto)this.adapte(n-this.der);this.der=n;
  const o=this.rendu.shadowMap,f=this.q>1?1:PALIERS[this.pal][1];if(this.ombreNeuve||!this.o.ombresFixes&&++this.ni%f===0){o.needsUpdate=true;this.ombreNeuve=false}
  let s=null;if(this.secousse>.002){s=this.cam.position.clone();const k=this.secousse;this.cam.position.x+=(Math.random()-.5)*k;this.cam.position.y+=(Math.random()-.5)*k;this.cam.position.z+=(Math.random()-.5)*k;this.secousse*=Math.exp(-7*dt)}
  if(this.pr)this.pr.camera=this.cam;if(this.comp)this.comp.render(dt);else this.rendu.render(this.scene,this.cam);if(s)this.cam.position.copy(s)}
 /** e : temps entre deux images (ms). Descend d'un palier dès que ça passe sous 54 images par seconde, remonte doucement. */
 adapte(e){const a=this.ad;if(e>200)return;a.s+=e;if(++a.n<a.max)return;const m=this.moy=a.s/a.n;a.s=a.n=0;a.max=40;const va=(p,g)=>{this.pal=p;a.bon=0;a.max=50;this.taille(true);if(g)try{localStorage.setItem('bdg_palier',p)}catch(x){}};
  if(m>18.6){a.bon=0;if(a.monte){a.monte=0;a.plaf=this.pal;a.att=Math.min(90,a.att*2);va(this.pal+1,1);return}
   if(a.av&&m>a.av*.95)a.vain++;else a.vain=0;a.av=m;if(a.vain>=3){a.vain=-40;va(1);return} // la carte graphique n'y est pour rien : inutile de flouter l'image
   if(a.vain>=0&&this.pal<PALIERS.length-1)va(this.pal+1,1);else if(a.vain<0)a.vain++}
  else{a.av=0;a.monte=0;if(m<17.4&&++a.bon>=a.att&&this.pal>0){a.monte=1;va(this.pal-1,1)}}}
 /** Vrai bruitage. Avec pos : placé dans le décor (faiblit et s'étouffe avec la distance, vient de la gauche ou de la droite, sourd derrière un mur). Pas de retard : deux copies décalées du même bruit s'entendaient comme un écho.
  * o : ref distance où il a perdu la moitié de sa force, portee distance où il s'éteint. M.prox : distance normale entre la caméra et l'action. M.cache(pos) : vrai si un mur sépare. */
 son(n,v=1,pos=null,r=1,o){if(!window.Bruit)return;if(!pos){if(v>.02)Bruit(n,Math.min(1,v),r);return}const H=performance.now(),S=this.recents=(this.recents||[]).filter(q=>H-q.t<(this.anti??140));if(S.some(q=>q.n===n&&Math.abs(q.x-pos.x)+Math.abs(q.z-pos.z)<4))return;S.push({n,t:H,x:pos.x,z:pos.z});const c=this.cam.position,x=pos.x-c.x,y=pos.y-c.y,z=pos.z-c.z,d=Math.sqrt(x*x+y*y+z*z)||.01,P=o&&o.portee||this.ouie||38,u=Math.max(0,d-(this.prox??8));
  v*=borne((P*1.1-d)/(P*.35),0,1)/(1+Math.pow(u/(o&&o.ref||P*.2),1.5));if(v<.012)return;const e=this.cam.matrixWorld.elements,cote=(x*e[0]+y*e[1]+z*e[2])/d,dev=-(x*e[8]+y*e[9]+z*e[10])/d;let k=18000*Math.exp(-u/(P*.36))*(dev<0?1+dev*.45:1);if(u>2.5&&this.cache&&this.cache(pos)){k*=.38;v*=.7}
  Bruit(n,Math.min(1,v),r,45,{pan:borne(cote*.92*Math.min(1,d/2.5),-1,1),coupe:Math.max(380,k),cle:n+Math.round(pos.x/2)+','+Math.round(pos.z/2)})}
 /** position écran (pixels) d'un point 3D, ou null s'il est derrière */
 ecran(v){const p=v.clone().project(this.cam);return p.z>1?null:{x:(p.x*.5+.5)*this.w,y:(-p.y*.5+.5)*this.h}}
 /** gros texte au milieu : annonce('MANCHE 1','Premier à 5') */
 annonce(t,s='',d=1.8,c='#ffd21f'){this.hud.querySelectorAll('.annonce3d').forEach(e=>e.remove());const e=document.createElement('div');e.className='annonce3d';const b=document.createElement('b');b.textContent=t;b.style.color=c;e.append(b);if(s){const i=document.createElement('span');i.textContent=s;e.append(i)}this.hud.append(e);setTimeout(()=>e.classList.add('part'),d*1000);setTimeout(()=>e.remove(),d*1000+350);return e}
 /** petit message en haut (éliminations, infos) */
 fil(t){let z=this.filZ;if(!z){z=this.filZ=document.createElement('div');z.className='fil3d';this.hud.append(z)}const e=document.createElement('p');e.textContent=t;z.append(e);while(z.children.length>4)z.firstChild.remove();setTimeout(()=>e.remove(),4200)}
 /** élément d'affichage posé dans le jeu : el('div','maclasse','texte') */
 el(t='div',c='',x){const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;this.hud.append(e);return e}
 detruit(){this.ro.disconnect();this.rendu.domElement.removeEventListener('webglcontextlost',this.perdu);this.scene.traverse(q=>{if(q.geometry)q.geometry.dispose();for(const m of q.material?[].concat(q.material):[]){for(const k in m)if(m[k]&&m[k].isTexture)m[k].dispose();m.dispose()}if(q.dispose&&q.isInstancedMesh)q.dispose()});for(const c of cache.values())c.dispose&&c.dispose();cache=new Map();if(this.comp)this.comp.dispose();this.envT.dispose();this.rendu.dispose();this.rendu.forceContextLoss();this.rendu.domElement.remove();this.hud.remove()}
}
/** étiquette (pseudo) toujours face caméra */
export function etiquette(t,c='#fff',h=.34){const k=document.createElement('canvas'),g=k.getContext('2d');g.font='900 44px "Trebuchet MS",sans-serif';const w=Math.ceil(g.measureText(t).width)+36;k.width=w;k.height=64;g.font='900 44px "Trebuchet MS",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=10;g.strokeStyle='#120d1f';g.strokeText(t,w/2,34);g.fillStyle=c;g.fillText(t,w/2,34);const x=new THREE.CanvasTexture(k);x.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:x,depthWrite:false,transparent:true}));s.scale.set(h*w/64,h,1);s.renderOrder=6;return s}
