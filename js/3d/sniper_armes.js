// Duel Sniper : armes, gadgets, prix et modèles 3D (tout est inventé et fabriqué par le code).
import {THREE,mat,boite,cylindre,boule,fusionne} from './moteur.js';
/** z : dégâts [jambes, corps] (la tête élimine toujours). disp : dispersion en radians [à la hanche, en visant] */
export const ARMES=[
 {id:'grelot',nom:'Grelot',genre:'Pistolet',prix:0,corps:36,jambes:26,cad:.24,char:12,rech:1.25,zoom:1.35,disp:[.02,.004],mouv:.03,recul:.016,vit:5.7,lunette:false,bruit:42,son:[['marteau',.5,1.75],['bouchon',.35,.8]]},
 {id:'mesange',nom:'Mésange',genre:'Fusil léger',prix:1500,corps:74,jambes:52,cad:.52,char:7,rech:1.8,zoom:3,disp:[.045,.0007],mouv:.05,recul:.026,vit:5.2,lunette:true,bruit:60,son:[['gros',.45,1.9],['marteau',.4,1.3]]},
 {id:'tonnerre',nom:'Tonnerre',genre:'Fusil lourd',prix:3600,corps:170,jambes:118,cad:1.35,char:4,rech:2.6,zoom:4.4,disp:[.075,.0002],mouv:.075,recul:.06,vit:4.6,lunette:true,bruit:90,son:[['boum',.55,1.75],['marteau',.5,.85]]}];
export const GADGETS=[
 {id:'rempart',nom:'Rempart',prix:400,max:1,desc:'Un mur de glace qui arrête 2 gros tirs'},
 {id:'brume',nom:'Brume',prix:300,max:2,desc:'Un gros nuage pour passer sans être vu'},
 {id:'ruee',nom:'Ruée',prix:300,max:2,desc:'Un bond éclair dans ta direction'}];
export const GILET={nom:'Gilet',prix:600,pv:50,desc:'+50 de vie, sauf contre la tête'};
export const CAMPS=[{nom:'AZUR',c:'#38b6ff',s:'#0f5f9c'},{nom:'BRAISE',c:'#ff7f2e',s:'#a13c0c'}];
const P=(w,h,d,m,x,y,z,a=.008,rx=0,rz=0)=>{const q=boite(w,h,d,m,x,y,z,{a});q.rotation.set(rx,0,rz);return q};
const T=(r1,r2,l,m,x,y,z,n=14)=>{const q=cylindre(r1,r2,l,m,x,y,z,{n});q.rotation.x=-Math.PI/2;return q};
/**
 * Modèle d'arme : canon vers −Z, poignée à l'origine, échelle réelle.
 * Renvoie {g, chargeur, culasse, bouche} : le corps est fusionné, le chargeur et la culasse bougent.
 */
export function fabrique(n,accent){
 const c=new THREE.Group(),ch=new THREE.Group(),cu=new THREE.Group(),bouche=new THREE.Object3D();
 const noir=mat('#1d2434',{r:.5,m:.35}),gris=mat('#5b6b84',{r:.35,m:.75}),clair=mat('#c9d4e4',{r:.35,m:.6}),ac=mat(accent,{r:.45,m:.1}),lum=mat('#8ff3ff',{e:'#35d8ff',ei:1,r:.2}),verre=mat('#17465e',{e:'#0d5a78',ei:.5,r:.08,m:.4}),jaune=mat('#ffd21f',{r:.5}),bois=mat('#7a4526',{r:.7});
 if(n===0){ // Grelot : gros pistolet rond
  c.add(P(.058,.075,.3,clair,0,.055,-.12,.016),P(.05,.05,.24,noir,0,.005,-.1,.012),P(.05,.15,.075,bois,0,-.075,.03,.016,.22),P(.054,.02,.08,ac,0,-.152,.048,.006,.22),T(.017,.017,.05,gris,0,.058,-.29),T(.024,.022,.03,jaune,0,.058,-.268),P(.012,.022,.018,jaune,0,.103,-.25,.003),P(.036,.02,.014,noir,0,.1,.012,.003),P(.06,.02,.12,ac,0,.045,-.13,.006),P(.012,.05,.012,noir,0,-.03,-.045,.003),P(.012,.012,.06,noir,0,-.052,-.07,.003));
  ch.add(P(.036,.12,.05,gris,0,-.085,.032,.006,.22));cu.add(P(.062,.045,.14,gris,0,.072,-.03,.01));for(let i=0;i<4;i++)cu.add(P(.066,.034,.007,noir,0,.072,.005+i*.016,.002));bouche.position.set(0,.058,-.32)}
 else if(n===1){ // Mésange : fin, clair, rapide
  c.add(P(.058,.085,.4,clair,0,.03,-.08,.018),P(.05,.05,.3,ac,0,.02,-.42,.016),T(.013,.015,.42,gris,0,.032,-.74),T(.024,.024,.09,noir,0,.032,-.95),T(.027,.027,.014,jaune,0,.032,-.9),P(.046,.05,.2,noir,0,.02,.2,.014),P(.05,.13,.07,noir,0,.0,.33,.02),P(.05,.045,.14,ac,0,.062,.26,.016),P(.046,.13,.062,noir,0,-.085,.05,.016,.3),P(.012,.012,.08,noir,0,-.05,-.03,.003),P(.03,.012,.34,noir,0,.082,-.1,.003));
  c.add(T(.026,.026,.22,noir,0,.128,-.07,16),T(.036,.028,.07,noir,0,.128,-.21,16),T(.031,.031,.05,noir,0,.128,.055,16),T(.0325,.0325,.01,jaune,0,.128,.076,16),T(.025,.025,.004,verre,0,.128,.083,16),T(.031,.031,.004,lum,0,.128,-.247,16),P(.02,.035,.024,gris,0,.096,-.02,.003),P(.02,.035,.024,gris,0,.096,-.13,.003),cylindre(.012,.012,.03,jaune,0,.16,-.07,{n:10}));
  for(let i=0;i<4;i++)c.add(P(.053,.008,.03,noir,0,.048,-.32-i*.055,.002));
  ch.add(P(.034,.13,.07,gris,0,-.075,-.13,.01,-.12),P(.038,.02,.075,jaune,0,-.14,-.122,.005,-.12));cu.add(P(.03,.02,.06,noir,.034,.045,-.06,.006),boule(.013,jaune,.056,.045,-.05,{n:10}));bouche.position.set(0,.032,-1.01)}
 else{ // Tonnerre : long, lourd, frein de bouche massif
  c.add(P(.074,.105,.46,noir,0,.02,-.08,.018),P(.084,.075,.4,ac,0,.0,-.46,.022),P(.05,.03,.38,noir,0,-.046,-.46,.01),T(.019,.023,.66,gris,0,.035,-.95,16),T(.03,.03,.5,noir,0,.035,-.78,16),P(.075,.062,.15,noir,0,.035,-1.32,.016),P(.08,.03,.022,jaune,0,.035,-1.35,.004),P(.08,.03,.022,jaune,0,.035,-1.29,.004),T(.02,.02,.02,gris,0,.035,-1.4),P(.055,.06,.24,noir,0,.02,.24,.016),P(.062,.15,.24,ac,0,-.012,.4,.03),P(.066,.17,.035,noir,0,-.014,.53,.012),P(.05,.035,.17,noir,0,.08,.36,.012),P(.052,.15,.07,noir,0,-.1,.06,.018,.3),P(.014,.012,.09,noir,0,-.055,-.03,.003),P(.034,.014,.42,gris,0,.08,-.1,.003));
  c.add(T(.034,.034,.3,noir,0,.142,-.08,18),T(.052,.036,.1,noir,0,.142,-.27,18),T(.052,.052,.05,noir,0,.142,-.34,18),T(.042,.036,.06,noir,0,.142,.09,18),T(.0435,.0435,.012,jaune,0,.142,.116,18),T(.034,.034,.004,verre,0,.142,.124,18),T(.045,.045,.004,lum,0,.142,-.366,18),T(.0535,.0535,.012,jaune,0,.142,-.33,18),P(.026,.05,.03,gris,0,.1,-.01,.004),P(.026,.05,.03,gris,0,.1,-.17,.004),cylindre(.017,.017,.04,gris,0,.186,-.09,{n:10}));const l=cylindre(.015,.015,.03,gris,.045,.142,-.09,{n:10});l.rotation.z=1.57;c.add(l);
  for(const k of[-1,1])c.add(P(.014,.014,.24,gris,k*.032,-.07,-.55,.004));for(let i=0;i<5;i++)c.add(P(.088,.01,.022,noir,0,.02,-.33-i*.06,.002));
  ch.add(P(.044,.12,.11,gris,0,-.08,-.15,.012),P(.048,.018,.115,jaune,0,-.142,-.15,.005));const q=cylindre(.009,.009,.075,clair,.062,.03,-.03,{n:8});q.rotation.z=1.25;cu.add(P(.03,.03,.1,clair,.03,.045,-.05,.008),q,boule(.02,noir,.1,.018,-.03,{n:12}));bouche.position.set(0,.035,-1.43)}
 const g=new THREE.Group(),f=q=>{const r=fusionne(q);return r};const C=f(c),H=f(ch),U=f(cu);g.add(C,H,U,bouche);return{g,chargeur:H,culasse:U,bouche}}
/** Bras de la vue première personne, aux couleurs du héros. Main au centre du groupe, avant-bras vers l'arrière. */
export function bras(peau,manche,k){const g=new THREE.Group(),p=mat(peau,{r:.8}),m=mat(manche,{r:.85});g.add(boule(.05,p,0,0,0,{n:14}));for(let i=0;i<4;i++){const d=boule(.02,p,k*-.03,-.018+i*.022,-.03+Math.abs(i-1.5)*.004,{n:8});d.scale.set(1.5,1,1.1);g.add(d)}const d=boule(.019,p,k*.02,.045,-.012,{n:8});d.scale.set(1,1.1,1.7);g.add(d);const a=cylindre(.044,.064,.4,m,k*.055,-.1,.2,{n:14});a.rotation.x=-1.18;a.rotation.z=-k*.25;g.add(a);const r=cylindre(.052,.052,.04,m,k*.012,-.024,.045,{n:14});r.rotation.x=-1.18;r.rotation.z=-k*.25;g.add(r);return fusionne(g)}
// Petits dessins du magasin
const S=c=>'<svg viewBox="0 0 64 34" fill="none" stroke="#111" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+c+'</svg>';
export const ICONES={
 mesange:S('<path d="M3 18h17v-5h10v5h4v5H20l-3 8h-6l2-8H3z" fill="#dfe8f5"/><path d="M34 17h22v3H34z" fill="#8ea1bd"/><path d="M20 7h18v5H20z" fill="#1d2434"/><path d="M56 15h6v7h-6z" fill="#ffd21f"/>'),
 tonnerre:S('<path d="M2 14h12l4 2h22v7H20l-3 9h-6l2-9H2z" fill="#38b6ff"/><path d="M40 17h16v4H40z" fill="#5b6b84"/><path d="M55 14h8v10h-8z" fill="#ffd21f"/><path d="M16 5h22v6H16zM36 3h7v10h-7z" fill="#1d2434"/><path d="M24 23h7v7h-7z" fill="#8ea1bd"/>'),
 gilet:S('<path d="M20 3l6 3h12l6-3 7 6-4 7v15H17V16l-4-7z" fill="#2f6fd6"/><path d="M24 14h16v11H24z" fill="#ffd21f"/><path d="M32 6v25"/>'),
 rempart:S('<path d="M6 31V12l8-6 7 6v19z" fill="#9be9ff"/><path d="M23 31V7l9-5 9 5v24z" fill="#d6f8ff"/><path d="M43 31V12l7-6 8 6v19z" fill="#9be9ff"/>'),
 brume:S('<path d="M12 29a8 8 0 0 1 2-16 11 11 0 0 1 20-6 9 9 0 0 1 14 7 8 8 0 0 1 2 15z" fill="#f2f6ff"/><path d="M20 21h16M27 15h14"/>'),
 ruee:S('<path d="M36 3 20 18h9l-5 13 20-18H34z" fill="#ffd21f"/><path d="M4 9h13M2 17h11M6 25h10"/>')};
