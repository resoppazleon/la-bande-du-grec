// Ranch des Bestioles : fabrique et anime une créature 3D originale à partir de ses gènes (un seul maillage articulé + un contour).
import {THREE,lisse,borne} from './moteur.js';
import {COULEURS,ESPECES,taille} from './ranch_genes.js';
// ---------- Formes de base (partagées, jamais envoyées à la carte graphique) ----------
const B=new Map(),base=(k,f)=>{if(!B.has(k)){const g=f();if(!g.index){const n=g.attributes.position.count,i=[];for(let a=0;a<n;a++)i.push(a);g.setIndex(i)}B.set(k,g)}return B.get(k)};
const SP=(n=10)=>base('s'+n,()=>new THREE.SphereGeometry(1,n,Math.max(4,n*.62|0)));
const CO=(n=8)=>base('c'+n,()=>{const g=new THREE.ConeGeometry(1,1,n);g.translate(0,.5,0);return g});
const CY=(n=10)=>base('y'+n,()=>new THREE.CylinderGeometry(1,1,1,n));
const TO=(t=.2,a=6.2832,n=16)=>base('t'+t+a+n,()=>new THREE.TorusGeometry(1,t,5,n,a));
// cristal : pointe à facettes, base en y=0, sommet en y=1
const CR=()=>base('cr',()=>{const a=new THREE.CylinderGeometry(.82,1,.62,6,1).toNonIndexed(),b=new THREE.CylinderGeometry(0,.82,.38,6,1).toNonIndexed();a.translate(0,.31,0);b.translate(0,.81,0);const p=new Float32Array([...a.attributes.position.array,...b.attributes.position.array]),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.computeVertexNormals();return g});
// goutte (feuille, pétale, flamme, plume) : base en y=0, pointe en y=1, large de 1
const GO=(e=.65,p=.85)=>base('g'+e+p,()=>{const g=new THREE.SphereGeometry(1,8,7),q=g.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i),t=(y+1)/2,r=Math.hypot(q.getX(i),q.getZ(i))||1,w=Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(t,e))),p)*.5;q.setXYZ(i,q.getX(i)/r*w,t,q.getZ(i)/r*w)}g.computeVertexNormals();return g});
const ET=()=>base('et',()=>{const f=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*6.2832+1.5708,r=i%2?.45:1;i?f.lineTo(Math.cos(a)*r,Math.sin(a)*r):f.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const g=new THREE.ExtrudeGeometry(f,{depth:.3,bevelEnabled:true,bevelSize:.08,bevelThickness:.1,bevelSegments:1});g.translate(0,0,-.15);return g});
const RO=()=>base('ro',()=>new THREE.DodecahedronGeometry(1,0));
// ---------- Gabarit de chaque famille ----------
// c centre et rayons du corps, t centre et rayons de la tête, p hanches des 4 pattes, rp rayon des pattes, q base de la queue, deux = marche sur deux pattes, vol = flotte
const T=[
 {c:[0,.36,-.05,.3,.26,.35],t:[0,.63,.2,.31,.285,.28],p:[[.17,.2,.14],[.17,.2,-.23]],rp:.09,q:[0,.42,-.38]},
 {c:[0,.25,-.1,.26,.21,.42],t:[0,.52,.18,.3,.27,.27],p:[[.23,.2,.1],[.15,.13,-.42]],rp:.09,q:[0,.25,-.5],nage:1},
 {c:[0,.36,0,.31,.32,.28],t:[0,.8,.04,.31,.275,.28],p:[[.28,.5,.05],[.14,.12,.03]],rp:.095,q:[0,.26,-.28],deux:1},
 {c:[0,.43,-.07,.2,.19,.33],t:[0,.74,.2,.28,.25,.25],p:[[.11,.35,.12],[.11,.35,-.27]],rp:.062,q:[0,.48,-.37]},
 {c:[0,.44,-.1,.29,.22,.3],t:[0,.68,.08,.33,.29,.29],p:[[.15,.28,.08],[.15,.28,-.22]],rp:.075,q:[0,.46,-.42],vol:1},
 {c:[0,.37,-.1,.2,.19,.34],t:[0,.64,.2,.3,.25,.25],p:[[.12,.29,.11],[.12,.29,-.3]],rp:.068,q:[0,.42,-.4],museau:1},
 {c:[0,.31,0,.21,.25,.19],t:[0,.75,.03,.35,.31,.3],p:[[.2,.42,.03],[.1,.12,.02]],rp:.07,q:[0,.2,-.18],deux:1},
 {c:[0,.29,-.08,.36,.2,.4],t:[0,.42,.4,.25,.22,.22],p:[[.26,.18,.2],[.26,.18,-.3]],rp:.1,q:[0,.24,-.46],dome:1}];
const OS=['racine','corps','tete','p0','p1','p2','p3','q1','q2','oG','oD','aG','aD','yeux','joie','bouche','orn'],NO=Object.fromEntries(OS.map((n,i)=>[n,i]));
const IRIS=['#7a4a2a','#2f8fe8','#2fa35a','#9a4dff','#f0a020','#e2356f'];
const E=new THREE.Euler(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),M4=new THREE.Matrix4(),N3=new THREE.Matrix3(),C=new THREE.Color(),Z1=new THREE.Vector3(0,0,1),Y1=new THREE.Vector3(0,1,0);

class Pate{ // accumule les morceaux, puis fabrique la géométrie
 constructor(){this.l=[];this.nv=0;this.ni=0}
 /** z : 0 couleur fixe, 1 couleur 1 + motif, 2 couleur 2, 3 couleur 1 unie. lum : lumière propre. fin : petit détail sans contour */
 met(geo,os,c,m,z=0,lum=0,fin=false){this.l.push({geo,os:NO[os],c,m:m.clone(),z,lum,fin});this.nv+=geo.attributes.position.count;this.ni+=geo.index.count}
 a(geo,os,c,x,y,z,rx,ry,rz,sx,sy,sz,zo=0,lum=0,fin=false){this.met(geo,os,c,M4.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S.set(sx,sy,sz)),zo,lum,fin)}
 geometrie(){this.l.sort((a,b)=>a.fin-b.fin);const n=this.nv,p=new Float32Array(n*3),no=new Float32Array(n*3),co=new Float32Array(n*3),au=new Float32Array(n*2),si=new Uint8Array(n*4),sw=new Uint8Array(n*4),ix=new Uint16Array(this.ni);let v=0,k=0,gros=0;
  for(const q of this.l){const P=q.geo.attributes.position,N=q.geo.attributes.normal,I=q.geo.index;N3.getNormalMatrix(q.m);C.set(q.c);for(let i=0;i<I.count;i++)ix[k++]=I.getX(i)+v;if(!q.fin)gros=k;for(let i=0;i<P.count;i++,v++){V.fromBufferAttribute(P,i).applyMatrix4(q.m).toArray(p,v*3);V.fromBufferAttribute(N,i).applyMatrix3(N3).normalize().toArray(no,v*3);co[v*3]=C.r;co[v*3+1]=C.g;co[v*3+2]=C.b;au[v*2]=q.z;au[v*2+1]=q.lum;si[v*4]=q.os;sw[v*4]=255}}
  const g=new THREE.BufferGeometry(),A=(a,b,c,d)=>g.setAttribute(a,new THREE.BufferAttribute(b,c,d));A('position',p,3);A('normal',no,3);A('color',co,3);A('aux',au,2);A('skinIndex',si,4);A('skinWeight',sw,4,true);g.setIndex(new THREE.BufferAttribute(ix,1));
  const h=new THREE.BufferGeometry();for(const a of['position','normal','skinIndex','skinWeight'])h.setAttribute(a,g.attributes[a]);h.setIndex(new THREE.BufferAttribute(ix.slice(0,gros),1));return[g,h]}
}
// ---------- Modelage ----------
function modele(g){
 const e=ESPECES[g[0]],t=T[e.f],p=new Pate(),c1=COULEURS[g[1]],c2=COULEURS[g[2]],[cx,cy,cz,ca,cb,cc]=t.c,[tx,ty,tz,ta,tb,tc]=t.t,f=e.f,a=(...x)=>p.a(...x);
 // point à la surface de la tête, tourné vers l'extérieur
 const tete=(ax,ay,axe,d=0)=>{const n=new THREE.Vector3(Math.sin(ax)*Math.cos(ay),Math.sin(ay),Math.cos(ax)*Math.cos(ay));return{x:tx+n.x*ta*(1-d),y:ty+n.y*tb*(1-d),z:tz+n.z*tc*(1-d),q:new THREE.Quaternion().setFromUnitVectors(axe,n),n}};
 const colle=(geo,os,c,s,rx,ry,rz,sx,sy,sz,z=0,l=0,fin=false,dx=0,dy=0,dz=0)=>{const q=s.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz))),o=new THREE.Vector3(dx,dy,dz).applyQuaternion(s.q);p.met(geo,os,c,new THREE.Matrix4().compose(new THREE.Vector3(s.x+o.x,s.y+o.y,s.z+o.z),q,new THREE.Vector3(sx,sy,sz)),z,l,fin)};
 // corps et tête
 a(SP(18),'corps',c1,cx,cy,cz,0,0,0,ca,cb,cc,1);a(SP(20),'tete',c1,tx,ty,tz,0,0,0,ta,tb,tc,1);
 if(f===3||f===5)a(SP(12),'corps',c1,0,(cy+ty)/2,(cz+cc*.5+tz)/2-.02,-.5,0,0,.13,.2,.13,1); // cou
 if(f===0)for(let i=0;i<7;i++){const k=i/6*2.4-1.2;a(SP(8),'corps',c2,Math.sin(k)*ca*.55,cy+cb*(.72+.12*Math.cos(k)),cz-.05-.06*(i%2),0,0,0,.11,.1,.12,2)}
 if(f===2)for(let i=0;i<9;i++){const k=i/9*6.283;a(SP(8),'corps','#fff',Math.sin(k)*.21,ty-tb*.86,Math.cos(k)*.19+.03,0,0,0,.095,.075,.095,2)}
 if(f===3)for(let i=0;i<3;i++)a(CR(),'corps',c2,(i%2?.03:-.02),cy+cb*.75,cz+.12-i*.14,-.35-i*.12,0,(i-1)*.12,.055,.16+.05*(i===1),.055,2,.12);
 if(f===4)for(const[x,y,z,r]of[[.2,.02,-.02,.16],[-.2,.02,-.02,.16],[.12,.1,-.24,.17],[-.13,.08,-.22,.16],[0,-.12,-.05,.19],[0,.05,-.33,.14]])a(SP(11),'corps',c1,cx+x,cy+y,cz+z+.05,0,0,0,r,r*.9,r,1);
 if(f===5)a(SP(9),'corps',c2,0,cy+.03,cz+cc*.86,.3,0,0,.15,.17,.1,2);
 if(f===6)a(TO(.26,3.5,12),'corps',c2,0,cy+.02,cz+.175,-.05,0,-2.0,.065,.065,.05,2,.35,true);
 if(f===7){const K=new THREE.Color(c2).offsetHSL(0,0,-.06).getStyle();a(base('dome',()=>new THREE.SphereGeometry(1,9,5,0,6.2832,0,1.62).toNonIndexed()),'corps',c2,0,cy+.02,cz-.02,0,0,0,.42,.36,.46,2);a(TO(.14,6.2832,18),'corps',K,0,cy+.02,cz-.02,1.5708,0,0,.41,.45,.36,3);for(let i=0;i<6;i++){const k=i*1.047+.3;a(RO(),'corps',K,Math.sin(k)*.27,cy+.24,cz-.02+Math.cos(k)*.3,k,k,0,.085,.06,.085,3)}a(RO(),'corps',K,0,cy+.36,cz-.02,.4,.3,0,.11,.06,.11,3)}
 // pattes
 const R=t.rp;for(let i=0;i<4;i++){const s=i%2?-1:1,[px,py,pz]=t.p[i>>1],os='p'+i,x=s*px;
  if(f===1){if(i<2)a(GO(.8,.7),os,c1,x-s*.03,py,pz,.25,0,-s*2.05,.2,.27,.07,3);else a(GO(.8,.7),os,c1,x,py-.02,pz+.03,-1.75,-s*.5,0,.18,.24,.07,3)}
  else if(t.deux&&i<2)a(SP(9),os,c1,x+s*.045,py-.075,pz+.02,0,0,s*.45,R*.78,R*1.45,R*.8,3),a(SP(8),os,c2,x+s*.095,py-.17,pz+.03,0,0,0,R*.72,R*.7,R*.72,2);
  else{const h=py-R*.55;a(SP(10),os,c1,x,py-h*.36,pz,0,0,0,R,Math.max(R,h*.62),R,3);a(SP(10),os,c2,x,R*.62,pz+R*.32,0,0,0,R*1.12,R*.66,R*1.4,2);if(f!==4)for(const k of[-1,0,1])a(SP(5),os,'#fff4e2',x+k*R*.5,R*.42,pz+R*1.62-Math.abs(k)*R*.16,0,0,0,R*.2,R*.2,R*.16,0,0,true)}}
 // visage
 const im=g[3]===3?1.27:1,ex=f===7?.5:.44,ey=f===5?.1:.02,er=ta*.235*im;
 for(const s of[-1,1]){const u=tete(s*ex,ey,Z1,.015),ir=IRIS[(g[1]+g[2]+(g[3]===5&&s>0?3:0))%6];
  colle(SP(12),'yeux','#15101f',u,0,0,0,er*.82,er*1.12,er*.3,0,0,true);colle(SP(10),'yeux',ir,u,0,0,0,er*.62,er*.72,er*.3,0,.3,true,0,-er*.24,er*.07);colle(SP(8),'yeux','#0c0912',u,0,0,0,er*.34,er*.44,er*.3,0,0,true,0,-er*.12,er*.12);
  if(g[3]===4)colle(ET(),'yeux','#fff1a0',u,0,0,.2,er*.42,er*.42,er*.12,0,.9,true,er*.16,er*.32,er*.36);else colle(SP(7),'yeux','#ffffff',u,0,0,0,er*.27,er*.3,er*.14,0,.75,true,er*.24,er*.42,er*.29);colle(SP(5),'yeux','#ffffff',u,0,0,0,er*.14,er*.14,er*.1,0,.6,true,-er*.26,-er*.46,er*.3);
  if(g[3]===1)colle(SP(12),'yeux',c1,u,.0,0,0,er*.95,er*.72,er*.42,3,0,true,0,er*.78,-er*.02);if(g[3]===2)colle(SP(12),'yeux',c1,u,0,0,-s*.42,er*1.05,er*.6,er*.42,3,0,true,0,er*.96,-er*.02);
  colle(TO(.17,3.1416,10),'joie','#15101f',u,0,0,0,er*.72,er*.8,er*.8,0,0,true,0,-er*.25,er*.1);
  const j=tete(s*(ex+.34),ey-.32,Z1,.02);colle(SP(8),'tete','#ff7f93',j,0,0,0,er*.62,er*.36,er*.14,0,.12,true)}
 if(t.museau){a(SP(12),'tete',c2,0,ty-tb*.3,tz+tc*.86,0,0,0,.115,.085,.1,2);a(SP(8),'tete','#2a1a26',0,ty-tb*.16,tz+tc*.86+.095,0,0,0,.032,.024,.022,0,0,true);const b={x:0,y:ty-tb*.42,z:tz+tc*.86+.085,q:new THREE.Quaternion()};colle(TO(.2,2.4,8),'tete','#3a1c28',b,.25,0,3.51,.036,.032,.03,0,0,true,0,.012,.006);colle(SP(8),'bouche','#8f1f3b',b,0,0,0,.036,.036,.022,0,.1,true,0,-.02,0)}
 else{const b=tete(0,ey-.36,Z1,-.004);colle(TO(.2,2.5,8),'tete','#3a1c28',b,0,0,3.46,er*.4,er*.36,er*.3,0,0,true,0,er*.12,0);colle(SP(8),'bouche','#8f1f3b',b,0,0,0,er*.44,er*.42,er*.2,0,.1,true,0,-er*.1,0);if(f===7||f===2){const n=tete(0,ey-.13,Z1,0);colle(SP(8),'tete',f===2?'#ff9a4a':'#4a3a30',n,0,0,0,er*.26,er*.2,er*.22,0,0,true)}}
 oreilles(g[4],colle,tete,c1,c2,ta,f);cornes(g[5],colle,tete,c2,ta,f);
 // ailes
 for(const s of[-1,1]){const os=s>0?'aG':'aD',x=s*(ca*.42),y=cy+cb*.62,z=cz-.02,w=(gg,c,ang,l,la,ep,zo,lu,dz=0,inc=0)=>a(gg,os,c,x,y,z-.02+dz,inc,0,-s*ang,la,l,ep,zo,lu),k=g[6];
  if(k===1)for(let i=0;i<6;i++)w(GO(.95,.6),i%2?'#ffffff':c2,.55+i*.24,.52-i*.055,.17,.05,i%2?0:2,0,-i*.012);
  if(k===2){w(GO(1.25,.6),c2,.72,.56,.46,.035,2,.12);w(GO(1.2,.6),c2,1.72,.38,.36,.035,2,.12,-.02);w(GO(1.25,.6),c1,.72,.38,.26,.05,3,.18);w(GO(1.2,.6),c1,1.72,.24,.2,.05,3,.18,-.02);a(SP(7),os,'#ffffff',x+s*.33,y+.38,z-.02,0,0,0,.045,.045,.03,0,.4,true)}
  if(k===3){for(let i=0;i<4;i++)w(GO(.7,.7),c2,.55+i*.38,.56-i*.07,.27,.03,2,.04,-i*.008);for(let i=0;i<4;i++)w(CO(6),'#3a2a3a',.55+i*.38,.57-i*.07,.017,.02,0,0,.012-i*.008)}
  if(k===4){w(GO(1.3,.5),'#c9f4ff',.62,.62,.2,.02,0,.55);w(GO(1.3,.5),'#e6d0ff',1.12,.5,.17,.02,0,.55,-.015);w(GO(1.3,.5),'#fff4c0',1.62,.34,.14,.02,0,.55,-.03)}
  if(k===5)for(const[u,v,r]of[[.12,.08,.1],[.26,.17,.125],[.4,.2,.1],[.29,.04,.09],[.15,.2,.08]])a(SP(9),os,'#ffffff',x+s*u,y+v,z-.03,0,0,0,r,r*.85,r*.62,0,.16)}
 queue(g[7],a,t.q,c1,c2,f);ornement(e.orn,{a,c1,c2,tx,ty,tz,ta,tb,tc,cx,cy,cz,ca,cb,cc,tete,colle});
 return p.geometrie()}

function oreilles(k,colle,tete,c1,c2,ta,f){if(!k)return;const o=ta/.31;for(const s of[-1,1]){const os=s>0?'oG':'oD',bas=f===5?.95:.9;
  if(k===1){const u=tete(s*.95,bas,Y1,.12);colle(SP(12),os,c1,u,0,0,0,.115*o,.125*o,.06*o,3,0,false,0,.07*o,0);colle(SP(10),os,c2,u,0,0,0,.07*o,.08*o,.035*o,2,0,true,0,.075*o,.04*o)}
  if(k===2){const u=tete(s*1.05,.92,Y1,.16);colle(GO(.5,.9),os,c1,u,-.15,0,s*.1,.25*o,.33*o,.12*o,3);colle(GO(.5,.9),os,c2,u,-.15,0,s*.1,.15*o,.23*o,.08*o,2,0,true,0,.015,.032*o)}
  if(k===3){const u=tete(s*1.35,.62,Y1,.1);colle(SP(11),os,c1,u,0,0,-s*1.35,.085*o,.23*o,.06*o,3,0,false,s*.12*o,-.12*o,0);colle(SP(9),os,c2,u,0,0,-s*1.35,.055*o,.16*o,.04*o,2,0,true,s*.13*o,-.14*o,.035*o)}
  if(k===4){const u=tete(s*.75,1.12,Y1,.12);colle(SP(11),os,c1,u,-.08,0,-s*.08,.075*o,.25*o,.05*o,3,0,false,0,.2*o,0);colle(SP(9),os,c2,u,-.08,0,-s*.08,.042*o,.18*o,.03*o,2,0,true,0,.19*o,.032*o)}
  if(k===5){const u=tete(s*1.15,.75,Y1,.1);colle(GO(.75,.75),os,'#5cae4a',u,0,0,-s*.35,.22*o,.38*o,.06*o,0);colle(CO(5),os,'#d8f59a',u,0,0,-s*.35,.012*o,.32*o,.014*o,0,.1,true,0,0,.03*o)}
  if(k===6){const u=tete(s*1.35,.45,Y1,.1);for(let i=0;i<3;i++)colle(GO(.9,.65),os,i%2?c1:c2,u,0,0,s*(.5-i*.5),.12*o,(.3-Math.abs(i-1)*.05)*o,.04*o,i%2?3:2)}
  if(k===7){const u=tete(s*.95,.95,Y1,.12);colle(CY(7),os,c1,u,0,0,0,.03*o,.16*o,.03*o,3,0,false,0,.07*o,0);colle(SP(10),os,c2,u,0,0,0,.105*o,.105*o,.105*o,2,.05,false,0,.2*o,0)}}}
function cornes(k,colle,tete,c2,ta,f){if(!k)return;const o=ta/.31,iv='#fff0cf';
 if(k===2){const u=tete(0,.98,Y1,.05);colle(CO(9),'tete','#ffe08a',u,.35,0,0,.052*o,.3*o,.052*o,0,.25);for(let i=0;i<3;i++)colle(TO(.2,6.2832,10),'tete','#fff8dc',u,1.92,0,0,(.045-i*.011)*o,(.045-i*.011)*o,.04*o,0,.2,true,0,(.05+i*.075)*o,(.018+i*.027)*o);return}
 for(const s of[-1,1]){
  if(k===1){const u=tete(s*.5,.98,Y1,.06);colle(CO(8),'tete',iv,u,-.05,0,-s*.15,.045*o,.16*o,.045*o)}
  if(k===3){const u=tete(s*.55,1.0,Y1,.08),b='#a9744a';colle(CO(7),'tete',b,u,-.1,0,-s*.25,.032*o,.36*o,.032*o);colle(CO(6),'tete',b,u,.3,0,-s*.95,.022*o,.18*o,.022*o,0,0,false,s*.03*o,.13*o,0);colle(CO(6),'tete',b,u,.4,0,s*.45,.02*o,.15*o,.02*o,0,0,false,s*.05*o,.2*o,0);colle(SP(7),'tete',c2,u,0,0,0,.035*o,.035*o,.035*o,2,.1,true,s*.09*o,.35*o,-.03*o)}
  if(k===4){const u=tete(s*1.2,.72,Y1,.05);colle(TO(.3,4.6,14),'tete',iv,u,0,s*1.2,s>0?-.6:.6+Math.PI*-.46,.11*o,.11*o,.12*o,0,0,false,s*.03*o,.02*o,0)}
  if(k===5){const u=tete(s*.4,1.08,Y1,.05);colle(CY(6),'orn','#4a3f63',u,-.25,0,-s*.3,.012*o,.26*o,.012*o,0,0,false,s*.035*o,.12*o,-.03*o);colle(SP(9),'orn',c2,u,0,0,0,.05*o,.05*o,.05*o,2,.7,false,s*.075*o,.26*o,-.065*o)}
  if(k===6){const u=tete(s*.55,1.0,Y1,.08);colle(CR(),'tete',c2,u,-.1,0,-s*.22,.045*o,.28*o,.045*o,2,.35);colle(CR(),'tete',c2,u,.1,0,-s*.75,.03*o,.16*o,.03*o,2,.35)}}}
function queue(k,a,[x,y,z],c1,c2,f){
 if(k===0)a(SP(11),'q1',c2,x,y+.02,z-.05,0,0,0,.115,.115,.115,2);
 if(k===1){a(SP(9),'q1',c1,x,y+.02,z-.1,-1.15,0,0,.05,.17,.05,3);a(SP(9),'q2',c1,x,y+.14,z-.24,-.6,0,0,.042,.14,.042,3);a(SP(9),'q2',c2,x,y+.27,z-.3,0,0,0,.065,.075,.065,2)}
 if(k===2){a(SP(12),'q1',c1,x,y+.08,z-.13,-.9,0,0,.12,.21,.12,3);a(GO(.7,.8),'q2',c2,x,y+.12,z-.22,-.35,0,0,.27,.32,.25,2)}
 if(k===3){a(SP(9),'q1',c1,x,y,z-.07,-1.4,0,0,.075,.17,.07,3);for(const s of[-1,1])a(GO(.8,.7),'q2',c2,x,y,z-.16,-1.45,0,-s*.55,.19,.34,.06,2)}
 if(k===4){a(CY(6),'q1','#4f8f3a',x,y+.03,z-.08,-1.1,0,0,.022,.2,.022,0);a(GO(.75,.75),'q2','#6cc653',x,y+.07,z-.15,-.75,0,0,.24,.36,.05,0);a(CO(5),'q2','#d8f59a',x,y+.085,z-.145,-.75,0,0,.012,.3,.02,0,.1,true)}
 if(k===5){a(SP(9),'q1',c1,x,y+.04,z-.08,-1,0,0,.055,.14,.055,3);a(GO(.55,.9),'q2','#ff5a1f',x,y+.07,z-.17,-.35,0,0,.25,.4,.25,0,.65);a(GO(.55,.9),'q2','#ffb52e',x,y+.09,z-.14,-.35,0,0,.17,.29,.25,0,.8);a(GO(.55,.9),'q2','#fff0a0',x,y+.1,z-.11,-.35,0,0,.1,.18,.24,0,.9,true)}
 if(k===6){a(SP(9),'q1',c1,x,y+.05,z-.12,-1,0,0,.035,.19,.035,3);a(ET(),'q2','#ffe066',x,y+.24,z-.26,-.2,0,0,.14,.14,.11,0,.55)}}
// ---------- Ornement propre à chaque espèce ----------
function ornement(n,o){const{a,c1,c2,tx,ty,tz,ta,tb,tc,cx,cy,cz,ca,cb,cc,tete,colle}=o,h=ty+tb*.94,z=tz-.02,V1='#5cae4a',V2='#86d868';
 const bo=(x,y,zz,r,c,l=0,os='tete',zo=0,sy=1)=>a(SP(r>.07?10:6),os,c,x,y,zz,0,0,0,r,r*sy,r,zo,l),go=(x,y,zz,rx,rz,w,l,c,lu=0,os='tete',ep=.25,zo=0,g=GO())=>a(g,os,c,x,y,zz,rx,0,rz,w,l,w*ep,zo,lu),cr=(x,y,zz,rx,rz,r,l,c,lu=.2,os='tete',zo=0)=>a(CR(),os,c,x,y,zz,rx,0,rz,r,l,r,zo,lu),an=(x,y,zz,rx,r,ep,c,lu=0,os='tete',arc=6.2832,rz=0)=>a(TO(ep,arc,20),os,c,x,y,zz,rx,0,rz,r,r,r,0,lu);
 const fleur=(x,y,zz,r,c,co,os='tete',incl=0)=>{for(let i=0;i<5;i++){const k=i*1.2566;a(SP(8),os,c,x+Math.sin(k)*r*.75,y+Math.sin(incl)*Math.cos(k)*-r*.75,zz+Math.cos(k)*r*.75*Math.cos(incl),incl,0,0,r*.55,r*.24,r*.55,0,.08)}bo(x,y+r*.12,zz,r*.4,co,.15,os)};
 const cour=(nb,r,f)=>{for(let i=0;i<nb;i++){const k=i/nb*6.2832;f(tx+Math.sin(k)*r,Math.cos(k)*r+z,k,i)}};
 switch(n){
 case'pousse':a(CY(6),'orn',V1,0,h+.07,z,0,0,0,.016,.16,.016);for(const s of[-1,1])go(0,h+.13,z,0,-s*1.0,.12,.2,V2,0,'orn',.3);break;
 case'trefle':a(CY(6),'orn',V1,0,h+.08,z,0,0,0,.015,.18,.015);for(let i=0;i<4;i++){const k=i*1.5708+.78;a(SP(9),'orn',V2,Math.sin(k)*.075,h+.19,z+Math.cos(k)*.075,.2*Math.cos(k),0,-.2*Math.sin(k),.075,.028,.075)}break;
 case'fougere':for(let i=0;i<5;i++)go((i-2)*.05,h-.02,z-.02,-.5+(i%2)*.25,-(i-2)*.38,.1,.34-Math.abs(i-2)*.04,i%2?V1:V2,0,'orn');break;
 case'champignon':a(base('chap',()=>new THREE.SphereGeometry(1,16,8,0,6.2832,0,1.6)),'tete','#e8503a',0,h-.1,z,-.08,0,0,.37,.27,.36);an(0,h-.1,z,1.49,.345,.12,'#fff0dc');for(const[x,zz,r]of[[0,.1,.06],[.17,-.03,.05],[-.18,.02,.055],[.03,-.2,.05],[-.12,.2,.035],[.15,.18,.038]])a(SP(8),'tete','#fff6e6',x,h-.1+.26*Math.sqrt(Math.max(.1,1-(x*x+zz*zz)/.125)),z+zz,0,0,0,r,r*.45,r,0,.05,true);break;
 case'rose':cour(7,.2,(x,zz,k,i)=>fleur(x,h-.045+.02*(i%2),zz,.072,i%2?'#ff6f9f':'#ffc4dc','#ffe066'));go(.05,h-.04,z-.22,-.9,.3,.1,.2,V1);break;
 case'arbre':a(CY(7),'orn','#8a5a34',0,h+.06,z-.02,0,0,0,.035,.18,.035);for(const[x,y,zz,r]of[[0,.24,0,.13],[.11,.18,.04,.09],[-.11,.17,.02,.095],[.02,.18,-.1,.09]])bo(x,h+y,z+zz,r,'#4fa84a',0,'orn');for(const[x,y,zz]of[[.1,.24,.09],[-.09,.22,.1],[0,.33,.08]])bo(x,h+y,z+zz,.026,'#ff5a5a',.2,'orn');for(const s of[-1,1])go(s*.2,cy+cb*.7,cz-.05,-.4,-s*.7,.12,.24,V2,0,'corps');break;
 case'bulle':bo(0,h+.13,z,.075,'#d5f5ff',.45,'orn');bo(.1,h+.06,z-.03,.04,'#d5f5ff',.45,'orn');bo(-.07,h+.22,z,.03,'#ffffff',.45,'orn');break;
 case'vague':for(let i=0;i<4;i++)go(0,h-.03-i*.03,z+.12-i*.11,-.6-i*.28,0,.17,.24-i*.02,i%2?'#ffffff':c2,.05,'tete',.5,i%2?0:2);break;
 case'coquille':for(let i=0;i<7;i++)go(0,cy+cb*.5,cz-.12,-.45,(i-3)*.33,.17,.42-Math.abs(i-3)*.03,i%2?'#ffd9e6':'#fff6ee',.1,'corps',.35);bo(0,cy+cb*.86,cz-.06,.055,'#ffffff',.35,'corps');break;
 case'meduse':a(base('chap',()=>new THREE.SphereGeometry(1,16,8,0,6.2832,0,1.6)),'orn',c2,0,h-.06,z,0,0,0,.33,.25,.32,2,.25);cour(10,.29,(x,zz,k)=>bo(x,h-.06,zz,.05,c1,.15,'orn',3));for(const s of[-1,1])for(let i=0;i<2;i++)a(SP(7),'oG',c2,s*(ca+.03-i*.05),cy-.02,cz-.1-i*.18,.4,0,s*.35,.025,.17,.025,2,.3);break;
 case'corail':for(const[x,rz,l,rx]of[[0,0,.3,-.1],[.09,-.45,.24,0],[-.09,.45,.25,-.05],[.05,-.2,.2,-.6],[-.05,.25,.2,-.65]]){a(CO(6),'tete','#ff6f7d',x,h-.04,z,rx,0,rz,.045,l,.045,0,.12);a(SP(7),'tete','#ffd0c9',x-Math.sin(rz)*l,h-.04+l*Math.cos(rz)*Math.cos(rx),z+Math.sin(rx)*l,0,0,0,.034,.034,.034,0,.3)}break;
 case'perles':cour(12,.25,(x,zz,k,i)=>bo(x,h-.07,zz,i%3?.032:.05,i%3?'#ffffff':'#ffd9f2',.35));bo(0,h+.05,z+.13,.055,'#6ff5e2',.6);for(let i=0;i<8;i++){const k=i*.7854;bo(Math.sin(k)*.2,ty-tb*.9,Math.cos(k)*.19+tz*.7,.034,'#ffffff',.3,'corps')}break;
 case'flocon':for(let i=0;i<3;i++)a(SP(6),'orn','#dff6ff',0,h+.15,z,0,0,i*1.0472,.016,.13,.016,0,.4);for(let i=0;i<6;i++)bo(Math.sin(i*1.0472)*.12,h+.15+Math.cos(i*1.0472)*.12,z,.026,'#ffffff',.4,'orn');break;
 case'houppe':case'houppe2':for(let i=0;i<4;i++)go(0,h-.03,z+.03,-.2-i*.35,(i%2?.4:-.35),.13,.24,n==='houppe'?c2:'#ffffff',.05,'orn',.7,n==='houppe'?2:0);break;
 case'bonnet':a(CO(14),'tete','#e2453a',0,h-.1,z,-.2,0,.12,.27,.38,.26);an(0,h-.08,z,1.42,.25,.28,'#ffffff');bo(-.045,h+.28,z-.08,.075,'#ffffff',.05,'orn');break;
 case'glacons':for(let i=0;i<5;i++)cr((i-2)*.09,h-.05-Math.abs(i-2)*.02,z-.02,-.25,-(i-2)*.24,.042,.26-Math.abs(i-2)*.045,'#c9f1ff',.35);for(const s of[-1,1])cr(s*.2,cy+cb*.6,cz-.12,-.7,-s*.5,.045,.2,'#c9f1ff',.3,'corps');break;
 case'aurore':for(let i=0;i<5;i++)a(TO(.09,2.6,18),'orn',['#6ff5b2','#6fe0f5','#8fa6ff','#c98bff','#ff9fe0'][i],0,h-.12+i*.022,z-.08,0,0,.27,.26+i*.045,.26+i*.045,.24,0,.75);break;
 case'couronne':an(0,h-.02,z,1.5708,.17,.16,'#ffce2e',.15);cour(6,.17,(x,zz,k,i)=>{a(CO(6),'tete','#ffce2e',x,h,zz,0,0,0,.035,.13,.035,0,.15);bo(x,h+.14,zz,.026,i%2?'#7fe3ff':'#ffffff',.5)});go(0,cy+.12,cz-cc*.6,-2.6,0,.4,.42,'#d8323a',0,'corps',.14);break;
 case'cristalpetit':cr(0,h-.03,z,-.1,0,.06,.22,c2,.15,'tete',2);cr(.09,h-.05,z,0,-.45,.035,.13,c2,.15,'tete',2);break;
 case'cristalpetit2':for(const s of[-1,1])cr(s*.13,h-.05,z,-.2,-s*.35,.05,.2,'#ffffff',.25);cr(0,h-.03,z+.02,-.1,0,.04,.14,c2,.25,'tete',2);break;
 case'cristaldos':for(let i=0;i<5;i++)cr((i%2?.09:-.09),cy+cb*.7,cz+.16-i*.09,-.4,(i%2?-.45:.45),.055,.26,c1,.3,'corps',3);break;
 case'geode':a(RO(),'corps','#6d6478',0,cy+cb*.55,cz-.08,.3,.4,0,.2,.17,.24);for(let i=0;i<8;i++){const k=i*2.4;cr(Math.sin(k)*.08,cy+cb*.55+.1,cz-.08+Math.cos(k)*.1,Math.cos(k)*.5,-Math.sin(k)*.5,.032,.15,i%2?'#ff9fe8':'#b57bf0',.7,'corps')}break;
 case'prisme':['#ff7f8f','#ffc45a','#8fe07a','#6fc8ff','#b58bff'].forEach((c,i)=>{cr((i-2)*.085,h-.05-Math.abs(i-2)*.018,z-.03,-.2,-(i-2)*.27,.043,.32-Math.abs(i-2)*.05,c,.55);cr(0,cy+cb*.7,cz+.16-i*.1,-.55,(i%2-.5)*.6,.04,.2,c,.5,'corps')});break;
 case'diamant':a(base('dia',()=>{const u=new THREE.CylinderGeometry(.6,1,.35,8,1).toNonIndexed(),v=new THREE.CylinderGeometry(1,0,.8,8,1).toNonIndexed();u.translate(0,.575,0);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([...u.attributes.position.array,...v.attributes.position.array]),3));g.computeVertexNormals();return g}),'orn','#d8fbff',0,h+.2,z,0,0,0,.15,.19,.15,0,.3);cour(6,.15,(x,zz,k)=>cr(x,h-.05,zz,Math.cos(k)*.35,-Math.sin(k)*.35,.035,.15,'#bfeaff',.45));for(const s of[-1,1])cr(s*.17,cy+.1,cz-.05,-.4,-s*.9,.055,.22,'#d8fbff',.5,'corps');break;
 case'brume':for(let i=0;i<8;i++){const k=i*.7854;bo(Math.sin(k)*(ca+.06),cy-.08+Math.sin(k*3)*.03,cz+.04+Math.cos(k)*(cc+.02),.075,'#ffffff',.14,'orn')}break;
 case'spirale':a(TO(.24,5.2,18),'orn','#ffffff',0,h+.11,z,0,.3,0,.12,.12,.14,0,.15);bo(.02,h+.11,z,.045,'#ffffff',.15,'orn');break;
 case'arcenciel':['#ff7f8f','#ffb45a','#ffe066','#7fdc7a','#6fc0ff','#b58bff'].forEach((c,i)=>a(TO(.1,3.1416,18),'orn',c,0,h-.06,z-.04,0,0,0,.33-i*.026,.33-i*.026,.3,0,.35));for(const s of[-1,1])bo(s*.27,h-.06,z-.04,.09,'#ffffff',.1,'orn',0,.8);break;
 case'eclair':for(const s of[-1,1]){a(base('ecl',()=>{const f=new THREE.Shape();[[.1,1],[-.35,.35],[-.05,.35],[-.2,-.3],[.35,.5],[.05,.5],[.35,1]].forEach((q,i)=>i?f.lineTo(...q):f.moveTo(...q));const g=new THREE.ExtrudeGeometry(f,{depth:.16,bevelEnabled:false});g.translate(0,.3,-.08);return g}),'orn','#ffe23a',s*.12,h-.03,z,0,s*.2,-s*.3,.2,.24,.2,0,.8)}break;
 case'aureole':an(0,h+.19,z,1.4,.2,.13,'#fff3a8',.9,'orn');for(let i=0;i<6;i++){const k=i*1.0472;a(ET(),'orn','#fff8d0',Math.sin(k)*(ca+.12),cy-.02,cz+Math.cos(k)*(cc+.1),0,k,0,.045,.045,.05,0,.8)}break;
 case'meche':go(0,h-.04,z,-.25,0,.15,.26,'#ff7a1f',.55,'orn',.8);go(0,h-.04,z+.02,-.25,0,.09,.17,'#ffe066',.8,'orn',.9);break;
 case'cendre':for(let i=0;i<5;i++)go((i-2)*.05,h-.03,z,-.3-(i%2)*.3,-(i-2)*.3,.1,.19,i%2?'#ff8a3a':'#5a5562',i%2?.6:0,'orn',.7);break;
 case'crete':for(let i=0;i<5;i++)go(0,h+.01-i*i*.012,z+.12-i*.09,-.3-i*.27,0,.13,.27-i*.02,i%2?'#ffb52e':'#ff5a1f',.6,'orn',.45);break;
 case'lave':a(CO(9),'corps','#4a3f4a',0,cy+cb*.55,cz-.05,0,0,0,.21,.25,.22);an(0,cy+cb*.55+.2,cz-.05,1.5708,.055,.35,'#ff7a1f',.9,'corps');bo(0,cy+cb*.55+.2,cz-.05,.05,'#ffd24a',1,'corps');for(const s of[-1,1])go(s*.1,cy+cb*.8,cz+.07,0,s*2.6,.05,.17,'#ff7a1f',.9,'corps',.6);break;
 case'soleil':for(let i=0;i<14;i++){const k=i/14*6.2832;a(GO(.55,.9),'orn',i%2?'#ff9a2a':'#ffd24a',Math.sin(k)*ta*.92,ty+Math.cos(k)*tb*.92,tz-.09,0,0,-k,.11,i%2?.17:.23,.06,0,.5)}break;
 case'couronnefeu':cour(9,.16,(x,zz,k,i)=>go(x,h-.06,zz,Math.cos(k)*.25,-Math.sin(k)*.25,.12,.34-(i%2)*.1,i%2?'#ffd24a':'#ff5a1f',.75,'orn',.8));an(0,h-.03,z,1.5708,.17,.17,'#ffce2e',.2);for(let i=0;i<4;i++)go(0,cy+cb*.8,cz+.14-i*.13,-.7,0,.12,.23,i%2?'#ffb52e':'#ff5a1f',.65,'corps',.5);break;
 case'lanterne':a(SP(12),'orn','#fff0a0',0,h+.12,z-.16,0,0,0,.085,.105,.085,0,.95);an(0,h+.03,z-.16,1.5708,.055,.3,'#6d4a2a',0,'orn');an(0,h+.22,z-.16,1.5708,.045,.3,'#6d4a2a',0,'orn');break;
 case'croissant':a(TO(.27,3.9,18),'orn','#ffe98a',0,h+.15,z,0,0,2.0,.12,.12,.14,0,.7);break;
 case'comete':a(ET(),'orn','#fff3a8',.02,h+.14,z+.05,0,0,.2,.11,.11,.12,0,.85);for(let i=0;i<3;i++)go((i-1)*.05,h+.13,z,-1.75,(i-1)*.2,.09,.36-Math.abs(i-1)*.08,i===1?'#8fe3ff':'#c9b0ff',.55,'orn',.6);break;
 case'eclipse':bo(0,h+.2,z,.105,'#1b1430',0,'orn');an(0,h+.2,z,0,.118,.16,'#ffc94a',1,'orn');for(let i=0;i<8;i++){const k=i*.7854;a(GO(.55,.9),'orn','#ff9a2a',Math.sin(k)*.13,h+.2+Math.cos(k)*.13,z,0,0,-k,.045,.085,.03,0,.9)}break;
 case'anneau':a(TO(.07,6.2832,28),'orn','#ff9fe8',tx,ty+.02,tz,1.35,.18,0,.5,.45,.5,0,.8);a(TO(.05,6.2832,28),'orn','#8fd8ff',tx,ty+.02,tz,1.35,.18,0,.57,.52,.5,0,.7);for(const k of[.6,2.6,4.6])bo(Math.sin(k)*.5,ty+.02+Math.sin(k)*-.08+Math.cos(k)*.1,tz+Math.cos(k)*.44,.045,'#ffffff',.9,'orn');break;
 case'orbite':a(TO(.045,6.2832,30),'orn','#c9b0ff',tx,ty+.03,tz,1.75,-.25,0,.56,.5,.5,0,.8);for(const[k,r,c]of[[.4,.07,'#6fc8ff'],[2.3,.055,'#ff9fcb'],[4.2,.062,'#ffd24a'],[5.4,.04,'#8fe07a']])bo(Math.sin(k)*.55,ty+.03+Math.sin(k)*.13-Math.cos(k)*.09,tz+Math.cos(k)*.48,r,c,.55,'orn');a(ET(),'orn','#fff3a8',0,h+.2,z,0,0,0,.1,.1,.1,0,1);cour(5,.17,(x,zz,k)=>bo(x,h-.02,zz,.03,'#ffffff',.9));break;
 case'galets':bo(0,h+.0,z,.11,'#c9b8a0',0,'tete',0,.55);bo(.02,h+.085,z,.08,'#a99a8a',0,'orn',0,.55);bo(-.01,h+.15,z,.055,'#e0d2bd',0,'orn',0,.6);break;
 case'pot':a(CY(10),'corps','#c9663a',0,cy+.4,cz-.02,0,0,0,.13,.12,.13);an(0,cy+.46,cz-.02,1.5708,.13,.2,'#e08a5a',0,'corps');for(let i=0;i<3;i++)go((i-1)*.04,cy+.45,cz-.02,0,-(i-1)*.5,.1,.25,V2,0,'corps',.4);fleur(0,cy+.72,cz-.02,.06,'#ffd24a','#ff7a3a','corps',.6);break;
 case'piquants':for(let i=0;i<9;i++){const k=i/9*6.2832,q=i%2?.2:.3;a(CO(6),'corps','#e6dccb',Math.sin(k)*q,cy+.3-(i%2?0:.08),cz-.02+Math.cos(k)*q*1.1,Math.cos(k)*(i%2?.4:.8),0,-Math.sin(k)*(i%2?.4:.8),.045,.18,.045)}break;
 case'menhir':for(const[x,zz,l,r]of[[0,-.05,.4,.1],[.16,.06,.27,.075],[-.16,.03,.3,.08]])a(base('men',()=>{const g=new THREE.CylinderGeometry(.62,1,1,7,1).toNonIndexed();g.translate(0,.5,0);g.computeVertexNormals();return g}),'corps','#8d9aae',x,cy+.24,cz+zz,0,x*3,-x*.9,r,l,r);bo(0,cy+.64,cz-.05,.055,V2,0,'corps',0,.4);a(TO(.3,4.4,12),'corps','#6ff5e2',0,cy+.44,cz+.04,0,0,0,.035,.045,.05,0,.9,true);break;
 case'obsidienne':for(let i=0;i<7;i++){const k=i/7*6.2832;cr(Math.sin(k)*.2,cy+.24,cz-.02+Math.cos(k)*.24,Math.cos(k)*.5,-Math.sin(k)*.5,.06,.24+(i%2)*.08,'#2a1f3d',.0,'corps')}cr(0,cy+.32,cz-.02,0,0,.075,.34,'#ff5a3a',.7,'corps');break;
 case'temple':a(CY(4),'corps','#ffd24a',0,cy+.38,cz-.02,0,.785,0,.2,.08,.2,0,.1);for(const x of[-1,1])for(const k of[-1,1])a(CY(7),'corps','#fff0c0',x*.095,cy+.51,cz-.02+k*.095,0,0,0,.026,.2,.026,0,.1);a(CO(4),'corps','#ffb52e',0,cy+.6,cz-.02,0,.785,0,.22,.13,.22,0,.15);bo(0,cy+.5,cz-.02,.06,'#6ff5e2',1,'corps');an(0,h+.16,z,1.45,.16,.13,'#ffe98a',.8,'orn');break}}
// ---------- Matière ----------
export const horloge={value:0};
const MOTIF=`float ha(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float etoile(vec2 q,float r){float a=atan(q.x,q.y);float k=cos(floor(.5+a/1.2566)*1.2566-a);return smoothstep(.04,-.04,length(q)*mix(1.,k,1.)-r*(.62+.38*cos(a*5.)));}
float motif(vec3 p){if(uMo==0)return 0.;
if(uMo==1){float a=length((p-uVe.xyz)*vec3(1.,1.05,.9)/uVe.w);return smoothstep(1.,.93,a);}
if(uMo==2){vec3 q=p/.15,i=floor(q);float m=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 c=i+vec3(x,y,z);float h=ha(c);if(h>.62)continue;vec3 o=c+.25+.5*vec3(h*1.6,ha(c+7.),ha(c+3.));m=min(m,length(q-o)/(.42+h*.5));}return smoothstep(1.,.9,m);}
if(uMo==3){float s=sin((p.z-.45*p.y)*36.+1.6*sin(p.x*11.));return smoothstep(.15,.3,s)*smoothstep(uVe.y-.06,uVe.y+.06,p.y);}
if(uMo==4)return smoothstep(.85,.12,p.y+.05*sin(p.x*20.));
if(uMo==5){vec2 e=vec2(abs(p.x)-uYe.x,p.y-uYe.y);float a=length(e/vec2(uYe.z,uYe.z*1.15))+step(p.z,uYe.w)*4.;return max(smoothstep(1.,.92,a),smoothstep(.02,-.02,p.y-uVe.y+.13));}
vec2 g=vec2(atan(p.x,p.z)*2.2,p.y*5.6),i=floor(g);float h=ha(vec3(i,2.));return h<.45?0.:etoile((fract(g)-.5-.18*(h-.7))*vec2(1.,1.),.2+.12*h);}`;
function matiere(g){const e=ESPECES[g[0]],t=T[e.f],k=g[9],o=[{r:.68,m:0},{r:.32,m:.05},{r:.55,m:0},{r:.14,m:.12},{r:.24,m:.85},{r:.42,m:.1}][k];
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.r,metalness:0,flatShading:k===3});
 const u=m.userData.u={uC1:{value:new THREE.Color(COULEURS[g[1]])},uC2:{value:new THREE.Color(g[1]===g[2]?new THREE.Color(COULEURS[g[2]]).offsetHSL(0,0,new THREE.Color(COULEURS[g[2]]).getHSL({}).l>.6?-.22:.24):COULEURS[g[2]])},uMo:{value:g[8]},uMa:{value:k},uBr:{value:g[11]},uT:horloge,uMet:{value:o.m},uRo:{value:o.r},uEcl:{value:0},
  uVe:{value:t.deux?new THREE.Vector4(0,t.c[1]-.02,t.c[5]*.95,.22):new THREE.Vector4(0,t.c[1]-t.c[4]*.55,t.c[2]+t.c[5]*.35,.3)},uYe:{value:new THREE.Vector4(t.t[3]*.42,t.t[1]+.01,t.t[3]*.42,t.t[2])}};
 if(g[11]){for(const c of[u.uC1.value,u.uC2.value]){const h=c.getHSL({});c.setHSL((h.h+.09)%1,Math.min(1,h.s*1.25+.08),Math.min(.86,h.l*1.06+.02))}}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aux;varying vec2 vAux;varying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAux=aux;vR=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vAux;varying vec3 vR;uniform vec3 uC1,uC2;uniform int uMo,uMa;uniform float uBr,uT,uMet,uRo,uEcl;uniform vec4 uVe,uYe;\n'+MOTIF)
  .replace('#include <color_fragment>',`vec3 cc=vColor.rgb;float zo=vAux.x,pea=step(.5,zo);if(zo>2.5)cc=uC1;else if(zo>1.5)cc=uC2;else if(zo>.5)cc=mix(uC1,uC2,motif(vR));
if(pea>.5){if(uMa==4)cc=mix(vec3(1.,.62,.12),cc,.2)*(.86+.28*dot(cc,vec3(.33)));if(uMa==5)cc=mix(vec3(.03,.025,.13),cc,.3);if(uMa==3)cc=mix(cc,vec3(1.),.12);}
diffuseColor.rgb*=cc;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.5,uRo,pea);').replace('#include <metalnessmap_fragment>','float metalnessFactor=uMet*pea;')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4);vec3 arc=.5+.5*cos(6.2832*(fr*.9+vR.y*1.3+uT*.12+vec3(0.,.33,.67)));
totalEmissiveRadiance+=cc*(vAux.y*.85+fr*.2)+uEcl*vec3(1.,.9,.6);
if(pea>.5){if(uMa==1)totalEmissiveRadiance+=arc*(.08+fr*.55);if(uMa==2)totalEmissiveRadiance+=cc*(.42+.16*sin(uT*2.2+vR.y*5.)+fr*.7);if(uMa==3)totalEmissiveRadiance+=mix(cc,vec3(1.),.45)*fr*.8+cc*.16;if(uMa==4)totalEmissiveRadiance+=vec3(1.,.6,.15)*(.1+fr*.28);
if(uMa==5){vec3 q=vR/.05,i=floor(q);float h=ha(i);float d=length(fract(q)-.5-.3*(vec3(h,ha(i+3.),ha(i+5.))-.5));totalEmissiveRadiance+=mix(vec3(1.),uC2,.35)*step(.8,h)*smoothstep(.3,.02,d)*(.75+.6*sin(uT*3.+h*80.))+mix(uC1,uC2,.5+.5*sin(vR.y*8.+vR.x*5.+uT*.6))*(.1+fr*.85);}
if(uBr>.5)totalEmissiveRadiance+=arc*fr*.6+vec3(1.)*pow(max(0.,sin(vR.y*7.+vR.x*4.-uT*2.4)),40.)*.55;}`)};
 m.customProgramCacheKey=()=>'bete';return m}
let mc=null;const contour=()=>{if(!mc){mc=new THREE.MeshBasicMaterial({color:'#17101f',side:THREE.BackSide});mc.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.013;')};mc.customProgramCacheKey=()=>'bete-contour'}return mc};
/** à appeler quand le jeu s'arrête : libère la matière partagée des contours */
export const libere=()=>{if(mc)mc.dispose();mc=null};
// ---------- La créature ----------
/**
 * new Bete(gènes) : .groupe (pieds à y=0, regarde vers +Z), .h hauteur, .maj(dt,{v:vitesse, anim:'repos'|'dort'|'mange'|'joue'|'content'|'saut'|'victoire'|'pose', regard}), .joue('hop'|'calin'|'pirouette'|'tombe',durée), .detruit()
 */
export class Bete{
 constructor(g){this.g=g;const e=ESPECES[g[0]],t=this.t=T[e.f];this.f=e.f;const[ge,gc]=modele(g);this.ge=ge;this.gc=gc;this.m=matiere(g);const s=this.taille=taille(g);
  const pos={racine:[0,0,0],corps:[t.c[0],t.c[1]-t.c[4]*.5,t.c[2]],tete:[0,t.t[1]-t.t[4]*.72,t.t[2]-.04],yeux:[0,t.t[1]+t.t[4]*(e.f===5?.1:.02),t.t[2]+t.t[5]*.8],joie:[0,t.t[1]+t.t[4]*.02,t.t[2]+t.t[5]*.8],bouche:[0,t.t[1]-t.t[4]*.42,t.t[2]+t.t[5]*.9],orn:[0,t.t[1]+t.t[4]*.8,t.t[2]],q1:t.q,q2:[0,t.q[1]+.08,t.q[2]-.15]};
  for(let i=0;i<4;i++){const q=t.p[i>>1];pos['p'+i]=[(i%2?-1:1)*q[0],q[1],q[2]]}for(const[n,k]of[['G',1],['D',-1]]){pos['o'+n]=[k*t.t[3]*.62,t.t[1]+t.t[4]*.6,t.t[2]];pos['a'+n]=[k*t.c[3]*.42,t.c[1]+t.c[4]*.62,t.c[2]-.02]}
  const par={corps:'racine',tete:'corps',p0:'racine',p1:'racine',p2:'racine',p3:'racine',q1:'corps',q2:'q1',oG:'tete',oD:'tete',aG:'corps',aD:'corps',yeux:'tete',joie:'tete',bouche:'tete',orn:'tete'};
  if(t.deux)par.p0=par.p1='corps';if(t.vol)par.p0=par.p1=par.p2=par.p3='corps';
  const o=this.o={},l=OS.map(n=>{const b=new THREE.Bone();o[n]=b;b.position.set(...pos[n]);return b});this.b0={};for(const n of OS){this.b0[n]=o[n].position.clone();if(par[n]){o[n].position.sub(new THREE.Vector3(...pos[par[n]]));o[par[n]].add(o[n]);this.b0[n]=o[n].position.clone()}}
  const inv=OS.map(n=>new THREE.Matrix4().makeTranslation(-pos[n][0],-pos[n][1],-pos[n][2]));this.sk=new THREE.Skeleton(l,inv);
  const G=this.groupe=new THREE.Group();const q=this.mesh=new THREE.SkinnedMesh(ge,this.m),c=this.cont=new THREE.SkinnedMesh(gc,contour());q.add(o.racine);G.add(q,c);q.bind(this.sk,new THREE.Matrix4());c.bind(this.sk,new THREE.Matrix4());const sp=new THREE.Sphere(new THREE.Vector3(0,.55,0),1.25);q.boundingSphere=sp;c.boundingSphere=sp;c.castShadow=true;q.receiveShadow=true;G.scale.setScalar(s);
  this.h=(t.t[1]+t.t[4])*s;this.P={};this.ph=Math.random()*9;this.tt=Math.random()*20;this.cli=1+Math.random()*3;this.act=null;this.v=0}
 joue(n,d=.5){this.act={n,t:0,d}}
 maj(dt,o={}){const t=this.tt+=dt,T0=this.t,A=o.anim||'repos',v=this.v=lisse(this.v,o.v||0,12,dt),O=this.o,b=this.b0,mar=borne(v/1.2,0,1),cou=borne((v-1.6)/2.5,0,1);this.ph+=dt*v*(T0.deux?7.5:8.5)/this.taille;const s=Math.sin(this.ph),c=Math.cos(this.ph);
  const p={y:Math.sin(t*2.4)*.006,cx:0,cy:0,cz:0,sy:1+Math.sin(t*2.4)*.018,sx:1,tx:Math.sin(t*1.1)*.03,ty:o.regard!==undefined?borne(o.regard,-.9,.9):Math.sin(t*.55)*.2,tz:Math.sin(t*.8)*.05,q:.12*Math.sin(t*3),qx:0,or:Math.sin(t*1.7)*.04,al:.25+Math.sin(t*1.6)*.12,yeux:1,joie:0,bou:0,l0:0,l1:0,l2:0,l3:0,az:0,tour:0,rx:0,orn:Math.sin(t*1.9)*.05,ry:0};
  if(T0.vol){p.y+=.13+Math.sin(t*1.8)*.04;p.l0=p.l1=.25+Math.sin(t*2)*.12+cou*.5;p.l2=p.l3=.35+Math.sin(t*2+1)*.12+cou*.5;p.cx=mar*.12+cou*.1}
  else if(T0.deux){p.l2=s*.75*mar;p.l3=-s*.75*mar;p.l0=-s*.7*mar;p.l1=s*.7*mar;p.cz=s*.1*mar;p.y+=Math.abs(c)*(.02+.04*cou)*mar;p.cx=.08*mar+.12*cou;p.az=.15*mar+.4*cou}
  else if(T0.nage){p.y+=Math.max(0,s)*(.03+.09*cou)*mar;p.rx=-c*.14*mar;p.l0=p.l1=c*.6*mar;p.l2=p.l3=-c*.35*mar;p.q=s*.5*mar+.12*Math.sin(t*3)}
  else{const d=melange2(s,Math.sin(this.ph+.6),cou);p.l0=s*.65*mar;p.l3=d*.65*mar;p.l1=-melange2(s,-s,cou)*.65*mar;p.l2=-melange2(d,-d,cou)*.65*mar;p.y+=Math.abs(cou>.5?c:Math.sin(this.ph*2)*.4)*(.02+cou*.07)*mar;p.rx=cou*c*.12;p.cz=s*.03*mar}
  p.tx+=mar*.04;p.or-=cou*.35;p.al+=cou*Math.sin(t*22)*.5+(this.g[6]&&T0.vol?Math.sin(t*7)*.18:0);
  if(A==='dort'){p.y=T0.vol?.02:-(T0.deux?.07:T0.p[0][1]*.45);p.yeux=.07;p.tx=.32;p.tz=.16;p.ty=.12;p.sy=1+Math.sin(t*1.5)*.045;p.sx=1.03;p.l0=p.l1=T0.deux?.3:-.9;p.l2=p.l3=T0.deux?-1.1:.9;p.q=.5;p.or=-.18;p.al=.02}
  if(A==='mange'){const k=Math.sin(t*13);p.tx=.42+k*.14;p.bou=k>0?.8:.1;p.y-=.02;p.cx=.12;p.q=Math.sin(t*10)*.35;if(T0.deux){p.l0=-1.4;p.l1=-1.4}}
  if(A==='content'){const k=Math.sin(t*11);p.joie=1;p.yeux=.001;p.bou=.55;p.tz=k*.13;p.cz=-k*.05;p.sy=1+Math.sin(t*22)*.025;p.q=Math.sin(t*18)*.55;p.or=Math.sin(t*15)*.13;p.al=.5+Math.sin(t*14)*.35;p.ty=0;if(T0.deux){p.l0=-.9+k*.4;p.l1=-.9-k*.4;p.az=.5}}
  if(A==='joue'||A==='victoire'){const k=Math.abs(Math.sin(t*(A==='joue'?6:5.2)));p.y+=k*(A==='joue'?.16:.3);p.sy=1.09-.2*Math.pow(1-k,5);p.joie=1;p.yeux=.001;p.bou=1;p.q=Math.sin(t*16)*.6;p.al=.6+Math.sin(t*20)*.5;p.or=.15*Math.sin(t*12);p.l0=p.l1=T0.deux?-2.6:-.5*k;p.l2=p.l3=T0.deux?0:.5*k;p.az=.35;if(A==='victoire')p.ry=Math.sin(t*2.6)*.5}
  if(A==='saut'){const u=borne(o.vy||0,-6,6)/6;p.rx=-u*.35;p.sy=1.08;p.l0=p.l1=T0.deux?-2.2:-.9;p.l2=p.l3=.8;p.al=.9;p.or=u*.4;p.bou=.6;p.q=-u*.5}
  if(A==='pose'){p.ty=Math.sin(t*1.3)*.3;p.tx=-.1;p.tz=Math.sin(t*1.3)*.12;p.al=.75+Math.sin(t*3)*.15;p.q=Math.sin(t*4)*.35;p.bou=.35;if(T0.deux){p.l0=-.5;p.l1=-2.3+Math.sin(t*8)*.3}}
  const a=this.act;let vite=13;if(a){a.t+=dt;const u=Math.min(1,a.t/a.d),k=Math.sin(u*Math.PI);if(a.n==='hop'){p.y+=k*.34;p.sy*=u<.12?.85:u>.88?.84:1.1;vite=30}if(a.n==='calin'){p.sy*=1-.2*Math.sin(u*6.283)*(1-u);p.sx=1+.13*Math.sin(u*6.283)*(1-u);p.joie=1;p.yeux=.001;p.bou=.7;vite=26}if(a.n==='pirouette'){p.tour=u*u*(3-2*u)*6.2832;p.y+=k*.45;p.al=1.1;p.joie=1;p.yeux=.001;p.bou=1;vite=26}if(a.n==='tombe'){p.rx=1.25*k;p.yeux=.15;p.y-=.02*k;p.l0=p.l1=-1.5*k;p.l2=p.l3=1.2*k;vite=26}if(u>=1)this.act=null}
  this.cli-=dt;if(this.cli<-.13)this.cli=1.4+Math.random()*3.6;if(this.cli<0&&p.yeux>.5)p.yeux=.08;
  const H=this.P,L=(k,w=vite)=>H[k]=H[k]===undefined?p[k]:lisse(H[k],p[k],w,dt);
  O.racine.position.y=L('y',22);O.racine.rotation.set(L('rx'),L('ry')+p.tour,0);O.corps.rotation.set(L('cx'),L('cy'),L('cz'));const sy=L('sy',20),sx=L('sx',20);O.corps.scale.set(sx/Math.sqrt(sy),sy,sx/Math.sqrt(sy));
  O.tete.rotation.set(L('tx'),L('ty',7),L('tz'));O.yeux.scale.set(p.joie?.001:1,L('yeux',40),1);const j=p.joie?1:.001;O.joie.scale.set(j,j,j);const bo=Math.max(.001,L('bou',18));O.bouche.scale.set(.4+bo*.6,bo,bo>.05?1:.001);
  for(let i=0;i<4;i++){const q=L('l'+i,22),z=i<2&&T0.deux?(i?-1:1)*L('az'):0;O['p'+i].rotation.set(q,0,z);if(T0.nage&&i<2)O['p'+i].rotation.set(0,q*.5,(i?-1:1)*-q*.6)}
  const q=L('q',16);O.q1.rotation.set(0,q,0);O.q2.rotation.set(0,q*.8,Math.sin(t*2.7)*.08);const e=L('or');O.oG.rotation.set(-Math.abs(e)*.4,0,-e);O.oD.rotation.set(-Math.abs(e)*.4,0,e);const w=L('al',24);O.aG.rotation.set(0,w*.9,w*.35);O.aD.rotation.set(0,-w*.9,-w*.35);O.orn.rotation.z=L('orn');O.orn.rotation.x=-cou*.15;O.orn.position.y=b.orn.y+Math.sin(t*2.1)*.008;
  const u=this.m.userData.u;if(u.uEcl.value>0)u.uEcl.value=Math.max(0,u.uEcl.value-dt*2.5)}
 eclair(f=.8){this.m.userData.u.uEcl.value=f}
 visible(o){this.groupe.visible=o}
 detruit(){this.groupe.removeFromParent();this.ge.dispose();this.gc.dispose();this.m.dispose();this.sk.dispose()}
}
const melange2=(a,b,t)=>a+(b-a)*t;
