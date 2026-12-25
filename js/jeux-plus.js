// Six jeux de plus : Glace fragile, Course de luges, Quiz, Bataille navale, Mot mystère, Casse-briques.
{
const PI=Math.PI,H=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const manche=()=>{let j=null;return{bas(id,x,y){if(!j)j={id,x0:x,y0:y,x,y}},glisse(id,x,y){if(!j||j.id!==id)return;j.x=x;j.y=y;const d=H(x-j.x0,y-j.y0);if(d>60){j.x0=x-(x-j.x0)/d*60;j.y0=y-(y-j.y0)/d*60}},haut(id){if(j&&j.id===id)j=null},get pris(){return !!j},lit(){let[x,y]=axe();if(j){const a=j.x-j.x0,b=j.y-j.y0,d=H(a,b);if(d>8){const m=Math.min(1,d/45);x=a/d*m;y=b/d*m}}else if(x&&y){x*=.707;y*=.707}return[x,y]},dessine(g){if(!j)return;g.globalAlpha=.5;rond(g,'#0b1626',j.x0,j.y0,50,3);g.globalAlpha=.85;const d=H(j.x-j.x0,j.y-j.y0)||1,m=Math.min(d,44);rond(g,'#fff',j.x0+(j.x-j.x0)/d*m,j.y0+(j.y-j.y0)/d*m,22,4);g.globalAlpha=1}}};
const taille=h=>h==='wotoz'?.78:1;

// ---------- Glace fragile ----------
JEUX.glace={nom:'Glace fragile',genre:'Le dernier debout gagne',fond:'#1590b8',desc:'La glace casse sous tes pieds, puis regèle après quelques secondes, et le bord s\'effondre à la fin. Bouge sans t\'arrêter, saute par-dessus les trous et sois le dernier debout. Des ordinateurs complètent s\'il manque du monde.',cmd:'Pouce à gauche pour bouger, tape à droite pour sauter. PC : flèches ou ZQSD, et espace pour sauter.',court:'Bouge, et saute les trous',musique:'heros',
 vignette(g,w,h){for(let i=0;i<7;i++)for(let j=0;j<3;j++){if((i*3+j*5)%7===2)continue;forme(g,(i+j)%2?'#c9f0ff':'#e9fbff',q=>q.roundRect(8+i*60,125+j*58,55,53,8),5)}perso(g,'waytoto',95,225,165);perso(g,'joker',330,250,165,1,.18)},
 cree(R){const N=9,M=11,C=44,X0=12,Y0=92,J=R.joueurs,tous=new Map(),T=new Float32Array(N*M),man=manche();let t=0,env=0,neufs=[],ordre=[],fini=false;
  const dep=i=>{const a=i*T2/Math.max(4,J.length);return[X0+N*C/2+Math.cos(a)*140,Y0+M*C/2+Math.sin(a)*175]};
  const neuf=(id,n,h,i,bot)=>{const[x,y]=dep(i);return{id,n,h,x,y,cx:x,cy:y,vx:0,vy:0,mort:0,chute:0,saut:0,cd:0,dir:1,m:0,bot,but:null,te:0}};
  J.forEach((p,i)=>tous.set(p.id,neuf(p.id,p.n,p.h,i)));const reste=IDS.filter(h=>!J.some(p=>p.h===h));for(let i=J.length;i<4;i++)tous.set('b'+i,neuf('b'+i,HEROS[reste[i]||'koro'].nom,reste[i]||'koro',i,true));
  const moi=tous.get(R.moi),gere=p=>p===moi||p.bot&&R.chef,cs=(x,y)=>{const i=Math.floor((x-X0)/C),j=Math.floor((y-Y0)/C);return i<0||j<0||i>=N||j>=M?-1:j*N+i},vide=k=>k<0||T[k]>.95;
  const casse=k=>{if(k>=0&&!T[k]){T[k]=.001;neufs.push(k);Bruit('glace',.16,.9+Math.random()*.4,110)}},saute=()=>{if(moi&&!moi.mort&&moi.saut<=0&&moi.cd<=0){moi.saut=.5;moi.cd=1.15;Bruit('souffle',.5)}};
  const meurt=p=>{if(p.mort)return;p.mort=Math.max(.1,t);ordre.push(p.id);Bruit('plouf',p===moi?1:.5);flotte(p.n+' tombe !',210,60,'#ff8f7a',22)};
  const vivants=()=>[...tous.values()].filter(p=>!p.mort);
  const pense=(p,dt)=>{p.te-=dt;const k=cs(p.x,p.y);if(!p.but||p.te<=0||H(p.but[0]-p.x,p.but[1]-p.y)<9||vide(p.but[2])||T[p.but[2]]>.45){let m=null,s=-1e9;const i0=k%N,j0=k/N|0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const i=i0+a,j=j0+b;if(i<0||j<0||i>=N||j>=M)continue;const q=j*N+i;if(T[q]>.02)continue;if(a&&b&&(vide(j0*N+i)||vide(j*N+i0)))continue;let l=0;for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){const c=i+u,d=j+v;if(c>=0&&d>=0&&c<N&&d<M&&!T[d*N+c])l++}const n=l+Math.random()*7;if(n>s){s=n;m=[X0+i*C+C/2,Y0+j*C+C/2,q]}}p.but=m;p.te=.5;if(!m&&p.cd<=0){p.saut=.5;p.cd=1.4;const l=[];for(let q=0;q<N*M;q++)if(!T[q]){const x=X0+q%N*C+22,y=Y0+(q/N|0)*C+22;l.push([H(x-p.x,y-p.y),x,y,q])}l.sort((a,b)=>a[0]-b[0]);if(l[0])p.but=l[0].slice(1)}}
   return p.but?Math.atan2(p.but[1]-p.y,p.but[0]-p.x):null};
  return{vue:()=>({T,tous,moi,pense}),bas(x,y,id,type){const v=R.v;if(type==='mouse')return saute();if(x<(v.x0+v.x1)/2&&!man.pris)man.bas(id,x,y);else saute()},glisse(x,y,id){man.glisse(id,x,y)},haut(x,y,id){man.haut(id)},touche(c){if(c==='Space')saute()},
   recoit(k,d){if(k==='c'&&Array.isArray(d.l))for(const q of d.l.slice(0,60))if(Number.isInteger(q)&&q>=0&&q<N*M&&!T[q])T[q]=.12},
   pairs(){const lit=(p,a)=>{if(!p||!Array.isArray(a)||!a.slice(0,6).every(Number.isFinite))return;p.cx=clamp(a[0],-60,480);p.cy=clamp(a[1],0,640);p.vx=clamp(a[2],-300,300);p.vy=clamp(a[3],-300,300);if(a[4])meurt(p);if(a[5]&&p.saut<=0)p.saut=.45};for(const p of J)if(p.id!==R.moi)lit(tous.get(p.id),R.etat(p.id).a);if(!R.chef)for(const p of J){const b=R.etat(p.id).bots;if(b&&typeof b==='object')for(const k in b){const q=tous.get(k);if(q&&q.bot)lit(q,b[k])}}},
   parti(id){const p=tous.get(id);if(p&&id!==R.moi)meurt(p)},
   maj(dt){if(fini)return;t+=dt;const eb=t>28?Math.floor((t-28)/4):0;for(let k=0;k<T.length;k++)if(T[k]){T[k]+=dt;const i=k%N,j=k/N|0;if(T[k]>4.5+t*.14&&Math.min(i,j,N-1-i,M-1-j)>=eb)T[k]=0}
    for(let k=0;k<T.length;k++){const i=k%N,j=k/N|0;if(Math.min(i,j,N-1-i,M-1-j)<eb)casse(k)}
    for(const p of tous.values()){p.saut=Math.max(0,p.saut-dt);p.cd=Math.max(0,p.cd-dt);if(p.mort){p.chute+=dt;continue}
     if(gere(p)){let x=0,y=0;if(p===moi)[x,y]=man.lit();else{const a=pense(p,dt);if(a!==null){x=Math.cos(a)*.86;y=Math.sin(a)*.86}}const v=p.saut>0?215:165;p.vx=x*v;p.vy=y*v;p.x+=p.vx*dt;p.y+=p.vy*dt;p.m+=H(x,y)*dt;if(p.saut<=0){const k=cs(p.x,p.y);if(vide(k)){meurt(p);continue}if(t>1.5)casse(k)}}
     else{p.cx+=p.vx*dt;p.cy+=p.vy*dt;p.x+=(p.cx-p.x)*Math.min(1,dt*12);p.y+=(p.cy-p.y)*Math.min(1,dt*12);p.m+=H(p.vx,p.vy)/165*dt}if(Math.abs(p.vx)>15)p.dir=p.vx>0?1:-1}
    env-=dt;if(R.ligne&&env<=0){env=.125;if(neufs.length){R.evt('c',{l:neufs.splice(0)})}const e=p=>[p.x|0,p.y|0,p.vx|0,p.vy|0,p.mort?1:0,p.saut>0?1:0],o={a:moi?e(moi):null,bots:null};if(R.chef){o.bots={};for(const p of tous.values())if(p.bot)o.bots[p.id]=e(p)}R.publie(o)}
    if(moi)R.score((moi.mort||t)*10);const l=vivants();if(l.length<=1||!R.ligne&&moi.mort||R.ligne&&!J.some(p=>tous.get(p.id)&&!tous.get(p.id).mort)||t>100){fini=true;const g=l.length&&moi&&!moi.mort;setTimeout(()=>R.fin((moi?moi.mort||t:0)*10+(g?200:0),g?'Dernier debout !':R.ligne?undefined:'Tu as tenu '+Math.round(moi.mort)+' secondes.'),900)}},
   dessine(g,v){fond(g,v,'#07293f','#0d5a7c');const s=performance.now()/1000;g.strokeStyle='#ffffff18';g.lineWidth=4;for(let i=0;i<12;i++){const y=v.y0+((i*70+s*18)%(v.y1-v.y0+70));g.beginPath();g.moveTo(v.x0,y);for(let x=v.x0;x<v.x1+40;x+=40)g.quadraticCurveTo(x+20,y+(i%2?9:-9),x+40,y);g.stroke()}
    const bas=[...tous.values()].sort((a,b)=>a.y-b.y),pers=p=>{const z=p.saut>0?Math.sin((1-p.saut/.5)*PI)*34:0,k=p.mort?Math.max(0,1-p.chute*1.5):1;if(!k)return;const f=(HEROS[p.h].sens||1)*p.dir;if(!p.mort){ombreSol(g,p.x,p.y,26);if(p===moi){g.strokeStyle='#ffd21f';g.lineWidth=4;g.beginPath();g.ellipse(p.x,p.y,23,9,0,0,T2);g.stroke()}}g.globalAlpha=k;perso(g,p.h,p.x,p.y+3-z+(p.mort?p.chute*70:-Math.abs(Math.sin(p.m*14))*5),76*taille(p.h)*(.4+.6*k),f,p.mort?p.chute*7:0);g.globalAlpha=1;if(!p.mort)txt(g,p.n,p.x,p.y-86*taille(p.h)-z,13,p===moi?'#ffd21f':'#fff')};
    bas.filter(p=>p.mort).forEach(pers);for(let k=0;k<N*M;k++){const e=T[k];if(e>1.15)continue;const c=e>.95?Math.max(.02,1-(e-.95)*5):1,x=X0+k%N*C+C/2+(e&&e<.95?Math.sin(e*90)*1.6:0),y=Y0+(k/N|0)*C+C/2;g.fillStyle='#0a4460';g.beginPath();g.roundRect(x-20*c,y-17*c,40*c,42*c,7);g.fill();if(c===1)plaque(g,e?'#7cccf0':(k%N+(k/N|0))%2?'#b4e6fb':'#dcf5ff',x-20,y-20,40,42,7,6);else forme(g,'#7cccf0',q=>q.roundRect(x-20*c,y-20*c,40*c,40*c,7),3);if(e){trait(g,[[x-12*c,y-13*c],[x-1,y-2],[x+11*c,y-9*c]],2.5,'#2a7ea3');trait(g,[[x-1,y-2],[x-5*c,y+13*c]],2.5,'#2a7ea3')}}
    bas.filter(p=>!p.mort).forEach(pers);dessFlot(g);txt(g,vivants().length+' debout',210,v.y0+34,32);if(moi&&moi.mort&&!fini)txt(g,'Tu es tombé, regarde la fin !',210,615,22,'#ffd21f');if(moi&&!moi.mort&&moi.cd<=0&&v.x1-v.x0<600)txt(g,'SAUT PRÊT',330,612,16,'#ffffff');man.dessine(g)}}}};

// ---------- Course de luges ----------
JEUX.luge={nom:'Course de luges',genre:'Course en direct',fond:'#3f6fd8',desc:'Dévale la montagne et arrive en bas le premier ! Évite les sapins, passe sur les flèches jaunes pour accélérer. En ligne, tu vois les luges de tes potes.',cmd:'Glisse le doigt à gauche ou à droite. PC : flèches.',court:'Évite les sapins',musique:'combat',
 vignette(g,w,h){forme(g,'#f3f9ff',q=>{q.moveTo(-10,120);q.lineTo(440,215);q.lineTo(440,310);q.lineTo(-10,310);q.closePath()},7);pose(g,D.sapin,355,150,110);g.save();g.translate(165,190);g.rotate(.2);forme(g,'#e2231a',q=>q.roundRect(-75,0,150,24,12),7);perso(g,'purple',-5,8,135);g.restore()},
 cree(R){const L=15000,J=R.joueurs,moi=J.findIndex(p=>p.id===R.moi),centre=d=>210+Math.sin(d/900)*78+Math.sin(d/370+2)*34,LARG=172;let t=0,x=centre(0)+(moi-(J.length-1)/2)*34,d=0,v=0,choc=0,boost=0,cible=null,doigt=null,pen=0,env=0,bon=0,fini=0,fini0=0;const O=[],tr=[];
  for(let y=700;y<L-300;){const n=y/L,r=R.rnd(),a=centre(y)+(R.rnd()*2-1)*(LARG-34);O.push({x:a,y,k:r<.62?'s':r<.8?'t':r<.92?'f':'c'});if(R.rnd()<.35+n*.3)O.push({x:centre(y)+(R.rnd()*2-1)*(LARG-34),y:y+30,k:'s'});y+=235-n*75+R.rnd()*90}
  const A=J.map((p,i)=>({id:p.id,n:p.n,h:p.h,x,d:0,moi:i===moi,vd:0,tx:x}));if(!R.ligne){const re=IDS.filter(h=>h!==R.heros);for(let i=0;i<3;i++){const h=re.splice(Math.random()*re.length|0,1)[0];A.push({id:'b'+i,n:HEROS[h].nom,h,x:140+i*70,d:0,bot:315+i*32+Math.random()*24,vd:0,tx:210})}}
  const P=()=>({x,d,v,O,centre,LARG});
  return{vue:P,bas(a){doigt=a;cible=x},glisse(a){if(doigt!==null){cible=cible+(a-doigt)*1.5;doigt=a}},haut(){doigt=null;cible=null},
   pairs(){for(const p of A){if(p.moi)continue;const a=R.etat(p.id).a;if(Array.isArray(a)&&a.slice(0,3).every(Number.isFinite)){p.tx=a[0];p.vd=clamp(a[2],0,900);const n=clamp(a[1],0,L+200);if(Math.abs(n-p.d)>500)p.d=n;else p.cd=n}}},
   maj(dt){t+=dt;if(fini){fini+=dt;d+=v*dt;v*=1-dt*1.5;if(fini>1)R.fin(1000+Math.max(0,(120-fini0)*25),'Arrivé en '+fini0.toFixed(1).replace('.',',')+' secondes.');return}
    choc=Math.max(0,choc-dt);boost=Math.max(0,boost-dt);const c=centre(d),hors=Math.abs(x-c)>LARG;const max=choc?60:hors?210:boost?680:400+Math.min(70,t*1.2);v+=(max-v)*Math.min(1,dt*(choc?9:v<max?1.5:2.2));const ox=x;const a=axe()[0];if(cible!==null){cible=clamp(cible,c-LARG-50,c+LARG+50);x+=clamp((cible-x)*Math.min(1,dt*12),-430*dt,430*dt)}else x+=a*330*dt;x=clamp(x,c-LARG-45,c+LARG+45);pen+=(clamp((x-ox)/dt/500,-.6,.6)-pen)*Math.min(1,dt*9);d+=v*dt;
    for(const o of O){const y=o.y-d;if(o.p||y<-40||y>40)continue;const e=Math.abs(o.x-x);if(o.k==='f'){if(e<38){o.p=1;boost=1.3;Bruit('souffle',1);flotte('TURBO !',210,220,'#ffd21f',34)}}else if(o.k==='c'){if(e<34){o.p=1;boost=Math.max(boost,.5);bon++;Bruit('grelots',.6)}}else if(e<(o.k==='s'?24:30)&&Math.abs(y)<20&&!choc){o.p=1;choc=.75;v=40;Bruit('choc');Bruit('neige',.8);flotte('AÏE',210,240,'#ff8f7a',36)}}
    tr.push([x,d]);if(tr.length>70)tr.shift();env-=dt;if(R.ligne&&moi>=0&&env<=0){env=.125;R.publie({a:[x|0,d|0,v|0]})}
    for(const p of A){if(p.moi){p.x=x;p.d=d}else if(p.bot){p.d+=Math.min(p.bot,p.bot*t/2.2)*dt;p.x+=(centre(p.d+90)+Math.sin(p.d/300+p.bot)*60-p.x)*Math.min(1,dt*3)}else{p.d+=p.vd*dt;if(p.cd!==undefined){p.cd+=p.vd*dt;p.d+=(p.cd-p.d)*Math.min(1,dt*5)}p.x+=(p.tx-p.x)*Math.min(1,dt*9)}}
    R.score(Math.min(999,d/L*1000));if(d>=L){fini=.01;fini0=t}else if(R.ligne&&t>100)R.fin(d/L*1000)},
   dessine(g,V){const Y=y=>190+(y-d);fond(g,V,'#a9cbea','#7fa9d6');const hb=V.y0-60,bb=V.y1+60;g.fillStyle='#f6fbff';g.beginPath();for(let y=hb;y<=bb;y+=30){const c=centre(d+y-190);y===hb?g.moveTo(c-LARG-20,y):g.lineTo(c-LARG-20,y)}for(let y=bb;y>=hb;y-=30)g.lineTo(centre(d+y-190)+LARG+20,y);g.closePath();g.fill();g.strokeStyle='#5f8fc4';g.lineWidth=7;g.stroke();{const q=g.createLinearGradient(centre(d)-LARG,0,centre(d)+LARG,0);q.addColorStop(0,'#6f9fd666');q.addColorStop(.22,'#6f9fd600');q.addColorStop(.78,'#6f9fd600');q.addColorStop(1,'#6f9fd666');g.fillStyle=q;g.fill()}g.fillStyle='#c4dbf1';for(let k=Math.floor((d+hb-190)/46);k*46<d+bb;k++){const q=k*46;g.beginPath();g.ellipse(centre(q)+((k*97%31)/31-.5)*300,Y(q),9+Math.abs(k*7%13),3.4,.1,0,T2);g.fill()}
    for(let k=Math.floor((d+hb-190)/90);k*90<d+bb;k++)for(const s of[-1,1]){const q=k*90,y=Y(q);pose(g,D.arbre,centre(q)+s*(LARG+62+(k*37%5)*13),y,70);if(V.x1-V.x0>620)pose(g,D.arbre,centre(q)+s*(LARG+165+(k*53%7)*22),y+40,86)}
    if(tr.length>2)for(const e of[-13,13]){g.strokeStyle='#c3dbf2';g.lineWidth=5;g.beginPath();tr.forEach((p,i)=>i?g.lineTo(p[0]+e,Y(p[1])):g.moveTo(p[0]+e,Y(p[1])));g.stroke()}
    const yl=Y(L);if(yl<bb)for(let i=0;i<18;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#111':'#fff';g.fillRect(centre(L)-LARG-10+i*20,yl+j*18,20,18)}
    const l=[];for(const o of O){const y=Y(o.y);if(y<hb||y>bb||o.p&&o.k!=='s'&&o.k!=='t')continue;l.push([y,()=>{if(o.k==='s')pose(g,D.sapin,o.x,y-18,70,o.p?.3:0);else if(o.k==='t')pose(g,D.tas,o.x,y,66);else if(o.k==='c')pose(g,D.cadeau,o.x,y,36);else for(let i=0;i<3;i++)forme(g,'#ffc400',q=>{const z=y-20+i*17+Math.sin(t*9)*2;q.moveTo(o.x-26,z);q.lineTo(o.x,z+13);q.lineTo(o.x+26,z);q.lineTo(o.x+26,z+9);q.lineTo(o.x,z+22);q.lineTo(o.x-26,z+9);q.closePath()},3)}])}
    for(const p of A){const y=Y(p.d);if(y<hb||y>bb)continue;l.push([y+.1,()=>{ombreSol(g,p.x,y+22,38);g.save();g.translate(p.x,y);g.globalAlpha=p.moi||p.bot?1:.92;g.rotate(p.moi?-pen*.5+(choc?Math.sin(t*40)*.25:0):0);forme(g,p.moi?'#e2231a':HEROS[p.h].coul,q=>q.roundRect(-21,-28,42,58,14),4);trait(g,[[-15,-24],[-15,34]],4,'#6b3a14');trait(g,[[15,-24],[15,34]],4,'#6b3a14');perso(g,p.h,0,14,74*taille(p.h));g.restore();g.globalAlpha=1;txt(g,p.n,p.x,y-72,14,p.moi?'#ffd21f':'#fff')}])}
    l.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());neige(g,V,0,-d*.5);if(boost){g.strokeStyle='#ffffff90';g.lineWidth=4;for(let i=0;i<14;i++){const a=V.x0+(i*97%(V.x1-V.x0)),b=V.y0+((i*173-d*1.5)%(V.y1-V.y0)+(V.y1-V.y0))%(V.y1-V.y0);trait(g,[[a,b],[a,b+46]],4,'#ffffff90')}}
    const rg=A.filter(p=>p.d>d).length+1;txt(g,fini?'ARRIVÉE !':rg+(rg===1?'er':'e'),210,V.y0+42,46,rg===1?'#ffd21f':'#fff');const bx=V.x0+16,bh=300,by=190;g.fillStyle='#0b1626a0';g.fillRect(bx-3,by,6,bh);for(const p of A){const y=by+clamp(p.d/L,0,1)*bh;rond(g,p.moi?'#ffd21f':HEROS[p.h].coul,bx,y,p.moi?9:7,3)}txt(g,Math.round(v/5)+' km/h',210,V.y1-24,20);dessFlot(g)}}}};

// ---------- Quiz ----------
// question|bonne réponse|trois mauvaises
const QZ=`Combien y a-t-il de joueurs par équipe sur un terrain de foot ?|11|10|12|9
Quelle est la capitale de l'Australie ?|Canberra|Sydney|Melbourne|Perth
Quelle planète est la plus proche du Soleil ?|Mercure|Vénus|Mars|La Terre
Quelle est la plus grande planète du système solaire ?|Jupiter|Saturne|Neptune|Uranus
Combien de cases a un échiquier ?|64|81|100|49
Dans quel pays est né le sushi tel qu'on le connaît ?|Japon|Chine|Corée du Sud|Thaïlande
Combien de cœurs a une pieuvre ?|3|1|2|8
Quel animal est le plus rapide sur terre ?|Le guépard|Le lion|Le cheval|Le lévrier
Quel est le plus gros animal du monde ?|La baleine bleue|L'éléphant|Le requin baleine|La girafe
Qui a peint la Joconde ?|Léonard de Vinci|Picasso|Van Gogh|Michel-Ange
Quel est le nom du frère de Mario ?|Luigi|Wario|Toad|Yoshi
Comment s'appelle le hérisson bleu de Sega ?|Sonic|Tails|Knuckles|Crash
Dans Minecraft, quel monstre explose près de toi ?|Le Creeper|Le Zombie|L'Enderman|Le Squelette
Dans Pokémon, de quel type est Pikachu ?|Électrik|Feu|Eau|Plante
Combien de boules faut-il réunir dans Dragon Ball ?|7|5|9|12
Dans Naruto, quel démon est enfermé en Naruto ?|Le renard à neuf queues|Le loup à trois queues|Le dragon à cinq queues|Le tigre à deux queues
Quel fruit Luffy a-t-il mangé pour avoir un corps élastique ?|Un fruit du démon|Une pomme d'or|Une banane magique|Une pêche divine
Dans Jujutsu Kaisen, qui porte un bandeau sur les yeux ?|Satoru Gojo|Yuji Itadori|Nobara Kugisaki|Panda
Dans Death Note, que faut-il écrire dans le cahier ?|Un nom|Une date|Un dessin|Un numéro
Quel gaz les plantes absorbent-elles pour grandir ?|Le dioxyde de carbone|L'oxygène|L'hélium|Le méthane
À quelle température l'eau bout-elle au niveau de la mer ?|100 °C|90 °C|80 °C|120 °C
Combien de côtés a un hexagone ?|6|5|7|8
Combien font 7 x 8 ?|56|54|48|63
Combien font 12 x 12 ?|144|124|132|148
Quel est le plus long fleuve de France ?|La Loire|La Seine|Le Rhône|La Garonne
Quelle est la plus haute montagne du monde ?|L'Everest|Le K2|Le mont Blanc|Le Kilimandjaro
En quelle année l'homme a-t-il marché sur la Lune ?|1969|1959|1975|1981
En quelle année a commencé la Révolution française ?|1789|1689|1815|1914
Combien de minutes dure un match de foot sans prolongation ?|90|80|100|60
Quel pays a gagné la Coupe du monde de foot 2018 ?|La France|La Croatie|Le Brésil|L'Allemagne
Quel pays a gagné la Coupe du monde de foot 2022 ?|L'Argentine|La France|Le Maroc|Le Brésil
Combien de points vaut un panier marqué de loin au basket ?|3|2|4|1
De quelle couleur est le maillot du leader du Tour de France ?|Jaune|Vert|Rouge|Blanc
Combien de dents a un adulte, dents de sagesse comprises ?|32|28|30|36
Quel organe pompe le sang ?|Le cœur|Le foie|Les poumons|Les reins
Combien de pattes a une araignée ?|8|6|10|12
Quel oiseau ne sait pas voler ?|L'autruche|L'aigle|La mouette|Le hibou
Quel animal dort debout et a un très long cou ?|La girafe|Le zèbre|Le chameau|L'hippopotame
Avec quoi fait-on des frites ?|Des pommes de terre|Du maïs|Du riz|Du blé
Avec quoi fait-on le houmous ?|Des pois chiches|Des lentilles|Des fèves|Du maïs
De quel pays vient la pizza ?|L'Italie|La Grèce|L'Espagne|La Turquie
Quel fruit sert à faire le guacamole ?|L'avocat|Le kiwi|La mangue|Le citron vert
Combien y a-t-il de rennes dans la chanson avec Rudolphe ?|9|7|8|12
Quel jour ouvre-t-on la première case du calendrier de l'avent ?|Le 1er décembre|Le 24 novembre|Le 6 décembre|Le 25 décembre
De quelle couleur est le nez de Rudolphe le renne ?|Rouge|Noir|Bleu|Vert
Quel sport se joue avec une raquette et un volant ?|Le badminton|Le tennis|Le squash|Le ping-pong
Combien de couleurs compte-t-on dans un arc-en-ciel ?|7|5|6|9
Quel métal est liquide à température ambiante ?|Le mercure|Le fer|Le plomb|L'argent
Quel est le symbole chimique de l'or ?|Au|Or|Ag|Go
Combien de secondes y a-t-il dans une heure ?|3600|6000|360|1800
Quelle langue parle-t-on au Brésil ?|Le portugais|L'espagnol|Le brésilien|Le français
Quelle est la capitale de l'Espagne ?|Madrid|Barcelone|Séville|Valence
Quelle est la capitale du Canada ?|Ottawa|Toronto|Montréal|Vancouver
Quel océan sépare la France des États-Unis ?|L'Atlantique|Le Pacifique|L'Indien|L'Arctique
Quel pays a la forme d'une botte ?|L'Italie|La Grèce|Le Portugal|La Norvège
Dans quelle ville se trouve le Colisée ?|Rome|Athènes|Madrid|Istanbul
Qui est le papa de Simba dans Le Roi Lion ?|Mufasa|Scar|Rafiki|Timon
Comment s'appelle l'école de Harry Potter ?|Poudlard|Beauxbâtons|Durmstrang|Azkaban
Quel super-héros vient de la planète Krypton ?|Superman|Batman|Thor|Iron Man
Quel animal a mordu Peter Parker ?|Une araignée|Une chauve-souris|Un serpent|Un scorpion
Quelle est l'étoile la plus proche de la Terre ?|Le Soleil|L'étoile polaire|Sirius|Bételgeuse
Combien de jours compte une année bissextile ?|366|365|364|367`.split('\n').map(l=>l.split('|'));
const lignes=(g,s,l,t)=>{g.font='900 '+t+'px Impact,"Arial Black","Roboto Condensed",sans-serif';const r=[];let a='';for(const m of s.split(' ')){const b=a?a+' '+m:m;if(g.measureText(b).width>l&&a){r.push(a);a=m}else a=b}r.push(a);return r};
JEUX.quiz={nom:'Le Quiz du Grec',genre:'Culture, rapidité',fond:'#0f8a5f',desc:'10 questions : foot, jeux vidéo, animés, bouffe, sciences… Plus tu réponds vite, plus tu marques, et les bonnes réponses à la suite rapportent plus.',cmd:'Touche la bonne réponse. PC : clic ou touches 1 à 4.',court:'Réponds vite',musique:'rapicity',volume:.2,
 vignette(g,w,h){[['#e2231a',205,95],['#2f8bff',315,95],['#ffcf12',205,190],['#35b04a',315,190]].forEach(([c,x,y])=>forme(g,c,q=>q.roundRect(x-48,y-38,96,76,14),6));txt(g,'?',258,140,120,'#fff');perso(g,'mitzer',85,292,200)},
 cree(R){const B=QZ.slice(),Q=[];for(let i=0;i<10;i++){const q=B.splice(R.rnd()*B.length|0,1)[0],c=q.slice(1),b=c[0];for(let k=3;k;k--){const j=R.rnd()*(k+1)|0;[c[k],c[j]]=[c[j],c[k]]}Q.push({q:q[0],c,b:c.indexOf(b)})}const TQ=12;let n=0,t=0,rep=null,att=0,pts=0,bons=0,serie=0;const Y=i=>300+i*78,CO=['#e2231a','#2f8bff','#e0a800','#35b04a'];
  const rend=i=>{if(rep!==null||n>9)return;rep=i;att=i===Q[n].b?1.1:2;if(i===Q[n].b){bons++;serie++;Bruit('cloche',.6);const p=50+Math.round((1-t/TQ)*50)+Math.min(50,(serie-1)*10);pts+=p;R.score(pts);flotte('+'+p,210,270,'#ffd21f',36)}else{serie=0;Bruit('bois',.7);flotte(i<0?'TROP TARD':'RATÉ',210,270,'#ff8f7a',34)}};
  return{vue:()=>({b:Q[n]&&Q[n].b,rep}),bas(x,y){for(let i=0;i<4;i++)if(x>10&&x<410&&Math.abs(y-Y(i)-33)<36)rend(i)},touche(c){const m=/^(?:Digit|Numpad)([1-4])$/.exec(c);if(m)rend(m[1]-1)},
   maj(dt){if(rep===null){t+=dt;if(t>=TQ)rend(-1)}else if((att-=dt)<=0){if(++n>9){n=9;rep=-2;att=99;return R.fin(pts,bons+(bons>1?' bonnes réponses':' bonne réponse')+' sur 10.')}t=0;rep=null}},
   dessine(g,v){fond(g,v,'#0a4d38','#0f8a5f');const q=Q[n];txt(g,'Question '+(n+1)+' / 10',14,34,20,'#bff0d8','left');txt(g,String(pts),406,34,28,'#ffd21f','right');g.fillStyle='#0b1626';g.fillRect(14,56,392,14);g.fillStyle=t>TQ*.7?'#ff6a5a':'#ffd21f';g.fillRect(14,56,392*(1-t/TQ),14);plaque(g,'#f4f8ff',14,84,392,168,16,7);let s=30,l=lignes(g,q.q,356,s);while(l.length*s*1.15>146&&s>18)l=lignes(g,q.q,356,--s);l.forEach((x,i)=>txt(g,x,210,168+(i-(l.length-1)/2)*s*1.15,s,'#141a24','center',0));
    q.c.forEach((c,i)=>{const y=Y(i),ok=rep!==null&&i===q.b,no=rep===i&&!ok;g.globalAlpha=rep!==null&&!ok&&!no?.35:1;plaque(g,ok?'#2fcf55':no?'#8d1d17':CO[i],14,y,392,66,14,8);let z=26;while(z>14&&lignes(g,c,350,z).length>1)z--;txt(g,c,210,y+34,z);g.globalAlpha=1});dessFlot(g)}}}};

// ---------- Bataille navale ----------
JEUX.navale={nom:'Touché-coulé',genre:'Réflexion',fond:'#0d5fa0',table:true,max:2,min:2,regarde:true,desc:'La bataille navale : trouve et coule les 4 bateaux d\'en face avant qu\'il trouve les tiens. Touché, tu rejoues.',cmd:'Touche une case de la grande grille pour tirer.',musique:'rapicity',volume:.15,
 opts:[{cle:'d',nom:'Ordinateur',choix:['Facile','Normal','Dur'],def:1,ligne:1,seul:1}],
 vignette(g,w,h){g.strokeStyle='#ffffff40';g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.moveTo(i*56,0);g.lineTo(i*56,h);g.moveTo(0,i*56);g.lineTo(w,i*56);g.stroke()}forme(g,'#8b98ab',q=>{q.moveTo(150,190);q.lineTo(400,190);q.lineTo(370,250);q.lineTo(185,250);q.closePath()},8);forme(g,'#c5cedb',q=>q.roundRect(230,140,90,50,8),7);trait(g,[[275,140],[275,95]],9);perso(g,'koro',85,295,190);rond(g,'#e2231a',340,110,20,6)},
 cree(R){const N=8,LG=[4,3,3,2];let ds;if(R.ligne)ds=R.rnd()<.5?R.joueurs:R.joueurs.slice().reverse();else ds=[{id:'moi',n:R.nom,h:R.heros},{id:'ordi',n:'Ordinateur',h:R.heros==='wotoz'?'mitzer':'wotoz'}];
  const pose1=()=>{for(;;){const B=[],o=new Set();let ok=true;for(const l of LG){let k=0;for(;k<200;k++){const v=R.rnd()<.5,x=R.rnd()*(v?N:N-l+1)|0,y=R.rnd()*(v?N-l+1:N)|0,c=Array.from({length:l},(_,i)=>(y+(v?i:0))*N+x+(v?0:i));if(c.some(q=>o.has(q)))continue;c.forEach(q=>{const a=q%N,b=q/N|0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(a+i>=0&&a+i<N&&b+j>=0&&b+j<N)o.add((b+j)*N+a+i)});B.push({c,v,t:0});break}if(k===200){ok=false;break}}if(ok)return B}};
  const F=[pose1(),pose1()],S=[new Map(),new Map()];/* S[i] : tirs reçus par i */let t=0,fini=false,pense=0,ann='',at=0,ecl=[];const moi=ds.findIndex(p=>p.id===R.moi),L=[];
  const app=m=>{if(fini||!Number.isInteger(m)||m<0||m>63||S[1-t].has(m))return false;const c=1-t,b=F[c].find(z=>z.c.includes(m));S[c].set(m,b?1:0);Bruit(b?'boum':'plouf',b?.6:.9);ecl.push({c,m,t:.6,b:!!b});at=1.6;if(b){b.t++;ann=b.t===b.c.length?'COULÉ !':'TOUCHÉ !';if(F[c].every(z=>z.t===z.c.length)){fini=true;const g=ds[t];setTimeout(()=>{if(R.ligne)R.fin(g.id===R.moi?1:0,'Toute la flotte est coulée');else R.fin(0,g.id==='moi'?'Tu as gagné !':g.n+' gagne')},1100)}}else{ann="À L'EAU";t=c}return true};
  const joue=m=>{if(app(m)){L.push(m);R.publie({l:L.slice()})}};
  const ia=()=>{const s=S[0],niv=R.opt.d??1,li=[];const tch=[];for(const b of F[0])if(b.t&&b.t<b.c.length)b.c.forEach(q=>s.has(q)&&tch.push(q));if(niv&&tch.length){const h=tch.every(q=>(q/N|0)===(tch[0]/N|0)),ve=tch.every(q=>q%N===tch[0]%N);for(const q of tch)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){if(tch.length>1&&(h&&b||ve&&!h&&a))continue;const x=q%N+a,y=(q/N|0)+b;if(x>=0&&y>=0&&x<N&&y<N&&!s.has(y*N+x))li.push(y*N+x)}}if(!li.length)for(let q=0;q<64;q++)if(!s.has(q)&&(niv<2||(q%N+(q/N|0))%2===0))li.push(q);if(!li.length)for(let q=0;q<64;q++)if(!s.has(q))li.push(q);return li[Math.random()*li.length|0]};
  const C=44,X0=34,Y0=74,c2=19,X2=134,Y2=462;
  const grille=(g,i,X,Y,c,montre)=>{plaque(g,'#0d2f55',X-7,Y-7,c*N+14,c*N+14,9,4);for(let q=0;q<64;q++){g.fillStyle=(q%N+(q/N|0))%2?'#1f6fb4':'#2b82c9';g.fillRect(X+q%N*c,Y+(q/N|0)*c,c+.4,c+.4)}for(const b of F[i])if(montre||b.t===b.c.length){const a=b.c[0],w=(b.v?1:b.c.length)*c,h=(b.v?b.c.length:1)*c;plaque(g,b.t===b.c.length?'#6b2a2a':'#9fb0c6',X+a%N*c+c*.1,Y+(a/N|0)*c+c*.1,w-c*.2,h-c*.2,c*.36,c*.1)}for(const[q,r]of S[i]){const x=X+q%N*c+c/2,y=Y+(q/N|0)*c+c/2;if(r){rond(g,'#ff7a1c',x,y,c*.3,Math.max(1.5,c/14));rond(g,'#ffd21f',x,y,c*.15,0)}else{g.strokeStyle='#ffffffc0';g.lineWidth=c/12;g.beginPath();g.arc(x,y,c*.2,0,T2);g.stroke()}}};
  return{vue:()=>({t,moi,S,F}),pairs(){if(!R.ligne)return;for(const p of ds){if(p.id===R.moi)continue;const l=R.etat(p.id).l;if(!Array.isArray(l)||l.length<=L.length||l.length>140||!L.every((m,i)=>m===l[i]))continue;for(let i=L.length;i<l.length;i++){if(!app(l[i]))break;L.push(l[i])}}if(!R.spect&&L.length>(R.etat(R.moi).l||[]).length)R.publie({l:L.slice()})},
   parti(id){const k=ds.findIndex(p=>p.id===id);if(!fini&&k>=0&&!R.spect){fini=true;R.fin(1,'Ton adversaire est parti')}},
   maj(dt){at-=dt;if(!R.ligne&&!fini&&t===1){pense+=dt;if(pense>1){pense=0;joue(ia())}}else pense=0;if(R.ligne&&!fini)for(const p of ds)if(p.id!==R.moi&&R.etat(p.id).parti)this.parti(p.id)},
   bas(x,y){if(fini||R.spect||t!==(moi<0?0:moi))return;const a=Math.floor((x-X0)/C),b=Math.floor((y-Y0)/C);if(a>=0&&b>=0&&a<N&&b<N)joue(b*N+a)},
   dessine(g,v){fond(g,v,'#083358','#1577bd');const m=moi<0?0:moi,ad=1-m;txt(g,'Mer de '+ds[ad].n,X0,34,22,'#fff','left');perso(g,ds[ad].h,375,64,ds[ad].h==='wotoz'?44:58);grille(g,ad,X0,Y0,C,fini);const tour=t===m&&!R.spect&&!fini;if(tour){g.strokeStyle='#ffd21f';g.lineWidth=5+Math.sin(performance.now()/160)*2;g.strokeRect(X0-9,Y0-9,C*N+18,C*N+18)}
    grille(g,m,X2,Y2,c2,!R.spect);txt(g,R.spect?'Mer de '+ds[m].n:'Ta mer',X2-14,500,16,'#fff','right');perso(g,ds[m].h,60,610,ds[m].h==='wotoz'?70:92);
    for(let i=ecl.length;i--;){const e=ecl[i];e.t-=1/60;if(e.t<=0){ecl.splice(i,1);continue}const[X,Y,c]=e.c===ad?[X0,Y0,C]:[X2,Y2,c2],r=c*(1.4-e.t*1.6);g.globalAlpha=e.t*1.5;rond(g,e.b?'#ff7a1c':'#dff3ff',X+e.m%N*c+c/2,Y+(e.m/N|0)*c+c/2,Math.max(1,r),0);g.globalAlpha=1}
    if(at>0)txt(g,ann,210,250,54,ann[0]==='À'?'#cfeaff':'#ffd21f');txt(g,fini?'Terminé !':R.spect?'Au tour de '+ds[t].n:tour?'À toi de tirer':ds[t].n+' vise…',350,540,17,'#ffd21f')}}}};

// ---------- Mot mystère ----------
const sansAcc=s=>s.replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
JEUX.mot={nom:'Mot mystère',genre:'Lettres',fond:'#b3401f',desc:'Trouve le mot lettre par lettre avant que le kebab soit entièrement mangé. Enchaîne le plus de mots possible en 90 secondes.',cmd:'Touche les lettres. PC : tape au clavier.',court:'Trouve les lettres',musique:'rapicity',volume:.2,
 vignette(g,w,h){'KE_AB'.split('').forEach((c,i)=>{forme(g,c==='_'?'#ffd21f':'#fff',q=>q.roundRect(120+i*58,95,52,66,9),5);txt(g,c==='_'?'?':c,146+i*58,130,38,'#141a24','center',0)});perso(g,'joker',75,292,190);pose(g,D.grec,300,235,90)},
 cree(R){const L=MOTS.filter(m=>m.length<13&&!/ (à|de) /.test(m)),MAX=6,LET=['AZERTYUIOP','QSDFGHJKLM','WXCVBN'];let reste=90,mot,brut,vu,rate,ok=0,pts=0,n=0,fin=0,perdu=false;const nouv=()=>{brut=L.splice(R.rnd()*L.length|0,1)[0];mot=sansAcc(brut);vu=new Set();rate=0;fin=0;perdu=false};nouv();
  const B=[];LET.forEach((l,j)=>[...l].forEach((c,i)=>B.push({c,x:210+(i-(l.length-1)/2)*41,y:470+j*54})));
  const met=c=>{if(fin>0||vu.has(c))return;vu.add(c);if(mot.includes(c))Bruit('bois',.6);if(!mot.includes(c)){rate++;Bruit(rate>=MAX?'avale':'croque',.8);if(rate>=MAX){fin=1.8;perdu=true;flotte('MANGÉ !',210,150,'#ff8f7a',38)}}else if([...mot].every(x=>!/[A-Z]/.test(x)||vu.has(x))){const p=40+mot.replace(/[^A-Z]/g,'').length*5+(MAX-rate)*10;pts+=p;ok++;Bruit('cloche',.7);R.score(pts);fin=.9;flotte('+'+p,210,150,'#ffd21f',42)}};
  return{vue:()=>({mot,vu,fin}),bas(x,y){for(const b of B)if(Math.abs(x-b.x)<21&&Math.abs(y-b.y)<27)return met(b.c)},touche(c,k){if(k&&k.length===1){const l=sansAcc(k);if(/^[A-Z]$/.test(l))met(l)}},
   maj(dt){reste-=dt;if(fin>0&&(fin-=dt)<=0)nouv();if(reste<=0)R.fin(pts,combien(ok,'mot trouvé','mots trouvés'))},
   dessine(g,v){fond(g,v,'#5f1d0c','#b3401f');const u=1-rate/MAX;g.save();g.translate(210,170);const w=D.grec.w*1.75,h=D.grec.h*1.75;if(u>0){g.beginPath();g.moveTo(-w,h);g.lineTo(-w,-h/2+h*(1-u));for(let i=0;i<=8;i++)g.quadraticCurveTo(-w/2+(i-.5)*w/8,-h/2+h*(1-u)+(rate?16:0),-w/2+i*w/8,-h/2+h*(1-u));g.lineTo(w,h);g.closePath();g.clip();g.drawImage(D.grec,-w/2,-h/2,w,h)}g.restore();
    const M=[...mot],s=Math.min(44,392/M.length),r=s*.88;M.forEach((c,i)=>{const x=210+(i-(M.length-1)/2)*s;if(!/[A-Z]/.test(c)){if(c==='-')txt(g,'-',x,360,30);return}const m=vu.has(c)||perdu;plaque(g,vu.has(c)?'#fff6e4':perdu?'#ff9d8e':'#7a2a12',x-r/2,332,r,56,7,5);if(m)txt(g,c,x,361,s*.72,'#141a24','center',0)});
    for(const b of B){const d=vu.has(b.c),o=d&&mot.includes(b.c);plaque(g,!d?'#ffe9c4':o?'#2fb84c':'#5d4a43',b.x-18,b.y-24,36,48,8,6);txt(g,b.c,b.x,b.y+1,23,d?'#ffffffa0':'#141a24','center',0)}
    txt(g,String(Math.max(0,Math.ceil(reste))),210,v.y0+34,38,reste<10?'#ff8f7a':'#fff');txt(g,String(pts),v.x0+20,v.y0+34,28,'#ffd21f','left');dessFlot(g)}}}};

// ---------- Casse-briques ----------
JEUX.briques={nom:'Casse-cadeaux',genre:'Classique',fond:'#7a2ab0',desc:'Fais rebondir la boule de neige pour casser tous les blocs. Attrape les bonus : grande luge, trois boules, vie en plus.',cmd:'Glisse le doigt ou la souris. PC : flèches aussi.',court:'Ne laisse pas tomber la boule',musique:'heros',volume:.28,
 vignette(g,w,h){for(let i=0;i<6;i++)for(let j=0;j<3;j++)if((i+j*2)%7)forme(g,['#e2231a','#ffcf12','#2f8bff'][j],q=>q.roundRect(152+i*44,18+j*34,40,29,6),4);rond(g,'#fff',280,170,17,6);forme(g,'#e2231a',q=>q.roundRect(205,232,150,24,12),6);perso(g,'resop',75,292,190)},
 cree(R){const CO=['#e2231a','#ff8a1c','#ffcf12','#35b04a','#2f8bff','#c04fff'],NX=8,BW=49,BH=24;let br=[],niv=0,bo=[],px=210,pw=94,grand=0,vies=3,pts=0,combo=0,t=0,rebonds=0,bon=[],att=1,cl=null,part=[];
  const niveau=()=>{br=[];const f=niv%5,nl=Math.min(9,5+niv);for(let j=0;j<nl;j++)for(let i=0;i<NX;i++){const s=f===0||f===1&&(i+j)%2===0||f===2&&Math.abs(i-3.5)<=j+.5||f===3&&(i!==3&&i!==4||j%3===0)||f===4&&(j%2===0||i%3===0);if(s)br.push({x:14+i*BW,y:92+j*(BH+4),c:j%6,v:j<(niv>1?2:1)&&niv?2:1})}bo=[];att=1;niv++};niveau();
  const boule=(x,y,a,v)=>({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v}),vit=()=>Math.min(560,350+niv*22+t*.6);
  const eclat=(x,y,c)=>{for(let i=0;i<8;i++)part.push({x,y,vx:(Math.random()-.5)*300,vy:(Math.random()-.8)*260,t:.5,c})};
  return{vue:()=>({bo,px,bon,br,att,vies}),bas(x){cl=x},glisse(x){cl=x},haut(){},
   maj(dt){t+=dt;const a=axe()[0];if(a){px+=a*480*dt;cl=null}else if(cl!==null)px+=(cl-px)*Math.min(1,dt*22);grand=Math.max(0,grand-dt);const w=pw+(grand?55:0);px=clamp(px,8+w/2,412-w/2);
    if(att>0){att-=dt;if(att<=0){bo=[boule(px,572,-PI/2+(R.rnd()-.5)*.7,vit())]}}
    for(const b of bo){const n=Math.ceil(H(b.vx,b.vy)*dt/6);for(let k=0;k<n;k++){b.x+=b.vx*dt/n;b.y+=b.vy*dt/n;if(b.x<17){b.x=17;b.vx=Math.abs(b.vx)}if(b.x>403){b.x=403;b.vx=-Math.abs(b.vx)}if(b.y<82){b.y=82;b.vy=Math.abs(b.vy)}
      if(b.vy>0&&b.y>576&&b.y<594&&Math.abs(b.x-px)<w/2+9){const q=clamp((b.x-px)/(w/2),-1,1),v=vit();Bruit('bois',.5);let an=q*1.05;if(++rebonds>5&&br.length){const c=br[Math.random()*br.length|0],z=Math.atan2(c.x+22-b.x,b.y-c.y-12);an=clamp(z,-1.15,1.15);rebonds=3}b.vx=Math.sin(an)*v;b.vy=-Math.cos(an)*v;combo=0}
      for(const r of br){if(r.p)continue;const x=clamp(b.x,r.x,r.x+BW-4),y=clamp(b.y,r.y,r.y+BH),d=H(b.x-x,b.y-y);if(d<9){if(Math.abs(b.x-x)>Math.abs(b.y-y))b.vx=Math.sign(b.x-x||1)*Math.abs(b.vx);else b.vy=Math.sign(b.y-y||-Math.sign(b.vy))*Math.abs(b.vy);rebonds=0;if(--r.v<=0){r.p=1;combo++;Bruit('jeton',.45,.9+Math.min(14,combo)*.04);pts+=10+Math.min(40,combo*2);eclat(r.x+22,r.y+12,CO[r.c]);const z=R.rnd();if(z<.13)bon.push({x:r.x+22,y:r.y,k:z<.055?'g':z<.115?'m':'v'})}else{pts+=5;Bruit('fer',.25,1.3)}break}}}
     if(Math.abs(b.vy)<60)b.vy=60*(b.vy<0?-1:1)}
    br=br.filter(r=>!r.p);bo=bo.filter(b=>b.y<660);for(const b of bon){b.y+=150*dt;if(b.y>572&&b.y<604&&Math.abs(b.x-px)<w/2+16){b.p=1;pts+=20;Bruit('bouchon');if(b.k==='g'){grand=12;flotte('GRANDE LUGE',210,440)}else if(b.k==='v'){vies=Math.min(5,vies+1);flotte('+1 VIE',210,440,'#7dff9a')}else{const s=bo[0]||{x:px,y:560};if(bo.length<9)for(const e of[-.6,.6])bo.push(boule(s.x,s.y,-PI/2+e,vit()));flotte('TROIS BOULES',210,440)}}}bon=bon.filter(b=>!b.p&&b.y<660);
    for(const p of part){p.t-=dt;p.vy+=600*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}part=part.filter(p=>p.t>0);R.score(pts);
    if(!br.length){pts+=200;Bruit('cloche');flotte('NIVEAU '+(niv+1),210,330,'#ffd21f',44);bon=[];niveau()}else if(!bo.length&&att<=0){vies--;Bruit('verre',.8);combo=0;grand=0;if(vies<=0)return R.fin(pts,'Niveau '+niv+' atteint.');att=1}
    if(R.ligne&&t>120)R.fin(pts)},
   dessine(g,v){fond(g,v,'#2c0d47','#7a2ab0');g.fillStyle='#0000003a';g.fillRect(8,72,404,v.y1-72);trait(g,[[8,v.y1],[8,72],[412,72],[412,v.y1]],7,'#111');for(const r of br){plaque(g,r.v>1?'#aebccd':CO[r.c],r.x,r.y,BW-4,BH,6,5);if(!(r.v>1)){g.fillStyle='#ffffff70';g.fillRect(r.x+20,r.y+1,5,BH-6)}}
    for(const b of bon)b.k==='v'?pose(g,D.grec,b.x,b.y,34):(bille(g,b.k==='g'?'#35b04a':'#2f8bff',b.x,b.y,18),txt(g,b.k==='g'?'↔':'×3',b.x,b.y+1,17));for(const p of part){g.fillStyle=p.c;g.globalAlpha=p.t*2;g.fillRect(p.x-4,p.y-4,8,8)}g.globalAlpha=1;
    const w=pw+(grand?55:0);trait(g,[[px-w/2+12,602],[px+w/2-12,602]],5,'#6b3a14');plaque(g,'#e2231a',px-w/2,582,w,19,9,5);if(att>0)bille(g,'#dfeefc',px,570,11.5);for(const b of bo)bille(g,'#dfeefc',b.x,b.y,11.5);txt(g,String(pts),210,Math.max(v.y0+36,34),36);for(let i=0;i<vies;i++)rond(g,'#e2231a',28+i*24,44,8,3);txt(g,'Niv. '+niv,400,44,19,'#e3c6ff','right');dessFlot(g)}}}};
}
