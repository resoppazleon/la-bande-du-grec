// Jeux de table, au tour par tour. En ligne, chacun publie la liste complète des coups : la plus longue liste valide gagne.
{
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
// tour par tour partagé : valide(coup) rejoue le coup et dit s'il est bon
function partage(R,applique,qui){const L=[];const pousse=(m,moi)=>{if(!applique(m))return false;L.push(m);if(moi)R.publie({l:L.slice()});return true};
 return{L,joue:m=>pousse(m,true),relit(){if(!R.ligne)return;for(const p of R.joueurs){if(p.id===R.moi)continue;const l=R.etat(p.id).l;if(!Array.isArray(l)||l.length<=L.length||l.length>700)continue;if(L.every((m,i)=>JSON.stringify(m)===JSON.stringify(l[i])))for(let i=L.length;i<l.length;i++)if((qui&&qui(p.id,l[i])===false)||!pousse(l[i],false))break}if(!R.spect&&L.length>(R.etat(R.moi).l||[]).length)R.publie({l:L.slice()})}}}
const nomTour=(R,p)=>p.id===R.moi?'À toi de jouer':'Au tour de '+p.n;
function duel(R){let a,b,ordi=false;if(R.ligne){const j=R.graine2=R.rnd()<.5?R.joueurs:R.joueurs.slice().reverse();[a,b]=j}else{a={id:'moi',n:R.nom,h:R.heros};b={id:R.opt.adeux?'deux':'ordi',n:R.opt.adeux?'Joueur 2':'Ordinateur',h:R.heros==='wotoz'?'mitzer':'wotoz'};ordi=!R.opt.adeux;if(R.opt.adeux)a.n='Joueur 1';if(R.opt.c===1)[a,b]=[b,a]}return{j:[a,b],ordi,moi:p=>!R.spect&&(R.ligne?p.id===R.moi:p.id==='moi'||p.id==='deux')}}
function bandeaux(g,v,haut,bas,yh,yb,actif){for(const[p,y,k]of[[haut,yh,0],[bas,yb,1]]){plaque(g,actif===k?'#e0a010':'#16365f',14,y,392,44,12,4);g.save();g.beginPath();g.roundRect(18,y-22,56,64,8);g.clip();perso(g,p.h,46,y+(p.h==='wotoz'?40:88),p.h==='wotoz'?60:108);g.restore();txt(g,p.n,84,y+24,22,'#fff','left')}}
function finDuel(R,Dl,gag,t){ // gag : 0, 1 ou -1
 const g=gag<0?null:Dl.j[gag];if(R.ligne)R.fin(gag<0?.5:g.id===R.moi?1:0,t);else R.fin(0,gag<0?t:g.id==='moi'&&Dl.ordi?'Tu as gagné !':g.n+' gagne')}

// ---------- Échecs ----------
const pieces={};const piece=(g,p,x,y,s)=>{const m=g.getTransform(),e=Math.min(6,Math.max(2,Math.ceil(Math.hypot(m.a,m.b)*s/24))),k=p+e;let c=pieces[k];if(!c){c=document.createElement('canvas');c.width=c.height=60*e;const q=c.getContext('2d');q.lineJoin=q.lineCap='round';q.scale(e,e);piece0(q,p,30,30,48);relief(c,.95);pieces[k]=c}const w=60*s/48;ombreSol(g,x,y+s*.4,s*.42);g.drawImage(c,x-w/2,y-w/2,w,w)};
const piece0=(g,p,x,y,s)=>{const w=p<'a',c=w?'#fff8ea':'#3a4468',o=w?'#e3cfa6':'#232a45',k=p.toLowerCase();g.save();g.translate(x,y);g.scale(s/48,s/48);
 const socle=(l=15)=>{forme(g,c,q=>q.roundRect(-l,13,l*2,8,3),3);forme(g,o,q=>q.roundRect(-l+4,9,l*2-8,5,2),2.5)},corps=(a,b,h)=>forme(g,c,q=>{q.moveTo(-b,10);q.quadraticCurveTo(-a*.6,0,-a,h);q.lineTo(a,h);q.quadraticCurveTo(a*.6,0,b,10);q.closePath()},3);
 if(k==='p'){corps(4,10,-3);rond(g,c,0,-8,8,3);socle(12)}
 else if(k==='r'){corps(9,11,-8);forme(g,c,q=>{q.moveTo(-13,-8);q.lineTo(-13,-20);q.lineTo(-7,-20);q.lineTo(-7,-15);q.lineTo(-3,-15);q.lineTo(-3,-20);q.lineTo(3,-20);q.lineTo(3,-15);q.lineTo(7,-15);q.lineTo(7,-20);q.lineTo(13,-20);q.lineTo(13,-8);q.closePath()},3);socle()}
 else if(k==='n'){forme(g,c,q=>{q.moveTo(-11,10);q.quadraticCurveTo(-10,0,-1,-5);q.lineTo(-10,-1);q.quadraticCurveTo(-17,-1,-15,-7);q.lineTo(-6,-17);q.lineTo(-4,-23);q.lineTo(1,-18);q.quadraticCurveTo(15,-13,12,10);q.closePath()},3);rond(g,'#111',-4,-11,2.2,0);trait(g,[[6,-10],[8,-2],[8,5]],2.5,o);socle()}
 else if(k==='b'){corps(5,11,-1);forme(g,c,q=>{q.moveTo(0,-21);q.quadraticCurveTo(13,-9,6,0);q.lineTo(-6,0);q.quadraticCurveTo(-13,-9,0,-21)},3);trait(g,[[2,-14],[-2,-6]],3);rond(g,c,0,-22,3,2.5);socle()}
 else if(k==='q'){corps(8,12,-4);forme(g,c,q=>{q.moveTo(-9,-3);q.lineTo(-16,-17);q.lineTo(-7,-10);q.lineTo(0,-21);q.lineTo(7,-10);q.lineTo(16,-17);q.lineTo(9,-3);q.closePath()},3);for(const[a,b]of[[-16,-18],[0,-22],[16,-18]])rond(g,'#e2231a',a,b,3,2.5);socle(16)}
 else{corps(8,12,-3);forme(g,c,q=>{q.moveTo(-8,-2);q.quadraticCurveTo(-19,-14,-7,-15);q.quadraticCurveTo(-1,-14,0,-9);q.quadraticCurveTo(1,-14,7,-15);q.quadraticCurveTo(19,-14,8,-2);q.closePath()},3);trait(g,[[0,-24],[0,-12]],7);trait(g,[[-5,-20],[5,-20]],7);trait(g,[[0,-24],[0,-12]],3,'#ffd21f');trait(g,[[-5,-20],[5,-20]],3,'#ffd21f');socle(16)}
 g.restore()};
JEUX.echecs={nom:'Échecs',genre:'Réflexion',fond:'#2b3a67',table:true,max:2,min:2,regarde:true,adeux:true,desc:'Les vraies règles : roque, prise en passant, promotion. Contre l\'ordinateur, à deux sur le même écran, ou en ligne.',cmd:'Touche une pièce, puis la case où aller.',musique:'rapicity',volume:.15,
 opts:[{cle:'d',nom:'Ordinateur',choix:['Facile','Normal','Dur'],def:0,ligne:1,seul:1},{cle:'c',nom:'Tu joues',choix:['Blancs','Noirs'],ligne:1,seul:1}],
 vignette(g,w,h){for(let i=0;i<9;i++)for(let j=0;j<3;j++){g.fillStyle=(i+j)%2?'#8fa6d8':'#e8eefb';g.fillRect(i*56-20,150+j*56,56,56)}piece(g,'q',330,140,150);piece(g,'n',225,190,130);piece(g,'k',100,150,150)},
 cree(R){const A=duel(R),C=48,X0=18,Y0=128;let s=Echecs.debut(),sel=null,leg=Echecs.coups(s),dern=null,fini=null,promo=null,anim=null,pense=null,ouvrier=null,nb=0,pris=[];
  const inv=()=>{const m=A.j.findIndex(p=>p.id===R.moi);return !R.opt.adeux&&m===1};
  const K=Object.fromEntries(A.j.map((p,i)=>[p.id,i]));
  const app=m=>{if(fini||!Array.isArray(m))return false;const c=leg.find(l=>l[0]===m[0]&&l[1]===m[1]&&(l[2]||'')===(m[2]||''));if(!c)return false;const q=s.b[c[1]];Bruit(q==='.'?'bois':'marteau',.8);anim={a:c[0],v:c[1],t:0};s=Echecs.avance(s,c);leg=Echecs.coups(s);dern=c;sel=null;promo=null;if(q!=='.')pris.push(q);fini=Echecs.fin(s);if(fini)setTimeout(()=>finDuel(R,A,fini.g<0?-1:fini.g?0:1,fini.t),600);return true};
  const T=partage(R,app,(id,m)=>K[id]===undefined||true);const tour=()=>A.j[s.t?0:1];
  const ordi=()=>{if(!A.ordi||fini||pense||tour().id!=='ordi')return;pense=true;const n=++nb,niv=R.opt.d??0,fait=m=>{if(n===nb&&pense){pense=null;m&&T.joue(m)}};try{if(!ouvrier){ouvrier=new Worker('js/echecs-moteur.js')}ouvrier.onmessage=e=>e.data.n===n&&fait(e.data.m);ouvrier.onerror=()=>setTimeout(()=>fait(Echecs.pense(s,niv)),50);const z={...s};setTimeout(()=>ouvrier&&ouvrier.postMessage({n,s:z,niv}),450)}catch(e){setTimeout(()=>fait(Echecs.pense(s,niv)),400)}};
  const pos=c=>{const x=c&7,y=c>>3;return inv()?[7-x,7-y]:[x,y]};
  return{stop(){nb++;ouvrier&&ouvrier.terminate();ouvrier=null},pairs:()=>T.relit(),parti(id){if(!fini&&K[id]!==undefined&&!R.spect){fini={g:-1,t:''};finDuel(R,A,1-K[id],'Ton adversaire est parti')}},
   maj(dt){if(anim&&(anim.t+=dt*5)>=1)anim=null;ordi();if(R.ligne&&!fini)for(const p of A.j)if(R.etat(p.id).parti){this.parti(p.id)}},
   bas(x,y){if(fini)return;if(promo){const i=Math.floor((x-90)/60);if(y>280&&y<350&&i>=0&&i<4)T.joue([promo[0],promo[1],'qrbn'[i]]);else promo=null;return}
    let a=Math.floor((x-X0)/C),b=Math.floor((y-Y0)/C);if(a<0||b<0||a>7||b>7||!A.moi(tour()))return;if(inv()){a=7-a;b=7-b}const c=b*8+a,p=s.b[c],mien=p!=='.'&&(p<'a')===!!s.t;if(sel!==null){const m=leg.filter(l=>l[0]===sel&&l[1]===c);if(m.length>1){promo=[sel,c];return}if(m.length){T.joue(m[0]);return}}sel=mien?c:null},
   dessine(g,v){fond(g,v,'#1b2547','#34467c');const iv=inv()?0:1,act=s.t?0:1;bandeaux(g,v,A.j[iv],A.j[1-iv],62,532,fini?-1:act===iv?0:1);plaque(g,'#5b3216',X0-11,Y0-11,C*8+22,C*8+22,10,5);
    const ech=!fini||fini.g>=0?Echecs.echec(s):false,r=Echecs.roi(s.b,s.t);for(let c=0;c<64;c++){const[x,y]=pos(c),cl=((c&7)+(c>>3))%2;g.fillStyle=cl?'#8a5a34':'#ecd3a6';if(dern&&(dern[0]===c||dern[1]===c))g.fillStyle=cl?'#c9a227':'#ffe07a';if(c===sel)g.fillStyle='#8fe07a';if(ech&&c===r)g.fillStyle='#ff6a5a';g.fillRect(X0+x*C,Y0+y*C,C+.4,C+.4)}
    if(sel!==null)for(const m of leg)if(m[0]===sel){const[x,y]=pos(m[1]),q=s.b[m[1]]!=='.';g.fillStyle='#1f9e3a';g.strokeStyle='#1f9e3a';g.lineWidth=5;g.beginPath();g.arc(X0+x*C+24,Y0+y*C+24,q?20:7,0,T2);q?g.stroke():g.fill()}
    let av=null;for(let c=0;c<64;c++){const p=s.b[c];if(p==='.')continue;const[x,y]=pos(c);if(anim&&c===anim.v){av=[p,x,y];continue}piece(g,p,X0+x*C+24,Y0+y*C+24,46)}
    if(av){const o=pos(anim.a),u=anim.t*(2-anim.t);piece(g,av[0],X0+24+(o[0]+(av[1]-o[0])*u)*C,Y0+24+(o[1]+(av[2]-o[1])*u)*C,48)}
    pris.forEach((p,i)=>{const haut=(p<'a')===(iv===1);const l=pris.filter(q=>(q<'a')===(p<'a')),k=pris.slice(0,i).filter(q=>(q<'a')===(p<'a')).length;piece(g,p,396-k*Math.min(17,200/l.length),(haut?62:532)+22,24)});
    txt(g,fini?fini.t:(ech?'Échec ! ':'')+(R.spect?'Au tour de '+tour().n:tour().id==='ordi'?"L'ordinateur réfléchit…":R.opt.adeux?'Au tour de '+tour().n:nomTour(R,tour())),210,603,22,'#ffd21f');
    if(promo){g.fillStyle='#0b1626b0';g.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);txt(g,'Transforme ton pion',210,250,26);for(let i=0;i<4;i++){forme(g,'#8fa6d8',q=>q.roundRect(93+i*60,285,54,60,10),4);piece(g,s.t?'QRBN'[i]:'qrbn'[i],120+i*60,316,48)}}}}}};

// ---------- Puissance 4 ----------
JEUX.puissance4={nom:'Kebab 4',genre:'Réflexion',fond:'#1d5fc4',table:true,max:2,min:2,regarde:true,adeux:true,desc:'Aligne quatre pions avant l\'autre : en ligne, en colonne ou en diagonale.',cmd:'Touche la colonne où lâcher ton pion.',musique:'rapicity',volume:.15,
 opts:[{cle:'d',nom:'Ordinateur',choix:['Facile','Normal','Dur'],def:0,ligne:1,seul:1}],
 vignette(g,w,h){forme(g,'#123f8c',q=>q.roundRect(110,70,350,260,20),7);for(let i=0;i<5;i++)for(let j=0;j<3;j++){const k=[[0,0,1,0,2],[0,1,2,1,2],[1,2,1,2,1]][j][i];rond(g,['#0b2440','#e2231a','#ffcf12'][k],150+i*66,112+j*66,26,5)}perso(g,'resop',70,292,190)},
 cree(R){const A=duel(R),b=Array(42).fill(0);let t=0,gagne=null,fini=false,chute=null,pense=0,survol=3;
  const LG=[];for(let y=0;y<6;y++)for(let x=0;x<7;x++)for(const[a,c]of[[1,0],[0,1],[1,1],[1,-1]]){const l=[0,1,2,3].map(k=>[x+a*k,y+c*k]);if(l.every(p=>p[0]>=0&&p[0]<7&&p[1]>=0&&p[1]<6))LG.push(l.map(p=>p[1]*7+p[0]))}
  const bas=(B,c)=>{for(let y=5;y>=0;y--)if(!B[y*7+c])return y*7+c;return-1},gag=B=>LG.find(l=>B[l[0]]&&l.every(i=>B[i]===B[l[0]]));
  const app=c=>{if(fini||!Number.isInteger(c)||c<0||c>6)return false;const i=bas(b,c);if(i<0)return false;b[i]=t+1;chute={i,y:-1,v:0};gagne=gag(b);if(gagne||b.every(x=>x)){fini=true;const q=gagne?t:-1;setTimeout(()=>finDuel(R,A,q,gagne?'Quatre alignés !':'Match nul'),900)}else t=1-t;return true};
  const T=partage(R,app);
  const val=(B,m)=>{let s=0;for(const l of LG){let a=0,d=0;for(const i of l)B[i]===m?a++:B[i]&&d++;if(a&&d)continue;s+=[0,1,8,40,1e5][a]-[0,1,9,50,1e5][d]}for(let y=0;y<6;y++)if(B[y*7+3]===m)s+=4;return s};
  const OR=[3,2,4,1,5,0,6],mm=(B,p,m,a,z)=>{if(gag(B))return-1e5-p;if(!p)return val(B,m);let best=-1e9,j=false;for(const c of OR){const i=bas(B,c);if(i<0)continue;j=true;B[i]=m;const s=-mm(B,p-1,3-m,-z,-a);B[i]=0;if(s>best)best=s;if(s>a)a=s;if(a>=z)break}return j?best:0};
  const ia=()=>{const m=t+1,pr=[1,3,6][R.opt.d??0];let l=[];for(const c of OR){const i=bas(b,c);if(i<0)continue;b[i]=m;l.push([-mm(b,pr,3-m,-1e9,1e9)+Math.random()*[30,8,1][R.opt.d??0],c]);b[i]=0}l.sort((a,z)=>z[0]-a[0]);return l[0][1]};
  const K=Object.fromEntries(A.j.map((p,i)=>[p.id,i])),C=54,X0=21,Y0=172;
  return{pairs:()=>T.relit(),parti(id){if(!fini&&K[id]!==undefined&&!R.spect){fini=true;finDuel(R,A,1-K[id],'Ton adversaire est parti')}},
   maj(dt){if(chute){chute.v+=60*dt;chute.y+=chute.v*dt;const y=chute.i/7|0;if(chute.y>=y){if(chute.v>6){Bruit('jeton',Math.min(1,chute.v/14));chute.y=y;chute.v*=-.3}else chute=null}}if(A.ordi&&!fini&&!chute&&A.j[t].id==='ordi'){pense+=dt;if(pense>.6){pense=0;T.joue(ia())}}if(R.ligne&&!fini)for(const p of A.j)if(R.etat(p.id).parti)this.parti(p.id)},
   glisse(x){survol=clamp((x-X0)/C|0,0,6)},bas(x,y){survol=clamp((x-X0)/C|0,0,6);if(!fini&&!chute&&A.moi(A.j[t])&&x>X0-10&&x<X0+C*7+10&&y>110)T.joue(survol)},
   dessine(g,v){fond(g,v,'#0f2f66','#2b6fd0');bandeaux(g,v,A.j[1],A.j[0],62,532,fini?-1:t?0:1);const col=['#e2231a','#ffcf12'];bille(g,col[1],380,84,16);bille(g,col[0],380,554,16);
    if(!fini&&!chute&&A.moi(A.j[t])){g.globalAlpha=.8;bille(g,col[t],X0+survol*C+27,Y0-30,24);g.globalAlpha=1}
    plaque(g,'#2264dd',X0-8,Y0-8,C*7+16,C*6+20,16,9);for(let i=0;i<42;i++){const x=X0+i%7*C+27,y=Y0+(i/7|0)*C+27;rond(g,'#0a1c3a',x,y,23,3);g.strokeStyle='#ffffff30';g.lineWidth=2;g.beginPath();g.arc(x,y,24.5,.4,2.7);g.stroke()}
    for(let i=0;i<42;i++)if(b[i]){const c=chute&&chute.i===i,x=X0+i%7*C+27,y=Y0+(c?chute.y:i/7|0)*C+27,w=gagne&&!chute&&gagne.includes(i);bille(g,col[b[i]-1],x,y,23.5);if(w){g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(x,y,18+Math.sin(performance.now()/120)*3,0,T2);g.stroke()}}
    txt(g,fini?(gagne?A.j[t].n+' gagne !':'Match nul'):R.spect||R.opt.adeux||A.j[t].id==='ordi'?'Au tour de '+A.j[t].n:nomTour(R,A.j[t]),210,603,22,'#ffd21f')}}}};

// ---------- Paires ----------
JEUX.paires={nom:'Les Paires',genre:'Mémoire',fond:'#c2307a',regarde:true,desc:'Retourne deux cartes et retrouve les paires de la bande. Seul, fais le moins d\'essais possible. À plusieurs, une paire trouvée et tu rejoues.',cmd:'Touche deux cartes.',court:'Retrouve les paires',musique:'rapicity',volume:.2,
 vignette(g,w,h){[[120,170,-.2,'koro'],[230,150,.05,0],[335,175,.22,'koro']].forEach(([x,y,r,k])=>{g.save();g.translate(x,y);g.rotate(r);forme(g,k?'#fff':'#1d5fc4',q=>q.roundRect(-52,-72,104,144,14),7);if(k)perso(g,k,0,66,125);else txt(g,'?',0,4,80,'#ffd21f');g.restore()})},
 cree(R){const V=[...IDS,'grec','ballon','cadeau'],c=[...V,...V];for(let i=c.length;--i;){const j=R.rnd()*(i+1)|0;[c[i],c[j]]=[c[j],c[i]]}const vu=Array(20).fill(0),rot=Array(20).fill(0),J=R.joueurs,pts=J.map(()=>0);let t=0,ouv=[],cache=0,ess=0,fini=false,temps=0,att=0;
  const X=i=>60+i%4*100,Y=i=>128+(i/4|0)*106;
  const app=m=>{if(fini||!Number.isInteger(m))return false;if(m===-1){t=(t+1)%J.length;ouv.forEach(i=>vu[i]=0);ouv=[];cache=0;return true}if(m<0||m>19||vu[m]===2||ouv.length<2&&ouv.includes(m))return false;if(ouv.length===2){ouv.forEach(i=>vu[i]=0);ouv=[];cache=0}
   vu[m]=1;ouv.push(m);Bruit('carte');if(ouv.length===2){ess++;if(c[ouv[0]]===c[ouv[1]]){ouv.forEach(i=>vu[i]=2);pts[t]++;Bruit('bouchon');ouv=[];if(J.length>1)flotte(J[t].n+' : paire !',210,60);if(vu.every(x=>x===2)){fini=true;const k=J.findIndex(p=>p.id===R.moi);setTimeout(()=>R.fin(R.ligne?pts[k]||0:Math.max(50,Math.round(1200-ess*28-temps*3)),combien(ess,'essai','essais')),800)}}else{cache=1;t=(t+1)%J.length}}return true};
  const T=partage(R,app);
  return{vue:()=>({c,vu,ouv,cache}),pairs:()=>T.relit(),maj(dt){temps+=dt;att+=dt;if(cache>0&&(cache-=dt)<=0){ouv.forEach(i=>vu[i]=0);ouv=[]}for(let i=0;i<20;i++)rot[i]+=((vu[i]?1:0)-rot[i])*Math.min(1,dt*12);if(R.ligne&&!fini&&R.chef&&(!R.present(J[t].id)||R.etat(J[t].id).parti)&&att>1){att=0;T.joue(-1)}if(!R.ligne)R.score(0)},
   bas(x,y){if(R.spect||J[t].id!==R.moi||fini||cache>.55)return;for(let i=0;i<20;i++)if(Math.abs(x-X(i))<45&&Math.abs(y-Y(i))<50){if(ouv.length===2&&ouv.includes(i))return;T.joue(i)}},
   dessine(g,v){fond(g,v,'#6b1145','#c2307a');for(let i=0;i<20;i++){const x=X(i),y=Y(i),r=rot[i],k=Math.abs(Math.cos(r*Math.PI)),face=r>.5;g.save();g.translate(x,y);g.scale(Math.max(.03,k),1);plaque(g,face?(vu[i]===2?'#ffd95a':'#fbf4e6'):'#2a5fd0',-44,-49,88,98,12,5);if(face){const n=c[i];if(HEROS[n]){g.save();g.beginPath();g.roundRect(-41,-46,82,92,10);g.clip();perso(g,n,0,n==='wotoz'?42:112,n==='wotoz'?80:154);g.restore()}else pose(g,D[n],0,0,64)}else{g.strokeStyle='#7fb2ff';g.lineWidth=3;g.strokeRect(-33,-38,66,76);txt(g,'?',0,3,44,'#ffd21f')}g.restore()}
    dessFlot(g);if(J.length>1)J.forEach((p,i)=>{const w=392/J.length,x=14+i*w;forme(g,i===t?'#ffd21f':'#0b2440',q=>q.roundRect(x+2,14,w-4,40,9),4);txt(g,(w>90?p.n.slice(0,8)+' ':'')+pts[i],x+w/2,35,18)});else txt(g,'Essais : '+ess,210,38,30);
    if(J.length>1)txt(g,fini?'Terminé !':nomTour(R,J[t]),210,623,20,'#ffd21f')}}}};
}
