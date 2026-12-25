// Mystère au Manoir : la tête des bots. Ils ne savent que ce qu'ils ont vu ou entendu.
import {THREE,angle,borne} from './moteur.js';
const PHR={peur:['Au secours !','Ne m\'approche pas !','Laisse-moi tranquille !','Je me sauve !'],bizarre:['C\'était quoi, ce bruit ?','J\'ai entendu un pouf…','Il se passe un truc louche.','Quelqu\'un a disparu !'],groupe:['Je reste avec toi.','À deux, on risque moins.','On fait équipe ?','Tu me protèges ?'],nie:['Moi ? N\'importe quoi !','C\'est pas moi, promis !','Tu te trompes !','Hé ! Je faisais mes corvées !'],vu:['C\'est {n} ! Je l\'ai vu !','{n} a un gant bizarre !','Attrapez {n} !','{n} est le Masque !'],doute:['{n} est louche…','Je surveille {n}.','{n}, tu fais quoi ici ?'],seul:['Tiens, il n\'y a personne ici…','Jolie vue.','J\'ai froid aux pieds.','Il reste du gâteau ?','Ça sent la cannelle.'],noir:['Qui a éteint ?!','Je ne vois plus rien !','C\'est pas drôle !']};
export function cerveaux(J){const{L,ents}=J,ch=L.chemins,mo=L.monde,a=new THREE.Vector3(),b=new THREE.Vector3(),H=Math.random;
 const dist=(e,j)=>Math.hypot(e.p.x-j.p.x,e.p.z-j.p.z)+Math.abs(e.p.y-j.p.y)*1.6;
 const voit=(e,j)=>{a.set(e.p.x,e.p.y+1.4,e.p.z);b.set(j.p.x,j.p.y+1.2,j.p.z);return mo.voit(a,b)};
 const choix=l=>l[H()*l.length|0];const parle=(e,k,s)=>{if(e.ia.muet>0||J.t<J.parole)return;e.ia.muet=6+H()*8;J.parole=J.t+1.4;J.dit(e,choix(PHR[k]).replaceAll('{n}',s!==undefined?ents[s].nom:''))};
 const neuf=e=>{e.ia={but:null,ch:[],n:0,tp:H()*.6,sus:new Float32Array(8),vuT:new Float32Array(8).fill(-99),lieu:Array(8).fill(null),reac:.5+H()*.6,adr:.35+H()*.4,cal:.8+H()*.25,muet:3+H()*8,acc:0,pause:H()*1.5,vise:null,blo:0,bx:0,bz:0,cd:15+H()*9,fin:99,saut:0}};
 const libre=(x0,z0,x1,z1,y)=>{const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.24);let h=y;for(let i=0;i<=n;i++){const u=i/n,[k,l]=ch.ij(x0+(x1-x0)*u,z0+(z1-z0)*u),s=ch.s[l*ch.w+k];if(isNaN(s)||Math.abs(s-h)>.46)return false;h=s}return true};
 const chemin=(e,x,z)=>{const I=e.ia;I.ch=ch.trouve(e.p.x,e.p.z,x,z);I.n=0;I.ox=x;I.oz=z;return I.ch.length>0};
 const but=(e,o)=>{const I=e.ia;I.but=o;I.fin=o.d||16;if(o.x!==undefined&&!chemin(e,o.x,o.z)){I.but=null;I.pause=.4}};
 function suit(e,dt,v){const I=e.ia;if(I.n>=I.ch.length){e.v.x*=.8;e.v.z*=.8;return true}for(let k=Math.min(I.ch.length-1,I.n+5);k>I.n;k--)if(libre(e.p.x,e.p.z,I.ch[k][0],I.ch[k][1],e.p.y)){I.n=k;break}const c=I.ch[I.n],dx=c[0]-e.p.x,dz=c[1]-e.p.z,d=Math.hypot(dx,dz);if(d<(I.n===I.ch.length-1?.28:.42)){I.n++;return I.n>=I.ch.length}let ux=dx/d,uz=dz/d;for(const j of ents)if(j!==e&&j.etat===0){const X=e.p.x-j.p.x,Z=e.p.z-j.p.z,q=Math.hypot(X,Z);if(q<.75&&q>.01&&Math.abs(e.p.y-j.p.y)<1&&!(I.but&&I.but.j===j)){ux+=X/q*.55+Z/q*.3;uz+=Z/q*.55-X/q*.3}}const l=Math.hypot(ux,uz)||1;e.v.x+=(ux/l*v-e.v.x)*Math.min(1,dt*9);e.v.z+=(uz/l*v-e.v.z)*Math.min(1,dt*9);e.a+=angle(e.a,Math.atan2(e.v.x,e.v.z))*Math.min(1,dt*9);
  I.blo+=dt;if(I.blo>.9){if(Math.hypot(e.p.x-I.bx,e.p.z-I.bz)<.3){I.saut++;if(I.saut>2){I.saut=0;I.but=null;I.ch=[];I.pause=.2}else{e.v.x=(H()-.5)*4;e.v.z=(H()-.5)*4;if(I.ox!==undefined)chemin(e,I.ox,I.oz)}}else I.saut=0;I.blo=0;I.bx=e.p.x;I.bz=e.p.z}return false}
 const tourne=(e,x,z,dt)=>{e.a+=angle(e.a,Math.atan2(x-e.p.x,z-e.p.z))*Math.min(1,dt*9)};
 // ---- ce que chacun remarque
 function regarde(e,pas){const I=e.ia,noir=J.W.no>0;for(const j of ents){if(j===e||j.etat!==0)continue;const d=dist(e,j);if(d>(noir?6:17))continue;const an=Math.abs(angle(e.a,Math.atan2(j.p.x-e.p.x,j.p.z-e.p.z)));if(d>2.4&&an>1.15||!voit(e,j))continue;const s=J.app(j);I.vuT[s]=J.t;I.lieu[s]=[j.p.x,j.p.z];if(s===e.i)continue;
   if(d<2.3&&Math.hypot(j.v.x,j.v.z)>1&&an>1.7)I.sus[s]=Math.min(.55,I.sus[s]+pas*.08)}
  for(let i=0;i<8;i++)if(I.sus[i]>0&&I.sus[i]<.88)I.sus[i]=Math.max(0,I.sus[i]-pas*.006)}
 const vifs=e=>ents.filter(j=>j!==e&&j.etat===0);
 const temoin=(e,c)=>vifs(e).some(j=>j!==c&&(dist(j,e)<13||dist(j,c)<13)&&(voit(j,e)||voit(j,c)));
 const menace=e=>{let m=null,s=.6;for(const j of vifs(e)){const k=e.ia.sus[J.app(j)];if(k>s&&J.t-e.ia.vuT[J.app(j)]<1.2&&dist(e,j)<10){s=k;m=j}}return m};
 function occupe(e){const I=e.ia,l=[];const reste=e.taches.filter(t=>!e.faites.has(t));const ap=J.W.ap;if(e.role!==2&&ap[0]<0&&H()<.75){const d=Math.hypot(ap[1]-e.p.x,ap[3]-e.p.z);if(d<22){but(e,{k:'va',x:ap[1],z:ap[3],d:15});return}}
  let bi=null,bd=13;for(const s of J.W.ic){const q=L.indices[s],d=Math.hypot(q[0]-e.p.x,q[2]-e.p.z)+(Math.abs((q[1]||0)-e.p.y)>1?9:0);if(d<bd){bd=d;bi=q}}
  if(bi&&H()<.62){but(e,{k:'indice',x:bi[0],z:bi[2],d:12});return}
  if(e.role!==2&&J.nbFantomes()>1&&H()<.4){const c=vifs(e).filter(j=>I.sus[J.app(j)]<.3).sort((u,v)=>dist(e,u)-dist(e,v))[0];if(c){but(e,{k:'suit',j:c,x:c.p.x,z:c.p.z,d:7+H()*6});return}}
  if(reste.length&&H()<.8){const t=reste.sort((u,v)=>Math.hypot(L.taches[u].x-e.p.x,L.taches[u].z-e.p.z)-Math.hypot(L.taches[v].x-e.p.x,L.taches[v].z-e.p.z))[H()<.7?0:H()*reste.length|0],q=L.taches[t];but(e,{k:'tache',t,x:q.x,z:q.z,d:30});return}
  if(e.role===2&&H()<.5){const t=H()*L.taches.length|0,q=L.taches[t];but(e,{k:'tache',t,x:q.x,z:q.z,d:25,faux:1});return}
  const h=ch.hasard(H);but(e,{k:'va',x:h[0],z:h[1],d:22})}
 function innocent(e,pas){const I=e.ia,arme=J.arme(e),m=menace(e);
  if(I.vise)return;if(m){const s=J.app(m),d=dist(e,m);if(arme&&e.cdP<=0&&I.sus[s]>.7&&d<12&&voit(e,m)){I.vise={j:m,s,t:I.reac*(.8+H()*.6)};I.but=null;I.ch=[];parle(e,'doute',s);return}
   if(I.sus[s]>.7&&I.acc<=0&&H()<.5){I.acc=9+H()*6;J.accuse(e,s)}
   if(!arme&&(!I.but||I.but.k!=='fuit')&&d<8){let bx=null,bs=-1e9;for(let k=0;k<9;k++){const h=ch.hasard(H),q=Math.hypot(h[0]-m.p.x,h[1]-m.p.z)-Math.hypot(h[0]-e.p.x,h[1]-e.p.z)*.45;if(q>bs&&Math.hypot(h[0]-e.p.x,h[1]-e.p.z)<26){bs=q;bx=h}}if(bx){but(e,{k:'fuit',x:bx[0],z:bx[1],d:6});if(H()<.6)parle(e,'peur');I.pause=0}return}
   if(arme&&I.sus[s]>.7&&(!I.but||I.but.k!=='traque')){but(e,{k:'traque',j:m,x:m.p.x,z:m.p.z,d:9});return}}
  else if(arme&&H()<.05){let s=-1,k=.72;for(let i=0;i<8;i++)if(I.sus[i]>k&&i!==e.i&&ents[i].etat===0&&I.lieu[i]){k=I.sus[i];s=i}if(s>=0&&(!I.but||I.but.k!=='traque'))but(e,{k:'traque',j:null,x:I.lieu[s][0],z:I.lieu[s][1],d:12})}
  if(H()<.004)parle(e,J.W.no>0?'noir':'seul')}
 function masque(e,pas){const I=e.ia,V=vifs(e),pris=J.dt0,B=I.but;
  if(J.pret(e)&&V.length&&I.cd<=0){const presse=J.W.t<48&&V.length>1||V.length===1;
   if(B&&B.k==='chasse'){const c=B.j;if(c.etat!==0){I.but=null;return}const d=dist(e,c),t=temoin(e,c),ose=presse&&H()<.16;if(d<1.7&&voit(e,c)){if(!t||ose)J.gant(e);else if(I.fin<5){I.but=null;I.pause=.3}return}if(d>3.2&&d<8&&e.cdJ<=0&&(!t||ose)&&voit(e,c)&&H()<.22){J.jette(e,c);return}if(Math.hypot(I.ox-c.p.x,I.oz-c.p.z)>1.1)chemin(e,c.p.x,c.p.z);return}
   if(H()<.4){const l=V.filter(c=>presse||!V.some(j=>j!==c&&dist(j,c)<9&&voit(j,c))).sort((u,v)=>dist(e,u)-dist(e,v));if(l.length&&dist(e,l[0])<30){const c=l[H()<.75?0:H()*l.length|0];but(e,{k:'chasse',j:c,x:c.p.x,z:c.p.z,d:14+H()*6});return}}
   if(!e.noirFait&&J.W.t<I.noir&&V.length>2)J.eteint(e)}
  const vu=ents.some(j=>j!==e&&j.ia&&J.estBot(j)&&j.etat===0&&j.ia.sus[J.app(e)]>.85);if(vu&&e.cdD<=0&&e.deg<0&&H()<.12){if(!V.some(j=>dist(e,j)<9&&voit(j,e)))J.deguise(e)}
  if(vu&&V.length&&e.cdJ<=0&&J.pret(e)&&H()<.05){const c=V.filter(j=>dist(e,j)<9&&dist(e,j)>2.5&&voit(e,j))[0];if(c)J.jette(e,c)}
  if(H()<.003)parle(e,'seul')}
 return{neuf,voit,dist,
  /** une farce vient d'arriver : qui l'a vue, qui l'a entendue ? */
  farce(att,vic,loin){for(const j of ents){if(j===att||j===vic||j.etat!==0||!j.ia||!J.estBot(j))continue;const d=dist(j,vic),da=dist(j,att);if(j.role===2)continue;const s=J.app(att);if(da<(J.W.no>0?5:15)&&voit(j,att)){if(H()<.92){j.ia.sus[s]=1;j.ia.vuT[s]=J.t;j.ia.acc=.5+H()*.9;j.ia.aCrier=s}}else if(d<10){for(const q of ents)if(q!==j&&q.etat===0&&dist(q,vic)<6&&voit(j,q))j.ia.sus[J.app(q)]=Math.min(.8,j.ia.sus[J.app(q)]+.34);if(H()<.3)parle(j,'bizarre');if(H()<.5&&!(j.ia.but&&j.ia.but.k==='fuit'))but(j,{k:'va',x:vic.p.x+(H()-.5)*2,z:vic.p.z+(H()-.5)*2,d:9})}}},
  /** quelqu'un accuse à voix haute */
  accusation(par,s){for(const j of ents){if(j===par||j.etat!==0||!j.ia||!J.estBot(j))continue;if(dist(j,par)>16)continue;const cr=1-j.ia.sus[J.app(par)];if(J.app(j)===s){j.ia.sus[J.app(par)]=Math.min(.7,j.ia.sus[J.app(par)]+.14);if(H()<.7){j.ia.muet=0;j.ia.nie=.6+H()*.8}}else if(!j.elim.has(s))j.ia.sus[s]=Math.min(.95,j.ia.sus[s]+.3*cr)}},
  /** photo ratée sur un innocent : celui-ci est lavé de tout soupçon */
  innocente(s){for(const j of ents)if(j.ia)j.ia.sus[s]=0},
  maj(dt){for(const e of ents){if(!J.estBot(e)||!J.aMoi(e))continue;if(!e.ia)neuf(e);const I=e.ia;I.muet-=dt;I.acc-=dt;I.cd-=dt;I.fin-=dt;if(I.noir===undefined)I.noir=35+H()*70;
    if(e.etat===1){I.tp-=dt;if(I.tp<=0){I.tp=2.5+H()*3.5;const V=vifs(e),c=V.length?choix(V):null;if(c&&H()<.7){I.gx=c.p.x+(H()-.5)*5;I.gz=c.p.z+(H()-.5)*5;I.gy=c.p.y}else{const h=ch.hasard(H);I.gx=h[0];I.gz=h[1];I.gy=L.hauteur(h[0],h[1],2.6)}}if(e.cdH<=0&&H()<dt*.5&&J.hante(e))e.cdH=8+H()*7;if(I.gx!==undefined){const dx=I.gx-e.p.x,dz=I.gz-e.p.z,d=Math.hypot(dx,dz),v=d>.4?Math.min(3.4,d*1.6):0;e.v.x+=((d?dx/d*v:0)-e.v.x)*Math.min(1,dt*3);e.v.z+=((d?dz/d*v:0)-e.v.z)*Math.min(1,dt*3);if(v>.3)e.a+=angle(e.a,Math.atan2(e.v.x,e.v.z))*Math.min(1,dt*4);e.p.x+=e.v.x*dt;e.p.z+=e.v.z*dt;e.p.y+=((I.gy||0)-e.p.y)*Math.min(1,dt*2)}continue}
    if(e.etat!==0){e.v.set(0,0,0);continue}
    if(J.W.f===0){e.v.x*=.85;e.v.z*=.85;I.pause-=dt;continue}
    I.tp-=dt;if(I.tp<=0){const pas=.24+H()*.12;I.tp=pas;regarde(e,pas);if(e.role===2)masque(e,pas);else innocent(e,pas)}
    if(I.aCrier!==undefined&&I.acc<=0){const s=I.aCrier;I.aCrier=undefined;I.acc=8;J.accuse(e,s,1)}if(I.nie>0&&(I.nie-=dt)<=0){I.muet=0;J.parole=0;parle(e,'nie')}
    if(e.pas||e.geste>0){e.v.x*=.7;e.v.z*=.7;continue}
    if(I.vise){const v=I.vise;v.t-=dt;e.v.x*=.75;e.v.z*=.75;e.leve=.3;if(v.j.etat!==0){I.vise=null;continue}tourne(e,v.j.p.x,v.j.p.z,dt);if(v.t<=0){I.vise=null;if(I.sus[v.s]>.62&&voit(e,v.j)){const d=dist(e,v.j);J.photo(e,H()<borne(.97-d*.05-Math.hypot(v.j.v.x,v.j.v.z)*.045,.3,.92)?v.j:null)}}continue}
    if(I.pause>0){I.pause-=dt;e.v.x*=.8;e.v.z*=.8;continue}
    if(!I.but){occupe(e);continue}
    const B=I.but,court=B.k==='fuit'||B.k==='chasse'&&dist(e,B.j)<9||B.k==='traque';if(I.fin<=0){I.but=null;I.pause=.2+H()*.5;continue}
    if(B.k==='suit'){if(B.j.etat!==0){I.but=null;continue}const d=dist(e,B.j);if(d<2.2){e.v.x*=.8;e.v.z*=.8;tourne(e,B.j.p.x,B.j.p.z,dt);if(H()<dt*.12)parle(e,'groupe');continue}if(Math.hypot(I.ox-B.j.p.x,I.oz-B.j.p.z)>2)chemin(e,B.j.p.x,B.j.p.z)}
    if(B.k==='traque'&&B.j&&B.j.etat===0&&Math.hypot(I.ox-B.j.p.x,I.oz-B.j.p.z)>2)chemin(e,B.j.p.x,B.j.p.z);
    const arrive=suit(e,dt,(court?J.vit(e):J.vit(e)*.8*I.cal));
    if(arrive){if(B.k==='tache'){if(!e.faites.has(B.t)||B.faux){e.pas={t:0,d:2.6+H()*1.2,q:B.t,faux:B.faux}}I.but=null;I.pause=.5+H()*1.2}else if(B.k==='passage'){J.passe(e,B.q);I.but=null;I.pause=.6}else if(B.k!=='chasse'){I.but=null;I.pause=B.k==='indice'?.1:B.k==='fuit'?.2:.4+H()*1.6}}}},
  /** le Masque bot s'éloigne après une farce */
  apresFarce(e){const I=e.ia;if(!I)return;I.cd=8+H()*11;let b=null,bd=11;L.passages.forEach((p,i)=>p.forEach((q,k)=>{const d=Math.hypot(q.x-e.p.x,q.z-e.p.z)+Math.abs(q.y-e.p.y)*2;if(d<bd){bd=d;b={k:'passage',q:[i,k],x:q.x,z:q.z,d:9}}}));if(b&&H()<.6)but(e,b);else{let x=null,m=0;for(let k=0;k<6;k++){const h=ch.hasard(H),d=Math.hypot(h[0]-e.p.x,h[1]-e.p.z);if(d>m){m=d;x=h}}if(x)but(e,{k:'va',x:x[0],z:x[1],d:12})}I.pause=0}}
}
