// Héros 3D originaux de la bande, entièrement fabriqués et animés par le code (aucun modèle ni personnage existant).
import {THREE,RoundedBoxGeometry,mergeGeometries,lisse,etiquette,mobile} from './moteur.js';
// peau, cheveux, coupe, haut, manches, bas, jambes nues ?, chaussures, accessoire, couleur du héros
export const STYLE={
 resop:{peau:'#ffdcc4',yeux:['#8b5cff','#ff3d81'],chev:'#1d1a26',coupe:'meches',haut:'#23232c',man:'#23232c',bas:'#2449a8',short:1,pied:'#17171c',plus:['oreilles','cravate'],c:'#a03cff'},
 waytoto:{peau:'#f6d2b8',yeux:['#4fb4ff','#4fb4ff'],chev:'#eef4ff',coupe:'pointes',haut:'#31364c',man:'#31364c',bas:'#3b4260',pied:'#24262f',plus:['lunettesski','colhaut'],c:'#2f8bff'},
 mitzer:{peau:'#f3c9a8',yeux:['#e2231a','#e2231a'],chev:'#1c1719',coupe:'pointes',haut:'#201d22',man:'#201d22',bas:'#201d22',pied:'#d8262c',plus:['echarpe','ceinture'],c:'#e2231a'},
 purple:{peau:'#d9a57c',yeux:['#4a2f1a','#4a2f1a'],chev:'#2b2430',coupe:'turban',haut:'#6b2f96',man:'#25212b',bas:'#2b2830',pied:'#1f1d22',plus:['bicolore','ceinture'],c:'#9a4dff'},
 wotoz:{peau:'#1c1c22',yeux:['#1c1c22','#1c1c22'],chev:'#ffd62e',coupe:'triangle',haut:'#ffd62e',man:'#1c1c22',bas:'#1c1c22',pied:'#1c1c22',plus:['cyclope'],c:'#ffcf12'},
 koro:{peau:'#f2c8a4',yeux:['#4a2f1a','#4a2f1a'],chev:'#4a2c1c',coupe:'boucles',haut:'#f4f4f6',man:'#f2c8a4',bas:'#23232b',pied:'#ffffff',plus:['col'],c:'#ff7a3c'},
 joker:{peau:'#c98d5e',yeux:['#2a1a10','#2a1a10'],chev:'#18141a',coupe:'boucles',haut:'#f3e6d0',man:'#26304f',bas:'#26304f',short:1,pied:'#23232b',plus:['lunettes','collier'],c:'#a9bcf0'}
};
export const CHAPEAUX=['','bonnet','casquette','couronne','cornes','aureole','hautdeforme','casque','oreilleslapin','flamme'];
const C=c=>new THREE.Color(c);
function morceau(g,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0){let q=g.index?g.toNonIndexed():g.clone();for(const a of Object.keys(q.attributes))if(a!=='position'&&a!=='normal')q.deleteAttribute(a);q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)));const n=q.attributes.position.count,k=C(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);q.setAttribute('color',new THREE.BufferAttribute(a,3));return q}
/* téléphone : formes plus simples, invisibles sur petit écran */
const TEL=mobile(),N=n=>TEL?Math.max(6,Math.round(n*.68)):n,S=(r,n=16)=>new THREE.SphereGeometry(r,N(n),Math.ceil(N(n)*.7)),K=(r,l,n=12)=>new THREE.CapsuleGeometry(r,l,TEL?3:5,N(n)),CO=(r,h,n=8)=>new THREE.ConeGeometry(r,h,n),CY=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,N(n)),TO=(r,t,n=20,a=6.284)=>new THREE.TorusGeometry(r,t,TEL?5:8,N(n),a),B=(w,h,d,a=.03)=>new RoundedBoxGeometry(w,h,d,TEL||a<.025?1:2,a);
function triangle(H){const f=new THREE.Shape(),P=[[-.5,-.5],[.5,-.5],[0,.68]],l=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];P.forEach((p,i)=>{const a=l(p,P[(i+2)%3],.07),b=l(p,P[(i+1)%3],.07);i?f.lineTo(...a):f.moveTo(...a);f.quadraticCurveTo(...p,...b)});const g=new THREE.ExtrudeGeometry(f,{depth:.24,bevelEnabled:true,bevelSize:.03,bevelThickness:.05,bevelSegments:3,curveSegments:6});g.translate(0,0,-.12);
 const t=[morceau(g,H),morceau(B(.99,.075,.37,.03),'#1c1c22',0,-.39,0),morceau(CY(.085,.085,.03,18),'#ffd62e',.02,-.4,.2,1,1,1,1.57),morceau(B(.09,.025,.02,.01),'#1c1c22',.02,-.4,.222),morceau(S(.12,14),'#ffe678',.1,-.09,.2,1.15,.85,.7),morceau(S(.055,12),'#1c1c22',.12,-.01,.29,1.3,.85,.7)];for(const k of[-1,1])t.push(morceau(K(.045,.14),'#1c1c22',k*.27,.2,0,1,1,.6,0,0,-k*1.05),morceau(S(.12,12),'#1c1c22',k*.42,.13,0,.7,1.45,.45,0,0,k*.28));return t}
function visage(s){const k=document.createElement('canvas');k.width=1024;k.height=256;const g=k.getContext('2d');g.lineCap='round';for(let e=0;e<4;e++){const X=e*256;g.save();g.translate(X,0);if(s.plus.includes('cyclope')){g.strokeStyle='#17121f';g.lineWidth=7;for(const[a,b,c,d]of[[92,28,86,8],[122,20,122,0],[152,28,160,8]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}g.beginPath();g.arc(122,82,56,0,7);g.fillStyle=e===1?'#ffd62e':'#fff';g.fill();g.stroke();if(e===1){g.beginPath();g.arc(122,74,50,.35,2.8);g.stroke()}else if(e===3){g.lineWidth=11;g.beginPath();g.moveTo(98,58);g.lineTo(146,106);g.moveTo(146,58);g.lineTo(98,106);g.stroke()}else{g.fillStyle='#17121f';g.beginPath();g.ellipse(122,82,15,42,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(129,62,6,0,7);g.fill()}g.lineWidth=7;g.fillStyle=e===2?'#8f1f2b':'#fff';g.beginPath();g.moveTo(68,168);g.quadraticCurveTo(100,196,150,188);g.quadraticCurveTo(104,e===2?240:216,68,168);g.fill();g.stroke();g.restore();continue} // 0 normal 1 cligne 2 parle/content 3 touché
  for(const i of[0,1]){const x=i?178:78,y=112,c=s.yeux[i];g.strokeStyle=C(s.chev).getHSL({}).l>.8?'#8f9bb5':s.chev;g.lineWidth=9;g.beginPath();if(e===3){g.moveTo(x-26,y-52+(i?0:14));g.lineTo(x+26,y-52+(i?14:0))}else{g.moveTo(x-24,y-56+(i?0:6));g.lineTo(x+24,y-56+(i?6:0))}g.stroke();
   if(e===1){g.strokeStyle='#17121f';g.lineWidth=9;g.beginPath();g.arc(x,y-8,24,.3,2.84);g.stroke()}else if(e===3){g.strokeStyle='#17121f';g.lineWidth=10;const d=i?-1:1;g.beginPath();g.moveTo(x-18*d,y-20);g.lineTo(x+14*d,y);g.lineTo(x-18*d,y+20);g.stroke()}
   else{g.fillStyle='#fff';g.strokeStyle='#17121f';g.lineWidth=7;g.beginPath();g.ellipse(x,y,31,40,0,0,7);g.fill();g.stroke();const q=g.createLinearGradient(0,y-33,0,y+34);q.addColorStop(0,'#17121f');q.addColorStop(.45,c);q.addColorStop(1,c);g.fillStyle=q;g.beginPath();g.ellipse(x,y+3,23,32,0,0,7);g.fill();g.fillStyle='#0d0a14';g.beginPath();g.ellipse(x,y+3,11,16,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+8,y-13,9,0,7);g.arc(x-8,y+18,5,0,7);g.fill()}}
  g.fillStyle='rgba(255,90,90,.22)';for(const x of[42,214]){g.beginPath();g.ellipse(x,160,20,11,0,0,7);g.fill()}
  if(!s.plus.includes('museau')){g.strokeStyle='#5a1c22';g.lineWidth=7;if(e===2){g.fillStyle='#8f1f2b';g.beginPath();g.moveTo(100,172);g.quadraticCurveTo(128,166,156,172);g.quadraticCurveTo(152,214,128,214);g.quadraticCurveTo(104,214,100,172);g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(110,173,36,8)}else if(e===3){g.beginPath();g.ellipse(128,190,14,11,0,0,7);g.stroke()}else{g.beginPath();g.arc(128,166,22,.45,2.69);g.stroke()}}
  g.restore()}const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(.25,1);return t}
function chapeau(n){const g=[];const r='#d8262c',o='#ffce2e';
 if(n==='bonnet')g.push(morceau(CO(.3,.46,18),r,.05,.36,0,1,1,1,0,0,-.35),morceau(TO(.29,.07),'#ffffff',0,.17,0,1,1,1,1.57),morceau(S(.085,10),'#ffffff',.26,.5,0));
 else if(n==='casquette')g.push(morceau(new THREE.SphereGeometry(.335,18,8,0,6.284,0,1.5),'#2f6fd6',0,.06,0),morceau(CY(.2,.2,.03,18),'#1d4795',0,.1,.32,1,1,1.05),morceau(S(.03,8),'#fff',0,.4,0));
 else if(n==='couronne'){g.push(morceau(CY(.24,.22,.11,20),o,0,.33,0));for(let i=0;i<7;i++){const a=i/7*6.283;g.push(morceau(CO(.055,.15,6),o,Math.cos(a)*.21,.44,Math.sin(a)*.21),morceau(S(.03,8),i%2?'#ff3d5a':'#3db7ff',Math.cos(a)*.245,.33,Math.sin(a)*.245))}}
 else if(n==='cornes')for(const s of[-1,1])g.push(morceau(CO(.075,.2,10),'#a11b2b',s*.2,.31,0,1,1,1,0,0,-s*.5),morceau(CO(.05,.16,10),'#ff5a4a',s*.28,.43,0,1,1,1,0,0,s*.15));
 else if(n==='aureole')g.push(morceau(TO(.2,.025,26),'#fff2a0',0,.55,0,1,1,1,1.4));
 else if(n==='hautdeforme')g.push(morceau(CY(.36,.36,.03,22),'#1b1822',0,.25,0),morceau(CY(.23,.21,.34,22),'#1b1822',0,.42,0),morceau(CY(.225,.222,.07,22),r,0,.3,0));
 else if(n==='casque')g.push(morceau(new THREE.SphereGeometry(.36,18,10,0,6.284,0,1.75),'#8d98ad',0,.02,0),morceau(B(.06,.1,.72,.02),o,0,.36,0),morceau(TO(.35,.03,22),'#5c667a',0,-.02,0,1,1,1,1.57));
 else if(n==='oreilleslapin')for(const s of[-1,1])g.push(morceau(K(.065,.3),'#fff',s*.13,.5,0,1,1,.6,0,0,-s*.18),morceau(K(.035,.24),'#ff9dbd',s*.13,.5,.035,1,1,.4,0,0,-s*.18));
 else if(n==='flamme')for(let i=0;i<8;i++){const a=i*2.4,d=i*.028;g.push(morceau(CO(.11-i*.006,.34,7),['#ff5a1f','#ffb52e','#ffe66b'][i%3],Math.cos(a)*d,.36+i*.022,Math.sin(a)*d,1,1,1,Math.sin(a)*.3,0,-Math.cos(a)*.3))}
 return g}
/**
 * new Perso({separe:true si on détache des morceaux, h:'resop', n:'pseudo'|null, k:'couronne'|'' , couleur:'#..' (remplace le haut, pour les équipes)})
 * .groupe (pieds à y=0, regarde vers +Z, taille 1,75) ; .maj(dt,{v:vitesse m/s, anim:'repos'|'saut'|'chute'|'accroupi'|'vise'|'porte'|'danse'|'victoire'|'ko'|'assis', tangage})
 * .joue('frappe'|'frappe2'|'pied'|'uppercut'|'lance'|'touche'|'tire'|'salut'|'esquive', durée) ; .mainD / .mainG / .tete / .dos : points d'attache ; .fantome(0..1) ; .detruit()
 */
export class Perso{
 constructor(o={}){const s=this.s=STYLE[o.h]||STYLE.resop,H=o.couleur||s.haut,M=o.couleur&&s.man===s.haut?o.couleur:s.man;this.h=o.h;const g=this.groupe=new THREE.Group(),corps=this.corps=new THREE.Group();g.add(corps);this.mats=[];
  const m=this.m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,emissive:'#ffffff',emissiveIntensity:0});this.mats.push(m);
  const c=this.mc=new THREE.MeshBasicMaterial({color:'#14101d',side:THREE.BackSide});c.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*.017;')};this.mats.push(c);
  const OS=[],GE=[],os=(par,x,y,z,l)=>{const b=o.separe?new THREE.Group():new THREE.Bone();b.position.set(x,y,z);par.add(b);if(l&&l.length&&!o.separe){const g=mergeGeometries(l),n=g.attributes.position.count,i=new Uint16Array(n*4),w=new Float32Array(n*4);for(let k=0;k<n;k++){i[k*4]=OS.length;w[k*4]=1}g.setAttribute('skinIndex',new THREE.BufferAttribute(i,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));GE.push(g);OS.push(b)}else if(l&&l.length){const q=new THREE.Mesh(mergeGeometries(l),m);q.castShadow=true;q.receiveShadow=true;b.add(q);const k=new THREE.Mesh(q.geometry,c);b.add(k);(this.contours=this.contours||[]).push(k)}return b};
  const p=s.peau,has=x=>s.plus.includes(x);
  // bassin et torse
  const ha=this.hanches=os(corps,0,.62,0,[morceau(B(.36,.2,.25,.08),s.bas)]);
  const tri=s.coupe==='triangle',T=tri?[morceau(B(.3,.3,.14,.06),H,0,.2,0),morceau(CO(.07,.42,8),'#1c1c22',.2,.02,-.24,1,1,.6,-1.1,0,-.9),morceau(CO(.05,.3,8),'#1c1c22',.27,.12,-.26,1,1,.6,-.8,0,-.7)]:[morceau(B(.4,.46,.27,.1),H,0,.24,0)];if(has('cravate'))T.push(morceau(B(.07,.3,.03,.01),'#e2231a',0,.22,.145),morceau(B(.085,.06,.04,.01),'#b5140d',0,.39,.145),morceau(B(.13,.05,.03,.01),'#3a3a46',-.06,.43,.13,1,1,1,0,0,.5),morceau(B(.13,.05,.03,.01),'#3a3a46',.06,.43,.13,1,1,1,0,0,-.5));if(has('col'))T.push(morceau(TO(.12,.025,16),'#e2231a',0,.46,.02,1,1,1,1.45),morceau(B(.08,.09,.02,.008),'#e2231a',.1,.3,.135));if(has('collier'))T.push(morceau(TO(.13,.018,16),s===STYLE.wotoz?'#d8262c':'#cfd6e2',0,.42,.04,1,1,1,1.1),morceau(S(.04,10),'#ffd24a',0,.33,.15));if(has('poche'))T.push(morceau(B(.24,.13,.05,.03),'#6630ab',0,.13,.135));if(has('echarpe'))T.push(morceau(TO(.15,.065,18),'#c4161c',0,.47,0,1,1,1,1.57),morceau(B(.1,.34,.04,.015),'#c4161c',.12,.3,-.16,1,1,1,.15,0,.1));if(has('colhaut'))T.push(morceau(CY(.14,.16,.1,18),'#262a3c',0,.48,0),morceau(B(.03,.4,.02,.008),'#262a3c',.02,.2,.137),...[.1,.22,.34].map(y=>morceau(S(.018,8),'#12141d',-.03,y,.145)));if(has('bicolore'))T.push(morceau(B(.205,.465,.28,.09),'#5c7a35',.102,.24,0),morceau(B(.13,.4,.03,.01),'#25212b',0,.24,.13));if(has('ceinture'))T.push(morceau(B(.42,.07,.29,.03),s===STYLE.mitzer?'#c4161c':'#4b2170',0,.035,0),morceau(B(.08,.26,.03,.01),s===STYLE.mitzer?'#c4161c':'#4b2170',.12,-.09,.15,1,1,1,0,0,.12));
  const to=this.torse=os(ha,0,.06,0,T);this.dos=new THREE.Group();this.dos.position.set(0,.28,-.17);to.add(this.dos);
  // tête
  const t=tri?triangle(H):[morceau(S(.315,22),p,0,.27,0,1,.95,.96),morceau(CY(.08,.1,.12),p,0,0,0)];for(const k of[-1,1])if(!['chien','capuche','triangle'].includes(s.coupe))t.push(morceau(S(.06,10),p,k*.31,.24,0,.6,1,.9));
  const h=s.chev,cone=(x,y,z,rx,rz,e=1)=>t.push(morceau(CO(.1*e,.26*e,7),h,x,y,z,1,1,1,rx,0,rz));
  if(s.coupe==='meches'||s.coupe==='pointes'){t.push(morceau(new THREE.SphereGeometry(.345,20,12,0,6.284,0,1.75),h,0,.29,-.03,1,1,1,-.62));const L=s.coupe==='pointes';for(let i=0;i<9;i++){const a=(i/8-.5)*2.5;cone(Math.sin(a)*.3,.545-Math.abs(a)*.06,.23*Math.cos(a)+.05,2.6,Math.sin(a)*.4,.85)}for(let i=0;i<13;i++){const a=i/13*6.283,q=L?.62:.42;cone(Math.cos(a)*.2,.53+(L?.07:0),Math.sin(a)*.2-.03,Math.sin(a)*q,-Math.cos(a)*q,L?1.35:.95)}for(let i=0;i<7;i++){const a=3.14+(i/6-.5)*2.6;cone(Math.sin(a)*.29,.2,Math.cos(a)*.27,2.9,Math.sin(a)*.25,1.05)}}
  else if(s.coupe==='boucles'){for(let i=0;i<46;i++){const y=1-(i/45)*1.12,a=i*2.4,q=Math.sqrt(Math.max(0,1-y*y)),z=Math.sin(a)*q;if(z>.55&&y<.42)continue;t.push(morceau(S(.1+.022*((i*7)%3),8),h,Math.cos(a)*q*.31,.3+y*.3,z*.29-.02))}}
  else if(s.coupe==='capuche'){t.push(morceau(new THREE.SphereGeometry(.375,22,16,0.95,4.39,0,2.7),H,0,.28,-.03),morceau(TO(.3,.055,24),new THREE.Color(H).offsetHSL(0,0,.1).getStyle(),0,.29,.14,1,1.03,1));for(let i=0;i<5;i++)cone((i-2)*.1,.5-Math.abs(i-2)*.03,.27,2.6,(i-2)*.16,.75)}
  else if(s.coupe==='turban'){const b='#e8dcc2';t.push(morceau(new THREE.SphereGeometry(.355,20,12,0,6.284,0,1.35),b,0,.31,-.02,1,1,1,-.25),morceau(TO(.31,.06,24),'#d9cbab',0,.38,.01,1,1,1,1.35,.12),morceau(TO(.3,.055,24),b,0,.45,0,1,1,1,1.75,-.15),morceau(TO(.24,.05,20),'#d9cbab',0,.54,-.01,1,1,1,1.5,.2),morceau(B(.1,.46,.04,.018),b,.29,.06,-.12,1,1,1,.1,0,.12));for(let i=0;i<4;i++)cone(-.24-.02*i,.5+.03*i,-.12,-.5,.9,.7)}
 else if(s.coupe==='chien'){t.push(morceau(new THREE.SphereGeometry(.33,20,12,0,6.284,0,1.25),h,0,.29,-.02));for(const k of[-1,1])t.push(morceau(S(.12,12),'#1c1c22',k*.33,.33,0,.5,1.5,.85,0,0,k*.35))}
  if(has('oreilles'))for(const k of[-1,1])t.push(morceau(S(.105,14),'#17171c',k*.22,.58,0,1,1,.55),morceau(S(.06,12),'#c14dff',k*.22,.585,.045,1,1,.4));
  if(has('lunettes'))for(const k of[-1,1])t.push(morceau(TO(.095,.014,18),'#f4f4f6',k*.13,.27,.3,1,.85,1,0,k*.35,0));if(has('lunettesski'))t.push(morceau(TO(.335,.03,26),'#22304e',0,.44,0,1,1,1,1.4),morceau(B(.34,.12,.08,.04),'#ff8a2a',0,.47,.3,1,1,1,-.25),morceau(B(.28,.075,.05,.02),'#7fe3ff',0,.475,.33,1,1,1,-.25));
  if(has('museau'))t.push(morceau(S(.12,14),'#fff0c4',0,.16,.27,1.1,.75,.8),morceau(S(.045,10),'#1c1c22',0,.21,.37,1.2,.8,.7));
  const te=this.tete=os(to,0,.5,0,t);
  this.vis=visage(s);const vg=tri?new THREE.PlaneGeometry(.62,.62):new THREE.SphereGeometry(.323,18,12,Math.PI/2-.98,1.96,.86,1.3);vg.scale(1,.95,.96);const fm=this.fm=new THREE.MeshStandardMaterial({map:this.vis,transparent:true,roughness:1,polygonOffset:true,polygonOffsetFactor:-2});this.mats.push(fm);const f=new THREE.Mesh(vg,fm);f.scale.x=-1;fm.side=THREE.DoubleSide;f.scale.x=1;f.position.y=.27;if(tri)f.position.set(0,.05,.176);te.add(f);
  if(has('cravate')||1){}
  const ch=chapeau(o.k);if(ch.length){this.chap=os(te,0,tri?.5:.27,0,ch);if(tri)this.chap.scale.setScalar(.72)}
  // bras et jambes
  for(const[n,k]of[['G',1],['D',-1]]){const b=this['bras'+n]=os(to,k*(tri?.33:.245),tri?.26:.4,0,[morceau(K(.075,.14),M,0,-.1,0)]),a=this['coude'+n]=os(b,0,-.23,0,[morceau(K(.066,.11),s.man===p?p:M,0,-.06,0),morceau(S(.082,12),p,0,-.2,0)]);const mn=this['main'+n]=new THREE.Group();mn.position.set(0,-.21,.03);a.add(mn);
   const j=this['jambe'+n]=os(ha,k*.105,-.03,0,[morceau(K(.088,.12),s.bas,0,-.12,0)]),e=this['genou'+n]=os(j,0,-.26,0,[morceau(K(.066,.14),s.short?p:s.bas,0,-.1,0),morceau(B(.15,.12,.27,.05),s.pied,0,-.27,.045),morceau(B(.16,.04,.29,.018),'#f0f0f4',0,-.33,.045)])}
  // tout le corps en un seul objet articulé : 2 passes de dessin au lieu de 28 (o.separe : morceaux détachables)
  if(GE.length){const G=mergeGeometries(GE),sq=this.sq=new THREE.Skeleton(OS,OS.map(()=>new THREE.Matrix4())),bs=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.7);for(const x of GE)x.dispose();for(const x of[m,c]){const q=new THREE.SkinnedMesh(G,x);q.bind(sq,new THREE.Matrix4());q.boundingSphere=bs;q.castShadow=q.receiveShadow=x===m;g.add(q);if(x===c)this.contours=[q]}}
  if(o.n){this.nom=etiquette(o.n,o.nc||'#fff');this.nom.position.y=o.k||tri?2.3:2.08;g.add(this.nom)}
  this.t=Math.random()*9;this.ph=0;this.cli=2;this.act=null;this.P={};this.taille=1.75}
 joue(n,d=.34){this.act={n,t:0,d}}
 maj(dt,o={}){this.t+=dt;const v=o.v||0,A=o.anim||'repos',t=this.t,P={hy:.62,hx:0,hz:0,hr:0,tx:0,ty:0,tz:0,ex:0,ey:0,gx:0,gz:.12,cg:-.15,dx:0,dz:-.12,cd:-.15,jg:0,jd:0,ng:0,nd:0,jz:.03};
  const mar=Math.min(1,v/2.2),cou=Math.min(1,Math.max(0,(v-2.4)/3));this.ph+=dt*(v*(1.9-cou*.75));const s=Math.sin(this.ph),c=Math.cos(this.ph);
  if(v<.15){P.hy+=Math.sin(t*2.2)*.008;P.tx=Math.sin(t*2.2)*.015;P.gz=.13+Math.sin(t*2.2)*.02;P.dz=-P.gz;P.ey=Math.sin(t*.7)*.12}
  if(v>=.15&&!['saut','chute','ko','assis'].includes(A)){const a=.5*mar+.5*cou;P.jg=s*a*1.05;P.jd=-s*a*1.05;P.ng=Math.max(0,c)*(.5+cou*1.1)*mar;P.nd=Math.max(0,-c)*(.5+cou*1.1)*mar;P.gx=-s*a*1.1;P.dx=s*a*1.1;P.cg=P.cd=-.35-cou*1.05;P.hy+=Math.abs(c)*(.02+cou*.05)-.02;P.tx=.05+cou*.2;P.ty=s*.13*mar;P.ex=-cou*.13}
  if(A==='saut'){Object.assign(P,{jg:-.9,ng:1.2,jd:.25,nd:.6,gx:-2.3,dx:-2.1,gz:.35,dz:-.35,tx:.05,ex:-.2})}
  if(A==='chute'){const k=Math.sin(t*16)*.12;Object.assign(P,{jg:-.4,ng:.7,jd:.2,nd:.5,gx:-1.2+k,dx:-1.2-k,gz:1.1,dz:-1.1,ex:.15})}
  if(A==='accroupi'){P.hy-=.24;P.jg-=1.15;P.jd-=1.15;P.ng+=1.75;P.nd+=1.75;P.tx+=.32;P.ex=-.3;P.cg=P.cd=-1;P.gx-=.4;P.dx-=.4}
  if(A==='vise'){const e=o.tangage||0;Object.assign(P,{dx:-1.45-e,dz:.12,cd:-.12,gx:-1.35-e,gz:-.5,cg:-.5,ty:-.18,ex:-e*.7})}
  if(A==='porte')Object.assign(P,{gx:-1.25,dx:-1.25,cg:-.35,cd:-.35,gz:-.12,dz:.12});
  if(A==='danse'){const k=Math.sin(t*8),l=Math.sin(t*4);Object.assign(P,{hy:.6+Math.abs(k)*.05,hx:l*.09,tz:l*.17,hr:l*.35,gx:-1.6+k*.8,dx:-1.6-k*.8,gz:.6,dz:-.6,cg:-1.2,cd:-1.2,jg:k*.28,jd:-k*.28,ng:.3,nd:.3,ey:l*.3})}
  if(A==='victoire'){const k=Math.abs(Math.sin(t*6));Object.assign(P,{hy:.62+k*.14,gx:-2.85,dx:-2.85,gz:.32+k*.14,dz:-.32-k*.14,ex:-.22,ng:k*.35,nd:k*.35})}
  if(A==='ko')Object.assign(P,{hy:.17,tx:0,hr2:-1.5,gx:-.3,dx:-.3,gz:1.25,dz:-1.25,jg:-.1,jd:.12,jz:.22});
  if(A==='assis')Object.assign(P,{hy:.36,jg:-1.5,jd:-1.5,ng:1.4,nd:1.4,gx:-.5,dx:-.5});
  let vite=14,expr=A==='victoire'||A==='danse'||A==='saut'?2:A==='ko'?3:0;const a=this.act;if(a){a.t+=dt;const u=Math.min(1,a.t/a.d),k=Math.sin(Math.min(1,u*1.6)*Math.PI),w=u<.25?u/.25:1-(u-.25)/.75;vite=34;
   if(a.n==='frappe')Object.assign(P,{dx:-1.6*w-.2,cd:-1.5*(1-w),ty:.65*w,tx:.18*w});else if(a.n==='frappe2')Object.assign(P,{gx:-1.6*w-.2,cg:-1.5*(1-w),ty:-.65*w,tx:.18*w});
   else if(a.n==='pied')Object.assign(P,{jd:-1.75*w,nd:.35*(1-w),tx:-.35*w,gx:.6*w,dx:.4*w});else if(a.n==='uppercut')Object.assign(P,{dx:-2.9*w,cd:-.8*(1-w),ty:.5*w,hy:.62+.12*w,tx:-.18*w});
   else if(a.n==='lance'){const l=u<.35?u/.35:1-(u-.35)/.65;Object.assign(P,u<.35?{dx:-2.7*l,cd:-1.1,ty:-.45*l}:{dx:-2.7+2.3*(1-l),cd:-.2,ty:.4*l,tx:.25*l})}
   else if(a.n==='touche'){Object.assign(P,{tx:-.45*k,ex:-.35*k,gz:.9*k,dz:-.9*k,hr:.3*k});expr=3}else if(a.n==='tire'){P.dx-=.28*w;P.gx-=.24*w;P.tx-=.07*w}else if(a.n==='salut')Object.assign(P,{dx:-2.7,dz:-.35+Math.sin(a.t*17)*.35,cd:-.35});
   else if(a.n==='esquive')Object.assign(P,{hy:.4,tour:u*6.283,jg:-1.6,jd:-1.6,ng:1.9,nd:1.9,gx:-1.2,dx:-1.2,cg:-1.6,cd:-1.6,tx:.6});if(u>=1)this.act=null}
  const Q=this.P,L=(k,z)=>Q[k]=Q[k]===undefined?z:lisse(Q[k],z,vite,dt);
  this.hanches.position.set(L('hx',P.hx),L('hy',P.hy),L('hz',P.hz));this.hanches.rotation.set(P.tour!==undefined?P.tour:L('hr2',P.hr2||0),L('hr',P.hr),0);this.torse.rotation.set(L('tx',P.tx),L('ty',P.ty),L('tz',P.tz));this.tete.rotation.set(L('ex',P.ex)+(A==='vise'?0:(o.tangage||0)*-.4),L('ey',P.ey+(o.regard||0)),0);
  this.brasG.rotation.set(L('gx',P.gx),0,L('gz',P.gz));this.brasD.rotation.set(L('dx',P.dx),0,L('dz',P.dz));this.coudeG.rotation.x=L('cg',P.cg);this.coudeD.rotation.x=L('cd',P.cd);this.jambeG.rotation.set(L('jg',P.jg),0,L('jz',P.jz));this.jambeD.rotation.set(L('jd',P.jd),0,-Q.jz);this.genouG.rotation.x=L('ng',P.ng);this.genouD.rotation.x=L('nd',P.nd);
  this.cli-=dt;if(this.cli<-.12)this.cli=1.5+Math.random()*3.5;if(this.cli<0&&!expr)expr=1;this.vis.offset.x=expr*.25;
  if(this.m.emissiveIntensity>0)this.m.emissiveIntensity=Math.max(0,this.m.emissiveIntensity-dt*5)}
 /** éclair blanc quand il est touché */
 eclair(f=.8,c='#ffffff'){this.m.emissive.set(c);this.m.emissiveIntensity=f}
 /** transparence 0 (invisible) à 1 (normal) */
 fantome(a){for(const m of this.mats){m.transparent=a<1||m===this.fm;m.opacity=a;m.depthWrite=a>.5}this.groupe.visible=a>.02}
 contour(o){for(const c of this.contours)c.visible=o}
 detruit(){this.groupe.removeFromParent();this.groupe.traverse(q=>{q.geometry&&q.geometry.dispose()});for(const m of this.mats)m.dispose();this.vis.dispose();if(this.sq)this.sq.dispose();if(this.nom){this.nom.material.map.dispose();this.nom.material.dispose()}}
}
