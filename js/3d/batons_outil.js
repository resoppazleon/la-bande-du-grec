// Bagarre de Bâtons : fabrique de formes colorées et fusionnées (peu d'appels de dessin), et liquide animé.
import {THREE,RoundedBoxGeometry,mergeGeometries,texture} from './moteur.js';
const C=new THREE.Color(),MA=new THREE.Matrix4(),QU=new THREE.Quaternion(),EU=new THREE.Euler(),PO=new THREE.Vector3(),EC=new THREE.Vector3();
// ---------- Géométries de base (gardées pendant la partie) ----------
let geos=new Map();
const garde=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
export const F={
 boite:(a=.12)=>garde('bo'+a,()=>new RoundedBoxGeometry(1,1,1,2,a)),
 cube:()=>garde('cu',()=>new THREE.BoxGeometry(1,1,1)),
 cyl:(n=14,h=1)=>garde('cy'+n+h,()=>new THREE.CylinderGeometry(h,1,1,n)),
 cone:(n=10)=>garde('co'+n,()=>new THREE.ConeGeometry(1,1,n)),
 boule:(n=14)=>garde('sp'+n,()=>new THREE.SphereGeometry(1,n,Math.max(6,n*.7|0))),
 roc:(d=0)=>garde('ro'+d,()=>new THREE.IcosahedronGeometry(1,d)),
 tore:(e=.25,n=22,a=6.2832)=>garde('to'+[e,n,a],()=>new THREE.TorusGeometry(1,e,8,n,a)),
 pilule:(l=1)=>garde('pi'+l,()=>new THREE.CapsuleGeometry(1,l,5,12)),
 etoile:(b=5,i=.45)=>garde('et'+b+i,()=>{const f=new THREE.Shape();for(let k=0;k<b*2;k++){const a=k*Math.PI/b+Math.PI/2,r=k%2?i:1;k?f.lineTo(Math.cos(a)*r,Math.sin(a)*r):f.moveTo(Math.cos(a)*r,Math.sin(a)*r)}f.closePath();const g=new THREE.ExtrudeGeometry(f,{depth:.24,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1});g.translate(0,0,-.12);return g}),
 /** pavé arrondi à la bonne taille (les coins ne s'étirent pas) */
 pave:(w,h,d,a=.12)=>garde('pv'+[w,h,d,a],()=>new RoundedBoxGeometry(w,h,d,2,Math.min(a,w/2-.001,h/2-.001,d/2-.001))),
 /** polygone tiré en épaisseur : points [[x,y],…] */
 tranche:(P,d)=>garde('tr'+d+P.join(';'),()=>{const f=new THREE.Shape();P.forEach((p,i)=>i?f.lineTo(...p):f.moveTo(...p));f.closePath();const g=new THREE.ExtrudeGeometry(f,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g})
};
/** prépare un morceau : couleur dans les sommets, plus sombre en bas (deg), textures à l'échelle du monde */
export function piece(geo,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,o={}){let q=geo.index?geo.toNonIndexed():geo.clone();for(const a of Object.keys(q.attributes))if(a!=='position'&&a!=='normal')q.deleteAttribute(a);
 MA.compose(PO.set(x,y,z),QU.setFromEuler(EU.set(rx,ry,rz)),EC.set(sx,sy,sz));q.applyMatrix4(MA);if(o.plat)q.computeVertexNormals();
 const p=q.attributes.position.array,nn=q.attributes.normal.array,n=p.length/3,k=new Float32Array(n*3),uv=new Float32Array(n*2),e=1/(o.uv||3);C.set(c);let a=1e9,b=-1e9;for(let i=0;i<n;i++){const v=p[i*3+1];if(v<a)a=v;if(v>b)b=v}const H=b-a||1,D=o.deg??.3,lu=o.lum||1;
 for(let i=0;i<n;i++){const f=(1-D*(1-(p[i*3+1]-a)/H))*lu;k[i*3]=C.r*f;k[i*3+1]=C.g*f;k[i*3+2]=C.b*f;const X=Math.abs(nn[i*3]),Y=Math.abs(nn[i*3+1]),Z=Math.abs(nn[i*3+2]);if(Z>=X&&Z>=Y){uv[i*2]=p[i*3]*e;uv[i*2+1]=p[i*3+1]*e}else if(Y>=X){uv[i*2]=p[i*3]*e;uv[i*2+1]=p[i*3+2]*e}else{uv[i*2]=p[i*3+2]*e;uv[i*2+1]=p[i*3+1]*e}}
 q.setAttribute('color',new THREE.BufferAttribute(k,3));q.setAttribute('uv',new THREE.BufferAttribute(uv,2));return q}
/** liste de [geo,couleur,x,y,z,sx,sy,sz,rx,ry,rz,o] => une seule géométrie */
export const assemble=l=>{const g=l.map(a=>piece(...a)),q=mergeGeometries(g);g.forEach(x=>x.dispose());return q};

// ---------- Matières ----------
export class Matieres{
 constructor(){this.m={};this.contour=new THREE.MeshBasicMaterial({color:'#120d1f',side:THREE.BackSide});this.contour.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*.045;')};
  this.contourF=new THREE.MeshBasicMaterial({color:'#120d1f',side:THREE.BackSide});this.contourF.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*.024;')};this.contourF.customProgramCacheKey=()=>'fin';this.contour.customProgramCacheKey=()=>'gros'}
 /** genre : uni, plat, lum (brille), verre, ou un genre de texture() */
 prend(g){if(this.m[g])return this.m[g];let m;if(g==='uni'||g==='plat')m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,flatShading:g==='plat'});
  else if(g==='lum'){m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5});m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vColor.rgb*1.15;')};m.customProgramCacheKey=()=>'lum'}
  else if(g==='verre')m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.08,metalness:.1,transparent:true,opacity:.62});
  else if(g==='lustre')m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.05});
  else m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:g==='metal'?.42:g==='glace'?.12:.88,metalness:g==='metal'?.45:0,map:texture(g==='glace'?'neige':g,'#ffffff',1)});return this.m[g]=m}
 detruit(){for(const k in this.m)this.m[k].dispose();this.contour.dispose();this.contourF.dispose();for(const g of geos.values())g.dispose();geos=new Map()}
}
/** chantier : on ajoute des morceaux par genre, fini() rend un groupe avec un seul maillage par genre */
export class Chantier{
 constructor(M){this.M=M;this.l=new Map();this.k=[]}
 /** p = arguments de piece() ; contour : ajoute le trait noir de bande dessinée */
 add(genre,p,contour){const q=piece(...p);if(!this.l.has(genre))this.l.set(genre,[]);this.l.get(genre).push(q);if(contour)this.k.push(q)}
 fini(ombre=true){const g=new THREE.Group();for(const[n,l]of this.l){const q=new THREE.Mesh(mergeGeometries(l),this.M.prend(n));q.castShadow=ombre&&n!=='verre';q.receiveShadow=true;g.add(q)}
  if(this.k.length){const c=mergeGeometries(this.k);c.deleteAttribute('uv');c.deleteAttribute('color');g.add(new THREE.Mesh(c,this.M.contour))}for(const l of this.l.values())l.forEach(q=>q.dispose());this.l.clear();this.k=[];return g}
}
export const vide=g=>{g.removeFromParent();g.traverse(q=>{if(q.geometry)q.geometry.dispose()})};

// ---------- Liquide lumineux (lave, chocolat, gelée) ----------
export function liquide(scene,l,z,a,b,chaud){const m=new THREE.ShaderMaterial({uniforms:{t:{value:0},a:{value:new THREE.Color(a)},b:{value:new THREE.Color(b)},f:{value:chaud?1:0}},
 vertexShader:'uniform float t;varying vec3 p;varying float h;void main(){vec3 q=position;vec4 w=modelMatrix*vec4(q,1.);h=sin(w.x*1.3+t*1.7)*.5+sin(w.x*.6-t*1.1+w.z)*.5;if(q.y>.0)w.y+=h*.13;p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`varying vec3 p;varying float h;uniform float t,f;uniform vec3 a,b;float r(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 v){vec2 i=floor(v),u=fract(v);u=u*u*(3.-2.*u);return mix(mix(r(i),r(i+vec2(1,0)),u.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),u.x),u.y);}
 void main(){vec2 q=vec2(p.x*.9,p.y*1.2-p.z*.9);float v=n(q+vec2(t*.25,-t*.3))*.6+n(q*2.3-vec2(t*.4,t*.2))*.4;v=smoothstep(.32,.72,v);vec3 c=mix(b,a,v);c*=mix(1.,1.+v*1.3,f);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const q=new THREE.Mesh(new THREE.BoxGeometry(l,12,z,60,1,1),m);q.geometry.translate(0,-6+.001,0);const po=q.geometry.attributes.position;for(let i=0;i<po.count;i++)if(po.getY(i)>-.1)po.setY(i,.001);q.position.z=0;scene.add(q);return q}
