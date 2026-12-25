// Mini-jeux d'arcade. Chaque jeu : cree(R) renvoie {maj, dessine, bas, glisse, haut, touche…}. Zone de base : 420 x 640.
{
const PI=Math.PI,H=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const cache={};
window.perso=(g,id,x,y,h,dir=1,rot=0,sy=1)=>{const I=im[id];if(!I.naturalWidth)return;const m=g.getTransform(),px=Math.max(24,Math.round(h*H(m.a,m.b)/16)*16),c=id+px;let s=cache[c];if(!s){s=document.createElement('canvas');const pw=Math.round(px*I.naturalWidth/I.naturalHeight),b=Math.max(1.5,px*.016),m=Math.ceil(b)+1;s.height=px+2*m;s.width=pw+2*m;const o=document.createElement('canvas');o.width=pw;o.height=px;const z=o.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(I,0,0,pw,px);const q=s.getContext('2d');for(let i=0;i<14;i++){const a=i/14*T2;q.drawImage(o,m+Math.cos(a)*b,m+Math.sin(a)*b)}q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,s.width,s.height);q.globalCompositeOperation='source-over';q.drawImage(o,m,m);s.k=s.height/px;cache[c]=s}
 const h0=h;h*=s.k;const w=h*s.width/s.height;g.save();g.translate(x,y);if(rot){g.translate(0,-h/2);g.rotate(rot);g.translate(0,h/2)}g.scale(dir*(2-sy),sy);g.drawImage(s,-w/2,-h+(h-h0)/2,w,h);g.restore()};
window.combien=(n,a,b)=>n+' '+(n>1?b:a)+'.';
window.pose=(g,I,x,y,w,r=0)=>{const h=w*I.h/I.w;if(r){g.save();g.translate(x,y);g.rotate(r);g.drawImage(I,-w/2,-h/2,w,h);g.restore()}else g.drawImage(I,x-w/2,y-h/2,w,h)};
const FL=Array.from({length:50},()=>[Math.random(),Math.random(),1+Math.random()*2.4]);
window.neige=(g,v,dx=0,dy=0)=>{const t=performance.now()/1000,w=v.x1-v.x0,h=v.y1-v.y0;g.fillStyle='#fff';g.globalAlpha=.75;g.beginPath();for(const f of FL){const x=v.x0+(((f[0]*w+Math.sin(t+f[1]*9)*14+dx*f[2]*.4)%w)+w)%w,y=v.y0+(((f[1]*h+t*22*f[2]+dy*f[2]*.4)%h)+h)%h;g.moveTo(x+f[2],y);g.arc(x,y,f[2],0,T2)}g.fill();g.globalAlpha=1};
window.montagnes=(g,v,y,d,c,p=170,h=90)=>{g.fillStyle=c;g.beginPath();g.moveTo(v.x0,v.y1);const i0=Math.floor((v.x0+d)/p)-1,i1=Math.ceil((v.x1+d)/p)+1;for(let i=i0;i<=i1;i++){const x=i*p-d,k=h*(.55+.45*Math.abs(Math.sin(i*2.7)));g.lineTo(x,y);g.quadraticCurveTo(x+p*.4,y-k,x+p/2,y-k);g.quadraticCurveTo(x+p*.6,y-k,x+p,y)}g.lineTo(v.x1,v.y1);g.fill()};
const flot=[];window.flotte=(s,x,y,c='#ffd21f',t=26)=>flot.push({s,x,y,c,t,v:.9});window.dessFlot=(g,dt=1/60)=>{for(let i=flot.length;i--;){const f=flot[i];f.v-=dt;f.y-=40*dt;if(f.v<=0){flot.splice(i,1);continue}g.globalAlpha=Math.min(1,f.v*3);txt(g,f.s,f.x,f.y,f.t,f.c)}g.globalAlpha=1};
const chrono=(g,v,t,x=210)=>txt(g,String(Math.max(0,Math.ceil(t))),x,v.y0+34,38,t<6?'#ff6a5a':'#fff');
const vg=(g,w,h,c)=>{g.globalAlpha=.4;g.fillStyle=c;g.fillRect(0,h*.8,w,h*.2);g.globalAlpha=1};

// ---------- Survie ----------
JEUX.survie={nom:'Survie',genre:'Survie, 3 boss',fond:'#1d6fb5',iframe:'survie.html',desc:"La bouffe du grec s'est révoltée ! Tiens bon, gagne des pouvoirs, recrute les autres abonnés et bats les 3 boss. En ligne : 3 minutes, celui qui en élimine le plus gagne.",cmd:"Glisse le doigt ou utilise les flèches (ZQSD). Tu attaques tout seul. Ultime : gros bouton ou espace.",
 vignette(g,w,h){vg(g,w,h,'#dfeefa');pose(g,D.kebab,315,175,150);pose(g,D.frite,218,218,66);pose(g,D.canette,392,238,60);perso(g,'waytoto',95,292,215)}};

// ---------- Rythme ----------
const CH=[['heros','Les Héros'],['rapicity','Rapicity Cuty'],['battle','Battle Royale'],['wotoz','Wotoz Chop'],['purple','Où t\'es Purple']],COUL=['#a03cff','#2f8bff','#ffcf12','#e2231a'];
let ac=null;window.audio=()=>{if(!ac)try{ac=new(window.AudioContext||webkitAudioContext)()}catch(e){}if(ac&&ac.state!=='running')ac.resume().catch(()=>{});return ac};for(const n of['pointerdown','touchend','keydown'])addEventListener(n,()=>{if(ac&&ac.state!=='running')ac.resume().catch(()=>{})},true);addEventListener('pointerup',()=>audio(),{once:true,capture:true});
const tampons={};
JEUX.rythme={nom:'Rythme du Grec',genre:'Rythme',fond:'#5a1f9e',desc:'Les notes tombent sur les vraies musiques de la chaîne. Tape la bonne colonne pile au bon moment et fais monter le combo.',cmd:'Téléphone : tape les 4 colonnes. PC : D F J K ou les flèches.',court:'Tape les colonnes en rythme',
 opts:[{cle:'m',nom:'Musique',choix:CH.map(c=>c[1])},{cle:'d',nom:'Difficulté',choix:['Facile','Normal','Dur'],def:1}],
 vignette(g,w,h){for(let i=0;i<4;i++){g.fillStyle=i%2?'#ffffff14':'#ffffff26';g.fillRect(170+i*60,0,60,h);rond(g,COUL[i],200+i*60,[210,120,165,70][i],25,6);rond(g,'#fff',200+i*60,[210,120,165,70][i],9,0)}perso(g,'joker',85,296,205)},
 cree(R){const[cle]=CH[R.opt.m]||CH[0],A=NOTES[cle],notes=A.n[R.opt.d??1].map(n=>({t:n[0],c:n[1]})),dur=A.d,vit=[330,420,520][R.opt.d??1],Y=520,X=i=>60+i*100;let src=null,t0=0,pret=false,parti=false,horloge=0,vol=null,pts=0,combo=0,max=0,ok=0,rate=0,juge='',jt=0,jc='#fff',saute=0;const app=[0,0,0,0],lum=[0,0,0,0],ec=[],par=1000/notes.length;
  const a=audio();const charge=tampons[cle]?Promise.resolve(tampons[cle]):fetch('son/'+cle+'.mp3?3').then(r=>r.arrayBuffer()).then(b=>new Promise((r,j)=>a.decodeAudioData(b,r,j))).then(b=>tampons[cle]=b);charge.then(()=>pret=true,()=>pret=true);
  let voulu=false,mort=false;
  const joue=()=>{if(parti||mort)return;parti=true;const b=tampons[cle];if(a&&b&&a.state==='running'){src=a.createBufferSource();vol=a.createGain();vol.gain.value=Musique.muet?0:1.3*Musique.vol;src.buffer=b;src.connect(vol).connect(a.destination);t0=a.currentTime+.12;src.start(t0)}else horloge=performance.now()/1000};
  let gel=null,geS=0;const temps=()=>{if(!parti)return-.6;if(gel!==null)return gel;if(src)return a.currentTime-t0-Math.min(.25,a.outputLatency||a.baseLatency||0);return performance.now()/1000-horloge};
  const mult=()=>1+Math.min(3,combo/20|0);
  const dit=(s,c)=>{juge=s;jc=c;jt=.5};
  const tape=c=>{lum[c]=1;const t=temps();let m=null;for(const n of notes)if(!n.f&&n.c===c){const d=Math.abs(n.t-t);if(d<.17&&(!m||d<Math.abs(m.t-t)))m=n;if(n.t>t+.2)break}
   if(!m)return;m.f=1;const d=Math.abs(m.t-t),q=d<.05?1:d<.1?.7:.35;ok++;combo++;max=Math.max(max,combo);pts+=par*q*mult();R.score(pts);dit(q===1?'PARFAIT':q===.7?'BIEN':'OK',q===1?'#ffd21f':q===.7?'#7dff9a':'#cfe2f5');saute=1;for(let i=0;i<9;i++)ec.push({x:X(c),y:Y,a:Math.random()*T2,v:80+Math.random()*190,t:.4,c:COUL[c]})};
  return{vue:()=>({notes,t:temps()}),debut(){voulu=true},muet(m){if(vol)vol.gain.value=m?0:1.3*Musique.vol},
   pause(o){if(!parti||mort||o===(gel!==null))return;if(o){const g=temps();if(src){geS=Math.max(0,a.currentTime-t0);try{src.stop()}catch(e){}}gel=g}else{if(src){const n=a.createBufferSource();n.buffer=src.buffer;n.connect(vol);t0=a.currentTime+.12-geS;n.start(a.currentTime+.12,geS);src=n}else horloge=performance.now()/1000-gel;gel=null}},stop(){mort=true;try{src&&src.stop()}catch(e){}},
   maj(dt){if(voulu&&pret&&!parti)joue();const t=temps();for(const n of notes)if(!n.f&&n.t<t-.17){n.f=2;rate++;combo=0;dit('RATÉ','#ff6a5a')}if(parti&&t>dur-.3)R.fin(pts,'Notes touchées : '+ok+' sur '+notes.length+'. Meilleur combo : '+max+'.')},
   touche(c){const i={KeyD:0,KeyF:1,KeyJ:2,KeyK:3,ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3}[c];if(i!==undefined)tape(i)},
   bas(x){tape(clamp((x-10)/100|0,0,3))},
   dessine(g,v){const t=temps(),bat=1-((Math.max(0,t)*A.bpm/60)%1);fond(g,v,'#2a0f55','#5a1f9e');
    if(v.x0<-120){const s=1+.05*bat;perso(g,R.heros,(v.x0-10)/2+10,560,260,1,Math.sin(t*A.bpm/60*PI)*.06,s);perso(g,R.heros==='joker'?'wotoz':'joker',v.x1-(v.x1-430)/2,560,R.heros==='joker'?170:260,1,-Math.sin(t*A.bpm/60*PI)*.06,s)}
    for(let i=0;i<4;i++){g.fillStyle=i%2?'#0000002e':'#00000050';g.fillRect(10+i*100,v.y0,100,v.y1-v.y0);if(lum[i]>0){const q=g.createLinearGradient(0,Y,0,Y-330);q.addColorStop(0,COUL[i]);q.addColorStop(1,COUL[i]+'00');g.globalAlpha=lum[i]*.7;g.fillStyle=q;g.fillRect(10+i*100,Y-330,100,330);g.globalAlpha=1;lum[i]=Math.max(0,lum[i]-.07)}}
    for(let i=0;i<4;i++){rond(g,'#1b0a38',X(i),Y,38+bat*3,6);g.strokeStyle=COUL[i];g.lineWidth=5;g.beginPath();g.arc(X(i),Y,29,0,T2);g.stroke();if(v.x1-v.x0>560)txt(g,'DFJK'[i],X(i),Y+66,20,'#cbb6f0')}
    for(const n of notes){if(n.f===1)continue;const y=Y-(n.t-t)*vit;if(y<v.y0-40)break;if(y>v.y1+40)continue;g.globalAlpha=n.f===2?.3:1;bille(g,COUL[n.c],X(n.c),y,35);rond(g,'#ffffffe0',X(n.c),y,9,0);g.globalAlpha=1}
    for(let i=ec.length;i--;){const e=ec[i];e.t-=1/60;if(e.t<=0){ec.splice(i,1);continue}g.fillStyle=e.c;g.globalAlpha=e.t*2.5;g.fillRect(e.x+Math.cos(e.a)*e.v*(.4-e.t)-5,e.y+Math.sin(e.a)*e.v*(.4-e.t)-5,10,10)}g.globalAlpha=1;
    txt(g,String(Math.round(pts)),210,v.y0+36,40);if(mult()>1)txt(g,'x'+mult(),210,v.y0+78,30,'#ffd21f');if(combo>4)txt(g,'COMBO '+combo,210,345,26,'#fff');if(jt>0){jt-=1/60;txt(g,juge,210,390-jt*30,40,jc)}
    g.fillStyle='#ffd21f';g.fillRect(v.x0,v.y0,(v.x1-v.x0)*clamp(t/dur,0,1),6);if(voulu&&!parti)txt(g,'Chargement…',210,300,30)}}}};

// ---------- Course ----------
JEUX.course={nom:'La Fuite',genre:'Réflexes',fond:'#e08a1e',desc:"Cours sans t'arrêter, saute par-dessus les sapins et baisse-toi sous les boules de Noël. Ça va de plus en plus vite.",cmd:'Tape pour sauter (deux fois : double saut). Glisse vers le bas pour te baisser. PC : espace et flèche bas.',court:'Saute et baisse-toi',musique:'combat',
 vignette(g,w,h){vg(g,w,h,'#fff');pose(g,D.sapin,330,170,140);pose(g,D.cadeau,225,95,58);perso(g,'koro',105,282,200,-1,.12)},
 cree(R){const SOL=500;let d=0,v0=250,y=0,vy=0,saut=0,baisse=0,prochain=520,obs=[],bon=0,mort=0,t=0,y0=null,pose0=0;
  const haut=()=>{if(mort)return;if(saut<2){Bruit('souffle',.5,saut?1.25:1);vy=saut?-560:-640;saut++;baisse=0}},bas=()=>{if(y<0)vy=900;baisse=.55};
  return{vue:()=>({d,y,obs,t,baisse}),bas(x,yy){y0=yy;pose0=performance.now();haut()},glisse(x,yy){if(y0!==null&&yy-y0>38){y0=null;if(performance.now()-pose0<260&&vy<0){vy=900;saut=Math.max(1,saut)}bas()}},haut(){y0=null},touche(c){if(/Space|ArrowUp|KeyW/.test(c))haut();if(/ArrowDown|KeyS/.test(c))bas()},
   maj(dt){t+=dt;if(mort){mort+=dt;vy+=1500*dt;y=Math.min(0,y+vy*dt);if(mort>1)R.fin(d/10+bon*25,combien(bon,'cadeau ramassé','cadeaux ramassés'));return}
    const vit=v0+Math.min(330,t*5.2)+Math.max(0,t-63)*1.3;d+=vit*dt;vy+=1750*dt;y+=vy*dt;if(y>=0){if(saut)Bruit('neige',.4);y=0;vy=0;saut=0}if(touches.has('ArrowDown')||touches.has('KeyS'))baisse=Math.max(baisse,.08);baisse=Math.max(0,baisse-dt);
    while(prochain<d+1500){const r=R.rnd(),k=r<.4||t<12&&r>.82?'sapin':r<.62?'tas':r<.82?'haut':'double';obs.push({x:prochain,k});if(k==='double')obs.push({x:prochain+62,k:'sapin'});if(R.rnd()<.6){const n=3,h=k==='haut'?25:135;for(let i=0;i<n;i++)obs.push({x:prochain+(i-1)*52+(R.rnd()<.4?170:0),k:'c',y:h-(k==='haut'?0:Math.abs(i-1)*24),c:['cadeau','cadeau2','cadeau3'][i]})}prochain+=300+R.rnd()*230+vit*.42}
    obs=obs.filter(o=>o.x>d-400&&!o.p);const px=d+110,ph=baisse>0&&y===0?48:92;for(const o of obs){const dx=Math.abs(o.x-px);if(o.k==='c'){if(dx<36&&-y+ph>o.y-22&&-y<o.y+30){o.p=1;bon++;Bruit('bouchon',.5,1+bon%5*.06);flotte('+25',110+o.x-px,SOL-o.y-20)}}else if(o.k==='haut'){if(dx<34&&-y+ph>66&&-y<130)mort=.01}else if(dx<(o.k==='tas'?36:25)&&-y<(o.k==='tas'?30:54))mort=.01}
    if(mort){vy=-420;Bruit('chute')}R.score(d/10+bon*25);if(R.ligne&&t>120)R.fin(d/10+bon*25)},
   dessine(g,v){if(!defile(g,v,d*.3,.8,SOL-2)){fond(g,v,'#ff9d4a','#ffd9a0');montagnes(g,v,SOL-40,d*.12,'#d9743a',260,170)}neige(g,v,-d*.6,0);
    {const q=g.createLinearGradient(0,SOL-8,0,v.y1);q.addColorStop(0,'#ffffff');q.addColorStop(.25,'#dcebfa');q.addColorStop(1,'#7f9fcb');g.fillStyle=q;g.fillRect(v.x0,SOL-6,v.x1-v.x0,v.y1)}g.fillStyle='#d5e6f7';for(let i=Math.floor((d+v.x0)/90);i<(d+v.x1)/90+1;i++)g.fillRect(i*90-d,SOL+24+(i%3)*22,46,7);g.fillStyle='#111';g.fillRect(v.x0,SOL-8,v.x1-v.x0,5);
    const px=d+110;for(const o of obs){const x=110+o.x-px;if(x<v.x0-90||x>v.x1+90)continue;if(o.k==='c')pose(g,D[o.c],x,SOL-o.y-14,36,Math.sin(t*4+o.x)*.15);else if(o.k==='tas')pose(g,D.tas,x,SOL-22,86);else if(o.k==='haut'){pose(g,D.boule,x,SOL-104+Math.sin(t*5+o.x)*4,66,-t*6)}else pose(g,D.sapin,x,SOL-40,76)}
    ombreSol(g,110,SOL+3,34);const co=y===0&&!mort,b=baisse>0&&co;perso(g,R.heros,110,SOL+(co&&!b?-Math.abs(Math.sin(t*13))*7:y),b?64:108,HEROS[R.heros].sens===-1?-1:1,mort?mort*7:b?.5:co?Math.sin(t*13)*.07:-.12);
    dessFlot(g);txt(g,String(R.ligne||1?Math.round(d/10+bon*25):0),210,v.y0+36,40)}}}};

// ---------- Saut ----------
JEUX.saut={nom:'Tout en haut',genre:'Adresse',fond:'#12a08f',desc:'Rebondis de plateforme en plateforme et monte le plus haut possible. Les bleues glissent, les fissurées cassent, les ressorts propulsent.',cmd:'Glisse le doigt à gauche ou à droite. PC : flèches gauche et droite.',court:'Glisse à gauche et à droite',musique:'rapicity',
 vignette(g,w,h){for(const[x,y]of[[95,275],[250,205],[370,110]]){forme(g,'#fff',q=>q.roundRect(x-50,y,100,20,10),6)}pose(g,D.piment,372,72,58);perso(g,'purple',210,180,150,1,.1)},
 cree(R){let x=210,y=560,vy=-760,vx=0,cam=0,haut=0,mort=0,dir=1,t=0,doigt=null,cible=null,P=[{x:210,y:600,k:0}],M=[],B=[],pl=600,bon=0,ec=1;
  const gen=()=>{while(pl>cam-300){const n=Math.min(1,(600-pl)/9000),pas=62+n*58+R.rnd()*26;pl-=pas;const r=R.rnd(),k=r<.12+n*.2?1:r<.2+n*.38?2:0;const p={x:46+R.rnd()*328,y:pl,k,v:(R.rnd()<.5?-1:1)*(50+n*80)};if(k===2){P.push({x:46+R.rnd()*328,y:pl-14,k:0})}if(k===0&&R.rnd()<.09)p.r=1;P.push(p);if(R.rnd()<.13)B.push({x:p.x,y:pl-46,c:['cadeau','cadeau2','cadeau3'][R.rnd()*3|0]});if(n>.12&&R.rnd()<.07+n*.08)M.push({x:60+R.rnd()*300,y:pl-70,k:['piment','oignon','tomate'][R.rnd()*3|0],v:60+R.rnd()*50})}};
  return{vue:()=>({x,y,vy,P,M,haut}),bas(a){doigt=a;cible=x},glisse(a){if(doigt!==null){cible=clamp(cible+(a-doigt)*1.35,-10,430);doigt=a}},haut(){doigt=null;cible=null},
   maj(dt){t+=dt;if(mort){mort+=dt;vy+=1500*dt;y+=vy*dt;if(mort>.9)R.fin(haut/10+bon*30,combien(bon,'cadeau ramassé','cadeaux ramassés'));return}
    gen();const a=axe()[0];if(cible!==null){const o=x;x+=(cible-x)*Math.min(1,dt*18);if(Math.abs(x-o)>.6)dir=x>o?1:-1}else{vx+=(a*330-vx)*Math.min(1,dt*9);x+=vx*dt;if(a)dir=a;if(x<-15)x=434;if(x>435)x=-14}
    const oy=y;vy+=1350*dt;y+=vy*dt;ec+=(1-ec)*Math.min(1,dt*9);
    for(const p of P){if(p.k===1){p.x+=p.v*dt;if(p.x<45||p.x>375){p.x=clamp(p.x,45,375);p.v*=-1}}if(p.c)p.c+=dt*400;if(vy>0&&!p.c&&oy<=p.y+2&&y>=p.y&&Math.abs(x-p.x)<56){if(p.k===2){p.c=1;Bruit('glace',.6);continue}y=p.y;vy=p.r?-1250:-760;ec=.8;Bruit(p.r?'souffle':'neige',p.r?.8:.35);if(p.r)flotte('BOING',p.x,p.y-cam-20)}}
    for(const b of B)if(!b.p&&H(b.x-x,b.y-y+45)<46){b.p=1;bon++;Bruit('bouchon',.5);flotte('+30',b.x,b.y-cam)}
    for(const m of M){m.x+=m.v*dt;if(m.x<40||m.x>380){m.x=clamp(m.x,40,380);m.v*=-1}if(!m.p&&Math.abs(m.x-x)<38&&Math.abs(m.y-(y-42))<48){if(vy>60&&y<m.y+22){m.p=1;vy=-850;bon++;Bruit('coup1',.8);flotte('+30',m.x,m.y-cam,'#7dff9a')}else if(vy>-1000){mort=.01;vy=-350;Bruit('gros')}}}
    haut=Math.max(haut,560-y);cam+=(Math.min(cam,y-330)-cam)*Math.min(1,dt*12);P=P.filter(p=>p.y<cam+760);B=B.filter(p=>p.y<cam+760&&!p.p);M=M.filter(p=>p.y<cam+760&&!p.p);if(y>cam+720&&!mort){mort=.01;Bruit('chute')}R.score(haut/10+bon*30);if(R.ligne&&t>120)R.fin(haut/10+bon*30)},
   dessine(g,v){const n=clamp(haut/12000,0,1);fond(g,v,n>.5?'#1a1d5c':'#0f7d8c',n>.5?'#5a3fa0':'#8fe0cf',Decor.im?n*.75:0);if(!Decor.im&&cam>-900)montagnes(g,v,560-cam*.2,0,'#0c5f63',210,190);
    g.fillStyle='#0b162670';if(v.x0<-20){g.fillRect(v.x0,v.y0,-v.x0-16,v.y1-v.y0);g.fillRect(436,v.y0,v.x1-436,v.y1-v.y0)}neige(g,v,0,-cam*.5);
    for(const p of P){const Y=p.y-cam+(p.c||0);if(Y>v.y1+20)continue;plaque(g,['#eaf6ff','#4fb2ff','#d9a066'][p.k],p.x-46,Y,92,20,9,6);if(p.k===2)trait(g,[[p.x-10,Y+1],[p.x+3,Y+9],[p.x-4,Y+16]],3);if(p.r)plaque(g,'#e2231a',p.x-14,Y-13,28,13,4,3)}
    for(const b of B)pose(g,D[b.c],b.x,b.y-cam+Math.sin(t*4+b.x)*4,38);for(const m of M)pose(g,D[m.k],m.x,m.y-cam+Math.sin(t*6)*5,58);
    perso(g,R.heros,x,y-cam+4,98,(HEROS[R.heros].sens||1)*dir,mort?mort*6:clamp(vy/6000,-.12,.12),ec);dessFlot(g);txt(g,String(Math.round(haut/10+bon*30)),210,v.y0+36,40)}}}};

// ---------- Serpent ----------
JEUX.serpent={nom:'Serpent de döner',genre:'Classique',fond:'#5c9e1f',desc:'Avale les kebabs pour grandir. Ne te mords pas la queue et ne fonce pas dans les murs.',cmd:'Glisse le doigt dans la direction voulue. PC : flèches ou ZQSD.',court:'Glisse pour tourner',musique:'combat',
 vignette(g,w,h){g.lineCap='round';for(const[c,l]of[['#111',62],['#c87a34',48]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(60,130);g.lineTo(60,235);g.lineTo(200,235);g.lineTo(200,150);g.stroke()}g.strokeStyle='#8c4c1c';g.lineWidth=8;for(const[a,b,c,d]of[[42,170,78,170],[100,217,100,253],[150,217,150,253]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}perso(g,'wotoz',200,190,120);pose(g,D.grec,330,190,120)},
 cree(R){const N=15,M=19,C=26,X0=15,Y0=100;let s=[[7,12],[7,13],[7,14]],dir=[0,-1],file=[],t=0,pas=0,m=null,or=null,mange=0,mort=0,pts=0,dep=null,avant=s.map(a=>a.slice());
  const libre=()=>{let p;do p=[R.rnd()*N|0,R.rnd()*M|0];while(s.some(a=>a[0]===p[0]&&a[1]===p[1])||(m&&m[0]===p[0]&&m[1]===p[1]));return p};m=libre();
  const tourne=(x,y)=>{const d=file.length?file[file.length-1]:dir;if(d[0]===-x&&d[1]===-y||d[0]===x&&d[1]===y||file.length>2)return;file.push([x,y])};
  return{vue:()=>({s,m,dir}),touche(c){const q={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[c];if(q)tourne(...q)},
   bas(x,y){dep=[x,y]},glisse(x,y){if(!dep)return;const a=x-dep[0],b=y-dep[1];if(Math.max(Math.abs(a),Math.abs(b))>20){Math.abs(a)>Math.abs(b)?tourne(Math.sign(a),0):tourne(0,Math.sign(b));dep=[x,y]}},haut(){dep=null},
   maj(dt){t+=dt;if(mort){mort+=dt;if(mort>1)R.fin(pts,'Longueur : '+s.length+'.');return}pas+=dt;const per=Math.max(.075,.17-s.length*.0022);if(or&&(or[2]-=dt)<=0)or=null;
    if(pas>=per){pas-=per;if(file.length)dir=file.shift();const n=[s[0][0]+dir[0],s[0][1]+dir[1]];avant=s.map(a=>a.slice());if(n[0]<0||n[1]<0||n[0]>=N||n[1]>=M||s.slice(0,-1).some(a=>a[0]===n[0]&&a[1]===n[1])){mort=.01;Bruit('choc');return}s.unshift(n);const b=(p,v)=>{pts+=v;Bruit(v>10?'caisse':'croque',.8);mange=.25;flotte('+'+v,X0+p[0]*C+13,Y0+p[1]*C,v>10?'#ffd21f':'#fff')};
     if(n[0]===m[0]&&n[1]===m[1]){b(m,10);m=libre();if(R.rnd()<.2&&!or)or=[...libre(),5]}else if(or&&n[0]===or[0]&&n[1]===or[1]){b(or,50);or=null}else s.pop();R.score(pts)}mange=Math.max(0,mange-dt);if(R.ligne&&t>120)R.fin(pts)},
   dessine(g,v){fond(g,v,'#2f6b1b','#4b8a22');forme(g,'#111',q=>q.roundRect(X0-9,Y0-9,N*C+18,M*C+18,14),0);for(let i=0;i<N;i++)for(let j=0;j<M;j++){g.fillStyle=(i+j)%2?'#86c04a':'#97cf58';g.fillRect(X0+i*C,Y0+j*C,C+.5,C+.5)}
    pose(g,D.grec,X0+m[0]*C+13,Y0+m[1]*C+13,33+Math.sin(t*6)*3);if(or&&(or[2]>1.5||Math.sin(t*25)>0))pose(g,D.cadeau,X0+or[0]*C+13,Y0+or[1]*C+13,34,Math.sin(t*8)*.2);
    const per=Math.max(.075,.17-s.length*.0022),u=mort?1:clamp(pas/per,0,1),q=s.map((a,i)=>{const b=avant[i]||a;return[X0+13+(b[0]+(a[0]-b[0])*u)*C,Y0+13+(b[1]+(a[1]-b[1])*u)*C]});
    for(const[c,l]of[['#111',26],['#c87a34',19]]){g.strokeStyle=mort&&c!=='#111'?'#a55':c;g.lineWidth=l;g.beginPath();q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}for(let i=q.length;i-->1;)bille(g,mort?'#a05050':i%2?'#c87a34':'#a85c22',q[i][0],q[i][1],13.5);
    const h=q[0];rond(g,'#ffe2ad',h[0],h[1],20+mange*16,4);g.save();g.beginPath();g.arc(h[0],h[1],18+mange*16,0,T2);g.clip();const I=im[R.heros],k=R.heros==='wotoz'?I.naturalWidth:I.naturalWidth*.62,L=40+mange*32;g.drawImage(I,(I.naturalWidth-k)/2,0,k,k,h[0]-L/2,h[1]-L/2,L,L);g.restore();
    dessFlot(g);txt(g,String(pts),210,Math.max(v.y0+40,48),40)}}}};

// ---------- Penalties ----------
JEUX.penalty={nom:'Pleine lucarne',genre:'Sport',fond:'#1f8a3c',desc:'10 tirs au but avec Koro contre la Dinde Royale. Vise les coins : la lucarne rapporte double.',cmd:'Un appui pour la direction, un autre pour la hauteur. PC : espace ou clic.',court:'Appuie deux fois : direction, hauteur',musique:'heros',volume:.25,
 vignette(g,w,h){g.strokeStyle='#ffffff60';g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.moveTo(190+i*26,60);g.lineTo(190+i*26,210);g.stroke()}trait(g,[[185,215],[185,55],[410,55],[410,215]],18);trait(g,[[185,215],[185,55],[410,55],[410,215]],10,'#fff');pose(g,D.dinde,310,165,120);perso(g,'koro',85,290,190);pose(g,D.ballon,175,262,56)},
 cree(R){let n=0,ph=0,t=0,x=0,y=0,g1=0,gx=0,buts=0,pts=0,res='',rc='#fff',serie=0,tir=0;const but=[60,360,190,350];
  const vit=()=>1.7+n*.16+serie*.12,osc=k=>Math.sin(t*vit()*k);
  const app=()=>{if(ph===0){x=osc(1.5);ph=1;t=0}else if(ph===1){y=.5-.5*Math.cos(t*vit()*2);ph=2;tir=0;Bruit('ballon');const r=R.rnd(),suit=r<.36+n*.035;g1=suit?clamp(x+(R.rnd()-.5)*.5,-1,1):(R.rnd()*2-1)}};
  return{vue:()=>({ph,x:ph===0?osc(1.5):x,y:.5-.5*Math.cos(t*vit()*2)}),bas:app,touche(c){if(c==='Space'||c==='Enter')app()},
   maj(dt){t+=dt;if(ph===2){tir+=dt*2.3;gx+=(g1-gx)*Math.min(1,dt*7);if(tir>=1){const de=y>.93||Math.abs(x)>.97,arr=!de&&Math.abs(gx-x)<.3&&y<.78;const luc=y>.7&&Math.abs(x)>.62;if(de){Bruit('bois',.6);res=y>.93?'AU-DESSUS !':'À CÔTÉ !';rc='#ff6a5a';serie=0}else if(arr){Bruit('gros',.7);res='ARRÊTÉ !';rc='#ff6a5a';serie=0}else{Bruit('victoire',.7);buts++;serie++;const p=(luc?200:100)+Math.min(100,(serie-1)*20);pts+=p;res=luc?'PLEINE LUCARNE ! +'+p:'BUT ! +'+p;rc='#ffd21f'}R.score(pts);ph=3;t=0}}
    else if(ph===3&&t>1.25){n++;if(n>=10)return R.fin(pts,buts+' buts sur 10.');ph=0;t=R.rnd()*3;gx=0;res=''}},
   dessine(g,v){fond(g,v,'#173f7a','#3f86c9');if(!Decor.im){g.fillStyle='#4fae55';g.fillRect(v.x0,352,v.x1-v.x0,v.y1)}g.fillStyle='#ffffff0e';for(let i=0;i<4;i++)g.fillRect(v.x0,380+i*75,v.x1-v.x0,34);g.strokeStyle='#ffffffb0';g.lineWidth=5;g.strokeRect(-10,352,440,110);
    const[a,b,c,d]=but;g.strokeStyle='#ffffff70';g.lineWidth=2;g.beginPath();for(let i=0;i<=15;i++){g.moveTo(a+i*20,c);g.lineTo(a+i*20,d)}for(let i=0;i<=8;i++){g.moveTo(a,c+i*20);g.lineTo(b,c+i*20)}g.stroke();trait(g,[[a,d],[a,c],[b,c],[b,d]],17);trait(g,[[a,d],[a,c],[b,c],[b,d]],10,'#fff');
    const sg=ph===2?Math.sin(Math.min(1,tir)*PI)*34:0,X=q=>210+q*150,Y=q=>d-14-q*(d-c+4);pose(g,D.dinde,X(gx*.86),d-52-sg,118,ph===2?gx*.7*Math.min(1,tir*2):Math.sin(t*3)*.05);
    const vx=X(ph===0?osc(1.5):x),q=ph===1?.5-.5*Math.cos(t*vit()*2):y;if(ph<2){const vy=ph===0?270:Y(q);g.globalAlpha=.9;rond(g,'#e2231a00',vx,vy,19,8);g.strokeStyle='#ffd21f';g.lineWidth=5;g.beginPath();g.arc(vx,vy,19,0,T2);g.moveTo(vx-29,vy);g.lineTo(vx+29,vy);g.moveTo(vx,vy-29);g.lineTo(vx,vy+29);g.stroke();g.globalAlpha=1}
    const u=ph===2?Math.min(1,tir):ph===3?1:0,bx=210+(X(x)-210)*u,by=520+(Y(y)-520)*u-Math.sin(u*PI)*30;ombreSol(g,150-(ph>1?-20:0),590,42);perso(g,'koro',150-(ph>1?-20:0),590,170,1,ph===2&&tir<.3?-.25:0);pose(g,D.ballon,bx,by,58-u*28,u*9);
    if(res)txt(g,res,210,135,Math.min(46,760/res.length),rc);txt(g,String(pts),210,v.y0+36,40);txt(g,'Tir '+Math.min(10,n+1)+' / 10',210,v.y0+76,20);if(ph<2)txt(g,ph?'Hauteur !':'Direction !',210,v.y1-28,24,'#ffd21f')}}}};

// ---------- Kebab express ----------
const ING=[['Salade','#6cc53a'],['Tomate','#e8392b'],['Oignon','#f0c7e4'],['Viande','#a5602e'],['Frites','#ffc928'],['Sauce','#fff6e0'],['Fromage','#ffb01f'],['Piment','#c9151b']];
const ingr=(g,i,x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);g.lineWidth=4;const c=ING[i][1];
 if(i===0)forme(g,c,q=>{for(let k=0;k<=9;k++){const a=k/9*T2,r=k%2?15:20;k?q.quadraticCurveTo(Math.cos(a-.35)*26,Math.sin(a-.35)*22,Math.cos(a)*r,Math.sin(a)*r*.85):q.moveTo(r,0)}});
 else if(i===1){rond(g,c,0,0,19);for(let k=0;k<4;k++)oval(g,'#ff9a86',Math.cos(k*PI/2+.7)*9,Math.sin(k*PI/2+.7)*9,4,6,0,k*PI/2+2.2)}
 else if(i===2){rond(g,c,0,0,19);rond(g,'#fff',0,0,12,3);rond(g,c,0,0,6,3)}
 else if(i===3){for(const[a,b,r]of[[-6,-7,.3],[7,0,-.2],[-3,9,.1]])oval(g,c,a,b,17,7,3.5,r)}
 else if(i===4){for(const[a,r]of[[-10,-.3],[0,.05],[10,.3]]){g.save();g.translate(a,0);g.rotate(r);forme(g,c,q=>q.roundRect(-5,-20,10,40,2),3.5);g.restore()}}
 else if(i===5){forme(g,c,q=>q.roundRect(-10,-8,20,28,5));forme(g,'#e2231a',q=>{q.moveTo(-9,-9);q.lineTo(0,-22);q.lineTo(9,-9);q.closePath()})}
 else if(i===6){forme(g,c,q=>{q.moveTo(-20,12);q.lineTo(14,-15);q.lineTo(20,12);q.closePath()});rond(g,'#d98a00',2,4,4,0);rond(g,'#d98a00',11,-1,3,0)}
 else{forme(g,c,q=>{q.moveTo(-12,-14);q.quadraticCurveTo(12,-18,16,18);q.quadraticCurveTo(-4,12,-12,-14)});trait(g,[[-12,-14],[-17,-21]],5,'#3a8a2a')}
 g.restore()};
JEUX.commande={nom:'Kebab express',genre:'Mémoire, vitesse',fond:'#c8501e',desc:'Prépare les commandes de la bande dans le bon ordre, le plus vite possible. Au bout de quelques clients, la commande se cache : retiens-la !',cmd:"Tape les ingrédients dans l'ordre. PC : clic ou touches 1 à 8.",court:"Suis la commande dans l'ordre",musique:'rapicity',
 vignette(g,w,h){vg(g,w,h,'#7a3b14');perso(g,'mitzer',320,262,200);pose(g,D.grec,110,185,130);ingr(g,1,40,75,1);ingr(g,4,215,205,1.1);ingr(g,0,195,110,1.1)},
 cree(R){let reste=60,cl=null,n=0,fait=0,pts=0,t=0,err=0,ok=0;const nouv=()=>{const l=Math.min(6,3+(n/3|0)),c=[];while(c.length<l){const i=R.rnd()*8|0;if(c[c.length-1]!==i)c.push(i)}cl={c,h:IDS[(R.rnd()*7)|0],vue:n<4?99:1.1+l*.3,max:l*2.2+3,t:0};fait=0;n++};nouv();
  const B=i=>[57+i%4*102,478+(i/4|0)*92];const met=i=>{if(err>0||ok>0)return;if(cl.c[fait]===i){fait++;Bruit(fait===cl.c.length?'cloche':'bois',.7,1+fait*.04);if(fait===cl.c.length){const b=Math.max(0,Math.round((cl.max-cl.t)*8)),p=cl.c.length*20+b;pts+=p;R.score(pts);flotte('+'+p,210,300,'#ffd21f',36);ok=.45}}else{Bruit('choc');err=.55;reste-=2;flotte('-2 s',210,300,'#ff6a5a',34);fait=0;cl.vue=Math.max(cl.vue,1.3)}};
  return{vue:()=>({n:cl.c[fait],ok,err}),bas(x,y){for(let i=0;i<8;i++){const b=B(i);if(Math.abs(x-b[0])<50&&Math.abs(y-b[1])<44)met(i)}},touche(c){const m=/^(?:Digit|Numpad)([1-8])$/.exec(c);if(m)met(m[1]-1)},
   maj(dt){reste-=dt;t+=dt;cl.t+=dt;cl.vue-=dt;err=Math.max(0,err-dt);if(ok>0&&(ok-=dt)<=0)nouv();if(reste<=0)R.fin(pts,combien(n-1,'client servi','clients servis'))},
   dessine(g,v){fond(g,v,'#7a2f12','#b5531f');
    const e=clamp(cl.t*4,0,1);perso(g,cl.h,70-(1-e)*200,330,190,1,ok>0?Math.sin(t*30)*.08:0);forme(g,'#fff',q=>{q.roundRect(140,105,262,150,18)});forme(g,'#fff',q=>{q.moveTo(146,190);q.lineTo(118,205);q.lineTo(146,215)},0);
    cl.c.forEach((k,i)=>{const x=184+i%3*88,y=143+(i/3|0)*70;if(cl.vue>0||i<fait)ingr(g,k,x,y,1.15);else txt(g,'?',x,y,38,'#c9d6e4');if(i<fait){g.strokeStyle='#22a842';g.lineWidth=7;g.beginPath();g.moveTo(x+4,y+14);g.lineTo(x+13,y+23);g.lineTo(x+30,y+2);g.stroke()}});
    {const q=g.createLinearGradient(0,326,0,v.y1);q.addColorStop(0,'#a8632c');q.addColorStop(.12,'#7a3f18');q.addColorStop(1,'#34170a');g.fillStyle=q;g.fillRect(v.x0,330,v.x1-v.x0,v.y1-330);g.fillStyle='#ffd9a060';g.fillRect(v.x0,330,v.x1-v.x0,4);g.fillStyle='#0000002a';for(let i=Math.floor(v.x0/84);i<v.x1/84;i++)g.fillRect(i*84,334,3,v.y1)}g.save();g.translate(210+(err>0?Math.sin(t*60)*7:0),384);oval(g,'#e9c184',0,0,130,36,5);for(let i=0;i<fait;i++)ingr(g,cl.c[i],-90+i*36,-6,.9);g.restore();
    for(let i=0;i<8;i++){const b=B(i);plaque(g,'#f6e2bf',b[0]-47,b[1]-42,94,84,14,7);ingr(g,i,b[0],b[1]-9,1.15);g.fillStyle='#141a24';g.font='700 14px "Trebuchet MS",Verdana,sans-serif';g.textAlign='center';g.fillText(ING[i][0],b[0],b[1]+35)}
    dessFlot(g);chrono(g,v,reste);txt(g,String(pts),v.x0+20,v.y0+34,28,'#ffd21f','left')}}}};

// ---------- Bouton rouge ----------
JEUX.reflexe={nom:'Le Bouton Rouge',genre:'Réflexes',fond:'#8a35c9',desc:'Purple a posé des boutons partout. Écrase les rouges avant qu\'ils disparaissent, évite les dynamites, et attrape les cadeaux.',cmd:'Tape ou clique. PC : aussi avec le pavé numérique.',court:'Tape les boutons rouges',musique:'heros',
 vignette(g,w,h){oval(g,'#33435a',280,235,105,44,7);oval(g,'#e2231a',280,205,72,44,7);oval(g,'#ff7a6e',265,188,28,10,0);perso(g,'purple',100,292,205);pose(g,D.dynamite,375,90,54,.4)},
 cree(R){const X=i=>80+i%3*130,Y=i=>205+(i/3|0)*125;let c=Array(9).fill(null),reste=45,pro=.3,pts=0,combo=0,t=0,sec=0;const appuie=i=>{const o=c[i];if(!o||o.m)return;if(o.k==='b'){Bruit('boum');combo=0;pts=Math.max(0,pts-50);sec=.35;flotte('BOUM -50',X(i),Y(i)-30,'#ff6a5a')}else{Bruit(o.k==='c'?'bouchon':'bois',.8,1+Math.min(12,combo)*.03);combo++;const p=(o.k==='c'?40:10)+Math.min(20,combo);pts+=p;flotte('+'+p,X(i),Y(i)-30)}o.m=.16;R.score(pts)};
  return{bas(x,y){for(let i=0;i<9;i++)if(Math.abs(x-X(i))<62&&Math.abs(y-Y(i))<58)return appuie(i)},touche(k){const m=/^Numpad([1-9])$/.exec(k);if(m){const n=m[1]-1;appuie((2-(n/3|0))*3+n%3)}},
   maj(dt){reste-=dt;t+=dt;sec=Math.max(0,sec-dt);pro-=dt;if(pro<=0){const l=[];c.forEach((o,i)=>o||l.push(i));const r=R.rnd(),q=R.rnd(),d=1-reste/45;if(l.length>2)c[l[q*l.length|0]]={k:r<.22+d*.12?'b':r>.93?'c':'r',t:0,d:1.35-d*.65};pro=.62-d*.34}
    c.forEach((o,i)=>{if(!o)return;o.t+=dt;if(o.m){o.m-=dt;if(o.m<=0)c[i]=null}else if(o.t>o.d){if(o.k==='r')combo=0;c[i]=null}});if(reste<=0)R.fin(pts)},
   dessine(g,v){fond(g,v,'#4b1a75','#8a35c9');g.fillStyle='#ffffff0a';for(let i=0;i<8;i++){g.beginPath();g.moveTo(210,320);g.arc(210,320,900,i*PI/4+t*.1,i*PI/4+.39+t*.1);g.fill()}g.save();if(sec)g.translate(Math.sin(t*80)*9*sec*3,0);
    for(let i=0;i<9;i++){const x=X(i),y=Y(i),o=c[i];g.save();g.translate(x,y+20);g.scale(1,.56);bille(g,'#33435f',0,8,60);bille(g,'#182338',0,0,50);g.restore();if(o){const u=clamp(Math.min(o.t*9,(o.d-o.t)*9),.01,1),e=o.m?Math.max(0,o.m*3):u;if(o.k==='r'){g.save();g.translate(x,y+14);g.scale(u,.62);bille(g,'#8d120c',0,4,45);bille(g,'#8d120c',0,-14*e,45);bille(g,'#ff2d22',0,-38*e,45);g.restore()}else pose(g,o.k==='b'?D.dynamite:D.cadeau,x,y-8,(o.k==='b'?48:62)*Math.max(.01,u),Math.sin(t*12)*.12)}}
    g.restore();if(sec){g.fillStyle='#ff5a1c50';g.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0)}dessFlot(g);chrono(g,v,reste);txt(g,String(pts),210,v.y0+82,34,'#ffd21f');if(combo>4)txt(g,'COMBO '+combo,210,v.y0+118,22);if(v.x0<-120)perso(g,'purple',v.x0/2,560,280,-1)}}}};
}
