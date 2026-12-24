// Duel d'épée : celui qui tape le plus vite gagne. Avatars, épée et textures en blocs dessinés ici.
{
const PI=Math.PI,DUREE=15,clamp=(v,a,b)=>v<a?a:v>b?b:v;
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
 return av[h]={n:c,r:ro}}
// épée en pixels, avec son épaisseur
let ep=null;function epee(){if(ep)return ep;const M={},m=(x,y,c)=>{M[x+','+y]=c};for(let i=0;i<11;i++){const x=6+i,y=11-i;m(x,y,i%4===1?'#ffffff':'#ffe27a');m(x-1,y,'#fff6c9');m(x,y+1,'#f0a21c');if(i<10)m(x+1,y+1,'#b4600c')}m(17,0,'#fff6c9');m(18,0,'#f0a21c');
 for(const[x,y]of[[2,8],[3,9],[4,10],[5,11],[6,12],[7,13],[8,14],[9,15]])m(x,y,'#7d1f2c'),m(x+1,y,'#c93a45');for(let i=0;i<5;i++){m(4-i+1,13+i-1,'#8a552b');m(4-i+1,14+i-1,'#5b3417')}m(0,17,'#ffd21f');m(1,17,'#f0a21c');m(0,18,'#b4600c');
 const u=12,c=document.createElement('canvas');c.width=21*u;c.height=21*u;const g=c.getContext('2d');for(let e=14;e>=0;e--)for(const k in M){const[x,y]=k.split(',').map(Number);g.fillStyle=e?ton(M[k],-.55):M[k];g.fillRect(x*u+e+4,y*u+e*.4+4,u+.5,u+.5)}return ep=c}
const coeur=['0110110','1221331','1222331','1222221','0122210','0012100','0001000'];
function vie(g,x,y,u,plein){for(let j=0;j<7;j++)for(let i=0;i<7;i++){const c=coeur[j][i];if(c==='0')continue;g.fillStyle=c==='1'?'#2a0610':plein===0||plein===.5&&i>3?'#4a2a33':c==='3'?'#ffb0a8':'#ff2d2d';g.fillRect(x+i*u,y+j*u,u+.4,u+.4)}}
JEUX.duel={nom:"Duel d'épée",genre:'Spam de clics',fond:'#5b9e3a',desc:"Un concours de vitesse : tape sur ton adversaire à l'épée le plus de fois possible en 15 secondes. Celui qui spamme le plus gagne.",cmd:'Tape partout sur l\'écran, avec plusieurs doigts si tu veux. PC : clic ou espace.',court:'SPAMME !',musique:'combat',volume:.2,curseur:'crosshair',
 opts:[{cle:'d',nom:'Adversaire',choix:['Facile','Normal','Dur'],def:0,ligne:1,seul:1}],
 vignette(g,w,h){const a=avatar('mitzer');g.imageSmoothingEnabled=true;if(a)g.drawImage(a.n,95,52,24*7.1,37*7.1);const e=epee();g.save();g.translate(415,330);g.rotate(-1.15);g.drawImage(e,-20,-235,250,250);g.restore()},
 cree(R){let t=0,n=0,cd=99,coups=[],jet=12,xs=[],sw=0,cote=1,coup=0,rec=0,dx=0,rot=0,vies=20,ko=0,nbko=0,sec=0,fini=0,riv=0,rv=0,der=0;
  const autres=R.ligne?R.joueurs.filter(p=>p.id!==R.moi).map(p=>({id:p.id,n:p.n,h:p.h})):IDS.filter(h=>h!==R.heros).map(h=>({n:HEROS[h].nom,h}));for(let i=autres.length;--i>0;){const j=R.rnd()*(i+1)|0;[autres[i],autres[j]]=[autres[j],autres[i]]}
  const cible=()=>autres[nbko%Math.max(1,autres.length)]||{n:HEROS.joker.nom,h:'joker'};const premier=cible();
  const rival=()=>{if(!R.ligne)return{n:premier.n,s:Math.floor(riv)};let m=null;for(const p of autres){const s=+R.etat(p.id).sc||0;if(!m||s>m.s)m={n:p.n,s}}return m};
  const tape=(x=210,y=300)=>{if(fini||R.spect||jet<1)return;jet--;n++;coups.push(t);sw=.15;cote=-cote;R.score(n);Bruit(['epee','lame'][n&1],.4,.95+Math.random()*.15,30);if(ko>0)return;coup=.07;rec=Math.min(1,rec+.35);dx=clamp(dx+(Math.random()-.5)*16,-30,30);rot=(Math.random()-.5)*.16;vies--;sec=Math.max(sec,.12);
   Bruit(['coup1','coup2','coup3'][Math.random()*3|0],.65,.9+Math.random()*.25,30);for(let i=0;i<5&&xs.length<120;i++){const a=Math.random()*PI*2,v=90+Math.random()*240;xs.push({x:210+dx+(Math.random()-.5)*60,y:320+(Math.random()-.5)*110,vx:Math.cos(a)*v,vy:Math.sin(a)*v-140,t:.55,s:5+Math.random()*7,c:['#ff3b30','#ffd21f','#ffffff','#b3121d'][Math.random()*4|0]})}
   flotte('+1',210+dx+(Math.random()-.5)*150,250+(Math.random()-.5)*110,'#fff',24+Math.random()*12);if(n%25===0)flotte(n+' COUPS !',210,190,'#ffd21f',40);
   if(vies<=0){ko=.55;vies=20;Bruit('gros',1);Bruit('fer',.5);sec=.3;flotte('K.O. !',210,235,'#ff5a4a',50)}};
  return{vue:()=>({n,t}),bas:tape,touche(c){if(c==='Space'||c==='Enter')tape()},
   maj(dt){t+=dt;jet=Math.min(12,jet+dt*28);sw=Math.max(0,sw-dt);coup=Math.max(0,coup-dt);sec=Math.max(0,sec-dt);rec*=Math.pow(.004,dt);dx*=Math.pow(.05,dt);rot*=Math.pow(.02,dt);if(ko>0&&(ko-=dt)<=0){ko=0;nbko++}while(coups.length&&coups[0]<t-1)coups.shift();
    if(!R.ligne&&!fini){rv-=dt;if(rv<=0){rv=.35;der=[4.2,6.6,9.5][R.opt.d??0]*(.75+R.rnd()*.5)}riv+=der*dt}
    for(let i=xs.length;i--;){const p=xs[i];p.t-=dt;p.vy+=700*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.t<=0)xs.splice(i,1)}
    const s=Math.ceil(DUREE-t);if(!fini&&s<cd){cd=s;if(s<=3&&s>0)Bruit('bois',.7)}
    if(!fini&&t>=DUREE){fini=.01;Bruit('cloche',.8)}if(fini&&(fini+=dt)>1){const r=rival(),v=(n/DUREE).toFixed(1).replace('.',',')+' coups par seconde.';R.fin(n,R.ligne?v:(n>r.s?'Tu gagnes ! ':n===r.s?'Égalité ! ':r.n+' gagne avec '+r.s+'. ')+v)}},
   dessine(g,v){g.save();if(sec)g.translate((Math.random()-.5)*sec*40,(Math.random()-.5)*sec*40);fond(g,v,'#7a78c8','#ffcf8a');
    const c=cible(),a=avatar(c.h),sc=.92*(1-rec*.1),x=210+dx,py=506-rec*16;ombreSol(g,x,509,96);
    if(a){g.save();const k=ko>0?1-ko/.55:0;g.translate(x+k*k*260,py-Math.sin(k*PI)*150);g.rotate(rot+k*5);g.scale(sc*(1-k*.45),sc*(1-k*.45)*(1+Math.sin(t*5)*.008));g.globalAlpha=1-k*k;g.drawImage(coup>0||ko>0?a.r:a.n,-11*U,-36*U);g.restore()}
    if(!ko){for(let i=0;i<10;i++)vie(g,210+dx-95+i*19,82,2.5,vies>=i*2+2?1:vies===i*2+1?.5:0);txt(g,c.n,210+dx,66,22)}
    for(const p of xs){g.globalAlpha=Math.min(1,p.t*4);g.fillStyle='#00000060';g.fillRect(p.x-p.s/2+2,p.y-p.s/2+2,p.s,p.s);g.fillStyle=p.c;g.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}g.globalAlpha=1;
    // épée au premier plan
    const u=sw>0?Math.sin((1-sw/.15)*PI):0;if(u>.15){g.save();g.globalAlpha=u*.5;g.strokeStyle='#fff';g.lineWidth=26*u;g.lineCap='round';g.beginPath();cote>0?g.arc(250,430,170,-2.6,-.7):g.arc(170,430,170,-2.4,-.5);g.stroke();g.restore()}
    g.save();g.translate(388-u*120,668+Math.sin(t*3)*4-u*50);g.rotate(-.42-u*1.05);g.drawImage(epee(),-18,-300,320,320);g.restore();g.restore();
    dessFlot(g);const r=rival(),W=210,tot=n+(r?r.s:0),q=tot?clamp(n/tot,.06,.94):.5,y=v.y1-40;
    if(r){g.fillStyle='#120d1f';g.fillRect(210-W+12,y-15,W*2-24,30);g.fillStyle='#2fae4a';g.fillRect(210-W+16,y-11,(W*2-32)*q,22);g.fillStyle='#e2362c';g.fillRect(210-W+16+(W*2-32)*q,y-11,(W*2-32)*(1-q),22);g.fillStyle='#ffffff38';g.fillRect(210-W+16,y-11,W*2-32,8);txt(g,'Toi '+n,30,y+1,20,'#fff','left');txt(g,r.n+' '+r.s,390,y+1,20,'#fff','right')}
    txt(g,String(n),v.x0+18,v.y0+42,52,'#ffd21f','left');txt(g,(t<1?coups.length:coups.length)+' / s',v.x0+20,v.y0+84,20,'#fff','left');const re=Math.max(0,Math.ceil(DUREE-t));txt(g,String(re),v.x1-18,v.y0+42,52,re<=3?'#ff5a4a':'#fff','right');
    if(fini)txt(g,'STOP !',210,300,84,'#ffd21f');else if(t<1.2&&n<4)txt(g,'SPAMME !',210,590,48,'#ffd21f')}}}};
window.AVATAR=avatar;
}
