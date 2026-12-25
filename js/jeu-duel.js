// Duel d'épée : 30 secondes pour enchaîner les adversaires. Vitesse, rythme et combo. Avatars, épée et textures en blocs dessinés ici.
{
const PI=Math.PI,DUREE=30,clamp=(v,a,b)=>v<a?a:v>b?b:v;
// visage : [x, y, côté] dans l'image du héros ; cheveux, peau, haut, manche, bas, chaussure
const PO={resop:[33,31,80,'#1b1826','#f6cdb0','#1d1c24','#1d1c24','#27439f','#141418'],waytoto:[58,50,117,'#e9ebf5','#f3cdb2','#2f3653','#2f3653','#272d47','#17181e'],mitzer:[51,50,85,'#1a171c','#eebd9c','#201c22','#8d1a1a','#1c191e','#c0211c'],purple:[84,44,94,'#e8d9b9','#c98d63','#5c6a2c','#5b2a80','#2c2c35','#1c1c22'],wotoz:[184,144,172,'#ffd21f','#ffd21f','#ffd21f','#17171c','#17171c','#17171c'],koro:[27,50,97,'#3b2117','#eebd98','#f3f3f6','#f3f3f6','#2b2c33','#f0f0f4'],joker:[28,61,103,'#1b1c25','#c98f60','#f1e6d6','#1f2a4b','#1f2a4b','#20222b']};
const U=11;let av={};
const gr=n=>{let s=n*7919+17;return()=>((s=s*16807%2147483647)&255)/255};
function avatar(h){if(av[h])return av[h];const p=PO[h],I=im[h];if(!I||!I.naturalWidth)return null;
 const c=document.createElement('canvas');c.width=24*U;c.height=37*U;const g=c.getContext('2d'),r=gr(h.length+h.charCodeAt(1));
 const pix=(x,y,w,q,col,k=0)=>{for(let j=0;j<q;j++)for(let i=0;i<w;i++){g.fillStyle=ton(typeof col==='function'?col(i,j):col,k+(r()-.5)*.13);g.fillRect((x+i)*U,(y+j)*U,U+.6,U+.6)}};
 // boîte vue de trois quarts : face, côté droit, dessus
 const bloc=(x,y,w,q,d,face,cote,haut)=>{const D=d*.5*U,E=d*.28*U;g.save();g.transform(1,-E/D,0,1,(x+w)*U,y*U);for(let j=0;j<q;j++)for(let i=0;i<d;i++){g.fillStyle=ton(typeof cote==='function'?cote(i,j):cote,-.36+(r()-.5)*.1);g.fillRect(i*U*.5,j*U,U*.5+.6,U+.6)}g.restore();g.save();g.transform(1,0,-D/E,1,x*U+D,y*U-E);for(let j=0;j<d;j++)for(let i=0;i<w;i++){g.fillStyle=ton(haut,.2+(r()-.5)*.12);g.fillRect(i*U,j*E/d,U+.6,E/d+.6)}g.restore();pix(x,y,w,q,face)};
 const[,,,CH,PE,HA,MA,BA,SO]=p,short=h==='resop'||h==='joker';
 const jambe=(i,j)=>j>9?SO:short&&j>5?(j>8?'#e8e8ee':PE):BA,bras=(i,j)=>j>9?PE:(h==='koro'&&j>3?PE:h==='joker'&&j<3?HA:MA);
 const torse=(i,j)=>h==='resop'&&(i===3||i===4)&&j<9?(j>7&&i===3?HA:'#d3221f'):h==='resop'&&j===0?'#2c2b36':h==='waytoto'&&i===4?'#1d2238':h==='mitzer'&&j>8&&j<11?'#c0211c':h==='purple'?(j>8&&j<11?(i%2?'#d3221f':'#8d1a1a'):i>3?'#5b2a80':HA):h==='wotoz'&&j>8&&j<11?(i===3||i===4?'#ffb81f':'#17171c'):h==='koro'&&(j===0||j===1&&(i===3||i===4)||i===6&&j>2&&j<5)?'#d3221f':h==='joker'&&(j===0?i>1&&i<6:false)?'#1f2a4b':h==='joker'&&(j===2&&(i===2||i===5)||j===3&&(i===3||i===4))?'#9aa4b4':HA;
 bloc(1,12,4,12,4,bras,bras,MA);bloc(9,24,4,12,4,jambe,jambe,BA);bloc(5,24,4,12,4,jambe,jambe,BA);bloc(5,12,8,12,4,torse,HA,HA);bloc(13,12,4,12,4,bras,bras,MA);
 const f=document.createElement('canvas');f.width=f.height=12;const q=f.getContext('2d');q.fillStyle=CH;q.fillRect(0,0,12,12);q.imageSmoothingQuality='high';q.drawImage(I,p[0],p[1],p[2],p[2],0,0,12,12);
 bloc(4.5,2.6,9,9,8,CH,(i,j)=>j<6||i>4?CH:PE,CH);g.imageSmoothingEnabled=false;g.drawImage(f,4.5*U,2.6*U,9*U,9*U);
 const L=g.createLinearGradient(0,0,c.width,c.height);L.addColorStop(0,'#fff3c038');L.addColorStop(.5,'#ffffff00');L.addColorStop(1,'#1a083850');g.globalCompositeOperation='source-atop';g.fillStyle=L;g.fillRect(0,0,c.width,c.height);
 const ro=document.createElement('canvas');ro.width=c.width;ro.height=c.height;const z=ro.getContext('2d');z.drawImage(c,0,0);z.globalCompositeOperation='source-atop';z.fillStyle='#ff1a1a66';z.fillRect(0,0,c.width,c.height);
 const bl=document.createElement('canvas');bl.width=c.width;bl.height=c.height;const w=bl.getContext('2d');w.drawImage(c,0,0);w.globalCompositeOperation='source-atop';w.fillStyle='#fff8d0d8';w.fillRect(0,0,c.width,c.height);
 return av[h]={n:c,r:ro,b:bl}}
// épée en pixels, avec son épaisseur
let ep=null;function epee(){if(ep)return ep;const M={},m=(x,y,c)=>{M[x+','+y]=c};for(let i=0;i<11;i++){const x=6+i,y=11-i;m(x,y,i%4===1?'#ffffff':'#ffe27a');m(x-1,y,'#fff6c9');m(x,y+1,'#f0a21c');if(i<10)m(x+1,y+1,'#b4600c')}m(17,0,'#fff6c9');m(18,0,'#f0a21c');
 for(const[x,y]of[[2,8],[3,9],[4,10],[5,11],[6,12],[7,13],[8,14],[9,15]])m(x,y,'#7d1f2c'),m(x+1,y,'#c93a45');for(let i=0;i<5;i++){m(4-i+1,13+i-1,'#8a552b');m(4-i+1,14+i-1,'#5b3417')}m(0,17,'#ffd21f');m(1,17,'#f0a21c');m(0,18,'#b4600c');
 const u=12,c=document.createElement('canvas');c.width=21*u;c.height=21*u;const g=c.getContext('2d');for(let e=14;e>=0;e--)for(const k in M){const[x,y]=k.split(',').map(Number);g.fillStyle=e?ton(M[k],-.55):M[k];g.fillRect(x*u+e+4,y*u+e*.4+4,u+.5,u+.5)}return ep=c}
// bouclier de l'adversaire en garde
function bouclier(g,x,y,k,choc){g.save();g.translate(x+(choc?Math.sin(choc*70)*6:0),y);g.scale(k,k);const f=(c,m)=>{g.fillStyle=c;g.beginPath();g.moveTo(-62+m,-72+m);g.lineTo(62-m,-72+m);g.lineTo(62-m,14);g.quadraticCurveTo(58-m,60-m*.6,0,88-m*1.3);g.quadraticCurveTo(-58+m,60-m*.6,-62+m,14);g.closePath();g.fill()};f('#120d1f',-5);f('#c7d3e2',0);f('#2563c9',10);g.save();g.beginPath();g.rect(-70,-90,70,190);g.clip();f('#4f92f0',10);g.restore();g.fillStyle='#ffd21f';g.fillRect(-9,-50,18,100);g.fillRect(-38,-20,76,18);g.restore()}
const PHASES=[{n:'ÉCHAUFFEMENT',f:1,p:1.5,c:'#ffffff'},{n:'ÇA ACCÉLÈRE !',f:1.25,p:1.2,c:'#ffd21f'},{n:'FRÉNÉSIE !',f:1.5,p:.95,c:'#ff6a3a'}],PALIERS=[15,40,80,140],CERCLE=[];
// instants où le cercle se ferme : les mêmes à chaque partie, pour un classement juste
for(let t=2.2,k=0;t<DUREE-.4;t+=PHASES[Math.min(2,t/10|0)].p,k++)CERCLE.push(+t.toFixed(3));
JEUX.duel={nom:"Duel d'épée",genre:'Spam de clics',fond:'#5b9e3a',desc:"30 secondes pour battre le plus d'adversaires possible. Spamme pour garder ton combo, tape pile quand le cercle se ferme pour un coup critique, et arrête-toi quand l'autre lève son bouclier.",cmd:'Tape partout sur l\'écran, avec plusieurs doigts si tu veux. PC : clic ou espace. Manette : A, B, X ou Y.',court:'Spamme, et vise le cercle !',musique:'combat',volume:.2,curseur:'crosshair',
 opts:[{cle:'d',nom:'Rival à battre',choix:['Mon record','Facile','Normal','Dur'],def:0,ligne:1,seul:1}],
 vignette(g,w,h){const a=avatar('mitzer');g.imageSmoothingEnabled=true;if(a)g.drawImage(a.n,95,52,24*7.1,37*7.1);const e=epee();g.save();g.translate(415,330);g.rotate(-1.15);g.drawImage(e,-20,-235,250,250);g.restore()},
 cree(R){const F=Effets(),juge=antiTriche(),memo=(!R.ligne&&R.mem)||{};
  let t=0,pts=0,n=0,cd=99,sw=0,cote=1,coup=0,crit=0,rec=0,dx=0,rot=0,fini=0,combo=0,cmax=0,lache=0,fureur=0,fur=0,nbf=0,parfaits=0,critiques=0,k=0,pv=0,pvm=0,entre=0,ko=0,etat=null,arrive=0,garde=0,choc=0,ic=0,juste=null,ph=-1,titre=null,trop=0,tropT='',t0=performance.now(),tic=0;const courbe=[0];
  // les autres joueurs du salon d'abord, puis toute la bande dans un ordre qui change
  const mele=l=>{for(let i=l.length;--i>0;){const j=R.rnd()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l},reels=R.ligne?mele(R.joueurs.filter(p=>p.id!==R.moi).map(p=>({id:p.id,n:p.n,h:p.h}))):[],suite=[...reels,...mele(IDS.filter(h=>h!==R.heros)).map(h=>({n:HEROS[h].nom,h}))];
  const cible=()=>suite[k%suite.length],vieDe=i=>22+i*14+Math.max(0,i-5)*12,neuf=()=>{pv=pvm=vieDe(k);entre=.34;arrive=t;garde=0};neuf();
  const mult=()=>1+PALIERS.filter(p=>combo>=p).length,phase=()=>PHASES[Math.min(2,t/10|0)];
  // garde : 0 rien, 1 il se prépare, 2 bouclier levé (cadence fixe, plus serrée avec les derniers)
  const enGarde=()=>{if(k<2||entre>0||ko>0||fur>0||t>DUREE-1)return 0;const p=k<4?3.6:2.8,a=t-arrive-1.3;if(a<0)return 0;const q=a%p;return q<.42?1:q<1.22?2:0};
  // rival : ta meilleure partie, un ordinateur, ou le meilleur des autres joueurs
  const niv=R.opt.d??0,fantome=!niv&&Array.isArray(memo.courbe)&&memo.courbe.length>5&&memo.courbe.every(Number.isFinite)?memo.courbe:null,but=[3500,3500,9000,17000][niv]*(.92+R.rnd()*.16);
  const rival=()=>{if(R.ligne){let m=null;for(const p of reels){const s=+R.etat(p.id).sc||0;if(!m||s>m.s)m={n:p.n,s}}return m}
   if(fantome){const i=Math.min(fantome.length-1,t|0),b=fantome[Math.min(fantome.length-1,i+1)];return{n:'Ton record',s:Math.floor(fantome[i]+(b-fantome[i])*Math.min(1,t-i))}}const u=Math.min(1,t/DUREE);return{n:HEROS[suite[0].h].nom,s:Math.floor(but*(.4*u+.6*u*u))}};
  const gagne=v=>{pts+=Math.round(v*(fur>0?2:1)*phase().f);R.score(pts)};
  const dit=(s,c,d=1.1)=>{titre={s,c,t:d,m:d}};
  const abat=()=>{Bruit('gros',1);Bruit('fer',.6);gagne(150*(k+1));flotte('K.O. +'+nombre(150*(k+1)*(fur>0?2:1)*phase().f),210,228,'#ff5a4a',42);F.arret(.13);F.secoue(13);F.eclair('#fff',.14);F.jet(210+dx,330,26,['#ffd21f','#fff','#ff8a1c'],{v:420,t:.8,s:12,k:'etoile'});F.anneau(210+dx,330,'#ffd21f',190,.45,18);Manette.vibre(160,.9);ko=.5;etat={h:cible().h,s:dx>=0?1:-1};fureur=Math.min(100,fureur+12)};
  const tape=()=>{if(fini||R.spect)return;const ms=t*1000+Math.min(50,performance.now()-t0),r=juge.ok(ms);if(r){trop=.7;tropT=r===1?'16 COUPS PAR SECONDE MAXI':'TROP RÉGULIER';return}
   sw=.13;cote=-cote;n++;Bruit(['epee','lame'][n&1],.32,.95+Math.random()*.15,30);
   const G=enGarde();if(G===2){choc=.3;Bruit('fer',.7,1.2,60);if(combo>5)flotte('BLOQUÉ',210,250,'#7fbcff',32);combo=combo>>1;lache=.75;F.jet(210,300,7,['#bfe0ff','#fff'],{v:260,t:.3,s:6});F.secoue(5);return}
   combo++;lache=.75;if(combo>cmax)cmax=combo;if(PALIERS.includes(combo)){Bruit('cloche',.45,1+PALIERS.indexOf(combo)*.12);flotte('POINTS x'+mult(),210,196,'#ffd21f',38);F.anneau(210,330,'#ffd21f',150,.4,10)}
   let q=0;const c=CERCLE[ic];if(c!==undefined&&!juste&&!G){const d=ms/1000-c;if(d>-.22&&d<.11){q=Math.abs(d)<.045?2:Math.abs(d)<.095?1:0;juste={q,t:.4,tot:d<0};if(!q)flotte(d<0?'TROP TÔT':'TROP TARD',210,452,'#c5d3e6',20)}}
   const f=fur>0?2:1,deg=[1,5,8][q]*f;coup=q?.12:.07;rec=Math.min(1,rec+(q?.8:.3));dx=clamp(dx+(Math.random()-.5)*(q?34:16),-34,34);rot=(Math.random()-.5)*(q?.34:.16);
   if(q){critiques++;if(q>1)parfaits++;crit=.12;gagne([0,60,120][q]*mult());fureur+=q>1?16:10;Bruit('coup3',.8);Bruit('jeton',.5,q>1?1.35:1.1);F.arret(q>1?.055:.035);F.secoue(q>1?9:6);F.eclair('#ffe98a',.1);F.anneau(210,330,q>1?'#ffd21f':'#7dff9a',130,.35,14);F.jet(210+dx,325,q>1?18:11,['#ffd21f','#fff','#fff3b0'],{v:360,t:.6,s:11,k:'etoile'});flotte((q>1?'PARFAIT +':'CRITIQUE +')+nombre([0,60,120][q]*mult()*f*phase().f),210,236,q>1?'#ffd21f':'#7dff9a',q>1?40:34);Manette.vibre(70,.6)}
   else{gagne(10*mult());fureur+=1;Bruit(['coup1','coup2','coup3'][Math.random()*3|0],.5,.9+Math.random()*.25,30);F.jet(210+dx+(Math.random()-.5)*60,320+(Math.random()-.5)*110,4,fur>0?['#ff7a1c','#ffd21f','#fff']:['#ffd21f','#fff','#ff8a5e'],{v:240,t:.45,s:8,mont:90});if(n%2)flotte('+'+Math.round(10*mult()*f*phase().f),210+dx+(Math.random()-.5)*170,260+(Math.random()-.5)*120,'#fff',18+mult()*2)}
   if(ko<=0&&entre<=0){pv-=deg;if(pv<=0)abat()}
   if(fureur>=100&&fur<=0){fureur=100;fur=4;nbf++;dit('FUREUR : POINTS x2','#ff7a1c',1.3);Bruit('boum',.45,1.2);Bruit('souffle',.7);F.eclair('#ff7a1c',.25);F.secoue(10);F.anneau(210,330,'#ff7a1c',230,.5,20)}};
  return{pad:{0:'Space',1:'Enter',2:'Pad2',3:'Pad3',4:'Pad4',5:'Pad5'},vue:()=>({t,pts,n,k,pv,combo,fureur,fur,garde:enGarde(),cercle:CERCLE[ic],juste,DUREE,mult:mult()}),bas:tape,touche(c){if(/^(Space|Enter|Pad\d)$/.test(c))tape()},
   maj(dt){t0=performance.now();t+=dt;const d=F.maj(dt);sw=Math.max(0,sw-d);coup=Math.max(0,coup-d);crit=Math.max(0,crit-d);choc=Math.max(0,choc-d);trop=Math.max(0,trop-dt);rec*=Math.pow(.004,d);dx*=Math.pow(.05,d);rot*=Math.pow(.02,d);if(titre&&(titre.t-=dt)<=0)titre=null;
    if(ko>0&&(ko-=d)<=0){ko=0;k++;neuf();Bruit('souffle',.45,.8)}else if(entre>0&&(entre-=d)<=0){entre=0;Bruit('gros',.4,1.5);F.secoue(5);F.jet(210,506,12,['#f3e2bd','#d9c08d'],{v:220,t:.45,s:9,k:'rond',g:200,mont:40})}
    if(!fini){if((lache-=dt)<=0&&combo){if(combo>=15)flotte('COMBO PERDU',210,430,'#c5d3e6',22);combo=0}
     if(fur>0){fur-=dt;fureur=Math.max(0,fur/4*100);if(Math.random()<dt*34)F.jet(40+Math.random()*340,640,1,['#ff7a1c','#ffd21f','#ff4a2a'],{v:120,g:-420,t:.9,s:15,k:'rond',mont:140});if(fur<=0){fur=0;fureur=0}}
     const p=Math.min(2,t/10|0);if(p!==ph&&t<DUREE){ph=p;dit(PHASES[p].n,PHASES[p].c,1.2);if(p){Bruit('cloche',.7,1+p*.15);F.eclair(PHASES[p].c,.2)}}
     const g0=enGarde();if(g0!==garde){garde=g0;if(g0===1)Bruit('lame',.5,.7);if(g0===2)Bruit('fer',.4,.8)}
     while(ic<CERCLE.length&&t>CERCLE[ic]+.11){ic++;juste=null}if(juste)juste.t-=dt;
     if(!R.ligne&&(t|0)>=courbe.length)courbe.push(pts);
     const s=Math.ceil(DUREE-t);if(s<cd){cd=s;if(s<=5&&s>0)Bruit('bois',.6,1+(5-s)*.06)}
     if(t>=DUREE){fini=.01;Bruit('cloche',.9);F.confettis(210,250,40)}}
    else if((fini+=dt)>1.15){const r=rival(),v=k+(k>1?' adversaires battus, ':' adversaire battu, ')+critiques+(critiques>1?' coups critiques':' coup critique')+', combo max '+cmax+', '+(n/DUREE).toFixed(1).replace('.',',')+' coups par seconde.';fini=.5;
     if(!R.ligne&&R.mem&&pts>(+memo.max||0)){memo.max=pts;courbe.push(pts);memo.courbe=courbe;R.sauve&&R.sauve()}
     R.fin(pts,R.ligne?v:(!r||niv===0&&!fantome?'':pts>r.s?'Tu gagnes ! ':fantome?'Ton record tient encore. ':r.n+' gagne avec '+nombre(r.s)+'. ')+v)}},
   dessine(g,v){g.save();F.avant(g);fond(g,v,'#7a78c8','#ffcf8a');const chaud=fur>0?Math.min(1,fur*2):0;
    if(chaud||ph===2){g.globalAlpha=chaud*.34+(ph===2?.1:0);const q=g.createLinearGradient(0,v.y0,0,v.y1);q.addColorStop(0,'#5a0f1e');q.addColorStop(1,'#ff5a1c');g.fillStyle=q;g.fillRect(v.x0-20,v.y0-20,v.x1-v.x0+40,v.y1-v.y0+40);g.globalAlpha=1}
    if(chaud){g.save();g.globalAlpha=.13*chaud;g.fillStyle='#ffd21f';g.translate(210,330);g.rotate(t*.5);for(let i=0;i<10;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,900,i*PI/5,i*PI/5+.3);g.fill()}g.restore()}
    const c=cible(),a=avatar(c.h),G=enGarde(),sc=.92*(1-rec*.1),x=210+dx,py=506-rec*16;
    if(ko>0){const o=avatar(etat.h),u=1-ko/.5;if(o){g.save();g.translate(210+etat.s*u*u*300,506-Math.sin(u*PI)*170);g.rotate(etat.s*u*6);g.scale(.92*(1-u*.5),.92*(1-u*.5));g.globalAlpha=1-u*u;g.drawImage(u<.15?o.b:o.r,-11*U,-36*U);g.restore()}}
    else if(a){const e=entre>0?entre/.34:0;ombreSol(g,x,509,96*(1-e*.6));g.save();g.translate(x,py-e*e*430+(G===1?Math.sin(t*60)*2:0));g.rotate(rot);g.scale(sc*(1+e*.05),sc*(1-e*.05)*(1+Math.sin(t*5)*.008));g.drawImage(crit>0?a.b:coup>0?a.r:a.n,-11*U,-36*U);g.restore();if(G)bouclier(g,x+4,350,G===1?.35+.55*((t-arrive-1.3)%(k<4?3.6:2.8))/.42:.95,choc)}
    // cercle du rythme
    const cc=CERCLE[ic];if(!fini&&cc!==undefined&&!G){const u=cc-t,av=ph===2?.62:.8;if(u<av&&u>-.11&&!juste){const r=62+Math.max(0,u)/av*150,pr=Math.abs(u)<.095;g.globalAlpha=Math.min(1,(av-u)*7);for(const[co,l]of[['#120d1f',13],[pr?'#ffd21f':'#fff',7]]){g.strokeStyle=co;g.lineWidth=l;g.beginPath();g.arc(210,330,r,0,T2);g.stroke()}g.strokeStyle=pr?'#fff':'#ffd21f';g.setLineDash([16,10]);g.lineWidth=5;g.beginPath();g.arc(210,330,62,t*2,t*2+T2);g.stroke();g.setLineDash([]);g.globalAlpha=1}
     else if(juste&&juste.t>0&&!juste.q){g.globalAlpha=juste.t*1.6;g.strokeStyle='#8b98ab';g.lineWidth=5;g.beginPath();for(let i=0;i<5;i++){const r=70+(.4-juste.t)*90;g.moveTo(210+Math.cos(i*1.26)*r,330+Math.sin(i*1.26)*r);g.arc(210,330,r,i*1.26,i*1.26+.7)}g.stroke();g.globalAlpha=1}}
    F.dessine(g);
    // épée au premier plan
    const u=sw>0?Math.sin((1-sw/.13)*PI):0;if(u>.15){g.save();g.globalAlpha=u*.55;g.strokeStyle=chaud?'#ff9d2a':'#fff';g.lineWidth=28*u;g.lineCap='round';g.beginPath();cote>0?g.arc(250,430,170,-2.6,-.7):g.arc(170,430,170,-2.4,-.5);g.stroke();g.restore()}
    g.save();g.translate(388-u*120,668+Math.sin(t*3)*4-u*50);g.rotate(-.42-u*1.05);if(chaud){g.save();g.globalAlpha=.45+Math.sin(t*22)*.15;g.globalCompositeOperation='lighter';g.drawImage(epee(),-26,-310,338,338);g.restore()}g.drawImage(epee(),-18,-300,320,320);g.restore();g.restore();
    // vie de l'adversaire
    if(ko<=0){const l=230,x0=210-l/2,y=v.y0<-40?74:106,q=clamp(pv/pvm,0,1);txt(g,c.n,x0,y-18,21,'#fff','left');txt(g,'N° '+(k+1),x0+l,y-17,17,'#ffd21f','right');g.fillStyle='#120d1f';g.beginPath();g.roundRect(x0-4,y-4,l+8,22,8);g.fill();g.fillStyle='#4a2a33';g.fillRect(x0,y,l,14);g.fillStyle=q<.3?'#ff8a1c':'#ff3b30';g.fillRect(x0,y,l*q,14);g.fillStyle='#ffffff48';g.fillRect(x0,y,l*q,5);g.fillStyle='#120d1f';for(let i=1;i<Math.min(20,pvm/10);i++)g.fillRect(x0+l*i*10/pvm-1,y,2,14)}
    if(G===2)txt(g,'STOP !',210,478,44,'#7fbcff');else if(G===1)txt(g,'IL SE PROTÈGE…',210,478,28,'#cfe3ff');
    dessFlot(g);if(titre){const w=titre.m-titre.t,e=Math.min(1,w*8);g.globalAlpha=Math.min(1,titre.t*4);txt(g,titre.s,210,180,Math.min(44,640/titre.s.length)*(1.5-.5*e),titre.c);g.globalAlpha=1}
    if(t<4.2&&!fini){g.globalAlpha=Math.min(1,(4.2-t)*2);txt(g,'Spamme pour garder le combo',210,545,21);txt(g,'Cercle fermé = coup critique',210,573,21,'#ffd21f');g.globalAlpha=1}
    // combo, fureur, rival
    const gx=v.x0+18;F.points(g,pts,gx,v.y0+38,42,'#ffd21f','left');if(combo>4){txt(g,'x'+mult(),gx,v.y0+92,40+mult()*3,['#fff','#7dff9a','#ffd21f','#ff9d2a','#ff5a4a'][mult()-1],'left');txt(g,'COMBO '+combo,gx,v.y0+124,18,'#fff','left');g.fillStyle='#120d1f';g.fillRect(gx-2,v.y0+137,88,9);g.fillStyle='#ffd21f';g.fillRect(gx,v.y0+139,84*clamp(lache/.75,0,1),5)}
    const re=Math.max(0,Math.ceil(DUREE-t));txt(g,String(re),210,v.y0+36,re<=5&&!fini?50+Math.sin(t*12)*5:46,re<=5?'#ff5a4a':'#fff');if(trop>0)txt(g,tropT,210,400,24,'#ff8f7a');
    const y=v.y1-62;g.fillStyle='#120d1f';g.beginPath();g.roundRect(18,y-13,300,26,9);g.fill();g.fillStyle='#3a2233';g.fillRect(23,y-8,290,16);if(fureur>0){const q=g.createLinearGradient(23,0,313,0);q.addColorStop(0,'#ff3b30');q.addColorStop(1,'#ffd21f');g.fillStyle=q;g.fillRect(23,y-8,290*Math.min(1,fureur/100),16);g.fillStyle='#ffffff50';g.fillRect(23,y-8,290*Math.min(1,fureur/100),5)}txt(g,fur>0?'FUREUR x2 !':'FUREUR',168,y+1,16,'#fff');
    const r=rival();if(r){const ec=pts-r.s;txt(g,ec>=0?'Devant '+r.n+' : +'+nombre(ec):r.n+' est devant : '+nombre(-ec),20,v.y1-26,18,ec>=0?'#7dff9a':'#ff9d8a','left')}else record(g,20,v.y1-26,18,'left');
    F.ecran(g,v);if(fini){txt(g,'STOP !',210,300,84,'#ffd21f')}}}}};
window.AVATAR=avatar;
}
