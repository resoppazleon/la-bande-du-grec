// Choc des Potes : tout ce qui se voit et s'entend pendant le combat (héros, traînées, éclats, projectiles, caméra).
import {THREE,borne,melange,lisse,boite,cylindre,boule,mat,etiquette} from './moteur.js';
import {Perso} from './perso.js';
import {peint,lum} from './choc_terrains.js';
import {POSES,OBJETS,TIRAGE} from './choc_heros.js';
const PI=Math.PI,H=Math.random,V=(a,b)=>a+H()*(b-a),TON='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const CJ=['#ffd21f','#4fb8ff','#6bea6b','#ff7ac0']; // couleur de chaque joueur
const doux=k=>k<=0?0:k>=1?1:k*k*(3-2*k),calme=matchMedia('(prefers-reduced-motion:reduce)').matches?.25:1;

// ---------- Poses ----------
const NEUTRE={dx:0,gx:0,dz:-.12,gz:.12,cd:-.2,cg:-.2,jd:0,jg:0,nd:.05,ng:.05,tx:0,ty:0,tz:0,ex:0,ey:0,hy:0},NOMS=Object.keys(NEUTRE);
function pose(p,P,w,Q=null,k=0){if(w<=.001)return;const v=n=>{const a=P[n]??NEUTRE[n];return Q?a+((Q[n]??NEUTRE[n])-a)*k:a},r=(o,ax,n)=>o.rotation[ax]+=(v(n)-o.rotation[ax])*w;
 r(p.brasD,'x','dx');r(p.brasD,'z','dz');r(p.coudeD,'x','cd');r(p.brasG,'x','gx');r(p.brasG,'z','gz');r(p.coudeG,'x','cg');r(p.jambeD,'x','jd');r(p.jambeG,'x','jg');r(p.genouD,'x','nd');r(p.genouG,'x','ng');r(p.torse,'x','tx');r(p.torse,'y','ty');r(p.torse,'z','tz');r(p.tete,'x','ex');r(p.tete,'y','ey');p.hanches.position.y+=v('hy')*w;p.hanches.rotation.x*=1-w;p.hanches.rotation.y*=1-w}
/** début et fin de la partie qui frappe, pour caler le geste dessus */
const temps=m=>{if(m.t1===undefined){const t=m.touche;m.t1=m.f1??(t.length?t[0].de:m.tirs?m.tirs[0].f:m.jet||m.objet||8);m.t2=m.f2??(t.length?t[t.length-1].a:m.t1+5)}return m};

// ---------- Éclats dessinés par un shader sur un simple carré ----------
const CARRE='varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FRAG={
 arc:'uniform float p,a0,sw;void main(){float r=length(u),a=atan(u.y,u.x);float q=sw>0.?mod(a-a0,6.2832):mod(a0-a,6.2832);float S=abs(sw),t=q/S,te=min(1.,p*2.1),qu=max(0.,p*1.7-.62);if(t>te||t<qu||r>1.)discard;float l=(t-qu)/max(.001,te-qu);float ep=.34*sin(min(1.,t*1.02+.02)*3.1416)*(.35+.65*l);float d=(1.-r)/max(.001,ep);if(d>1.)discard;float al=l*smoothstep(0.,.18,d)*smoothstep(1.,.35,d)*(1.-smoothstep(.55,1.,p));vec3 o=mix(c,vec3(1.35),smoothstep(.75,.2,d)*l);gl_FragColor=vec4(o,al*.95);'+TON+'}',
 onde:'uniform float p,a0,sw;void main(){float r=length(u),R=1.-pow(1.-p,2.6),e=.26*(1.-p)+.015;float d=abs(r-R*.92)/e;if(d>1.||r>1.)discard;gl_FragColor=vec4(mix(c,vec3(1.3),smoothstep(.5,0.,d)),(1.-d)*(1.-p)*sw);'+TON+'}',
 etoile:'uniform float p,a0,sw;void main(){float r=length(u),a=atan(u.y,u.x)+a0;float s=pow(abs(cos(a*3.5)),5.)*.62+pow(abs(cos(a*2.+1.)),9.)*.38+.16;float k=s*(1.-p*.55);float d=r/k;if(d>1.)discard;float in1=smoothstep(.72,.5,d+p*.4);gl_FragColor=vec4(mix(c,vec3(1.6),in1),smoothstep(1.,.86,d)*(1.-smoothstep(.45,1.,p)));'+TON+'}',
 colonne:'uniform float p,a0,sw;void main(){float x=abs(u.x),y=u.y*.5+.5;float l=(.92-.55*y)*(1.-p*.75);float f=x/max(.01,l);if(f>1.)discard;float b=.75+.25*sin(y*26.-p*40.+a0);gl_FragColor=vec4(mix(vec3(1.7),c*1.4,smoothstep(.12,.75,f)),(1.-f*f)*(1.-smoothstep(.35,1.,p))*(1.-smoothstep(.45,1.,y))*b);'+TON+'}'
};
class Eclats{
 constructor(M){this.M=M;this.g=new THREE.PlaneGeometry(2,2);this.l=[];this.libre={}; for(const k in FRAG)this.libre[k]=[]}
 pose(k,x,y,z,s,d,c,o={}){if(this.l.length>34)return null;let q=this.libre[k].pop();if(!q){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,uniforms:{p:{value:0},a0:{value:0},sw:{value:1},c:{value:new THREE.Color()}},vertexShader:CARRE,fragmentShader:'varying vec2 u;uniform vec3 c;'+FRAG[k]});q=new THREE.Mesh(this.g,m);q.renderOrder=7;q.k=k;q.frustumCulled=false;this.M.scene.add(q)}
  q.visible=true;q.t=0;q.d=d;q.suit=o.suit||null;q.ox=o.ox||0;q.oy=o.oy||0;q.position.set(x,y,z);q.rotation.set(o.plat?-PI/2:0,0,o.rz||0);const s2=o.sy||s;q.scale.set(s*(o.mir||1),s2,1);const u=q.material.uniforms;u.p.value=0;u.a0.value=o.a0??0;u.sw.value=o.sw??1;u.c.value.set(c);q.material.depthTest=!!o.plat;this.l.push(q);return q}
 maj(dt){this.l=this.l.filter(q=>{q.t+=dt;const p=q.t/q.d;if(p>=1){q.visible=false;this.libre[q.k].push(q);return false}q.material.uniforms.p.value=p;if(q.suit){q.position.x=q.suit.position.x+q.ox;q.position.y=q.suit.position.y+q.oy}return true})}
}
// type d'arc : angle de départ et balayage (radians), pour un héros tourné vers la droite
const ARC=[[1.25,-2.5],[-1.25,2.5],[.05,3.05],[-1.35,1.7],[0,6.2],[2.3,-3.1],[1.85,2.6],[-2.9,2.6],[3.2,3.1]];

// ---------- Formes des projectiles et objets ----------
let formes={};
function carte3d(s,c){const k=document.createElement('canvas');k.width=64;k.height=96;const g=k.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,96);g.strokeStyle=c;g.lineWidth=6;g.strokeRect(5,5,54,86);g.fillStyle=c;g.font='900 46px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,32,51);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:'#ffffff',emissiveIntensity:.18,side:THREE.DoubleSide})}
const grp=(...l)=>{const g=new THREE.Group();for(const x of l)g.add(x);return g};
function forme(n){if(formes[n])return formes[n];let g;const m=(c,o)=>mat(c,o);
 if(n==='pixel')g=grp(new THREE.Mesh(new THREE.BoxGeometry(.36,.36,.36),lum('#b04dff',1.9)),(()=>{const q=new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.44),lum('#ff9be6',2.2));q.position.set(.08,.08,0);return q})());
 else if(n==='neige')g=grp(peint(grp(boule(.36,m('#f6fbff'),0,0,0,{n:12}),boule(.16,m('#dcefff'),.22,.14,.1,{n:8}),boule(.14,m('#ffffff'),-.2,-.16,.12,{n:8})),{e:'#8fc8ff',ei:.35}));
 else if(n==='vague'){const q=new THREE.Group();for(let i=0;i<6;i++){const c=cylindre(0,.3,.95-Math.abs(i-3)*.16,m(i%2?'#ffffff':'#9fd6ff'),(i-2.5)*.2,.4,(i%2)*.3-.15,{n:6});c.rotation.z=-.42;q.add(c)}for(let i=0;i<5;i++)q.add(boule(.24,m('#f4faff'),(i-2)*.26,.14,.2,{n:8}));g=grp(peint(q,{e:'#6fb8ff',ei:.4}))}
 else if(n==='lame'){const f=new THREE.Shape();f.absarc(0,0,.85,-1.15,1.15,false);f.absarc(-.42,0,.88,.92,-.92,true);const e=new THREE.ExtrudeGeometry(f,{depth:.1,bevelEnabled:false,curveSegments:14}).translate(-.35,0,-.05);const i=new THREE.Mesh(e,lum('#ff3b1f',2.1)),j=new THREE.Mesh(e,lum('#ffc04a',2.4));j.scale.set(.82,.8,1.6);j.position.x=.1;g=grp(i,j)}
 else if(n==='petard'){g=grp(peint(grp(cylindre(.15,.15,.62,m('#e2382f'),0,0,0,{n:12}),cylindre(.16,.16,.08,m('#fff1d0'),0,.2,0,{n:12}),cylindre(.16,.16,.08,m('#fff1d0'),0,-.2,0,{n:12}),cylindre(.025,.025,.2,m('#d8c090'),0,.4,0,{n:5})),{plat:false,e:'#ff4a2a',ei:.18}));const s=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),lum('#ffe25a',3));s.position.y=.52;g.add(s)}
 else if(n==='mine'){g=grp(peint(grp(cylindre(.34,.46,.24,m('#6b2f96'),0,-.42,0,{n:14}),cylindre(.48,.5,.08,m('#3a2450'),0,-.52,0,{n:14}),boule(.13,m('#b8ff4a'),0,-.28,0,{n:10}),...[0,1,2,3].map(i=>boite(.1,.12,.1,m('#ffd21f'),Math.cos(i*1.57)*.42,-.42,Math.sin(i*1.57)*.42))),{e:'#7a3fc0',ei:.25}));const s=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),lum('#b8ff4a',2.6));s.position.y=-.24;s.name='lampe';g.add(s)}
 else if(n==='ballon'||n==='bballon'){const q=grp(boule(.36,m('#ffffff'),0,0,0,{n:22})),v=new THREE.IcosahedronGeometry(.345,0).attributes.position,vu=new Set();for(let i=0;i<v.count;i++){const k=[v.getX(i),v.getY(i),v.getZ(i)].map(x=>x.toFixed(2)).join();if(vu.has(k))continue;vu.add(k);const d=cylindre(.11,.11,.05,m('#23232b'),v.getX(i),v.getY(i),v.getZ(i),{n:5});d.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(v.getX(i),v.getY(i),v.getZ(i)).normalize());q.add(d)}g=grp(peint(q,{plat:false,e:'#ff7a3c',ei:n==='ballon'?.12:.45}))}
 else if(n==='carte'){const q=new THREE.Mesh(new THREE.BoxGeometry(.44,.64,.03),carte3d('♠','#26304f'));q.rotation.z=-PI/2;g=grp(q)}
 else if(n==='tapis'){const q=new THREE.Mesh(new THREE.BoxGeometry(1.3,.07,.95),carte3d('♦','#d8262c')),r=new THREE.Mesh(new THREE.BoxGeometry(.98,.07,1.2),carte3d('♣','#26304f'));q.position.y=.02;r.position.y=-.06;r.rotation.y=.5;g=grp(q,r)}
 else if(n==='grosse'){const q=grp(boule(.5,m('#f7fbff'),0,0,0,{n:16}));for(const s of[-1,1]){const y=boule(.085,m('#1c1c22'),s*.17,.1,.45,{n:8}),b=boite(.24,.05,.06,m('#1c1c22'),s*.17,.24,.46);b.rotation.z=s*.45;q.add(y,b)}const b=boite(.3,.05,.06,m('#8f1f2b'),0,-.14,.48);q.add(b,cylindre(0,.07,.3,m('#ff8a2a'),0,.02,.58,{n:7}));q.children[q.children.length-1].rotation.x=PI/2;g=grp(peint(q,{plat:false}))}
 else if(n==='ressort'){const q=grp(boite(.95,.34,.8,m('#e2382f'),0,-.42,0,{a:.05}),boite(.97,.1,.82,m('#ffd21f'),0,-.42,0));for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.24,.035,6,14).rotateX(PI/2),m('#cfd6e2'));t.position.y=-.2+i*.09;q.add(t)}q.add(cylindre(.42,.42,.09,m('#4fb8ff'),0,.18,0,{n:18}));g=grp(peint(q,{plat:false,e:'#ff5a3a',ei:.1}))}
 else if(n==='gong'){const q=grp(cylindre(.42,.34,.14,m('#3c4152'),0,0,0,{n:20}),cylindre(.33,.33,.15,m('#ffc23a'),0,.01,0,{n:20}),cylindre(.12,.12,.17,m('#fff0b0'),0,.01,0,{n:12}),boite(.5,.09,.13,m('#7a4d2b'),-.62,0,0,{a:.04}));g=grp(peint(q,{plat:false,e:'#ffb52e',ei:.14}))}
 else if(n==='buche'){const q=grp(cylindre(.26,.26,.95,m('#6b3a22'),0,0,0,{n:14}),cylindre(.2,.2,.97,m('#f6dfb4'),0,0,0,{n:12}),cylindre(.1,.1,.99,m('#8a4a2a'),0,0,0,{n:10}));q.rotation.z=PI/2;const r=grp(q,boule(.1,m('#e2382f'),.12,.29,0,{n:8}),boule(.1,m('#e2382f'),-.02,.3,.08,{n:8}),boite(.2,.03,.1,m('#3f9b3a'),-.18,.28,0),cylindre(.27,.27,.3,m('#fff8ec'),-.02,.05,0,{n:14}));r.children[4].rotation.z=PI/2;g=grp(peint(r,{plat:false,e:'#ffcf9a',ei:.12}))}
 else if(n==='sirop'){const q=grp(cylindre(.2,.23,.46,m('#ff5a1f'),0,-.05,0,{n:14}),cylindre(.09,.17,.18,m('#ff8a3a'),0,.27,0,{n:12}),cylindre(.1,.1,.12,m('#fff1d0'),0,.4,0,{n:10}),cylindre(.235,.24,.18,m('#ffe25a'),0,-.05,0,{n:14}));g=grp(peint(q,{plat:false,e:'#ff7a2a',ei:.55}))}
 else if(n==='ski'){g=grp();for(const z of[-.16,.16]){const q=boite(1.7,.05,.13,m('#2f8bff'),.1,.03,z);const b=boite(.3,.05,.13,m('#dff4ff'),1.05,.1,z);b.rotation.z=.6;g.add(q,b)}g=grp(peint(g,{e:'#46a8ff',ei:.6}))}
 else if(n==='fusee'){const q=grp(cylindre(.26,.26,1.7,m('#7a35c9'),0,0,0,{n:14}),cylindre(0,.3,.5,m('#b8ff4a'),0,1.1,0,{n:14}),cylindre(.27,.27,.12,m('#ffd21f'),0,.5,0,{n:14}),cylindre(.27,.27,.12,m('#ffd21f'),0,-.5,0,{n:14}),boite(.08,.5,.8,m('#e2382f'),0,-.75,0),boite(.8,.5,.08,m('#e2382f'),0,-.75,0));q.rotation.z=-PI/2;g=grp(peint(grp(q),{plat:false,e:'#8a4fff',ei:.2}))}
 else if(n==='cube'){g=grp();const C=['#b04dff','#8a3bdc','#ff5fd2','#5f2fae'];for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(const z of[-.52,.52])g.add(boite(.42,.42,.42,m(C[(i*3+j*5+(z>0?1:0))%4]),(i-1.5)*.43,(j-1.5)*.43+.86,z*.62,{a:0}));g=grp(peint(g,{e:'#a03cff',ei:.35}))}
 else if(n==='bloc'){g=grp(peint(grp(boite(1.1,.32,.8,m('#b04dff')),boite(.5,.34,.82,m('#ff5fd2'),.2,0,0)),{e:'#c04dff',ei:.6}))}
 else if(n==='halo'){const q=grp(cylindre(1,.75,.16,m('#eaf4ff'),0,-.08,0,{n:26}));g=grp(peint(q,{plat:false,e:'#9fd8ff',ei:.5}));const r=new THREE.Mesh(new THREE.TorusGeometry(1.02,.06,8,36).rotateX(PI/2),lum('#ffd98a',2.3));g.add(r)}
 else g=grp(new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),lum('#fff')));
 g.traverse(q=>{if(q.isMesh)q.castShadow=false});return formes[n]=g}
const VISIBLE={gong:['gong',1.15,.35],buche:['buche',.9,.4],grosse:['grosse',.75,.45],ressort:['ressort',.85,.52],sirop:['sirop',1,.38]};

// ---------- Un combattant à l'écran ----------
class Corps{
 constructor(F,c,moi){this.F=F;const M=F.M;this.c=c;this.moi=moi;const r=this.r=new THREE.Group(),pv=this.pv=new THREE.Group();r.add(pv);pv.position.y=.86;this.p=new Perso({h:c.h,k:c.k,couleur:c.teinte||undefined});this.p.groupe.position.y=-.86;pv.add(this.p.groupe);M.scene.add(r);this.cj=CJ[c.i];
  this.nom=etiquette((c.n||'').slice(0,12),moi?'#ffd21f':this.cj,.42);this.nom.material.depthTest=false;this.nom.renderOrder=8;M.scene.add(this.nom);this.nb=this.nom.scale.clone();
  const t=this.fl=new THREE.Mesh(new THREE.ConeGeometry(.2,.26,4).rotateX(PI),lum(this.cj,1.5));t.visible=moi;M.scene.add(t);
  // bouclier
  this.bo=new THREE.Mesh(new THREE.SphereGeometry(1,26,18),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new THREE.Color(c.H.c)},t:{value:0},f:{value:0}},vertexShader:'varying vec3 n;varying vec3 w;void main(){vec4 v=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);w=normalize(-v.xyz);gl_Position=projectionMatrix*v;}',fragmentShader:'varying vec3 n;varying vec3 w;uniform vec3 c;uniform float t,f;void main(){float k=pow(1.-max(0.,dot(n,w)),1.7);gl_FragColor=vec4(mix(c,vec3(1.4),k*.55+f),.2+k*.75+f*.4);'+TON+'}'}));this.bo.visible=false;this.bo.renderOrder=4;M.scene.add(this.bo);
  // traînée
  const n=this.N=20,g=this.tg=new THREE.BufferGeometry();this.tp=new Float32Array(n*6);this.ta=new Float32Array(n*2);g.setAttribute('position',new THREE.BufferAttribute(this.tp,3));g.setAttribute('a',new THREE.BufferAttribute(this.ta,1));const I=[];for(let i=0;i<n-1;i++)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(I);this.tm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{c:{value:new THREE.Color(c.H.c)}},vertexShader:'attribute float a;varying float q;void main(){q=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float q;uniform vec3 c;void main(){gl_FragColor=vec4(mix(c,vec3(1.3),q*q*.7),q*.8);'+TON+'}'});this.tr=new THREE.Mesh(g,this.tm);this.tr.frustumCulled=false;this.tr.renderOrder=3;this.tr.visible=false;M.scene.add(this.tr);this.pts=[];
  this.yaw=c.dir*1.2;this.rz=0;this.sq=0;this.wg=0;this.wb=0;this.wt=0;this.arc=-1;this.sup={};this.pas=0;if(M.q<2)this.p.contour(M.q>0)}
 aide(n,o){let q=this.sup[n];if(o&&!q){q=this.sup[n]=forme(n).clone();this.F.M.scene.add(q)}if(q)q.visible=!!o;return q}
 maj(dt,al,joue){const c=this.c,p=this.p,F=this.F,M=F.M,m=c.m&&temps(c.m),st=c.st,x=c.px+(c.x-c.px)*al,y=c.py+(c.y-c.py)*al,vit=Math.hypot(c.kx,c.ky);
  const vis=c.vies>0&&st!=='mort'&&!c.absent;this.r.visible=vis;this.nom.visible=vis&&F.noms;this.fl.visible=vis&&this.moi&&F.noms;if(!vis){this.bo.visible=false;this.tr.visible=false;this.pts.length=0;for(const k in this.sup)this.sup[k].visible=false;return}
  const g=c.gel>0,trem=g&&(st==='touche'||st==='tenu')?(c.gel%2?.07:-.07):c.cha&&c.ch>.02&&st==='coup'?(H()-.5)*.05*c.ch:0;this.r.position.set(x+trem,y,0);
  // orientation
  const face=st==='renait'||F.fini&&F.gagnant===c?0:c.dir*(PI/2-(st==='coup'?.22:st==='lib'&&c.sol&&Math.abs(c.vx)<.5?.5:.3));let d=face-this.yaw;this.yaw+=d*(1-Math.exp(-22*dt));let ry=this.yaw;if(st==='coup'&&m.tourneY){const u=doux((c.f-m.tourneY[0])/(m.tourneY[1]-m.tourneY[0]));ry+=u*PI*6*c.dir}p.groupe.rotation.y=ry;
  // bascule du corps
  if(st==='coup'&&m.tourne){const u=doux((c.f-m.t1+3)/(m.t2-m.t1+7));this.rz=-c.dir*m.tourne*2*PI*(m.tourne===3?(c.f-m.t1)/(m.t2-m.t1)*.98:u);if(u>=1&&Math.abs(m.tourne)<3)this.rz=0}
  else if(c.vrille&&!c.sol&&vit>4&&(st==='touche'||st==='lib')){if(!g)this.rz+=dt*(c.kx>0?-1:1)*(5+vit*.45)}
  else{this.rz=((this.rz+PI)%(2*PI)+2*PI)%(2*PI)-PI;const b=st==='touche'?c.dir*.42:st==='tenu'?c.dir*.2:st==='tombe'?Math.sin(p.t*9)*.18:0;this.rz=lisse(this.rz,b,st==='touche'?24:14,dt)}
  this.pv.rotation.z=this.rz;this.sq=lisse(this.sq,0,11,dt);const e=1+borne(this.sq,-.4,.4);this.pv.scale.set(2-e>.6?1+(1-e)*.55:1,e,1+(1-e)*.55);
  // animation de base
  let an='repos',v=0;const V0=Math.abs(c.local?c.vx:c.nvx||0);if(st==='renait')an='repos';else if(st==='couche')an='ko';else if(F.fini&&F.gagnant===c&&c.sol)an='victoire';else if(!c.sol&&st!=='bord'&&st!=='tenu')an=(c.local?c.vy:c.nvy)+c.ky>1.5?'saut':'chute';else if(st==='lib'&&c.sol){v=V0>.35?V0*.82:0;if(c.local&&c.e.y<-.55&&V0<1.5)an='accroupi'}
  if(st==='esq'&&c.f<3&&p.act?.n!=='esquive')p.joue('esquive',c.eg==='s'?.38:.42);if(st!=='esq'&&p.act?.n==='esquive')p.act=null;
  p.maj(g?0:dt,{v,anim:an});if(st==='touche'||st==='tenu'||st==='etourdi'||st==='couche')p.vis.offset.x=.75;else if(st==='coup'&&m.gros)p.vis.offset.x=.5;
  // garde de combat, bouclier, accroche…
  const cible=st==='bord'?'bord':st==='tient'?'tient':st==='tenu'||st==='touche'||st==='etourdi'?'tenu':st==='bou'?'bouclier':null;if(cible)this.pc=cible;
  this.wg=lisse(this.wg,(st==='lib'||st==='attr')&&c.sol&&an==='repos'&&!v?.85:0,13,dt);pose(p,POSES.garde,this.wg);this.wb=lisse(this.wb,cible?1:0,cible?26:15,dt);if(this.pc)pose(p,POSES[this.pc],this.wb);
  if(st==='etourdi'){p.tete.rotation.z=Math.sin(p.t*7)*.35;if(H()<dt*7&&joue)M.part.jet(x+Math.cos(p.t*6)*.45,y+1.95,Math.sin(p.t*6)*.45,{n:1,c:'#ffe25a',v:.2,t:.5,s:.2,g:0})}else p.tete.rotation.z=0;
  if(st==='coup'){const f=c.f+(g||c.cha&&c.ch>0?0:al),t1=m.t1,t2=m.t2,A=POSES[m.pa]||POSES.garde,B=POSES[m.pf]||POSES.poingF;let w=1,k=0;if(f<t1){w=doux(f/Math.max(2,t1*.45));k=doux((f-(t1-2.6))/2.6)}else{k=1;const fin=t2+(m.d-t2)*.3;if(f>fin)w=1-doux((f-fin)/(m.d-fin))}pose(p,A,w,B,k);
   if(this.arc!==c.na&&f>=t1-1&&m.arc){this.arc=c.na;const[ax,ay,ar,ty]=m.arc,q=ARC[ty],gros=m.gros?1+c.ch*.25:1;F.ec.pose('arc',x+c.dir*ax*.35,y+ay,.55,ar*1.32*gros,m.gros?.3:.2,m.spe||m.gros?c.H.c:melangeC(c.H.c2,'#ffffff',.35),{mir:c.dir,a0:q[0],sw:q[1],suit:this.r,ox:c.dir*ax*.35,oy:ay});M.son(m.spe?m.son:'souffle',m.gros?.4:.2,this.r.position,m.gros?.8:1.25+H()*.2)}
   else if(this.arc!==c.na&&f>=t1-1){this.arc=c.na;M.son(m.son||'souffle',m.spe?.42:.2,this.r.position,1+H()*.15)}
   if(c.cha&&c.ch>0&&joue){if(H()<.5)M.part.jet(x+V(-.8,.8),y+V(.1,1.8),.3,{n:1,c:[c.H.c,c.H.c2],v:.3,haut:1.5+c.ch*2,t:.35,s:.12+c.ch*.12,g:-2,lum:1.8});p.eclair(.12+c.ch*.35*(.6+.4*Math.sin(p.t*30)),c.H.c)}
   if(m.vol&&f>=m.vol.de&&f<=m.vol.a&&joue&&!g)M.part.jet(x,y+.1,0,{n:c.h==='waytoto'?3:1,c:[c.H.c2,c.H.c],v:1.6,haut:-3,t:.45,s:.26,g:0,rayon:.9});
   if(m.pousse&&f>=t1&&f<=t2&&m.spe&&joue&&!g&&(m.pousse[0].a||m.tombe))M.part.jet(x-c.dir*.4,y+.7,0,{n:2,c:[c.H.c,c.H.c2],v:.8,t:.38,s:.2,g:0,rayon:.8,lum:1.4})}
  // accessoires des attaques spéciales
  const f=c.f,sp=st==='coup'&&m;const cube=sp&&m.cube&&f>=m.cube[0]&&f<=m.cube[1];let q=this.aide('cube',cube);if(q)q.position.set(x,y-.02,0);let cache=cube||sp&&m.cache&&f>=m.cache[0]&&f<=m.cache[1];this.pv.visible=!cache;
  q=this.aide('ski',sp&&m.ski&&f>=m.ski[0]&&f<=m.ski[1]);if(q&&q.visible){q.position.set(x,y,0);q.rotation.y=c.dir>0?0:PI;if(joue&&c.sol)M.part.jet(x-c.dir*.7,y+.1,0,{n:2,c:['#ffffff','#bfe4ff'],v:1.8,haut:1.5,t:.4,s:.2,g:5})}
  q=this.aide('fusee',sp&&m.fusee&&f>=m.fusee[0]&&f<=m.fusee[1]);if(q&&q.visible){q.position.set(x+c.dir*.25,y+.42,0);q.rotation.y=c.dir>0?0:PI;if(joue)M.part.jet(x-c.dir*1,y+.42,0,{n:3,c:['#ffe25a','#ff8a2a','#b8ff4a'],v:2,t:.3,s:.32,g:0,lum:2,dir:new THREE.Vector3(-c.dir,0,0),cone:.4})}
  q=this.aide('tapis',sp&&m.tapis&&f>=m.tapis[0]&&f<=m.tapis[1]);if(q&&q.visible){q.position.set(x,y-.05,0);q.rotation.y+=dt*5}
  q=this.aide('halo',st==='renait');if(q&&q.visible){q.position.set(x,y,0);q.rotation.y+=dt*1.5}
  // objet en main
  const ob=c.obj?OBJETS[c.obj.k].id:null;if(ob!==this.ob){if(this.om)this.om.removeFromParent();this.om=null;this.ob=ob;if(ob){this.om=forme(VISIBLE[ob][0]).clone();if(ob==='gong'){this.om.position.set(0,-.05,.62);this.om.rotation.set(0,-PI/2,PI/2);this.om.scale.setScalar(1.05)}else{this.om.position.set(0,-.05,.25);this.om.scale.setScalar(.62)}p.mainD.add(this.om)}}
  // états visibles
  if(c.inv>0&&st!=='renait'||st==='renait')p.eclair(.18+.16*Math.sin(p.t*22),'#ffffff');if(c.turbo>0&&joue){p.eclair(.2+.1*Math.sin(p.t*14),'#ff8a2a');if(H()<dt*22)M.part.jet(x-c.dir*.2,y+V(.1,1.4),0,{n:1,c:['#ff8a2a','#ffe25a'],v:.6,haut:1.4,t:.45,s:.22,g:-1,lum:1.7})}if(c.ral>0&&joue){p.eclair(.22,'#7fc8ff');if(H()<dt*9)M.part.jet(x,y+V(.2,1.6),.2,{n:1,c:['#ffffff','#bfe4ff'],v:.4,t:.5,s:.12,g:1,rayon:.8})}
  if(c.pct>=100&&joue&&H()<dt*(c.pct>150?9:4))M.part.jet(x,y+1.3,-.1,{n:1,c:['#ffffff','#d9d4e0'],v:.4,haut:1.2,t:.6,s:.24,g:-.6,rayon:.6});
  // bouclier
  const b=st==='bou'||st==='esq'&&c.eg!=='m'&&false;this.bo.visible=b;if(b){const s=(.62+.55*c.bou/100)*(1+.02*Math.sin(p.t*30));this.bo.position.set(x,y+.86,0);this.bo.scale.setScalar(s);const u=this.bo.material.uniforms;u.f.value=lisse(u.f.value,0,9,dt);u.c.value.set(c.H.c).lerp(ROUGE,1-Math.min(1,c.bou/45))}
  // traînée
  const tr=(st==='touche'&&vit>13||c.rapide||st==='coup'&&m.spe&&f>=m.t1&&f<=m.t2+2&&Math.hypot(c.x-c.px,c.y-c.py)>.12||st==='lib'&&vit>12);if(!g){if(tr)this.pts.unshift([x,y+.86,st==='touche'?1:.62]);else if(this.pts.length)this.pts.pop();if(this.pts.length>this.N)this.pts.length=this.N;if(!tr&&this.pts.length)this.pts.pop()}
  const P=this.pts;this.tr.visible=P.length>2;if(P.length>2){this.tm.uniforms.c.value.set(st==='touche'?this.ct||c.H.c:c.H.c);for(let i=0;i<this.N;i++){const j=Math.min(i,P.length-1),a=P[j],o=P[Math.min(j+1,P.length-1)],z=P[Math.max(0,j-1)];let nx=-(z[1]-o[1]),ny=z[0]-o[0];const l=Math.hypot(nx,ny)||1,k=1-j/(P.length-1),w=.5*k*a[2];nx*=w/l;ny*=w/l;this.tp.set([a[0]+nx,a[1]+ny,-.25,a[0]-nx,a[1]-ny,-.25],i*6);this.ta[i*2]=this.ta[i*2+1]=k*(i<P.length?1:0)}this.tg.attributes.position.needsUpdate=this.tg.attributes.a.needsUpdate=true}
  // course : poussière
  if(v>5&&joue&&(this.pas+=dt*v)>2.6){this.pas=0;M.part.jet(x-c.dir*.25,y+.06,.1,{n:2,c:F.sol,v:.7,haut:.7,t:.35,s:.17,g:2})}
  // nom
  const s=F.ech;this.nom.position.set(x,y+2.15+.2*s,.2);this.nom.scale.set(this.nb.x*s,this.nb.y*s,1);if(this.fl.visible){this.fl.position.set(x,y+2.62+.42*s+Math.sin(p.t*5)*.07,.2);this.fl.scale.setScalar(s);this.fl.rotation.y+=dt*3}}
 detruit(){this.p.detruit();for(const o of[this.r,this.nom,this.fl,this.bo,this.tr])o.removeFromParent();this.nom.material.map.dispose();this.nom.material.dispose();this.tg.dispose();this.tm.dispose();this.bo.geometry.dispose();this.bo.material.dispose();this.fl.geometry.dispose();this.fl.material.dispose();for(const k in this.sup)this.sup[k].removeFromParent()}
}
const ROUGE=new THREE.Color('#ff2a1a');
const melangeC=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();

// ---------- La scène de combat ----------
const POUSSIERE=[['#d8f0b8','#ffffff'],['#a59fd0','#d8d2ff'],['#ff9a4a','#8a7078']];
export class Vue{
 constructor(M,A,te,o={}){formes={};this.M=M;this.A=A;this.te=te;this.moi=o.moi??-1;this.cmd=o.cmd;this.ec=new Eclats(M);this.C=[];this.tirs=new Map();this.objs=new Map();this.mots=[];this.noms=true;this.sol=POUSSIERE[te];this.fini=false;this.gagnant=null;this.ech=1;this.cx=0;this.cy=2.6;this.ch=13;this.ralenti=0;this.zoom=null;this.ray=[];this.tac=false;this.surFil=o.fil||(()=>{});M.ouie=60}
 equipe(){for(const q of this.C)q.detruit();this.C=this.A.c.map(c=>new Corps(this,c,c.i===this.moi))}
 mot(t,x,y,c='#ffd21f',g=1){if(this.mots.length>9)return;const e=this.M.el('div','choc-mot',t);e.style.color=c;e.style.fontSize=`calc(clamp(17px,3.6vmin,30px)*${g})`;this.mots.push({e,x,y,t:0})}
 secoue(v){this.M.secousse=Math.min(.75,Math.max(this.M.secousse,v*calme))}
 // ---------- événements du combat ----------
 joue(e){const M=this.M,P=M.part,ec=this.ec,p=(x,y)=>new THREE.Vector3(x,y,0),C=c=>c&&this.C[c.i];const c=e.c,k=C(c);
  switch(e.t){
   case'saut':k.sq=.24;P.jet(c.x,c.y+.05,0,{n:6,c:this.sol,v:1.8,t:.35,s:.2,g:1});M.son('souffle',.16,k.r.position,1.5);break;
   case'double':k.sq=.28;ec.pose('onde',c.x,c.y+.1,0,1.1,.3,c.H.c,{plat:1,sw:.9});P.jet(c.x,c.y+.1,0,{n:7,c:[c.H.c,'#ffffff'],v:1.6,haut:-1,t:.35,s:.18,g:0});M.son('souffle',.2,k.r.position,1.75);break;
   case'sol':if(e.v>5){k.sq=-Math.min(.3,e.v*.018);P.jet(c.x,c.y+.05,0,{n:Math.min(9,e.v*.5|0),c:this.sol,v:2,haut:.4,t:.35,s:.2,g:2});if(e.v>10)M.son('chute',.14,k.r.position,1.3)}break;
   case'rapide':P.jet(c.x,c.y+1,.2,{n:4,c:'#ffffff',v:.5,t:.22,s:.28,g:0});break;
   case'esquive':P.jet(c.x,c.y+.5,0,{n:5,c:['#ffffff',c.H.c],v:1.4,t:.3,s:.18,g:0});M.son('souffle',.15,k.r.position,1.35);break;
   case'leve':M.son('verre',.06,k.r.position,2);break;
   case'bord':P.jet(c.x-c.bs*.3,-.05,.3,{n:7,c:this.sol,v:1.3,t:.35,s:.16,g:3});M.son('bois',.22,k.r.position,1.4);break;
   case'plein':ec.pose('etoile',c.x,c.y+1,.6,1.5,.25,c.H.c2);M.son('grelots',.16,k.r.position,1.6);break;
   case'lache':k.sq=.14;break;
   case'tp':for(const[x,y]of[[e.x0,e.y0],[e.x1,e.y1]]){P.jet(x,y+.9,0,{n:16,c:[c.H.c,c.H.c2],v:2.6,t:.42,s:.24,g:0,rayon:.7,lum:1.7});ec.pose('onde',x,y+.9,.3,1.5,.3,c.H.c)}break;
   case'bloc':this.trace('bloc',c.x,c.y-.15,.55);P.jet(c.x,c.y,0,{n:9,c:[c.H.c,c.H.c2],v:2.4,t:.4,s:.2,g:5});M.son('touche',.28,k.r.position,1+H()*.4);break;
   case'choc':ec.pose('onde',e.x,e.y+.08,0,3.1,.42,c.H.c,{plat:1,sw:1});P.jet(e.x,e.y+.1,0,{n:22,c:[...this.sol,c.H.c],v:5,haut:2.2,t:.55,s:.28,g:9});M.son('gros',.4,k.r.position,1.05);this.secoue(.2);break;
   case'onde':ec.pose('onde',e.x,e.y,.4,2.5,.35,c.H.c);ec.pose('onde',e.x,e.y,.4,1.7,.3,'#ffffff');break;
   case'rayon':this.rayon(e);break;
   case'boum':{const x=e.x,y=e.y;ec.pose('etoile',x,y,.8,e.r*1.25,.24,'#ffb52e',{a0:H()*6});ec.pose('onde',x,y,.6,e.r*1.5,.42,'#ff8a2a');P.jet(x,y,0,{n:30,c:['#ffe25a','#ff8a2a','#ff4a1f',c?c.H.c:'#fff'],v:7,t:.5,s:.42,g:3,freine:3,lum:1.8});P.jet(x,y,0,{n:10,c:['#6a6472','#8d8796'],v:2.4,haut:1.4,t:.95,s:.7,g:-1,freine:2});M.son('boum',.6,p(x,y),.9+H()*.2);this.secoue(.3);break}
   case'tirage':{const q=TIRAGE[e.n];this.mot(['♣ ','♥ ','♦ ','♠ '][e.n]+q.nom,c.x,c.y+2.4,e.n===1||e.n===2?'#ff6a7a':'#cfd9ff',1.1);ec.pose('etoile',c.x,c.y+1.9,.6,1,.3,c.H.c2);M.son('carte',.5,k.r.position);break}
   case'soin':this.mot('−'+Math.round(e.v)+' %',c.x,c.y+2.2,'#7dff8a',1.1);P.jet(c.x,c.y+.8,.1,{n:16,c:['#7dff8a','#e4ffd9'],v:1.2,haut:2,t:.8,s:.22,g:-1,rayon:.8});M.son('grelots',.3,k.r.position,1.3);break;
   case'touche':this.impact(e);break;
   case'garde':{const v=C(e.v);v.bo.material.uniforms.f.value=.9;P.jet(e.x,e.y,.4,{n:7,c:['#ffffff',e.v.H.c],v:4,t:.25,s:.16,g:0});ec.pose('onde',e.x,e.y,.6,.9,.22,e.v.H.c);M.son('bois',.34,v.r.position,.9+H()*.2);break}
   case'parade':{const v=C(e.v);ec.pose('etoile',e.x,e.y,.7,1.7,.32,'#9ff0ff',{a0:H()});ec.pose('onde',e.v.x,e.v.y+.9,.6,2.2,.35,'#ffffff');this.mot('PARADE !',e.v.x,e.v.y+2.4,'#9ff0ff',1.15);M.son('fer',.55,v.r.position,1.25);v.p.eclair(.9);break}
   case'contre':{const v=C(e.v);ec.pose('etoile',e.x,e.y,.7,2,.36,'#ffb03a');this.mot('RIPOSTE !',e.v.x,e.v.y+2.4,'#ff7a4a',1.2);M.son('lame',.6,v.r.position,.85);this.secoue(.16);break}
   case'brise':P.jet(c.x,c.y+.9,.2,{n:26,c:[c.H.c,'#ffffff'],v:6,t:.6,s:.26,g:8,lum:1.4});ec.pose('onde',c.x,c.y+.9,.5,2.4,.4,c.H.c);this.mot('BRISÉ !',c.x,c.y+2.3,'#ff6a5a',1.2);M.son('verre',.6,k.r.position);this.secoue(.2);break;
   case'rebond':k.sq=-.3;P.jet(c.x,c.y+.1,0,{n:10,c:this.sol,v:3,haut:1.5,t:.4,s:.24,g:6});ec.pose('onde',c.x,c.y+.1,0,1.4,.28,'#ffffff',{plat:Math.abs(c.ky)>3?1:0});M.son('chute',.35,k.r.position,.9);this.secoue(.1);break;
   case'rattrape':this.mot('RATTRAPÉ',c.x,c.y+2.2,'#ffffff',.85);P.jet(c.x,c.y+.1,0,{n:8,c:['#ffffff',c.H.c],v:2,t:.3,s:.18,g:0});break;
   case'prise':M.son('mache',.25,C(e.v).r.position,1.2);P.jet(e.v.x,e.v.y+1,.3,{n:5,c:'#ffffff',v:1.6,t:.22,s:.16,g:0});break;
   case'ko':this.ko(e);break;
   case'renait':k.pts.length=0;k.rz=0;break;
   case'quitte':P.jet(c.x,c.y,0,{n:14,c:['#eaf4ff','#ffd98a'],v:2.6,t:.5,s:.2,g:4});break;
   case'tir':{const t=e.p;M.son({ballon:'ballon',bballon:'ballon',neige:'neige',vague:'neige',lame:'epee',carte:'carte',petard:'touche',mine:'bois',grosse:'neige',ressort:'bois'}[t.ty]||'touche',.24,p(t.x,t.y),1+H()*.15);if(t.ty==='ballon'||t.ty==='lame')ec.pose('onde',t.x,t.y,.4,.9+t.ch,.25,this.A.c[t.f]?.H.c||'#fff');break}
   case'poseTir':M.son('bois',.2,p(e.p.x,e.p.y),1.2);break;
   case'rebTir':P.jet(e.p.x,e.p.y-.2,0,{n:4,c:this.sol,v:1.5,t:.25,s:.16,g:3});M.son(e.p.ty==='petard'?'bois':'ballon',.2,p(e.p.x,e.p.y),1.2);break;
   case'finTir':{const t=e.p,n={neige:['#ffffff','#bfe4ff'],pixel:['#b04dff','#ff9be6'],carte:['#ffffff','#8fa8ff'],ballon:['#ffffff','#ff7a3c'],grosse:['#ffffff','#dcefff'],lame:['#ff6a2a','#ffd25a']}[t.ty];if(n)P.jet(t.x,t.y,.1,{n:t.ty==='grosse'?26:9,c:n,v:t.ty==='grosse'?5:3,t:.4,s:t.ty==='grosse'?.32:.2,g:5});if(e.quoi&&t.ty==='neige'||t.ty==='grosse')M.son('neige',.3,p(t.x,t.y));break}
   case'ressort':{const q=this.tirs.get(e.p.id);if(q)q.bond=1;P.jet(e.p.x,e.p.y+.3,0,{n:12,c:['#ffd21f','#4fb8ff'],v:3,haut:4,t:.45,s:.2,g:6});M.son('ballon',.45,p(e.p.x,e.p.y),.7);break}
   case'objet':M.son('grelots',.22,null,1.2);break;
   case'prend':P.jet(e.o.x,e.o.y+.5,.2,{n:12,c:['#ffe25a','#ffffff'],v:2.4,t:.45,s:.18,g:0});M.son({buche:'mache',sirop:'avale'}[OBJETS[e.o.k].id]||'jeton',.4,p(e.o.x,e.o.y));this.mot(OBJETS[e.o.k].nom,e.c.x,e.c.y+2.5,'#fff3b0',.8);break;
   case'perd':P.jet(c.x,c.y+1,.2,{n:8,c:['#ffc23a','#3c4152'],v:4,haut:3,t:.6,s:.2,g:9});break}}
 impact(e){const M=this.M,P=M.part,v=this.C[e.v.i],a=e.a,V=e.V||0,dg=e.dg,c=a?a.H.c:'#ffffff',c2=a?a.H.c2:'#fff3c8',gr=dg+V*.28,pos=v.r.position,moi=e.v.i===this.moi||a&&a.i===this.moi;v.p.eclair(Math.min(1,.4+dg*.05));v.sq=-.2;v.ct=a?a.H.c:'#ff8a2a';if(!v.p.act)v.p.joue('touche',.3);
  this.ec.pose('etoile',e.x,e.y,.75,borne(.42+gr*.075,.5,2.5),.16+gr*.007,c,{a0:H()*6});if(gr>11)this.ec.pose('etoile',e.x,e.y,.8,borne(.25+gr*.045,.4,1.6),.14+gr*.006,'#ffffff',{a0:H()*6});if(V>17)this.ec.pose('onde',e.x,e.y,.6,borne(V*.085,1.2,3.6),.38,c2);
  const d=e.ang!==undefined?new THREE.Vector3(Math.cos(e.ang),Math.sin(e.ang),0):null;P.jet(e.x,e.y,.3,{n:Math.min(34,5+gr*1.1|0),c:e.fx==='lave'?['#ffe25a','#ff6a1f']:e.fx==='neige'||e.fx==='vague'?['#ffffff','#9fd6ff']:[c,c2,'#ffffff'],v:3+V*.22,t:.32+gr*.008,s:.13+Math.min(.2,gr*.006),g:4,dir:V>14?d:null,cone:.55,lum:1.6});
  const s=dg<4?'coup1':dg<8?'coup2':dg<13?'coup3':'gros';M.son(s,borne(.22+dg*.028,.2,.72),pos,.92+H()*.16);if(e.fx==='gong')M.son('cloche',.4,pos,.8);else if(e.fx==='lave'){M.son('souffle',.5,pos,.7);M.son('fer',.15,pos,.6)}else if(e.fx==='neige'||e.fx==='vague'||e.fx==='grosse')M.son('neige',.4,pos);else if(e.fx==='carte')M.son('carte',.35,pos);if(V>24)M.son('choc',borne(V*.012,.2,.6),pos);
  if(gr>7)this.secoue(borne(gr*.012,.03,.42));if(moi&&this.cmd&&dg>3)this.cmd.vibre(Math.min(140,30+gr*4),Math.min(1,.25+gr*.03));
  // coup final : si ça sort et que c'est la dernière vie d'un combat qui se termine
  if(e.sort&&V>18){const viv=this.A.vivants();if(e.v.vies<=1&&viv.length<=2&&!this.zoom){this.zoom={c:e.v,t:0,d:1.15,x:e.v.x,y:e.v.y+1};this.ralenti=1;this.ec.pose('onde',e.x,e.y,.7,5,.7,'#ffffff');M.son('gros',.7,null,.8);this.secoue(.5)}else if(e.v.vies<=1||V>32){this.M.secousse=Math.max(this.M.secousse,.3*calme)}}}
 ko(e){const M=this.M,L=this.A.te.lim,c=e.c,x=borne(e.x,L.g,L.d),y=borne(e.y,L.b,L.h),a=Math.atan2((L.h+L.b)/2-y,-x),haut=e.y>=L.h-.3,b=haut?-PI/2:e.y<=L.b+.3?PI/2:x>0?PI:0,col=c.H.c;this.C[c.i].pts.length=0;
  const ln=17,cx=x+Math.cos(b)*ln*.46,cy=y+Math.sin(b)*ln*.46;this.ec.pose('colonne',cx,cy,.9,2.5,.85,col,{sy:ln/2,rz:b-PI/2});this.ec.pose('colonne',cx,cy,.95,1.2,.6,'#ffffff',{sy:ln/2,rz:b-PI/2});this.ec.pose('onde',x,y,.8,7,.75,col);this.ec.pose('onde',x,y,.8,4.5,.5,'#ffffff');
  M.part.jet(x,y,0,{n:70,c:[col,c.H.c2,'#ffffff','#ffd21f'],v:17,t:1.05,s:.42,g:6,freine:1.6,dir:new THREE.Vector3(Math.cos(b),Math.sin(b),0),cone:.75,lum:1.7});M.son('boum',.62,null,.75);M.son('choc',.5);this.secoue(e.fini?.62:.45);if(c.i===this.moi&&this.cmd)this.cmd.vibre(260,1);this.surFil(e)}
 rayon(e){const c=e.c,l=8.8;let q=this.ray.find(r=>!r.on);if(!q){q=new THREE.Group();const a=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,12,1,true).rotateZ(PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,1.75,.35),transparent:true,opacity:.75,depthWrite:false})),b=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1,10,1,true).rotateZ(PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,2.6,2.2)}));q.add(a,b);q.renderOrder=6;this.M.scene.add(q);this.ray.push(q)}q.on=true;q.visible=true;q.t=0;q.e=.3+.38*e.ch;q.position.set(e.x+e.d*(l/2+.4),e.y+.98,.1);q.scale.set(l,q.e,q.e);this.ec.pose('etoile',e.x+e.d*.6,e.y+.98,.7,1.1+e.ch,.25,'#ffe25a');for(let i=0;i<9;i++)this.M.part.jet(e.x+e.d*(1+i),e.y+.98,.1,{n:2,c:['#ffe25a','#ffffff'],v:2,t:.35,s:.18,g:0,lum:2});this.M.son('brise',.4,q.position,1.5-e.ch*.5);this.secoue(.06+e.ch*.16)}
 trace(n,x,y,d){const q=forme(n).clone();q.position.set(x,y,0);q.t=0;q.d=d;this.M.scene.add(q);(this.tra=this.tra||[]).push(q)}
 // ---------- chaque image ----------
 maj(dt,al,joue=true){const M=this.M,A=this.A;for(const q of this.C)q.maj(dt,al,joue);this.ec.maj(dt);
  for(const q of this.ray)if(q.on){q.t+=dt;const k=1-q.t/.24;if(k<=0){q.on=false;q.visible=false}else q.scale.y=q.scale.z=q.e*(k>.8?1.25:Math.pow(k,.6))}
  if(this.tra)this.tra=this.tra.filter(q=>{q.t+=dt;const k=q.t/q.d;if(k>=1){q.removeFromParent();return false}q.scale.setScalar(k<.7?1:1-(k-.7)/.3);return true});
  // projectiles
  for(const p of A.tirs){let q=this.tirs.get(p.id);if(!q){q=forme(p.ty).clone();q.n=p;this.tirs.set(p.id,q);M.scene.add(q)}q.n=p;const x=p.px+(p.x-p.px)*al,y=p.py+(p.y-p.py)*al,t=p.t+al,s=p.r/p.D.r,d=p.vx<0?-1:1;q.position.set(x,y,0);q.scale.setScalar(s*(p.D.vie-p.t<12?Math.max(.1,(p.D.vie-p.t)/12):1));
   if(p.ty==='pixel'){q.rotation.set(t*.16,t*.21,0)}else if(p.ty==='carte'){q.rotation.set(t*.45,0,Math.atan2(p.vy,p.vx))}else if(p.ty==='lame'){q.rotation.set(0,d>0?0:PI,0)}else if(p.ty==='vague'){q.rotation.y=d>0?0:PI;q.scale.y=s*(1+.2*Math.sin(t*.6))*Math.min(1,(p.D.vie-p.t)/8)}else if(p.ty==='mine'){const l=q.getObjectByName('lampe');if(l)l.visible=p.t%(p.t<42?6:36)<(p.t<42?3:12);q.position.y+=.0}else if(p.ty==='ressort'){q.bond=lisse(q.bond||0,0,5,dt);q.scale.y=1+q.bond*.8}else{q.rotation.z-=p.vx*dt/Math.max(.25,p.r)}
   if(joue&&H()<dt*34){const c={pixel:['#b04dff','#ff9be6'],neige:['#ffffff','#bfe4ff'],vague:['#ffffff','#9fd6ff'],lame:['#ff8a2a','#ffd25a'],petard:['#ffe25a','#ff8a2a'],ballon:['#ff9a5a','#ffffff'],bballon:['#ff6a2a','#ffe25a'],carte:['#cfd9ff'],grosse:['#ffffff']}[p.ty];if(c&&!p.sol||p.ty==='grosse')M.part.jet(x,y+(p.ty==='petard'?.4:p.ty==='vague'?.5:0),0,{n:1,c,v:.7,t:.35,s:p.ty==='vague'?.3:.18,g:p.ty==='vague'?3:0,lum:1.5})}}
  for(const[k,q]of this.tirs)if(q.n.mort||!A.tirs.includes(q.n)){q.removeFromParent();this.tirs.delete(k)}
  // objets
  for(const o of A.objs){let q=this.objs.get(o.id);if(!q){const id=OBJETS[o.k].id,F=VISIBLE[id];q=new THREE.Group();q.f=forme(F[0]).clone();q.f.scale.setScalar(F[1]);q.dy=F[2];if(id==='gong')q.f.rotation.x=.9;const hl=new THREE.Mesh(new THREE.RingGeometry(.52,.66,28).rotateX(-PI/2),lum('#ffe25a',1.8));hl.position.y=.03;q.add(q.f,hl);q.o=o;this.objs.set(o.id,q);M.scene.add(q)}q.o=o;q.position.set(o.px+(o.x-o.px)*al,o.py+(o.y-o.py)*al,0);q.f.position.y=q.dy+.12+Math.sin(o.t*.08)*.09;q.f.rotation.y+=dt*1.6;q.visible=o.dem<=0&&(o.t<860||o.t%10<6);if(!o.sol&&joue&&H()<dt*20)M.part.jet(q.position.x,q.position.y+.8,0,{n:1,c:['#ffe25a','#ffffff'],v:.4,t:.5,s:.16,g:0})}
  for(const[k,q]of this.objs)if(q.o.mort||!A.objs.includes(q.o)){q.removeFromParent();q.children[1].geometry.dispose();q.children[1].material.dispose();this.objs.delete(k)}
  // petits mots flottants
  this.mots=this.mots.filter(m=>{m.t+=dt;if(m.t>1.05){m.e.remove();return false}const s=M.ecran(new THREE.Vector3(m.x,m.y+m.t*.9,0));if(s)m.e.style.transform=`translate(${borne(s.x,50,M.w-50)|0}px,${borne(s.y,30,M.h-30)|0}px) translate(-50%,-50%) scale(${m.t<.12?.5+m.t*6:Math.max(.8,1.22-(m.t-.12)*1.2)})`;m.e.style.opacity=m.t>.75?1-(m.t-.75)/.3:1;return true});
  this.camera(dt,al)}
 camera(dt,al){const M=this.M,A=this.A,L=A.te.lim,w=M.w||1,h=M.h||1,asp=w/h,port=asp<.85,T=Math.tan(M.cam.fov*PI/360),bas=this.basPx||0,haut=this.hautPx||0,ut=Math.max(.45,(h-bas-haut)/h);
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,n=0;const moi=A.c[this.moi];for(const c of A.c){if(c.vies<=0||c.absent||c.st==='mort')continue;const x=borne(c.x,L.g+2,L.d-2),y=borne(c.y,L.b+2,L.h-2.5);if(c.st==='renait'&&c!==moi)continue;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);n++}
  if(!n){x0=-4;x1=4;y0=0;y1=3}let lw=x1-x0+(port?4.2:6.4),lh=y1-y0+(port?5.4:5.2),mn=port?0:8.2,Hh=Math.max(lh,lw/asp,mn,port?8.6/asp*ut:0),mx=port?15.5/asp*ut:16.8;let cx=(x0+x1)/2,cy=(y0+y1)/2+.9;if(Hh>mx){Hh=mx;const c=moi&&moi.vies>0&&moi.st!=='mort'?moi:null;if(c){const dx=Hh*asp/2-2.2,dy=Hh/2-2.4;cx=borne(cx,c.x-dx,c.x+dx);cy=borne(cy,c.y+1-dy,c.y+1+dy)}}
  if(this.vise){cx=this.vise.x;cy=this.vise.y;Hh=this.vise.h}
  Hh/=ut;const ka=this.vise?6:3.6;this.cx=lisse(this.cx,cx,ka,dt);this.cy=lisse(this.cy,cy,ka,dt);this.ch=lisse(this.ch,Hh,Hh>this.ch?5:2.2,dt);let X=this.cx,Y=this.cy,Z=this.ch;
  if(this.zoom){const z=this.zoom,c=z.c;z.t+=dt;if(c.st!=='mort'){z.x=c.px+(c.x-c.px)*al;z.y=c.py+(c.y-c.py)*al+.9}const k=doux(z.t/.12)*(1-doux((z.t-.55)/.5));X=melange(X,borne(z.x,L.g+3,L.d-3),k);Y=melange(Y,borne(z.y,-3,L.h-3),k);Z=melange(Z,(port?9:6.4)/ut,k);if(z.t>z.d)this.zoom=null}
  const D=Z/2/T;Y-=(bas-haut)/2/h*Z;M.cam.position.set(X*.93+(this.vise?.dx||0),Y+D*.085,D);M.cam.lookAt(X,Y,0);M.cam.updateMatrixWorld();this.ech=borne(Z/13,.8,2.1)*(port?.8:1);this.cible=this.cible||new THREE.Vector3();this.cible.set(X*.5,1,0);M.suit(this.cible)}
 /** à faire avant un nouveau combat dans la même partie */
 vide(){for(const q of this.C)q.detruit();this.C=[]}
 detruit(){this.vide();for(const k in formes)formes[k].traverse(q=>{if(q.geometry)q.geometry.dispose();if(q.material){if(q.material.map)q.material.map.dispose();q.material.dispose()}});formes={}}
}
