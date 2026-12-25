// Choc des Potes : fiches des combattants, coups, projectiles, objets et poses. Que des données, aucun affichage.
// Unités : 1 = 1 mètre, temps en images de 1/60 s, angles en degrés (0 devant, 90 en haut, 180 derrière).
// touche : {de,a images actives, x,y,r cercle devant le héros, dg dégâts, ang, b recul de base, g recul ajouté par 100 %}

// ---------- Poses (angles des articulations de Perso) ----------
// dx/gx bras droit/gauche (-1.57 devant, -3 en l'air), cd/cg coudes, jd/jg jambes, nd/ng genoux, tx/ty/tz torse, ex/ey tête, hy hauteur ajoutée, rz bascule du corps, dz/gz écartement
export const POSES={
 garde:{dx:-.8,dz:-.12,cd:-1.75,gx:-1.05,gz:.12,cg:-1.55,tx:.12,hy:-.03,jg:-.3,jd:.28,ng:.4,nd:.4},
 bouclier:{dx:-1.35,dz:.45,cd:-1.7,gx:-1.35,gz:-.45,cg:-1.7,tx:.3,hy:-.12,jg:-.75,jd:-.3,ng:1.15,nd:.95,ex:.15},
 bord:{dx:-2.95,dz:-.1,cd:-.1,gx:-2.95,gz:.1,cg:-.1,tx:-.08,jg:-.35,jd:.12,ng:.8,nd:.35,ex:-.35},
 tient:{dx:-1.5,dz:.15,cd:-.2,gx:-1.5,gz:-.15,cg:-.2,tx:.12,jg:-.4,jd:.35,ng:.4,nd:.2},
 tenu:{dx:-.4,dz:-.9,cd:-.4,gx:-.4,gz:.9,cg:-.4,tx:-.25,ex:-.3,jg:-.3,jd:.15,ng:.6,nd:.5,hy:.05},
 poingA:{dx:.75,dz:-.35,cd:-2,gx:-1,gz:0,cg:-1.3,ty:-.6,tx:.02,jg:-.35,jd:.35,ng:.4,nd:.3},
 poingF:{dx:-1.57,dz:.05,cd:0,gx:.35,gz:.25,cg:-1.7,ty:.75,tx:.24,jg:-.65,ng:.55,jd:.55,nd:.15},
 gaucheA:{gx:.75,gz:.35,cg:-2,dx:-1,dz:0,cd:-1.3,ty:.6,tx:.02,jg:.3,jd:-.35,ng:.3,nd:.4},
 gaucheF:{gx:-1.57,gz:-.05,cg:0,dx:.35,dz:-.25,cd:-1.7,ty:-.75,tx:.24,jd:-.65,nd:.55,jg:.55,ng:.15},
 piedA:{jd:.75,nd:1.7,jg:-.1,ng:.2,tx:.12,gx:-.9,dx:.4,cg:-.8,cd:-.8,ty:-.3},
 piedF:{jd:-1.65,nd:0,jg:.12,ng:.12,tx:-.5,gx:.6,gz:.5,dx:.8,dz:-.5,cg:-.5,cd:-.4,ty:.35,ex:.35},
 hautA:{dx:.7,cd:-1.6,gx:-.6,cg:-1.2,hy:-.2,tx:.4,jg:-.95,jd:-.7,ng:1.6,nd:1.4,ty:-.35},
 hautF:{dx:-3.05,dz:-.05,cd:0,gx:.45,gz:.35,cg:-.6,tx:-.2,ty:.45,hy:.09,jg:-.55,ng:.9,jd:.12,nd:0,ex:-.35},
 basA:{hy:-.22,jg:-1.2,ng:1.8,jd:-.6,nd:1.5,tx:.45,dx:.4,gx:-.7,cg:-.8,cd:-.8},
 basF:{hy:-.3,jg:-1.3,ng:2.1,jd:-1.5,nd:.02,tx:.25,dx:.9,gx:-.8,gz:.5,cg:-.3,cd:-.3,ty:.35},
 etoileF:{dx:-1.57,dz:-1.35,cd:0,gx:-1.57,gz:1.35,cg:0,jg:-1.1,jd:-1.1,ng:1.7,nd:1.7,tx:.15},
 vrilleF:{dx:0,dz:-1.55,cd:0,gx:0,gz:1.55,cg:0,jg:-.2,jd:.15,ng:.3,nd:.5,tx:.05},
 marteauA:{dx:-3.1,cd:-.7,gx:-3.1,cg:-.7,dz:.2,gz:-.2,tx:-.45,jg:.4,jd:.5,ng:1.1,nd:1.2,ex:-.2},
 marteauF:{dx:-.95,cd:0,gx:-.95,cg:0,dz:.15,gz:-.15,tx:.75,jg:-.7,jd:.45,ng:.6,nd:.4,ex:-.4},
 ruadeA:{jd:-1.3,nd:1.6,jg:-.6,ng:1.2,tx:.2,dx:-.9,gx:-.9,cd:-1,cg:-1},
 ruadeF:{jd:1.55,nd:.02,jg:-.7,ng:1.2,tx:1.05,dx:-1.1,gx:-1.1,cd:-.4,cg:-.4,ex:-.5},
 saltoF:{jd:-2.7,nd:0,jg:-.7,ng:1,tx:-.55,dx:.7,gx:.7,dz:-.6,gz:.6,ex:-.5},
 pietineA:{jd:-1.7,jg:-1.7,nd:2.1,ng:2.1,dx:-2.3,gx:-2.3,dz:-.5,gz:.5,tx:.35},
 pietineF:{jd:-.05,jg:-.05,nd:0,ng:0,dx:-2.9,gx:-2.9,dz:-.45,gz:.45,tx:-.05,hy:-.05,ex:.45},
 grosA:{dx:1.25,dz:-.4,cd:-1.1,gx:-1.1,cg:-.5,ty:-1.05,tx:-.28,hy:-.12,jd:.75,nd:.7,jg:-.5,ng:.5,ex:.1},
 grosF:{dx:-1.6,dz:.1,cd:0,gx:.9,gz:.4,cg:-.8,ty:1.05,tx:.5,hy:-.1,jg:-1.1,ng:.95,jd:.95,nd:.08,ex:-.25},
 grosHautA:{dx:.9,gx:.9,cd:-.9,cg:-.9,hy:-.3,tx:.6,jg:-1.25,jd:-1.25,ng:2,nd:2,ex:-.4},
 grosHautF:{dx:-3.1,gx:-3.1,cd:0,cg:0,dz:.15,gz:-.15,hy:.14,tx:-.25,jg:-.1,jd:.25,ng:.1,nd:.4,ex:-.5},
 grosBasA:{hy:-.2,jg:-1,ng:1.7,jd:-1,nd:1.7,dx:-2.4,gx:-2.4,tx:.35,cd:-.6,cg:-.6},
 grosBasF:{hy:-.36,jg:-1.5,ng:.02,jd:1.4,nd:.02,dx:-1.2,gx:-1.2,dz:-1.3,gz:1.3,cd:0,cg:0,tx:.1},
 prendF:{dx:-1.6,gx:-1.6,dz:.25,gz:-.25,cd:0,cg:0,tx:.42,jg:-.6,ng:.6,jd:.5,nd:.2},
 armeA:{dx:-3.4,dz:-.2,cd:-.5,gx:-.4,cg:-.8,ty:-.75,tx:-.3,jd:.5,nd:.4,jg:-.35,ng:.3},
 armeF:{dx:-1.1,dz:.25,cd:0,gx:.6,gz:.3,cg:-.6,ty:.8,tx:.5,jg:-.8,ng:.7,jd:.6,nd:.1},
 lanceA:{dx:-3.3,cd:-1.1,ty:-.65,tx:-.25,gx:-1.2,cg:-.3,jd:.4,jg:-.35,ng:.3,nd:.3},
 lanceF:{dx:-1.15,cd:0,ty:.65,tx:.42,gx:.5,cg:-.6,jg:-.7,ng:.6,jd:.55,nd:.15},
 tirF:{dx:-1.57,dz:.12,cd:0,gx:-1.57,gz:-.12,cg:0,tx:-.08,jg:-.45,ng:.35,jd:.5,nd:.15,hy:-.05},
 glisseF:{hy:-.32,jd:-1.55,nd:.02,jg:-1.05,ng:2,tx:-.55,dx:.9,gx:.4,dz:-.5,gz:.6,cd:-.2,cg:-.3,ex:.45},
 skiF:{hy:-.2,jd:-.9,nd:1.3,jg:-.75,ng:1.2,tx:.55,dx:.8,gx:.8,dz:-.35,gz:.35,cd:-.3,cg:-.3,ex:-.4},
 ruisF:{dx:.9,gx:.9,dz:-.3,gz:.3,cd:-.1,cg:-.1,tx:.85,jg:-.9,ng:.6,jd:.9,nd:.5,ex:-.6},
 bouleF:{hy:-.15,jg:-1.8,jd:-1.8,ng:2.2,nd:2.2,dx:-1.2,gx:-1.2,cd:-1.7,cg:-1.7,tx:.75,ex:.3},
 appelF:{dx:-2.6,gx:-2.6,dz:-.7,gz:.7,cd:-.2,cg:-.2,tx:-.2,ex:-.3,jg:-.2,jd:.2,ng:.2,nd:.2},
 contreF:{dx:-1.25,dz:.65,cd:-1.35,gx:.35,gz:.2,cg:-.8,ty:-.45,tx:.08,hy:-.12,jg:-.55,jd:.4,ng:.8,nd:.5},
 fuseeF:{dx:-1.35,gx:-1.35,dz:.2,gz:-.2,cd:-.5,cg:-.5,tx:.95,jd:.75,jg:.6,nd:.5,ng:.6,ex:-.75},
 retourneF:{jd:-2.75,nd:0,jg:-1.2,ng:1.2,tx:-.7,dx:-.4,gx:-.4,dz:-1.2,gz:1.2,ex:-.6},
 surfF:{hy:-.12,jg:-.55,jd:.45,ng:.8,nd:.7,dx:-1.2,gx:.7,dz:-.6,gz:.8,cd:-.2,cg:-.2,tx:.1,ty:.3}
};

// ---------- Coups communs ----------
const BASE={
 j1:{d:17,suite:'j2',pa:'poingA',pf:'poingF',arc:[.95,.95,.75,0],son:'souffle',touche:[{de:4,a:6,x:.95,y:.98,r:.52,dg:3,ang:72,b:4.6,g:1.5}]},
 j2:{d:18,suite:'j3',pa:'gaucheA',pf:'gaucheF',arc:[1,.95,.8,1],son:'souffle',pousse:[{f:2,vx:3}],touche:[{de:4,a:6,x:1,y:.95,r:.55,dg:3,ang:70,b:4.8,g:1.5}]},
 j3:{d:31,pa:'piedA',pf:'piedF',arc:[1.15,.95,1,0],son:'souffle',pousse:[{f:4,vx:5}],touche:[{de:7,a:10,x:1.18,y:.92,r:.66,dg:5,ang:42,b:10,g:10}]},
 co:{d:28,pa:'piedA',pf:'piedF',arc:[1.2,.9,1,0],son:'souffle',pousse:[{f:4,vx:3.5}],touche:[{de:8,a:11,x:1.22,y:.88,r:.66,dg:9,ang:38,b:8.5,g:14}]},
 ha:{d:26,ann:14,pa:'hautA',pf:'hautF',arc:[.35,1.6,1.05,2],son:'souffle',touche:[{de:6,a:11,x:.35,y:1.85,r:.8,dg:7,ang:86,b:10,g:9}]},
 ba:{d:21,ann:11,pa:'basA',pf:'basF',arc:[1,.25,.9,3],son:'souffle',touche:[{de:5,a:8,x:1.15,y:.28,r:.58,dg:6,ang:74,b:8.4,g:7}]},
 an:{d:31,att:6,pa:'garde',pf:'etoileF',tourne:1,arc:[0,.85,1.25,4],son:'souffle',touche:[{de:5,a:9,x:0,y:.85,r:1.05,dg:8,ang:46,b:7.6,g:11},{de:10,a:19,x:0,y:.85,r:.95,dg:5,ang:46,b:6,g:8}]},
 aa:{d:33,att:9,pa:'marteauA',pf:'marteauF',arc:[.95,.85,1.05,5],son:'souffle',touche:[{de:9,a:13,x:1,y:.8,r:.76,dg:10,ang:42,b:8,g:15}]},
 ar:{d:30,att:8,pa:'ruadeA',pf:'ruadeF',arc:[-1.05,.85,.95,6],son:'souffle',touche:[{de:7,a:10,x:-1.05,y:.85,r:.7,dg:11,ang:142,b:9,g:15}]},
 au:{d:28,att:6,pa:'hautA',pf:'saltoF',tourne:-1,arc:[0,1.75,1.05,2],son:'souffle',touche:[{de:6,a:12,x:.05,y:1.9,r:.84,dg:8,ang:86,b:8,g:12}]},
 ad:{d:36,att:12,pa:'pietineA',pf:'pietineF',arc:[.05,-.1,.8,7],son:'souffle',touche:[{de:12,a:18,x:.05,y:-.1,r:.64,dg:12,ang:-82,b:7,g:13}]},
 sc:{d:46,charge:{f:8,max:55,b:'frappe'},gros:1,pa:'grosA',pf:'grosF',arc:[1.35,.95,1.45,0],son:'souffle',pousse:[{f:12,vx:8}],touche:[{de:14,a:17,x:1.4,y:.92,r:.84,dg:15,ang:38,b:10.5,g:18.5}]},
 sh:{d:45,charge:{f:7,max:55,b:'frappe'},gros:1,pa:'grosHautA',pf:'grosHautF',arc:[.1,1.9,1.4,2],son:'souffle',touche:[{de:12,a:18,x:.1,y:2.05,r:1,dg:14,ang:88,b:10.5,g:19}]},
 sb:{d:44,charge:{f:7,max:55,b:'frappe'},gros:1,pa:'grosBasA',pf:'grosBasF',arc:[0,.3,1.5,8],son:'souffle',touche:[{de:11,a:14,x:1.15,y:.35,r:.74,dg:13,ang:30,b:10.5,g:16.5},{de:11,a:15,x:-1.15,y:.35,r:.74,dg:13,ang:150,b:10.5,g:16.5}]},
 pr:{d:32,pa:'garde',pf:'prendF',son:'souffle',pousse:[{f:3,vx:3}],touche:[{de:6,a:9,x:.95,y:.9,r:.58,dg:0,ang:0,b:0,g:0,prise:1}]},
 la:{d:26,jet:9,pa:'lanceA',pf:'lanceF',touche:[],lance:{dg:8,ang:40,b:9.5,g:9}},
 lr:{d:28,jet:10,pa:'lanceA',pf:'ruadeF',touche:[],lance:{dg:9,ang:140,b:10,g:11}},
 lh:{d:26,jet:9,pa:'grosHautA',pf:'grosHautF',touche:[],lance:{dg:7,ang:90,b:12,g:8}},
 lb:{d:24,jet:9,ann:16,pa:'marteauA',pf:'marteauF',touche:[],lance:{dg:6,ang:74,b:10,g:4}},
 bo:{d:32,monte:10,inv:[1,13],pa:'bouleF',pf:'piedF',arc:[1.1,.6,1,0],son:'souffle',touche:[{de:13,a:17,x:1.1,y:.6,r:.76,dg:7,ang:45,b:9,g:7}]},
 lp:{d:31,air:1,pa:'armeA',pf:'armeF',arc:[1.2,1,1.5,0],son:'souffle',pousse:[{f:6,vx:4}],touche:[{de:8,a:12,x:1.3,y:1,r:.98,dg:13,ang:40,b:10.5,g:16.5,fx:'gong'}]},
 lo:{d:24,air:1,pa:'lanceA',pf:'lanceF',son:'souffle',objet:9,touche:[]}
};

// ---------- Projectiles et pièges ----------
// guide : tourne vers l'ennemi ; reb : rebond ; colle : suit le sol ; arme : images avant de pouvoir toucher ; boum : explosion {r,dg,…}
export const TIRS={
 pixel:{r:.3,vie:72,guide:4.2,dg:4.5,ang:52,b:5.5,g:4},
 neige:{r:.36,vie:80,grav:10,dg:6,ang:50,b:6.5,g:6,ral:80},
 vague:{r:.62,vie:32,colle:1,perce:1,dg:8,ang:68,b:9,g:9,ral:50},
 lame:{r:.6,vie:26,perce:1,dg:7,ang:40,b:7,g:9,cdg:9,cg:12},
 petard:{r:.24,vie:80,grav:27,reb:.5,contact:1,boum:{r:1.95,dg:12,b:9.5,g:16}},
 mine:{r:.55,vie:1100,grav:30,arme:42,pose:1,contact:1,boum:{r:1.95,dg:14,b:10.5,g:17}},
 ballon:{r:.36,vie:115,grav:17,reb:.74,dg:7,ang:42,b:7.5,g:9,cdg:8,cg:10},
 bballon:{r:.4,vie:46,grav:12,reb:.8,perce:1,dg:10,ang:-80,b:8,g:12},
 carte:{r:.32,vie:34,perce:1,dg:3.6,ang:46,b:5.6,g:4},
 grosse:{r:.5,vie:70,grav:20,sol:1,grossit:1,perce:1,dg:9,ang:48,b:9,g:15},
 ressort:{r:.62,vie:900,grav:30,arme:30,pose:1,perce:1,usages:3,dg:5,ang:90,b:21,g:5}
};

// ---------- Objets ----------
export const OBJETS=[
 {id:'gong',nom:'Poêle à gong',use:6},
 {id:'buche',nom:'Bûche qui soigne'},
 {id:'grosse',nom:'Boule grincheuse',use:1},
 {id:'ressort',nom:'Boîte à ressort',use:1},
 {id:'sirop',nom:'Sirop turbo'}
];

// ---------- Combattants ----------
// poids, vit (sol), air, saut, saut2, sauts (total), gr gravité, chute max, f force, al allonge
const S={
 resop:{poids:1,vit:8.4,air:6.8,saut:15.3,saut2:14.2,sauts:2,gr:1,chute:13.5,f:.96,al:.98,c:'#b04dff',c2:'#ff5fd2',note:[3,3,3],titre:'L\'as des pixels',
  noms:['Pixel chercheur','Glissade glitch','Escalier de blocs','Parpaing']},
 waytoto:{poids:.92,vit:9.2,air:7.4,saut:15.6,saut2:14.4,sauts:2,gr:.94,chute:12.5,f:.94,al:1,c:'#46a8ff',c2:'#dff4ff',note:[2,5,2],titre:'Le roi de la poudreuse',
  noms:['Boule de poudre','Slalom','Remonte-pente','Avalanche']},
 mitzer:{poids:1.08,vit:8.7,air:6.6,saut:15,saut2:13.8,sauts:2,gr:1.06,chute:14.5,f:1.03,al:1.02,c:'#ff3b2f',c2:'#ffb03a',note:[4,4,3],titre:'La braise',
  noms:['Croissant de braise','Ruée écarlate','Vrille d\'écharpe','Riposte']},
 purple:{poids:1.12,vit:7.2,air:6,saut:14.7,saut2:13.6,sauts:2,gr:1.08,chute:14.5,f:1.02,al:1,c:'#9a4dff',c2:'#b8ff4a',note:[5,2,5],titre:'L\'artificier',
  noms:['Pétard sauteur','Fusée à cheval','Sauve-qui-pète','Mine surprise']},
 wotoz:{poids:.92,vit:7.8,air:7.6,saut:14.4,saut2:12.4,sauts:3,gr:.84,chute:11,f:1.08,al:1.04,c:'#ffd21f',c2:'#fff7c2',note:[2,3,1],titre:'Le triangle volant',
  noms:['Rayon prisme','Toupie d\'angle','Escamotage','Onde à trois coins']},
 koro:{poids:1.02,vit:9.4,air:6.9,saut:15.8,saut2:14.4,sauts:2,gr:1.02,chute:14,f:1.07,al:1.02,c:'#ff7a3c',c2:'#fff1e0',note:[3,5,3],titre:'Le buteur',
  noms:['Frappe enroulée','Tacle glissé','Retourné','Volée au sol']},
 joker:{poids:1,vit:8.5,air:7.2,saut:15.2,saut2:14.2,sauts:2,gr:.97,chute:13,f:1.07,al:1.02,c:'#8fa8ff',c2:'#ff5a6e',note:[3,4,2],titre:'Le tricheur',
  noms:['Éventail','Passe-passe','Tapis de cartes','Tirage']}
};

// Retouches des coups normaux : m multiplie les dégâts et le recul, v la durée
const RETOUCHE={
 resop:{sc:{pa:'marteauA',pf:'marteauF'}},
 waytoto:{sb:{pf:'glisseF'},aa:{pa:'piedA',pf:'piedF'}},
 mitzer:{co:{pa:'poingA',pf:'poingF'},sc:{pa:'armeA',pf:'armeF',m:1.05},j3:{pa:'armeA',pf:'armeF'}},
 purple:{co:{pa:'marteauA',pf:'marteauF',m:1.05},sc:{pa:'marteauA',pf:'marteauF',v:1.08},j3:{pa:'marteauA',pf:'marteauF'}},
 wotoz:{an:{pf:'vrilleF'},sh:{pf:'appelF'}},
 koro:{sc:{pa:'piedA',pf:'piedF',m:1.04},ha:{pa:'piedA',pf:'saltoF'},aa:{pa:'piedA',pf:'piedF'},ba:{pf:'glisseF'},sh:{pf:'saltoF',tourne:-1}},
 joker:{co:{pa:'lanceA',pf:'lanceF'},sc:{pa:'lanceA',pf:'grosF'},aa:{pa:'lanceA',pf:'lanceF'}}
};

// ---------- Attaques spéciales ----------
// n neutre, s côté, h haut (remontée), b bas. air1 : une seule fois avant de retoucher le sol. tombe : chute sans action ensuite.
const SPE={
 resop:{
  n:{d:27,air:1,pa:'lanceA',pf:'tirF',spe:1,son:'touche',tirs:[{f:9,ty:'pixel',x:.8,y:1.05,vx:10.5,vy:1.2}],touche:[]},
  s:{d:34,air:1,air1:1,pa:'garde',pf:'ruisF',spe:1,son:'touche',inv:[7,14],cache:[8,13],tp:{f:8,x:4.1},gr:[4,20,0],arc:[-.8,.9,1.5,0],touche:[{de:9,a:15,bx:[-4.2,.2,.9,1.7],dg:9,ang:58,b:9.5,g:12}]},
  h:{d:42,air:1,tombe:1,pa:'grosHautA',pf:'hautF',spe:1,son:'touche',pousse:[{f:6,vy:13.5,dirige:5},{f:14,vy:14,dirige:5},{f:22,vy:14.5,dirige:5}],blocs:[6,14,22],touche:[{de:7,a:12,x:.2,y:1.3,r:.95,dg:3,ang:84,b:11,g:0},{de:15,a:20,x:.2,y:1.3,r:.95,dg:3,ang:84,b:11,g:0},{de:23,a:28,x:.2,y:1.5,r:1.05,dg:5,ang:74,b:10,g:12}]},
  b:{d:52,air:1,pa:'pietineA',pf:'bouleF',spe:1,son:'souffle',cube:[7,40],armure:[8,30],pousse:[{f:6,vy:9.5,sol:1},{f:6,vy:5}],plonge:{f:15,vy:-24,fin:24},touche:[{de:15,a:23,x:0,y:.7,r:.95,dg:13,ang:-70,b:7,g:12,air:1},{de:24,a:28,x:0,y:.5,r:1.5,dg:11,ang:72,b:10.5,g:14,sol:1}],choc:24}
 },
 waytoto:{
  n:{d:26,air:1,pa:'lanceA',pf:'lanceF',spe:1,son:'neige',tirs:[{f:9,ty:'neige',x:.8,y:1.2,vx:14,vy:3}],touche:[]},
  s:{d:40,air:1,air1:1,pa:'basA',pf:'skiF',spe:1,son:'glisse',ski:[6,32],pousse:[{f:6,vx:15,a:28,plat:1}],touche:[{de:7,a:28,x:.6,y:.7,r:.78,dg:10,ang:64,b:10,g:12}]},
  h:{d:44,air:1,tombe:1,pa:'grosHautA',pf:'appelF',spe:1,son:'neige',vol:{de:7,a:27,vy:17.2,vx:6},touche:[{de:7,a:24,x:0,y:1,r:1.05,dg:1.6,ang:85,b:15,g:0,multi:5},{de:25,a:28,x:0,y:1.3,r:1.2,dg:4,ang:60,b:9.5,g:11}]},
  b:{d:44,air:1,pa:'grosBasA',pf:'grosBasF',spe:1,son:'neige',pousse:[{f:5,vy:7,sol:1}],plonge:{f:11,vy:-22,fin:18},touche:[{de:11,a:17,x:.2,y:.3,r:.8,dg:9,ang:-60,b:7,g:10,air:1},{de:18,a:21,x:0,y:.4,r:1.2,dg:9,ang:80,b:10,g:12,sol:1}],tirs:[{f:18,ty:'vague',x:.9,y:0,vx:10,vy:0,sol:1},{f:18,ty:'vague',x:-.9,y:0,vx:-10,vy:0,sol:1}],choc:18}
 },
 mitzer:{
  n:{d:34,air:1,charge:{f:9,max:45,b:'spe'},pa:'armeA',pf:'armeF',spe:1,son:'lame',arc:[1,1,1.3,0],tirs:[{f:13,ty:'lame',x:1,y:.95,vx:13,vy:0,cv:5}],touche:[]},
  s:{d:42,air:1,air1:1,pa:'poingA',pf:'ruisF',spe:1,son:'epee',pousse:[{f:7,vx:16,a:20,plat:1}],arc:[.9,.9,1.2,0],stop:1,touche:[{de:8,a:20,x:.8,y:.9,r:.8,dg:2.6,ang:30,b:8,g:0,multi:4,colle:1},{de:22,a:26,x:1.2,y:.95,r:1,dg:6,ang:44,b:10,g:15}]},
  h:{d:44,air:1,tombe:1,pa:'hautA',pf:'vrilleF',spe:1,son:'epee',tourneY:[6,28],pousse:[{f:6,vy:21,dirige:6}],touche:[{de:6,a:20,x:0,y:1,r:1.15,dg:2,ang:86,b:17,g:0,multi:4},{de:21,a:25,x:0,y:1.3,r:1.25,dg:5,ang:56,b:10,g:13}]},
  b:{d:44,air:1,pa:'garde',pf:'contreF',spe:1,son:'fer',contre:[5,28],f1:5,f2:28,gr:[1,28,.45],touche:[]}
 },
 purple:{
  n:{d:28,air:1,pa:'lanceA',pf:'lanceF',spe:1,son:'touche',tirs:[{f:10,ty:'petard',x:.7,y:1.5,vx:8.5,vy:8.5}],touche:[]},
  s:{d:46,air:1,air1:1,pa:'pietineA',pf:'fuseeF',spe:1,son:'souffle',fusee:[7,29],armure:[8,24],pousse:[{f:8,vx:13.5,a:28,plat:1}],stop:1,touche:[{de:9,a:28,x:.75,y:.8,r:.76,dg:12,ang:46,b:10,g:14,fx:'boum'}],boum:29},
  h:{d:46,air:1,tombe:1,pa:'grosHautA',pf:'grosHautF',spe:1,son:'boum',pousse:[{f:9,vy:23,dirige:5.5}],boum:9,touche:[{de:9,a:12,x:0,y:.2,r:1.6,dg:11,ang:70,b:10,g:15,fx:'boum'}]},
  b:{d:32,air:1,pa:'basA',pf:'marteauF',spe:1,son:'bois',tirs:[{f:12,ty:'mine',x:.75,y:.5,vx:1.5,vy:-1}],touche:[]}
 },
 wotoz:{
  n:{d:36,air:1,charge:{f:10,max:55,b:'spe'},pa:'garde',pf:'appelF',spe:1,son:'touche',gr:[1,30,.4],rayon:[14,20],touche:[{de:14,a:19,bx:[.4,.6,9.2,1.35],dg:6,ang:34,b:7,g:8,cdg:9,cg:14,loin:1}]},
  s:{d:46,air:1,air1:1,pa:'garde',pf:'bouleF',spe:1,son:'souffle',tourne:3,pousse:[{f:8,vx:14,a:30,plat:1}],touche:[{de:9,a:30,x:.1,y:.85,r:1,dg:11,ang:50,b:9.5,g:14}]},
  h:{d:40,air:1,tombe:1,pa:'garde',pf:'appelF',spe:1,son:'touche',inv:[5,16],cache:[6,14],gr:[1,20,0],tp:{f:12,vise:6},touche:[{de:15,a:20,x:0,y:.9,r:1.3,dg:7,ang:70,b:10,g:11}]},
  b:{d:38,air:1,pa:'pietineA',pf:'etoileF',spe:1,son:'brise',gr:[1,24,.15],pousse:[{f:4,vy:2,air:1}],triangle:12,touche:[{de:12,a:18,x:0,y:.85,r:2,dg:9,ang:28,b:10,g:13,radial:1}]}
 },
 koro:{
  n:{d:32,air:1,charge:{f:8,max:45,b:'spe'},pa:'piedA',pf:'piedF',spe:1,son:'ballon',tirs:[{f:12,ty:'ballon',x:.95,y:.5,vx:13,vy:4.5,cv:9}],touche:[]},
  s:{d:42,air:1,air1:1,pa:'basA',pf:'glisseF',spe:1,son:'glisse',pousse:[{f:6,vx:15.5,a:22}],touche:[{de:7,a:22,x:.75,y:.35,r:.7,dg:9,ang:78,b:11,g:9}]},
  h:{d:44,air:1,tombe:1,pa:'grosHautA',pf:'retourneF',spe:1,son:'souffle',tourne:-1,pousse:[{f:6,vy:20.5,dirige:6.5}],arc:[0,1.4,1.4,2],touche:[{de:6,a:12,x:.1,y:1.4,r:1.1,dg:11,ang:80,b:10.5,g:15},{de:13,a:24,x:.1,y:1.4,r:1.1,dg:6,ang:78,b:8,g:9}]},
  b:{d:36,air:1,pa:'piedA',pf:'pietineF',spe:1,son:'ballon',pousse:[{f:10,vy:9,air:1}],tirs:[{f:10,ty:'bballon',x:.25,y:.3,vx:2,vy:-17}],touche:[]}
 },
 joker:{
  n:{d:27,air:1,pa:'lanceA',pf:'lanceF',spe:1,son:'carte',tirs:[{f:9,ty:'carte',x:.7,y:1.15,vx:14,vy:3.4},{f:9,ty:'carte',x:.8,y:1,vx:15,vy:0},{f:9,ty:'carte',x:.7,y:.85,vx:14,vy:-3.4}],touche:[]},
  s:{d:38,air:1,air1:1,pa:'garde',pf:'ruisF',spe:1,son:'carte',inv:[7,18],cache:[8,17],pousse:[{f:7,vx:21,a:17,plat:1}],touche:[{de:9,a:19,x:0,y:.9,r:.9,dg:10,ang:118,b:10,g:14,fx:'carte'}]},
  h:{d:58,air:1,tombe:1,pa:'grosHautA',pf:'surfF',spe:1,son:'carte',tapis:[6,46],vol:{de:6,a:46,vy:9.6,vx:7.5},touche:[{de:6,a:10,x:0,y:.6,r:1,dg:5,ang:70,b:9,g:8}]},
  b:{d:44,air:1,pa:'garde',pf:'appelF',spe:1,son:'jeton',tirage:14,gr:[1,24,.4],f1:14,f2:26,touche:[]}
 }
};
// Riposte de Mitzer, et les quatre cartes du Tirage de Joker (trèfle, cœur, carreau, pique)
const RIPOSTE={d:30,air:1,inv:[1,16],pa:'armeA',pf:'armeF',spe:1,son:'lame',arc:[1.1,.95,1.7,0],pousse:[{f:3,vx:9}],touche:[{de:5,a:9,x:1.2,y:.95,r:1.25,dg:9,ang:42,b:11,g:19,riposte:1}]};
export const TIRAGE=[
 {nom:'TRÈFLE',fx:'soin',soin:8},
 {nom:'CŒUR',fx:'soin',soin:15},
 {nom:'CARREAU',fx:'carte',tirs:[{ty:'carte',x:.7,y:1,vx:15,vy:0},{ty:'carte',x:.5,y:1.4,vx:11,vy:9},{ty:'carte',x:0,y:1.6,vx:0,vy:14},{ty:'carte',x:-.5,y:1.4,vx:-11,vy:9},{ty:'carte',x:-.7,y:1,vx:-15,vy:0}]},
 {nom:'PIQUE',fx:'boum',boum:{r:2.3,dg:15,b:11,g:18}}
];

export const IDS=Object.keys(S);
// Ordre fixe : sert de numéro de coup en ligne
export const CLES=[...Object.keys(BASE),'n','s','h','b','bc'];
/** Fiche complète d'un héros : statistiques + tous ses coups */
export const HEROS={};
for(const h of IDS){const s=S[h],c={};
 for(const k in BASE){const r=(RETOUCHE[h]||{})[k]||{},m={...BASE[k],...r},v=r.v||1,f=s.f*(r.m||1);m.d=Math.round(m.d*v);
  m.touche=m.touche.map(t=>({...t,de:Math.round(t.de*v),a:Math.round(t.a*v),x:t.x===undefined?t.x:t.x*s.al,r:t.r*s.al,dg:+(t.dg*f).toFixed(2),g:t.g*(.5+.5*f)}));if(m.lance)m.lance={...m.lance,dg:+(m.lance.dg*f).toFixed(2)};c[k]=m}
 for(const k in SPE[h])c[k]=SPE[h][k];if(h==='mitzer')c.bc=RIPOSTE;
 HEROS[h]={id:h,...s,coups:c}}
