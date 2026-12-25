// Rendu commun (volumes, lumière, décors) et vrais bruitages.
{
const T2=Math.PI*2,lim=(v,a,b)=>v<a?a:v>b?b:v;
// ---------- Couleurs et volumes ----------
const hex=c=>{c=c.slice(1);if(c.length===3)c=[...c].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.substr(i,2),16))};
const ton=window.ton=(c,k)=>'rgb('+hex(c).map(v=>Math.round(k>0?v+(255-v)*k:v*(1+k))).join()+')';
let K=new Map();
const sprite=(g,cle,w,h,f)=>{const m=g.getTransform(),e=lim(Math.ceil(Math.hypot(m.a,m.b)*2)/2,1,4),c=cle+'|'+e;let s=K.get(c);if(!s){if(K.size>500)K=new Map();s=document.createElement('canvas');s.width=Math.ceil(w*e);s.height=Math.ceil(h*e);const x=s.getContext('2d');x.scale(e,e);x.lineJoin=x.lineCap='round';f(x);s.w=s.width/e;s.h=s.height/e;K.set(c,s)}return s};
// boule brillante
window.bille=(g,c,x,y,r)=>{const s=sprite(g,'b'+c,92,92,q=>{q.translate(46,46);q.fillStyle='#120d1f';q.beginPath();q.arc(0,0,45,0,T2);q.fill();let d=q.createRadialGradient(-13,-17,3,0,0,42);d.addColorStop(0,ton(c,.6));d.addColorStop(.4,c);d.addColorStop(1,ton(c,-.45));q.fillStyle=d;q.beginPath();q.arc(0,0,39,0,T2);q.fill();q.strokeStyle='#ffffff40';q.lineWidth=4;q.beginPath();q.arc(0,0,34,.5,2.3);q.stroke();d=q.createLinearGradient(0,-34,0,-6);d.addColorStop(0,'#ffffffd8');d.addColorStop(1,'#ffffff08');q.fillStyle=d;q.beginPath();q.ellipse(-4,-20,23,13,-.12,0,T2);q.fill()}),k=r/42;g.drawImage(s,x-s.w*k/2,y-s.h*k/2,s.w*k,s.h*k)};
// bloc en relief
window.plaque=(g,c,x,y,w,h,r=12,ep=5)=>{w=Math.round(w);h=Math.round(h);const s=sprite(g,'p'+[c,w,h,r,ep],w+8,h+8,q=>{q.translate(4,4);const f=(col,a,b,l,m,z)=>{q.fillStyle=col;q.beginPath();q.roundRect(a,b,l,m,Math.max(0,z));q.fill()};f('#120d1f',-3,-3,w+6,h+6,r+3);f(ton(c,-.42),0,0,w,h,r);const d=q.createLinearGradient(0,0,0,h-ep);d.addColorStop(0,ton(c,.32));d.addColorStop(.5,c);d.addColorStop(1,ton(c,-.16));f(d,0,0,w,h-ep,r);const e=q.createLinearGradient(0,0,0,h*.5);e.addColorStop(0,'#ffffff70');e.addColorStop(1,'#ffffff10');f(e,3,2.5,w-6,Math.max(3,(h-ep)*.38),r-3)});g.drawImage(s,x-4,y-4,s.w,s.h)};
// ombre et lumière posées sur un dessin déjà fait
window.relief=(c,force=1)=>{const w=c.width,h=c.height,k=document.createElement('canvas');k.width=w;k.height=h;k.getContext('2d').drawImage(c,0,0);const x=c.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='overlay';const d=x.createLinearGradient(w*.15,0,w*.8,h);d.addColorStop(0,'rgba(255,255,255,'+.62*force+')');d.addColorStop(.45,'rgba(255,255,255,0)');d.addColorStop(1,'rgba(20,0,50,'+.62*force+')');x.fillStyle=d;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';x.drawImage(k,0,0);x.restore();return c};
if(window.D)for(const k in window.D)relief(window.D[k]);
window.ombreSol=(g,x,y,r)=>{const s=sprite(g,'o',100,40,q=>{q.translate(50,20);q.scale(1,.4);const d=q.createRadialGradient(0,0,4,0,0,50);d.addColorStop(0,'#08122a90');d.addColorStop(.6,'#08122a55');d.addColorStop(1,'#08122a00');q.fillStyle=d;q.fillRect(-50,-50,100,100)});g.drawImage(s,x-r,y-r*.4,r*2,r*.8)};

// ---------- Décors ----------
// repère : [hauteur dans l'image, hauteur dans le jeu] pour poser le sol au bon endroit
const DEC={"duel":[0.775,503,0],"neige":[0,0,0],"penalty":[0.6,352,0],"course":[0,0,0],"rythme":[0,0,0.25],"quiz":[0,0,0.2],"echecs":[0,0,0.15],"puissance4":[0,0,0.2],"saut":[0,0,0],"commande":[0.72,330,0.1],"briques":[0,0,0.15],"navale":[0,0,0.25],"mot":[0,0,0.35],"reflexe":[0,0,0.25],"paires":[0,0,0.25],"glace":[0,0,0.15],"serpent":[0,0,0.25],"dessin":[0,0,0.2],"luge":[0,0,0]},imgs={};
window.Decor={id:null,DEC,va(id){this.id=id;if(id in DEC&&!imgs[id]){const i=imgs[id]=new Image();i.src='img/d_'+id+'.webp'}},get im(){const i=imgs[this.id];return i&&i.naturalWidth?i:null}};
const plat=(g,v,a,b)=>{const q=g.createLinearGradient(0,v.y0,0,v.y1);q.addColorStop(0,a);q.addColorStop(1,b||a);g.fillStyle=q;g.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0)};
/* le décor est préparé une seule fois à la taille de l'écran, puis recopié tel quel : bien plus léger que de le redimensionner à chaque image */
let fC=null,fK='';
window.fond=(g,v,a,b,voile)=>{const I=Decor.im;if(!I)return plat(g,v,a,b),false;const t=g.canvas,k=[Decor.id,t.width,t.height,v.x0,v.y0,v.x1,v.y1,a,b,voile].join('|'),w=v.x1-v.x0,h=v.y1-v.y0;if(k!==fK){fK=k;fC=null;return fond0(g,v,a,b,voile)}
 if(!fC){fC=document.createElement('canvas');fC.width=t.width;fC.height=t.height;const q=fC.getContext('2d',{alpha:false});q.setTransform(t.width/w,0,0,t.height/h,-v.x0*t.width/w,-v.y0*t.height/h);fond0(q,v,a,b,voile)}g.drawImage(fC,v.x0,v.y0,w,h);return true};
const fond0=(g,v,a,b,voile)=>{const I=Decor.im;const[iy,wy,vo]=DEC[Decor.id]||[],w=v.x1-v.x0,h=v.y1-v.y0,iw=I.naturalWidth,ih=I.naturalHeight;let s=Math.max(w/iw,h/ih),y;if(iy){s=Math.max(s,(wy-v.y0)/(iy*ih),(v.y1-wy)/((1-iy)*ih));y=wy-iy*ih*s}else y=v.y0+(h-ih*s)/2;g.imageSmoothingQuality='high';g.drawImage(I,(v.x0+v.x1)/2-iw*s/2,y,iw*s,ih*s);const k=voile??vo??0;if(k){g.globalAlpha=k;plat(g,v,a,b);g.globalAlpha=1}return true};
// décor qui défile sans fin (une image sur deux en miroir pour cacher la couture)
let dC=null,dK='';
window.defile=(g,v,d,iy,wy)=>{let I=Decor.im;if(!I)return false;const s=Math.max((wy-v.y0)/(iy*I.naturalHeight),(v.y1-wy)/((1-iy)*I.naturalHeight))*1.01,w=I.naturalWidth*s,h=I.naturalHeight*s,y=wy-iy*h,k=[Decor.id,g.canvas.width,g.canvas.height,s].join('|');if(k!==dK){dK=k;dC=null}else{if(!dC){const e=g.canvas.width/(v.x1-v.x0),a=Math.min(1,3200/(w*e));dC=document.createElement('canvas');dC.width=Math.ceil(w*e*a);dC.height=Math.ceil(h*e*a);const q=dC.getContext('2d',{alpha:false});q.imageSmoothingQuality='high';q.drawImage(I,0,0,dC.width,dC.height)}I=dC}for(let i=Math.floor((v.x0+d)/w);i*w-d<v.x1;i++){const x=i*w-d;if(i&1){g.save();g.translate(x+w,y);g.scale(-1,1);g.drawImage(I,0,0,w+1,h);g.restore()}else g.drawImage(I,x,y,w+1,h)}return true};
// lumière douce sur toute l'image
let vig=null;window.lumiere=(g,W,H)=>{if(!vig||vig.width!==(W>>3)||vig.height!==(H>>3)){vig=document.createElement('canvas');vig.width=Math.max(1,W>>3);vig.height=Math.max(1,H>>3);const x=vig.getContext('2d'),r=Math.hypot(vig.width,vig.height)/2,d=x.createRadialGradient(vig.width/2,vig.height*.45,r*.5,vig.width/2,vig.height/2,r);d.addColorStop(0,'#05081800');d.addColorStop(1,'#05081850');x.fillStyle=d;x.fillRect(0,0,vig.width,vig.height)}g.setTransform(1,0,0,1,0,0);g.drawImage(vig,0,0,W,H);suite2d(g,W)};

// ---------- Effets partagés : éclats, anneaux, secousse, arrêt sur image ----------
const CALME=matchMedia('(prefers-reduced-motion:reduce)'),hz=Math.random,ESP=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g,'\u00a0');
window.nombre=ESP;window.DT=1/60;
/** const F=Effets() ; dans maj : dt=F.maj(dt) (0 pendant un arrêt sur image) ; dans dessine : F.avant(g) puis F.dessine(g) puis F.ecran(g,v) */
window.Effets=()=>{const P=[],A=[];let s=0,st=0,fl=0,fm=1,fc='#fff',ox=0,oy=0,vu=null,pop=0;
 return{jet(x,y,n=10,c='#ffd21f',o={}){const{v=220,g=620,t=.5,s=7,k='carre',a=0,ouv=T2,mont=0}=o;if(CALME.matches)n=Math.ceil(n/2);for(let i=0;i<n&&P.length<260;i++){const q=a+(hz()-.5)*ouv,w=v*(.3+hz()*.9),d=t*(.6+hz()*.7);P.push({x,y,vx:Math.cos(q)*w,vy:Math.sin(q)*w-mont,g,t:d,m:d,s:s*(.6+hz()*.8),c:Array.isArray(c)?c[hz()*c.length|0]:c,k,r:hz()*T2,w:(hz()-.5)*14})}},
  confettis(x,y,n=34){this.jet(x,y,n,['#e2231a','#ffd21f','#2f8bff','#35c24a','#ff7ac0','#ffffff'],{v:300,g:420,t:1.1,s:9,k:'ruban',mont:190})},
  anneau(x,y,c='#fff',r=70,t=.35,l=10){if(A.length<30)A.push({x,y,c,r,t,m:t,l})},
  secoue(f){if(!CALME.matches)s=Math.max(s,Math.min(16,f))},arret(t){st=Math.max(st,t)},eclair(c='#fff',t=.12){fc=c;fl=fm=t},
  maj(dt){s*=Math.exp(-dt*8);if(s<.3)s=ox=oy=0;else{ox=(hz()-.5)*2*s;oy=(hz()-.5)*2*s}fl=Math.max(0,fl-dt);pop=Math.max(0,pop-dt*5);if(st>0){st-=dt;return 0}
   for(let i=P.length;i--;){const p=P[i];p.t-=dt;if(p.t<=0){P[i]=P[P.length-1];P.pop();continue}p.vy+=p.g*dt;if(p.k==='ruban'){p.vx*=1-dt*1.4;p.vy*=1-dt*1.6}p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.w*dt}
   for(let i=A.length;i--;)if((A[i].t-=dt)<=0)A.splice(i,1);return dt},
  avant(g){if(ox||oy)g.translate(ox,oy)},
  dessine(g){for(const a of A){const u=1-a.t/a.m;g.globalAlpha=1-u;g.strokeStyle=a.c;g.lineWidth=Math.max(1,a.l*(1-u));g.beginPath();g.arc(a.x,a.y,a.r*(.25+.75*(1-(1-u)*(1-u))),0,T2);g.stroke()}
   for(const p of P){const u=p.t/p.m,z=p.s*Math.min(1,u*2.2);g.globalAlpha=Math.min(1,u*2);g.fillStyle=p.c;if(p.k==='rond'){g.beginPath();g.arc(p.x,p.y,z*.6,0,T2);g.fill()}
    else if(p.k==='etoile'){g.beginPath();for(let i=0;i<10;i++){const a=p.r+i*Math.PI/5,q=i&1?z*.45:z;g.lineTo(p.x+Math.cos(a)*q,p.y+Math.sin(a)*q)}g.closePath();g.fill()}
    else if(p.k==='ruban'){const w=z*Math.abs(Math.cos(p.r));g.fillRect(p.x-w/2,p.y-z*.35,w,z*.7)}else{g.fillRect(p.x-z/2,p.y-z/2,z,z)}}g.globalAlpha=1},
  ecran(g,v){if(fl>0){g.globalAlpha=.32*fl/fm;g.fillStyle=fc;g.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);g.globalAlpha=1}},
  // score qui saute quand il change
  points(g,n,x,y,t,c='#fff',al='center'){n=Math.round(n);if(vu!==null&&n!==vu)pop=Math.min(1,Math.abs(n-vu)>4?1:.6);vu=n;txt(g,ESP(n),x,y,t*(1+pop*.16),pop>.4&&c==='#fff'?'#ffe98a':c,al)}}};
// record à battre, affiché pendant la partie
window.record=(g,x,y,t=15,al='center')=>{const p=window.APP&&APP.P;if(!p||p.ligne)return;const r=+APP.mem.rec[p.id]||0;if(r)txt(g,p.sc>r?'RECORD BATTU':'Record '+ESP(r),x,y,t,p.sc>r?'#ffd21f':'#dfe9f5',al)};

// ---------- Contre les robots à clics : 16 par seconde au plus sur 2 s, et pas d'intervalles parfaitement réguliers ----------
// ok(ms) renvoie 0 si le clic compte, 1 s'il est de trop, 2 s'il vient d'une cadence de machine
window.antiTriche=()=>{let bons=[],tous=[];return{ok(ms){tous.push(ms);if(tous.length>18)tous.shift();while(bons.length&&bons[0]<=ms-2000)bons.shift();if(bons.length>=32)return 1;
  if(tous.length===18){let m=0,v=0;for(let i=1;i<18;i++)m+=tous[i]-tous[i-1];m/=17;for(let i=1;i<18;i++)v+=(tous[i]-tous[i-1]-m)**2;if(m<260&&Math.sqrt(v/17)<m*.02)return 2}bons.push(ms);return 0},
  cadence(ms){let n=0;for(const b of bons)if(b>ms-1000)n++;return n}}};

// ---------- Manette : lue une fois par image, traduite en touches ----------
const DIR={12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};let tenus=new Set(),partie=null,gp=null;
const envoie=(n,code)=>dispatchEvent(new KeyboardEvent(n,{code,key:'',bubbles:true,cancelable:true}));
window.Manette={x:0,y:0,la:false,vibre(){},
 lis(){const p=window.APP&&APP.P,m=this,veut=new Set();gp=null;m.x=m.y=0;if(navigator.getGamepads){const l=navigator.getGamepads();for(const q of l)if(q&&q.connected&&q.mapping==='standard'){gp=q;break}if(!gp)for(const q of l)if(q&&q.connected&&q.axes.length>1&&q.buttons.length>3){gp=q;break}}
  if(p!==partie){for(const c of tenus)envoie('keyup',c);tenus.clear();partie=p}
  if(gp&&p&&p.inst&&!p.gele){const z=v=>Math.abs(v)<.18?0:(v-Math.sign(v)*.18)/.82,b=i=>{const q=gp.buttons[i];return!!q&&(q.pressed||q.value>.45)},n=p.inst.pad||{};m.x=z(gp.axes[0]||0)+(b(15)?1:0)-(b(14)?1:0);m.y=z(gp.axes[1]||0)+(b(13)?1:0)-(b(12)?1:0);const l=Math.hypot(m.x,m.y);if(l>1){m.x/=l;m.y/=l}
   if(m.x<-.42)veut.add(DIR[14]);if(m.x>.42)veut.add(DIR[15]);if(m.y<-.42)veut.add(DIR[12]);if(m.y>.42)veut.add(DIR[13]);for(let i=0;i<8;i++)if(b(i))veut.add(n[i]||(i?'Pad'+i:'Space'));if(veut.size)m.la=true}
  for(const c of veut)if(!tenus.has(c)||/^Arrow/.test(c)&&!p.fini&&p.t<=0&&window.touches&&!touches.has(c))envoie('keydown',c);for(const c of tenus)if(!veut.has(c))envoie('keyup',c);tenus=veut}};
addEventListener('pointerdown',()=>{Manette.la=false},true);
// sélection au clavier ou à la manette dans une grille de n colonnes et m lignes (la première flèche la fait apparaître)
window.curseur=(n,m,i=0)=>{let v=false;return{get i(){return i},set i(k){i=k},get vu(){return v},cache(){v=false},touche(c){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[c];if(!d)return false;if(!v){v=true;return true}i=((i/n|0)+d[1]+m)%m*n+(i%n+d[0]+n)%n;Bruit('touche',.5);return true}}};
// viseur libre au clavier ou à la manette
window.pointeur=(x,y)=>{let e=0;return{x,y,vu:false,cache(){this.vu=false},maj(dt,v=620){let a=Manette.x,b=Manette.y;if(!a&&!b){[a,b]=axe();if(a&&b){a*=.71;b*=.71}}if(!a&&!b){e=0;return false}this.vu=true;e=Math.min(1,e+dt*3.2);const k=v*(.35+.65*e)*dt;this.x=lim(this.x+a*k,8,412);this.y=lim(this.y+b*k,8,632);return true},
 dessine(g){if(!this.vu)return;for(const[c,l]of[['#120d1f',9],['#ffd21f',4]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.arc(this.x,this.y,15,0,T2);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(this.x+a*11,this.y+b*11);g.lineTo(this.x+a*24,this.y+b*24)}g.stroke()}}}};

// ---------- Appelé à la fin de chaque image d'un jeu 2D ----------
let derniere=0,suivi=null,rec0=0,fete=0,battu=false,papier=[];
function suite2d(g,W){const t=performance.now();window.DT=lim((t-derniere)/1000,.001,.05);derniere=t;const p=window.APP&&APP.P;if(!p||p.frame||p.zone)return;Manette.lis();
 if(p!==suivi){suivi=p;rec0=+APP.mem.rec[p.id]||0;battu=false;fete=0}if(p.ligne||p.J.table||p.gele)return;
 if(!battu&&rec0>0&&p.sc>rec0&&!p.fini){battu=true;fete=2;Bruit('cloche',.5,1.25);papier=Array.from({length:26},()=>[hz()-.5,hz(),hz()*T2,['#e2231a','#ffd21f','#2f8bff','#35c24a','#fff'][hz()*5|0]])}
 if(fete>0){fete-=window.DT;const v=p.ctx.v,k=W/(v.x1-v.x0),u=Math.min(1,(2-fete)*5,fete*4),y=v.y0+(v.y0<-40?58:104);g.setTransform(k,0,0,k,-v.x0*k,-v.y0*k);g.globalAlpha=Math.max(0,u)*.95;for(const q of papier){const f=2-fete;g.fillStyle=q[3];g.fillRect(210+q[0]*(150+f*260),y-30+f*(60+q[1]*90)-Math.sin(Math.min(1,f*2)*Math.PI)*40*q[1],9*Math.abs(Math.cos(q[2]+f*8)),7)}txt(g,'NOUVEAU RECORD !',210,y,36*(.7+.3*u),'#ffd21f');g.globalAlpha=1}}

// ---------- Vrais bruitages (enregistrements libres de droits, voir LISEZMOI) ----------
const SON={"epee":[0.1,0.5],"lame":[0.75,0.429],"fer":[1.329,0.7],"coup1":[2.179,0.343],"coup2":[2.672,0.329],"coup3":[3.151,0.425],"gros":[3.726,0.9],"victoire":[4.776,1.5],"cloche":[6.426,1.6],"caisse":[8.176,1.5],"jeton":[9.826,0.5],"bois":[10.476,0.22],"marteau":[10.846,0.6],"carte":[11.596,0.4],"croque":[12.146,0.7],"mache":[12.996,0.6],"avale":[13.746,0.5],"neige":[14.396,0.4],"glace":[14.946,0.7],"brise":[15.796,1.2],"verre":[17.146,1.1],"plouf":[18.396,0.863],"boum":[19.408,1.8],"ballon":[21.358,0.4],"glisse":[21.908,0.8],"chute":[22.858,0.8],"bouchon":[23.808,0.4],"grelots":[24.358,1.6],"touche":[26.108,0.15],"gifle":[26.408,0.4],"souffle":[26.958,0.5],"choc":[27.608,0.6]};
let buf=null,charge=null,ctx=null,sortie=null;const dern={};
const prend=()=>{if(window.audio)return audio();if(!ctx)try{ctx=new(window.AudioContext||webkitAudioContext)()}catch(e){}if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});return ctx};
const prepare=()=>{const a=prend();if(!a||charge)return;sortie=a.createDynamicsCompressor();const v=a.createGain();v.gain.value=.55;sortie.connect(v).connect(a.destination);charge=fetch('son/bruits.mp3?6').then(r=>r.arrayBuffer()).then(b=>new Promise((r,j)=>a.decodeAudioData(b,r,j))).then(b=>buf=b).catch(()=>{charge=null})};
for(const n of['pointerup','keydown'])addEventListener(n,prepare,{capture:true});
// deuxième banque (armes, pas, impacts), chargée seulement par les jeux qui s'en servent
const SON2={"tonnerre":[0.1,1.63],"mesange":[1.83,0.83],"grelot":[2.76,0.45],"frelon":[3.31,0.24],"loin":[3.65,2.02],"sort":[5.77,0.24],"entre":[6.11,0.4],"culasse":[6.61,0.62],"verrou":[7.33,0.45],"vide":[7.88,0.12],"tete":[8.1,0.34],"chair":[8.54,0.13],"mur1":[8.77,0.3],"mur2":[9.17,0.3],"tole":[9.57,0.3],"beton1":[9.97,0.2],"beton2":[10.27,0.2],"beton3":[10.57,0.2],"beton4":[10.87,0.2],"neige1":[11.17,0.3],"neige2":[11.57,0.3],"neige3":[11.97,0.3],"neige4":[12.37,0.3]};let buf2=null,charge2=null,voix=0;
const chargeArmes=()=>{const a=prend();if(!a||charge2)return;charge2=fetch('son/armes.mp3?11').then(r=>r.arrayBuffer()).then(b=>new Promise((r,j)=>a.decodeAudioData(b,r,j))).then(b=>buf2=b).catch(()=>{charge2=null})};
/** n nom, v volume, r vitesse, ecart (ms) avant de rejouer le même son. o (son placé dans le décor) : pan -1..1, coupe fréquence maximale (Hz), retard (s), cle (ce qui le distingue d'un même son joué ailleurs) */
window.Bruit=(n,v=1,r=1,ecart=45,o)=>{if(window.MUET&&MUET())return;const s=SON[n]||SON2[n],B=SON[n]?buf:buf2;if(!s||!B||!sortie)return;const a=prend();if(!a||a.state!=='running')return;const t=performance.now(),c=o&&o.cle||n;if(t-(dern[c]||-1e9)<ecart||voix>26&&v<.25||voix>44)return;dern[c]=t;
 const q=a.createBufferSource(),k=a.createGain();q.buffer=B;q.playbackRate.value=r;k.gain.value=v*(window.VOLB?VOLB():1);let f=q;if(o&&o.coupe<15000){const l=a.createBiquadFilter();l.type='lowpass';l.frequency.value=o.coupe;l.Q.value=.4;f.connect(l);f=l}f.connect(k);f=k;if(o&&o.pan&&a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=o.pan;f.connect(p);f=p}f.connect(sortie);voix++;q.onended=()=>{voix--;f.disconnect()};q.start(a.currentTime+(o&&o.retard||0),s[0],s[1])};
Bruit.armes=chargeArmes;
}

// ---------- Clavier : les touches sont toujours lues par leur PLACE (ZQSD et WASD marchent pareil), ici on trouve juste la lettre à écrire à l'écran ----------
window.Clavier=(()=>{const D={azerty:{KeyQ:'A',KeyA:'Q',KeyW:'Z',KeyZ:'W',Semicolon:'M',KeyM:','},qwertz:{KeyY:'Z',KeyZ:'Y'},qwerty:{}};let plan=null,appris='';const lis=()=>{try{return localStorage.getItem('bdg_clavier')||''}catch(e){return''}};let choix=lis();
 const l=(navigator.language||'').toLowerCase(),devine=/^fr(-fr)?$|^fr-(be|mc|re|gp|mq)/.test(l)?'azerty':/^(de|cs|hu|sk|sl|hr)|^fr-(ch|lu)/.test(l)?'qwertz':'qwerty';
 try{navigator.keyboard&&navigator.keyboard.getLayoutMap&&navigator.keyboard.getLayoutMap().then(m=>{plan=m}).catch(()=>{})}catch(e){}
 addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase(),c=e.code;if(k.length!==1||e.altKey||e.ctrlKey)return;if(c==='KeyQ'&&k==='a'||c==='KeyW'&&k==='z'||c==='KeyA'&&k==='q')appris='azerty';else if(c==='KeyY'&&k==='z'||c==='KeyZ'&&k==='y')appris='qwertz';else if(c==='KeyQ'&&k==='q'||c==='KeyW'&&k==='w'||c==='KeyA'&&k==='a'){if(appris!=='qwertz')appris='qwerty'}},true);
 const t={get type(){if(D[choix])return choix;if(appris)return appris;if(plan){const w=plan.get('KeyW'),y=plan.get('KeyY');if(w)return w==='z'?'azerty':y==='z'?'qwertz':'qwerty'}return devine},get choix(){return choix},
  met(v){choix=v||'';try{v?localStorage.setItem('bdg_clavier',v):localStorage.removeItem('bdg_clavier')}catch(e){}},
  /** lettre écrite sur la touche placée en c (« KeyW » donne Z sur un clavier français) */
  nom(c){const d=D[t.type][c];if(d)return d;if(!D[choix]&&plan&&/^Key/.test(c)&&plan.get(c))return plan.get(c).toUpperCase();return c.replace(/^(Key|Digit)/,'')},
  get depl(){return ['KeyW','KeyA','KeyS','KeyD'].map(t.nom).join('')},
  /** remplace ZQSD et les lettres marquées {KeyE} dans un texte d'aide */
  texte(s){return String(s||'').replace(/ZQSD/g,t.depl).replace(/\{((?:Key|Digit)\w)\}/g,(x,c)=>t.nom(c))}};return t})();
/** vrai si le navigateur dessine la 3D sans la carte graphique (accélération coupée) : tout rame, même sur un gros PC */
window.sansCarte=(()=>{let r=null;return()=>{if(r!==null)return r;r=false;try{const g=document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl');if(!g)return r;const x=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER));r=/swiftshader|llvmpipe|software|softpipe|basic render/i.test(n);const p=g.getExtension('WEBGL_lose_context');p&&p.loseContext()}catch(e){}return r}})();
