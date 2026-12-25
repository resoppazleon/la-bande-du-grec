// Choc des Potes en pixels : les héros sont redessinés point par point à chaque pose, plus les projectiles et objets.
import {PPM,Toile,rampe,tons,u32,mele,trame,rvb} from './pixel.js';
import {borne} from './outils.js';
export const T0=128,MI=64;// taille de la feuille d'un héros, milieu (à 0,9 m du sol)
const S=Math.sin,C=Math.cos,PI=Math.PI;
const rx=(v,a)=>{const c=C(a),s=S(a);return[v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c]},ry=(v,a)=>{const c=C(a),s=S(a);return[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c]},rz=(v,a)=>{const c=C(a),s=S(a);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]]};
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],ent=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const NOIR='#36324a',ENC=u32('#120c20'),BL=u32('#ffffff');

// ---------- Tenues ----------
// jambes : cuis, court (short : part du tibia couverte), tib, chau [début,couleur], pied, sem ; bras : man [haut,bas], coupe (manche courte), poig
export const TENUES={
 resop:{peau:'#ffd9bd',ch:'#30284a',haut:NOIR,man:[NOIR,NOIR],cuis:'#2f4fc4',court:.18,tib:'#ffd9bd',chau:[.7,'#2c2940'],pied:'#2c2940',sem:'#57506e',yeux:['#a04dff','#ff5fae']},
 waytoto:{peau:'#ffdcc4',ch:'#eef4ff',haut:'#4a5a8c',man:['#4a5a8c','#4a5a8c'],cuis:'#333d5c',gros:1.18,tib:'#333d5c',chau:[.68,'#2b2a3a'],pied:'#2b2a3a',sem:'#565a72',yeux:null},
 mitzer:{peau:'#ffd2b0',ch:'#2d2636',haut:'#35303f',man:['#35303f','#35303f'],poig:'#d92638',cuis:'#35303f',gros:1.2,tib:'#35303f',pied:'#d92638',sem:'#f2eef2',yeux:['#ff2d3c','#ff2d3c']},
 purple:{peau:'#f4c79c',ch:'#2a2532',haut:'#38343f',man:['#38343f','#e9dcc0'],cuis:'#38343f',gros:1.2,tib:'#38343f',pied:'#2f2b38',sem:'#5c566a',guetre:['#7a35b8','#7f9a35'],yeux:['#3a2a20','#3a2a20']},
 wotoz:{peau:'#2b2836',man:['#2b2836','#2b2836'],fin:.6,cuis:'#2b2836',tib:'#2b2836',pied:'#2b2836',sem:'#2b2836'},
 koro:{peau:'#f6c79e',ch:'#5a3428',haut:'#f7f5f2',man:['#f7f5f2','#f6c79e'],coupe:'#e02a35',cuis:'#37333f',tib:'#37333f',pied:'#f4f4f8',sem:'#b9bccb',yeux:['#4a2a1c','#4a2a1c'],mi:1,sour:2},
 joker:{peau:'#cf9462',ch:'#2f2733',haut:'#f4ead4',man:['#2c3a68','#2c3a68'],coupe:'#f4ead4',cuis:'#2c3a68',court:.22,tib:'#cf9462',chau:[.66,'#f6f6fa'],pied:'#2d2938',sem:'#f6f6fa',yeux:['#3a241a','#3a241a'],mi:1}
};
const COULE=new Map(),teint=(c,t)=>{if(!t)return c;const k=c+t;if(!COULE.has(k))COULE.set(k,mele(c,t,.5));return COULE.get(k)};

/** Dessine un héros sur la feuille. P = pose (angles), o = {yaw,rz,ex,ey,sol,t,vx,vy,yeux,chap,coup,force,teinte,dir} */
export function heros(T,id,P,o){
 T.net();const D=TENUES[id],w=id==='wotoz',L=w?[.2,.19,.23,.22]:[.29,.28,.24,.23],p=n=>P[n]||0,cy=C(o.yaw),sy=S(o.yaw),cz=C(o.rz||0),sz=S(o.rz||0),EX=o.ex||1,EY=o.ey||1,te=o.teinte,co=o.coup||'',f=o.force||0;
 const pj=v=>{const x=(v[0]*cy+v[2]*sy)*EX,y=v[1]*EY-.9;return[MI+(x*cz-y*sz)*PPM,MI-(x*sz+y*cz)*PPM,-v[0]*sy+v[2]*cy]};
 const jambe=(k,a,n,q)=>{const e=co.includes(q)?1+f*.32:1,g=rx([0,-L[0]*e,0],a),t=plus(g,rx([0,-L[1]*e,0],a+n));return{h:[k*.1,0,0],g:plus([k*.1,0,0],g),c:plus([k*.1,0,0],t),t:plus(plus([k*.1,0,0],t),rx([0,-.035,.115],o.sol&&Math.abs(a+n)<.75?(a+n)*.4:a+n)),e}};
 const jD=jambe(-1,p('jd'),p('nd'),'d'),jG=jambe(1,p('jg'),p('ng'),'g');let H=(w?.45:.63)+p('hy');if(o.sol)H=-Math.min(jD.c[1],jG.c[1],jD.t[1]+.03,jG.t[1]+.03)+.065;const h0=[0,H,0];
 const tr=v=>plus(h0,rx(ry(rz(v,p('tz')),p('ty')),p('tx'))),bras=(k,a,b,c,q)=>{const e=co.includes(q)?1+f*.35:1,s=[k*(w?.3:.195),w?.42:.33,0],R=v=>rx(rz(v,b),a),g=plus(s,R([0,-L[2]*e,0])),m=plus(g,R(rx([0,-L[3]*e,0],c)));return{s:pj(tr(s)),g:pj(tr(g)),m:pj(tr(m)),e}};
 const bD=bras(-1,p('dx'),p('dz'),p('cd'),'D'),bG=bras(1,p('gx'),p('gz'),p('cg'),'G');
 const r=(c,n=3)=>rampe(teint(c,te&&c!==D.peau?te:0),n),R2=(c,n=3)=>rampe(c,n,c===D.peau&&!w?.55:1),k=PPM,B=(a,ra,b,rb,c)=>T.boudin(a[0],a[1],ra*k,b[0],b[1],rb*k,c);
 let plan=0;const nouveau=()=>{T.n=++plan};
 const dJ=(j,near)=>{nouveau();const h=pj(plus(h0,j.h)),g=pj(plus(h0,j.g)),c=pj(plus(h0,j.c)),t=pj(plus(h0,j.t)),q=(D.gros||1)*(D.fin||1),i=j===jD?0:1,z=(j.e-1)*1.1+1;
  B(g,.068*q,c,.058*(D.gros?1.15:1)*(D.fin||1),R2(D.tib));if(D.chau){const m=ent(g,c,D.chau[0]);B(m,.056,c,.06,R2(D.chau[1]))}if(D.guetre){B(ent(g,c,.5),.07,c,.066,R2(D.guetre[i]))}
  B(h,.1*q,g,.086*q,r(D.cuis));if(D.court)B(g,.088,ent(g,c,D.court),.096,r(D.cuis));if(!D.court&&D.gros)B(g,.075*q,ent(g,c,.55),.08*q,r(D.cuis));
  if(id==='mitzer'){const c1=u32('#ff3d3d'),c2=u32('#ffb03a');for(let u=.15;u<.9;u+=.16){const m=ent(g,c,u);T.pt(m[0]+(u*50%2<1?1:-1),m[1],u<.6?c1:c2)}for(let u=.35;u<.95;u+=.2){const m=ent(h,g,u);T.pt(m[0]+1,m[1],c1)}}
  B(c,.058*z*(D.fin||1),t,.056*z,R2(D.pied));if(!w){const a=[c[0]-(t[0]-c[0])*.3,c[1]-(t[1]-c[1])*.3],nx=-(t[1]-c[1]),ny=t[0]-c[0],l=Math.hypot(nx,ny)||1,s=ny>=0?1:-1;const ox=nx/l*s*1.7,oy=ny/l*s*1.7;T.trait(a[0]+ox,a[1]+oy,t[0]+ox*.95,t[1]+oy*.95,u32(D.sem));if(id==='joker'||id==='mitzer')T.pt((c[0]+t[0])/2,(c[1]+t[1])/2-1,BL)}};
 const dB=(b,i)=>{nouveau();const q=D.fin||1,z=1+(b.e-1)*2.1,n=D.man;B(b.s,(D.coupe?.06:.072)*q,b.g,(D.coupe?.056:.066)*q,r(n[0]));B(b.g,.062*q,b.m,(n[1]===D.peau?.05:.062)*q,n[1]===D.peau?R2(n[1]):r(n[1]));
  if(D.coupe){B(b.s,.07,ent(b.s,b.g,.55),.074,r(D.haut));if(id==='koro')B(ent(b.s,b.g,.6),.07,ent(b.s,b.g,.66),.07,R2(D.coupe));if(id==='koro')B(ent(b.s,b.g,.75),.05,b.g,.047,R2(D.peau))}
  if(D.poig)B(ent(b.g,b.m,.8),.068,ent(b.g,b.m,.92),.07,R2(D.poig));if(id==='mitzer'){const c1=u32('#ff3d3d');for(let u=.1;u<.7;u+=.2){const m=ent(b.g,b.m,u);T.pt(m[0],m[1]-(u*10%2<1?1:0),c1)}}if(id==='purple'){const c=u32('#b9a27c');for(const u of[.25,.55,.85]){const m=ent(b.g,b.m,u);T.trait(m[0]-1,m[1]-1,m[0]+1,m[1]+1,c)}}
  T.boule(b.m[0],b.m[1],.074*k*z*(w?.85:1),.074*k*z*(w?.85:1),R2(D.peau))};
 const tp=(x,y,z)=>pj(tr([x,y,z])),vis=q=>q[2]>-.03,lag=borne((o.vx||0)*.03,-.3,.3),vv=borne((o.vy||0)*.025,-.25,.3);
 // pans de tissu : autour des hanches
 const pan=(a0,a1,lg,c,dech)=>{const n=7,h=[],b=[];for(let i=0;i<=n;i++){const t=a0+(a1-a0)*i/n,x=S(t),z=C(t),kn=Math.max(-jD.g[2],-jG.g[2],0),kf=Math.max(jD.g[2],jG.g[2],0),d=dech?(i%2?.72:1.05):1;h.push(tp(x*.145,.05,z*.13));const y=-lg*d-vv*.5,e=1.35;b.push(pj(plus(h0,[x*.145*e,y+Math.abs(lag)*.25+S((o.t||0)*7+i)*.012,z*.13*e+(z>0?kf*.62*z:kn*.62*z)-lag*(.7+.3*d)])))}T.poly([...h,...b.reverse()],c)};
 const ruban=(q,n,l,c,la,ph=0,ang=0)=>{let x=q[0],y=q[1];const s=o.dir||1;for(let i=0;i<n;i++){const u=i/n,a=ang+borne(Math.abs(o.vx||0)*.12,0,1.25)+S((o.t||0)*6-i*.7+ph)*.22+vv*2,nx=x-s*S(a)*l,ny=y+C(a)*l;T.boudin(x,y,la*(1-u*.3),nx,ny,la*(1-u*.4),c);x=nx;y=ny}};
 // ---------- Corps ----------
 const corps=()=>{nouveau();const a=tp(0,.03,0),b=tp(0,.27,0);
  if(id==='purple'){pan(.2,PI-.2,.46,r('#7f9a35')[1],1);pan(PI+.2,2*PI-.2,.46,r('#7a35b8')[1],1)}else if(id==='waytoto'){const c=r(D.haut);pan(-PI/2,PI/2,.4,c[0]);pan(PI+.1,2*PI-.1,.42,c[0]);pan(.1,PI-.1,.42,(x,y)=>c[trame(x,y)>.86?0:1])}
  B(a,.138*(D.gros?1.05:1),b,.162,r(D.haut,4));B(tp(-.135,.32,0),.088,tp(.135,.32,0),.088,r(D.haut,4));
  if(id==='resop'){const c=R2('#ec2b3b');const u=tp(0,.35,.14),v=tp(0,.24,.155),q=tp(0,.05,.15);if(vis(v)){B(u,.034,v,.022,c);B(v,.026,q,.042,c);T.pt(tp(-.07,.37,.12)[0],tp(-.07,.37,.12)[1],u32('#6a6382'))}B(tp(-.1,.0,.04),.05,tp(.1,.0,.04),.05,r('#22388f'))}
  if(id==='waytoto'){const l=u32('#6b7bab');for(const y of[.3,.2,.1]){const q=tp(.03,y,.15);if(vis(q))T.pt(q[0],q[1],l)}const u=tp(-.03,.34,.145),v=tp(-.03,-.05,.15);if(vis(v))T.trait(u[0],u[1],v[0],v[1],r(D.haut)[0]);B(tp(-.05,.42,.01),.082,tp(.05,.42,.01),.082,r('#46537c'))}
  if(id==='mitzer'){B(tp(-.13,.035,.03),.045,tp(.13,.035,.03),.045,R2('#e0263a'));const q=tp(-.06,.02,.15);if(vis(q)){ruban(q,4,2.6,R2('#e0263a'),1.5,0,.12);ruban([q[0]+2,q[1]],3,2.6,R2('#e0263a'),1.4,1.5,-.1)}B(tp(-.06,.43,.01),.09,tp(.06,.43,.01),.09,r('#403a4c'));const m=tp(.02,.42,.1);if(vis(m)){T.pt(m[0],m[1],u32('#e0263a'));T.pt(m[0],m[1]+1,u32('#e0263a'))}}
  if(id==='purple'){const g=r('#7f9a35'),v=r('#7a35b8');B(tp(.1,.06,.04),.085,tp(.1,.32,.04),.09,g);B(tp(-.1,.06,.04),.085,tp(-.1,.32,.04),.09,v);B(tp(-.13,.05,.02),.036,tp(.13,.05,.02),.036,R2('#5a3a28'));for(const x of[-.13,-.07,.07,.13]){const q=tp(x,.05,.14);if(vis(q)){T.rect(q[0]-1,q[1]-2,2,4,u32('#f03a35'));T.pt(q[0]-1,q[1]-2,u32('#ffb0a0'))}}}
  if(id==='koro'){const c=u32('#e02a35'),u=tp(-.07,.38,.1),v=tp(0,.32,.15),q=tp(.07,.38,.1);if(vis(v)){T.trait(u[0],u[1],v[0],v[1],c);T.trait(v[0],v[1],q[0],q[1],c)}const e=tp(.075,.25,.14);if(vis(e))T.rect(e[0]-1,e[1]-1,3,3,c);B(tp(-.1,.0,.03),.045,tp(.1,.0,.03),.045,R2('#37333f'))}
  if(id==='joker'){B(tp(-.05,.405,.01),.07,tp(.05,.405,.01),.07,R2('#2c3a68'));const c=u32('#8d8fa8'),u=tp(-.08,.36,.12),v=tp(0,.2,.155),q=tp(.08,.36,.12);if(vis(v)){T.trait(u[0],u[1],v[0],v[1],c);T.trait(v[0],v[1],q[0],q[1],c);T.pt(v[0],v[1]+1,u32('#ffffff'))}B(tp(-.11,.01,.03),.045,tp(.11,.01,.03),.045,R2('#2d2938'));const e=tp(-.12,-.02,.08),g=tp(-.13,-.1,.05);if(vis(e)){T.trait(e[0],e[1],g[0],g[1],u32('#d5d8e8'));T.trait(g[0],g[1],g[0]-3*(o.dir||1),e[1],u32('#d5d8e8'))}}};
 // ---------- Tête ----------
 const tv=Math.abs(o.yaw)<1.9?borne(o.yaw,-.52,.52)-o.yaw:0,hr=v=>{const q=rx(ry(v,p('ey')),p('ex'));return ry(rx(ry(rz(q,p('tz')*.6),p('ty')*.18),p('tx')*.5),tv)},cou=tr([0,.4,0]),tt=plus(cou,hr([0,.245,.03])),ct=pj(tt),hp=(x,y,z)=>pj(plus(tt,hr([x*.29,y*.29,z*.29]))),ht=pj(plus(tt,hr([0,1,0]))),av=pj(plus(tt,hr([0,0,1])));
 let A=Math.atan2(ht[0]-ct[0],ct[1]-ht[1]);if(Math.abs(A)<.13)A=0;const sg=av[0]-ct[0]<-1?-1:1,fz=av[2]-ct[2],dos=fz<-.25,ca=C(A),sa=S(A),q=.29*k,X=Math.round(ct[0]),Y=Math.round(ct[1]);
 const l=(u,v)=>[X+(u*sg*ca+v*sa)*q,Y+(u*sg*sa-v*ca)*q],e=(u,v,a,b,c,d=0)=>{const m=l(u,v);T.boule(m[0],m[1],a*q,b*q,c,0,A+d*sg)},tri=(L,c)=>T.poly(L.map(m=>l(m[0],m[1])),c),pic=(a,lg,wd,c,cr=0,r0=.82)=>tri([[S(a-wd)*r0,C(a-wd)*r0],[S(a+cr)*lg,C(a+cr)*lg],[S(a+wd)*r0,C(a+wd)*r0]],c);
 const tete=()=>{nouveau();const c=r(D.ch,3),pe=R2(D.peau),fr=Math.abs(av[0]-ct[0])/k<.35?0:.1;
  B(pj(cou),.055,ct,.055,pe);
  if(id==='resop')for(const u of[-.62,.5]){e(u,.98,.3,.42,c,u<0?-.3:.3);e(u,.98,.15,.26,R2('#b45cff'),u<0?-.3:.3)}
  if(id==='waytoto')for(const[a,g]of[[-2.1,1.2],[-1.6,1.45],[-1.1,1.6],[-.65,1.75],[-.2,1.85],[.25,1.8],[.7,1.55],[1.05,1.3]])pic(a,g,.32,c[a<-.9?1:2],-.12);
  if(id==='mitzer')for(const[a,g]of[[-2.1,1.25],[-1.65,1.45],[-1.2,1.5],[-.75,1.62],[-.3,1.6],[.12,1.65],[.55,1.55],[.95,1.4],[1.25,1.2]])pic(a,g,.3,c[a>-.4?2:1],-.1);
  if(id==='resop')for(const[a,g]of[[-2.2,1.2],[-1.8,1.35],[-1.35,1.32],[-.8,1.28],[-.1,1.25],[.5,1.22],[1.1,1.18]])pic(a,g,.34,c[1],-.18);
  if(id==='koro'||id==='joker'){const G=id==='joker'?1.16:1.02;for(const[u,v,a]of[[-.95,-.1,.36],[-1.05,.35,.4],[-.85,.8,.42],[-.45,1.08,.44],[.05,1.18,.44],[.5,1.05,.42],[.88,.72,.36],[-.7,-.4,.3]])e(u*G,v*G,a*G,a*G,c)}
  if(id==='purple'){for(const[a,g]of[[-2.2,1.25],[-1.75,1.35],[-1.3,1.25]])pic(a,g,.3,c[1],-.2)}
  if(id==='mitzer'){const m=l(-.95,.25);ruban(m,4,2.2,R2('#4a4358'),1.3,.8,.6)}
  e(-.08,.12,1.02,1,c);
  if(!dos){e(fr,-.13,.9,.86,pe);
   if(!(id==='purple'))e(-.52,-.2,.17,.22,pe);
   // yeux posés sur la boule : ils suivent la tête
   const oe=[hp(-.4,-.12,.84),hp(.4,-.12,.84)],E=o.yeux||'n';
   if(id!=='waytoto')oe.forEach((m,i)=>{if(m[2]-ct[2]<.02)return;const la=m[2]-ct[2]>.2?1.6:1.15,W=(a,b,c2,d,col)=>T.poly([[a,b],[c2,b],[c2,d],[a,d]].map(z=>[m[0]+(z[0]*sg*ca-z[1]*sa),m[1]+(z[0]*sg*sa+z[1]*ca)]),col);
    if(id==='purple'&&i===0)W(-2.4,-2.6,2.4,3.4,u32('#8d4fc4'));
    if(E==='x'){const s=i?1:-1;T.trait(m[0]-2,m[1]-1,m[0]+1,m[1]+(s>0?1:0),ENC);T.trait(m[0]-2,m[1]+2,m[0]+1,m[1],ENC)}else if(E==='c'){W(-la,.2,la,.9,ENC)}
    else{W(-la,-1.6,la,2,BL);W(-la+1.1,-1.3,la+.2,2,u32(D.yeux[i]));W(la-.7,-.4,la+.2,1.1,ENC);if(D.mi)W(-la-.2,-1.9,la+.2,-.6,pe[1]);W(-la-.5,D.mi?-1:-2.4,la+.5,D.mi?-.3:-1.6,ENC)}
    const br=E==='f'||id==='mitzer'?1:0;W(-la-.6,-4-(br?0:.6)+(D.sour?.2:0),la+.4,-3+(D.sour?.6:0)-(br?0:.6),u32(id==='waytoto'?'#aab6d0':D.ch))});
   const bo=hp(.0,-.62,.8);if(bo[2]-ct[2]>.02){if(E==='x'||E==='f')T.rect(bo[0]-1,bo[1]-1,3,2,u32('#7a1f2b'));else{T.trait(bo[0]-1,bo[1],bo[0]+2*sg,bo[1],u32('#8a4038'));T.pt(bo[0]+2*sg,bo[1]-1,u32('#8a4038'))}}
   if(id==='mitzer'){const c1=u32('#5a2430');for(const m of[hp(0,.3,.95),hp(0,.42,.9),hp(-.62,-.32,.7),hp(-.7,-.42,.62),hp(-.5,-.42,.75)])if(m[2]-ct[2]>.05)T.pt(m[0],m[1],c1)}
   if(id==='joker'){const c1=u32('#ffffff');for(const m of oe){if(m[2]-ct[2]<.02)continue;const a=m[2]-ct[2]>.2?3:2;T.rect(m[0]-a,m[1]-3,a*2+1,1,c1);T.rect(m[0]-a,m[1]+3,a*2+1,1,c1);T.rect(m[0]-a,m[1]-3,1,7,c1);T.rect(m[0]+a,m[1]-3,1,7,c1)}}
   // mèches de devant
   if(id==='resop'){tri([[-1,.75],[-.98,-.4],[-.6,.05],[-.5,-.12],[-.18,.3],[.08,.1],[.36,.36],[.6,.14],[.92,.42],[1,.6],[.5,1.05],[-.3,1.1]],c[1]);tri([[-.3,.75],[.15,.95],[.55,.75],[.1,.72]],u32('#7d4fd0'))}
   if(id==='waytoto'){tri([[-1.05,.5],[-.85,-.1],[-.4,.3],[.9,.32],[1.05,.55],[.6,1.05],[-.5,1.1]],c[1]);tri([[-.4,.95],[.2,1.15],[.7,.8],[.1,.8]],c[2]);tri([[-1.06,.36],[1.04,.3],[1.05,-.2],[-1.06,-.14]],u32('#2a2636'));tri([[-.6,.26],[.8,.22],[.8,.12],[-.6,.16]],u32('#524b66'))}
   if(id==='mitzer'){tri([[-1.02,.9],[-1,.38],[1.02,.44],[.95,.85],[.4,1.1],[-.4,1.12]],c[1]);tri([[-1.05,.58],[1.05,.6],[1.06,.28],[-1.06,.24]],u32('#4d465c'));tri([[-.9,.5],[.9,.53],[.9,.44],[-.9,.41]],u32('#756c8a'))}
   if(id==='koro')for(const[u,v,a]of[[-.75,.3,.34],[-.35,.58,.4],[.1,.62,.38],[.5,.62,.36],[.82,.42,.26],[-.85,-.1,.22]])e(u,v,a,a*.9,c);
   if(id==='joker')for(const[u,v,a]of[[-.85,.25,.42],[-.45,.62,.46],[.05,.74,.46],[.52,.7,.42],[.92,.42,.32],[-.95,-.2,.3]])e(u,v,a,a*.92,c)}
  else{if(id==='waytoto')tri([[-1.05,.36],[1.05,.36],[1.05,-.16],[-1.05,-.16]],u32('#2a2636'));if(id==='mitzer')tri([[-1.05,.58],[1.05,.58],[1.05,.28],[-1.05,.28]],u32('#4d465c'))}
  if(id==='purple'){const t=rampe('#f1e3c4',4);e(-.05,.66,1.2,.66,t,-.08);e(.05,.98,.82,.42,t,.1);const c1=u32('#c0a67c');for(const[a,b]of[[[-1,.4],[.9,.95]],[[-.7,.95],[1.05,.55]],[[-1.1,.62],[.2,1.25]]]){const m=l(...a),n=l(...b);T.trait(m[0],m[1],n[0],n[1],c1)}ruban(l(-.95,.4),6,2.7,t,2,0,.25)}
  if(o.chap)chapeau(o.chap)};
 const chapeau=n=>{nouveau();const R=(c,m=3)=>R2(c,m);if(n==='bonnet'){tri([[-1.15,.5],[-.8,1.5],[-1.3,2.05],[.2,1.75],[1,1.05],[1.12,.5]],R('#e02a35')[1]);tri([[-.7,1.2],[-.3,1.6],[.5,1.35],[.2,1.1]],R('#e02a35')[2]);T.boudin(...l(-1.1,.55),2.3,...l(1.1,.55),2.3,R('#ffffff'));e(-1.3,2,.3,.3,R('#ffffff'))}
  else if(n==='casquette'){e(-.05,.85,1.08,.72,R('#2f7fe0'));tri([[.4,.62],[1.95,.5],[1.9,.74],[.5,.9]],R('#1d5cb0')[1]);e(-.05,1.5,.14,.12,R('#ffffff'))}
  else if(n==='couronne'){tri([[-.95,.7],[-1.05,1.75],[-.5,1.25],[0,1.95],[.5,1.25],[1.05,1.75],[.95,.7]],(x,y)=>R('#ffc928')[trame(x,y)>.75?2:1]);for(const u of[-.55,0,.55])e(u,.92,.13,.13,R('#ff3a55'))}
  else if(n==='cornes')for(const u of[-1,1]){tri([[u*.45,.85],[u*1.1,1.15],[u*1.35,2],[u*.85,1.65],[u*.25,1.1]],R('#e0402f')[u>0?2:1])}
  else if(n==='aureole'){const m=l(0,1.75);for(let i=0;i<40;i++){const a=i/40*6.283;T.pt(m[0]+C(a)*8,m[1]+S(a)*2.6,u32(i%8<2?'#ffffff':'#ffe25a'));T.pt(m[0]+C(a)*7,m[1]+S(a)*2.1,u32('#ffc928'))}}
  else if(n==='hautdeforme'){tri([[-.75,.8],[-.85,2.15],[.85,2.15],[.75,.8]],R('#3a3350')[1]);tri([[-.7,1.0],[-.72,1.3],[.72,1.3],[.7,1.0]],u32('#e02a35'));T.boudin(...l(-1.25,.78),1.5,...l(1.25,.78),1.5,R('#3a3350'));tri([[-.6,1.4],[-.62,2.05],[-.35,2.05],[-.35,1.4]],R('#3a3350')[2])}
  else if(n==='casque'){T.boudin(...l(-1,.1),2.2,...l(-.85,.75),1.3,R('#3a3f55'));T.boudin(...l(-.85,.75),1.4,...l(0,1.22),1.4,R('#3a3f55'));T.boudin(...l(0,1.22),1.4,...l(.7,.95),1.3,R('#3a3f55'));e(-.55,-.1,.36,.46,R('#ff5a4a'))}
  else if(n==='oreilleslapin')for(const u of[-.45,.35]){e(u-.1,1.75,.27,.85,R('#f7f3fa'),-.12);e(u-.1,1.75,.12,.6,R('#ff9ab8'),-.12)}
  else if(n==='flamme'){const t=S((o.t||0)*14)*.12;tri([[-.8,.8],[-1.05,1.6],[-.6,1.45],[-.45+t,2.3],[0,1.7],[.3-t,2.5],[.55,1.6],[1,1.8],[.85,.8]],u32('#ff6a1f'));tri([[-.5,.8],[-.55,1.4],[-.2+t,1.8],[.1,1.4],[.35-t,1.9],[.55,.8]],u32('#ffc928'));tri([[-.2,.8],[0,1.35],[.25,.8]],u32('#fff6c0'))}};
 // ---------- Triangle ----------
 const triangle=()=>{nouveau();const b=tp(0,-.03,0),u=tp(0,.97,0),dx=(u[0]-b[0]),dy=(u[1]-b[1]),n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,sg=S(o.yaw)<-.12?-1:1,fr=Math.min(1,Math.abs(S(o.yaw)))*.12,W=(a,v)=>[b[0]+(-uy*a*EX+ux*v)*k,b[1]+(ux*a*EX+uy*v)*k],hw=.47,Y=r('#ffd21f',4),dos=C(o.yaw)<-.3;
  for(const s of[-1,1]){const m=W(s*.2,.62),v=S((o.t||0)*5+s)*.03-lag*.3;T.boudin(...m,1.6,...W(s*.36,.72),2.2,R2('#2b2836'));T.boudin(...W(s*.36,.72),2.6,...W(s*.45-v*sg,.46),3.1,R2('#2b2836'))}
  const m0=W(-.4*sg,.12);ruban([m0[0],m0[1]],4,2.6,R2('#2b2836'),1.4,0,1.95);
  nouveau();const P0=[W(-hw,0),W(hw,0),W(.03,.98),W(-.03,.98)];T.poly(P0,(x,y)=>{const d=((x-b[0])*-uy+(y-b[1])*ux)/k,v=((x-b[0])*ux+(y-b[1])*uy)/k,z=-d*1.1+v*.35+.42+(trame(x,y)-.5)*.16;return Y[borne(z*4,0,3)|0]});
  const c1=u32('#2b2836');T.poly([W(-.45,.05),W(.45,.05),W(.4,.15),W(-.4,.15)],c1);if(!dos){const o1=W(sg*fr*.6,.1);T.boule(o1[0],o1[1],2.4,2.4,R2('#ffc928'));T.pt(o1[0],o1[1],ENC);
   const x=sg*fr,m=W(x,.56),E=o.yeux||'n';T.boule(m[0],m[1],5.2,5.2,tons('#cfd3e6','#ffffff','#ffffff'));for(let i=0;i<24;i++){const a=i/24*6.283;T.pt(m[0]+C(a)*5.4,m[1]+S(a)*5.4,ENC)}if(E==='x'){T.trait(m[0]-2,m[1]-2,m[0]+2,m[1]+2,ENC);T.trait(m[0]+2,m[1]-2,m[0]-2,m[1]+2,ENC)}else if(E==='c')T.trait(m[0]-4,m[1],m[0]+4,m[1],ENC);else{T.rect(m[0]+sg*1.5-1,m[1]-3,2,7,ENC)}
   for(const a of[-.5,0,.5]){const s=W(x+S(a)*.2,.56+C(a)*.2),z=W(x+S(a)*.29,.56+C(a)*.28);T.trait(s[0],s[1],z[0],z[1],ENC)}
   const mu=W(x+sg*.11,.31);T.boule(mu[0],mu[1],4,3,R2('#ffe88a'));T.boule(mu[0]+sg*2,mu[1]-1.5,2,1.5,R2('#2b2836'));const g=W(x-sg*.05,.22);T.trait(g[0]-3,g[1],g[0]+4,g[1]+(E==='x'?0:1),ENC);T.trait(g[0]-2,g[1]+1,g[0]+2,g[1]+1,BL)}
  if(o.chap){const m=W(0,.98);ct[0]=m[0];tt0(m,ux,uy)}};
 const tt0=()=>{};
 // ---------- Ordre : loin -> près ----------
 const zb=b=>(b.s[2]+b.g[2]*1.2+b.m[2]*.8)/3,zj=j=>pj(plus(h0,j.g))[2]+pj(plus(h0,j.h))[2],A2=[bD,bG].sort((a,b)=>zb(a)-zb(b)),J2=[jD,jG].sort((a,b)=>zj(a)-zj(b)),loin=A2.filter(b=>zb(b)<.012),pres=A2.filter(b=>!loin.includes(b));
 for(const b of loin)dB(b);for(const j of J2)dJ(j);if(w)triangle();else{corps();tete()}for(const b of pres)dB(b);
 T.contour(ENC);return{main:bD.m,mainG:bG.m,tete:w?tp(0,.9,0):ct}}

// ---------- Animations de base (mêmes noms d'angles que les poses de coups) ----------
/** an : repos course saut chute accroupi ko victoire ; ph : phase de course ; k : vitesse 0..1 */
export function base(an,t,ph,k,id){const s=S(ph),c=C(ph),b=S(t*3.1);
 if(an==='course')return{jd:-s*(.45+.62*k),jg:s*(.45+.62*k),nd:.18+1.35*Math.max(0,c)*k,ng:.18+1.35*Math.max(0,-c)*k,dx:s*1.15*k-.1,gx:-s*1.15*k-.1,dz:-.14,gz:.14,cd:-.5-1*k,cg:-.5-1*k,tx:id==='waytoto'?.42*k:.3*k,ex:-.16*k,ty:s*.22*k,hy:.05*Math.abs(c)};
 if(an==='saut')return{jd:-1.05,nd:1.5,jg:.3,ng:.45,dx:-2.5,dz:-.25,gx:.7,gz:.35,cd:-.4,cg:-.6,tx:.08,ex:-.2};
 if(an==='chute')return{jd:-.55,nd:.75,jg:.15,ng:.9,dx:-2.1+S(t*16)*.12,dz:-.75,gx:-2.1-S(t*16)*.12,gz:.75,cd:-.35,cg:-.35,tx:.12,ex:.2};
 if(an==='accroupi')return{jg:-1.35,jd:-1.05,ng:2.15,nd:2,tx:.5,dx:-.75,gx:-1,cd:-1.5,cg:-1.4,ex:-.4};
 if(an==='ko')return{dx:-2.6,dz:-.5,gx:-2.4,gz:.5,cd:-.3,cg:-.3,jd:.1,jg:-.25,nd:.3,ng:.6,ex:-.2};
 if(an==='victoire'){const h=Math.abs(S(t*5.2));return{dx:-2.95,dz:-.2,cd:-.15,gx:-2.95+(t%4<2?2.6:0),gz:t%4<2?.75:.2,cg:t%4<2?-1.6:-.15,jd:-.1-h*.5,nd:.2+h*.9,jg:.05,ng:.1+h*.2,tx:-.06,ex:-.15,hy:h*.24,sauteV:h}}
 return{jd:-.3,jg:.3,nd:.26-b*.04,ng:.2-b*.04,dx:-.12+b*.05,gx:.1-b*.05,dz:-.16,gz:.16,cd:-.55-b*.06,cg:-.5-b*.06,tx:.05+b*.015,ex:-.03}}

// ---------- Projectiles, objets et accessoires ----------
const pg=(n,r,a=0,x=0,y=0)=>{const l=[];for(let i=0;i<n;i++)l.push([x+C(a+i/n*6.2832)*r,y+S(a+i/n*6.2832)*r]);return l},tourne=(l,a,x,y)=>l.map(p=>[x+p[0]*C(a)-p[1]*S(a),y+p[0]*S(a)+p[1]*C(a)]);
// nom : [largeur, hauteur, images, dessin(T,i,milieu x, milieu y)]
const D2={
 pixel:[20,20,8,(T,i,x,y)=>{const a=i/8*PI/2;T.poly(tourne([[-6,-6],[6,-6],[6,6],[-6,6]],a,x,y),u32('#7a2fd0'));T.poly(tourne([[-5,-5],[3,-5],[3,3],[-5,3]],a,x,y),u32('#c77dff'));T.poly(tourne([[-3,-3],[0,-3],[0,0],[-3,0]],a,x,y),BL)}],
 bloc:[36,20,1,(T,i,x,y)=>{T.rect(x-14,y-6,28,12,u32('#8a35e0'));T.rect(x-14,y-6,28,3,u32('#d49bff'));T.rect(x-14,y+3,28,3,u32('#5c1fa0'));for(const a of[-7,0,7])T.rect(x+a,y-6,1,12,u32('#5c1fa0'))}],
 neige:[26,26,4,(T,i,x,y)=>{T.boule(x,y,10,10,tons('#7fa8dc','#bcdcff','#eef8ff','#ffffff'),.3);for(let k=0;k<4;k++){const a=k*1.7+i*1.57;T.pt(x+C(a)*5,y+S(a)*5,u32('#9cc4ee'))}}],
 grosse:[38,38,8,(T,i,x,y)=>{T.boule(x,y,15,15,tons('#6f98d0','#a9ccf5','#e4f3ff','#ffffff'),.3);const a=i/8*6.283,p=(u,v)=>[x+u*C(a)-v*S(a),y+u*S(a)+v*C(a)];for(const s of[-1,1]){T.trait(...p(s*8,-6),...p(s*2.5,-2.5),ENC);const m=p(s*5,0);T.rect(m[0]-1,m[1]-1,3,3,ENC)}T.trait(...p(-5,7),...p(0,5),u32('#7a1f2b'));T.trait(...p(0,5),...p(5,7),u32('#7a1f2b'))}],
 vague:[54,50,4,(T,i,x,y)=>{const o=i*1.2;for(const[c,k]of[['#6fa6e0',1],['#bfe0ff',.8],['#ffffff',.55]])T.poly([[x-24*k,y+22],[x-14*k,y+4+S(o)*2],[x-2*k,y-12*k+S(o+1)*2],[x+12*k,y-20*k],[x+22*k,y-12*k+S(o)*2],[x+13*k,y-9*k],[x+17*k,y+3],[x+22*k,y+22]],u32(c));for(let k=0;k<6;k++)T.boule(x-20+k*8,y+20-S(o+k)*2,4,4,tons('#bfe0ff','#ffffff'))}],
 lame:[40,46,3,(T,i,x,y)=>{const f=(r,e,c)=>{const l=[];for(let k=0;k<=14;k++){const a=-1.35+k/14*2.7;l.push([x-8+C(a)*r,y+S(a)*r*1.08])}for(let k=14;k>=0;k--){const a=-1.35+k/14*2.7;l.push([x-8-e+C(a)*r*(.98),y+S(a)*r*.86])}T.poly(l,u32(c))};f(20,11,'#ff3b1f');f(18.5,7,'#ff9a2a');f(17.5,3.4,i%2?'#fff3b0':'#ffffff')}],
 petard:[26,30,4,(T,i,x,y)=>{T.rect(x-4,y-5,8,14,u32('#e8323a'));T.rect(x-4,y-5,2,14,u32('#ff8a80'));T.rect(x+2,y-5,2,14,u32('#a01628'));T.rect(x-4,y-1,8,2,u32('#ffd98a'));T.trait(x,y-6,x+3,y-10,u32('#c8b48a'));T.poly(pg(5,i%2?4:2.5,i,x+3,y-11),u32('#ffb52e'));T.rect(x+2,y-12,2,2,BL)}],
 mine:[30,22,2,(T,i,x,y)=>{T.boule(x,y+4,12,7,rampe('#5a5470',4),.2);T.rect(x-12,y+5,24,4,u32('#37324a'));T.rect(x-12,y+5,24,1,u32('#8a83a5'));T.boule(x,y-4,3.4,3.4,i?tons('#ff3a30','#ff8a70','#ffffff'):tons('#5a1420','#8a2030','#b04050'))}],
 ballon:[28,28,8,(T,i,x,y)=>{T.boule(x,y,10.5,10.5,tons('#b4b9d2','#eceffa','#ffffff'));const a=i/8*6.283;T.poly(pg(5,3.6,a,x,y),ENC);for(let k=0;k<5;k++){const q=a+k*1.2566;T.trait(x+C(q)*3.6,y+S(q)*3.6,x+C(q)*7,y+S(q)*7,u32('#6b6f88'));T.poly(pg(4,2.4,q,x+C(q)*8.4,y+S(q)*8.4),ENC)}}],
 bballon:[44,44,8,(T,i,x,y)=>{for(const[r,c]of[[17,'#ff4a1f'],[14.5,'#ff9a2a'],[12.5,'#ffe25a']]){const l=[];for(let k=0;k<16;k++){const q=k/16*6.283+i*.4,e=k%2?r:r*.82;l.push([x+C(q)*e,y+S(q)*e])}T.poly(l,u32(c))}T.boule(x,y,10,10,tons('#ffb08a','#fff0e0','#ffffff'));T.poly(pg(5,3.6,i/8*6.283,x,y),ENC)}],
 carte:[26,26,8,(T,i,x,y)=>{const h=Math.max(.18,Math.abs(C(i/8*PI)));T.poly(tourne([[-9,-6*h],[9,-6*h],[9,6*h],[-9,6*h]],0,x,y),u32('#ffffff'));T.poly(tourne([[-7,-4*h],[7,-4*h],[7,4*h],[-7,4*h]],0,x,y),u32('#dfe4ff'));if(h>.4){T.poly([[x-4,y],[x,y-4*h],[x+4,y],[x,y+4*h]],u32('#ff3a55'))}}],
 ressort:[44,44,3,(T,i,x,y)=>{const e=[0,8,16][i],b=y+20;T.rect(x-14,b-12,28,12,u32('#2f7fe0'));T.rect(x-14,b-12,28,3,u32('#8fc4ff'));T.rect(x-14,b-3,28,3,u32('#1a4c94'));T.poly(pg(4,4,0,x,b-6),u32('#ffd21f'));for(let k=0;k<3;k++){const v=b-14-k*(2+e/3);T.trait(x-8,v,x+8,v-1-e/6,u32(k%2?'#ffffff':'#b9c4dc'))}T.rect(x-13,b-21-e,26,4,u32('#ffd21f'));T.rect(x-13,b-21-e,26,1,u32('#fff3b0'))}],
 gong:[44,44,1,(T,i,x,y)=>{T.boudin(x-4,y+4,2.4,x-15,y+15,2.8,rampe('#8a5a34'));T.boule(x+5,y-5,12.5,12.5,rampe('#8a90a8',4),.2);T.boule(x+5,y-5,9.5,9.5,rampe('#4c5068',4),.2);T.boule(x+5,y-5,3,3,rampe('#ffc928'))}],
 buche:[42,30,1,(T,i,x,y)=>{T.boudin(x-12,y+1,8,x+9,y+1,8,rampe('#8a4f2a',4),.2);T.boule(x+12,y+1,5.5,8,rampe('#f0cf98'));T.boule(x+12,y+1,2.6,4.2,rampe('#8a4f2a'));T.boudin(x-14,y-6,2.5,x+8,y-6,2.5,tons('#dfe9ff','#ffffff'));T.boule(x-4,y-10,2.6,2.6,rampe('#e8323a'));T.poly([[x-2,y-10],[x+5,y-14],[x+6,y-9]],u32('#3fa04a'))}],
 sirop:[28,40,1,(T,i,x,y)=>{T.boudin(x,y+3,8,x,y+10,8,rampe('#ff8a2a',4),.2);T.rect(x-3,y-13,6,9,u32('#ffb870'));T.rect(x-4,y-16,8,4,u32('#e8323a'));T.rect(x-7,y+2,14,7,u32('#fff3d0'));T.poly([[x+1,y+1],[x-3,y+6],[x,y+6],[x-1,y+10],[x+3,y+5],[x,y+5]],u32('#e8323a'));T.rect(x-6,y+0,2,2,BL)}],
 cube:[60,60,1,(T,i,x,y)=>{T.rect(x-23,y-23,46,46,u32('#8a35e0'));T.rect(x-23,y-23,46,6,u32('#d49bff'));T.rect(x-23,y-23,5,46,u32('#b56bff'));T.rect(x-23,y+17,46,6,u32('#5c1fa0'));T.rect(x+18,y-23,5,46,u32('#6a26b8'));for(const s of[-1,1]){T.rect(x+s*9-3,y-7,7,8,ENC);T.rect(x+s*9-2,y-6,2,3,BL)}T.rect(x-8,y+7,16,3,ENC);T.rect(x-4,y+7,2,2,BL);T.rect(x+3,y+7,2,2,BL)}],
 ski:[66,14,1,(T,i,x,y)=>{T.boudin(x-26,y+1,2,x+22,y+1,2,rampe('#46a8ff'));T.boudin(x+22,y+1,2,x+29,y-4,1.6,rampe('#46a8ff'));T.rect(x-10,y-2,16,2,ENC)}],
 fusee:[74,34,2,(T,i,x,y)=>{T.poly([[x-22,y-4],[x-31,y-12],[x-12,y-6]],u32('#7f9a35'));T.poly([[x-22,y+4],[x-31,y+12],[x-12,y+6]],u32('#5c7024'));T.boudin(x-22,y,7,x+14,y,7,rampe('#e8323a',4),.2);T.poly([[x+14,y-7],[x+31,y],[x+14,y+7]],u32('#f4ead4'));T.poly([[x+14,y-7],[x+31,y],[x+14,y-2]],BL);T.rect(x-4,y-7,4,14,u32('#ffd21f'))}],
 tapis:[72,20,4,(T,i,x,y)=>{for(let k=0;k<7;k++){const a=(k+i/4)*6.283/7,u=C(a)*26,v=S(a)*4;T.poly([[x+u-7,y+v-2],[x+u+7,y+v-2],[x+u+5,y+v+3],[x+u-9,y+v+3]],u32(k%2?'#ffffff':'#cfd9ff'));T.rect(x+u-1,y+v,2,2,u32(k%2?'#ff3a55':'#2c3a68'))}}],
 halo:[60,16,4,(T,i,x,y)=>{T.boule(x,y+2,25,4.6,tons('#8a6a1f','#ffc928','#fff3b0'));for(let k=0;k<8;k++){const a=(k+i/4)*.785;T.pt(x+C(a)*20,y+2+S(a)*3,BL)}}],
 flecheB:[16,12,1,(T,i,x,y)=>T.poly([[x-5,y-3],[x+5,y-3],[x,y+3]],BL)]
};
const IM=new Map();
/** dessin prêt : image i du projectile n */
export function dessin(n,i=0){const d=D2[n],j=((i|0)%d[2]+d[2])%d[2],k=n+j;let c=IM.get(k);if(!c){const T=new Toile(d[0],d[1]);d[3](T,j,d[0]>>1,d[1]>>1);T.contour(ENC,false);c=T.pose();IM.set(k,c)}return c}
const PO=new Map();
/** portrait d'un héros (adresse d'image) pour les menus */
export function portrait(id,g=0){const k=id+g;if(!PO.has(k)){const T=new Toile(T0,T0);heros(T,id,base('repos',.4,0,0,id),{yaw:.75,rz:0,sol:1,t:.4,dir:1});const a=Math.max(0,T.x0-1),b=Math.max(0,T.y0-1),w=T.x1-a+2,h=(g?Math.min(T.y1-b+2,30):T.y1-b+2),c=T.pose(),o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(c,a,b,w,h,0,0,w,h);PO.set(k,o.toDataURL())}return PO.get(k)}
