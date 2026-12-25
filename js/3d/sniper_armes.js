// Arène Sniper : armes, pouvoirs et modèles 3D (tout est inventé et fabriqué par le code).
import {THREE,mat,boite,cylindre,boule,soude,garde} from './moteur.js';
/** disp : dispersion en radians [à la hanche, en visant]. auto : tire tant qu'on appuie. son : [nom, volume, distance (m) où il a perdu la moitié de sa force]. */
export const ARMES=[
 {id:'grelot',nom:'Grelot',genre:'Pistolet',corps:34,jambes:26,tete:110,cad:.17,char:14,rech:1.1,zoom:1.35,disp:[.009,.0015],mouv:.012,recul:.015,vit:6.5,lunette:false,bruit:42,son:['grelot',.62,9]},
 {id:'mesange',nom:'Mésange',genre:'Fusil rapide',corps:68,jambes:50,tete:200,cad:.46,char:8,rech:1.6,zoom:3,disp:[.02,.0002],mouv:.024,recul:.024,vit:5.8,lunette:true,bruit:60,son:['mesange',.72,12]},
 {id:'tonnerre',nom:'Tonnerre',genre:'Gros sniper',corps:125,jambes:85,tete:300,cad:1.15,char:5,rech:2.3,zoom:4.4,disp:[.045,0],mouv:.042,recul:.055,vit:5.3,lunette:true,bruit:90,son:['tonnerre',.85,16]},
 {id:'frelon',nom:'Frelon',genre:'Mitraillette',corps:18,jambes:14,tete:55,cad:.082,char:32,rech:1.5,zoom:1.45,disp:[.015,.005],mouv:.01,recul:.0065,vit:6.3,lunette:false,auto:true,bruit:46,son:['frelon',.5,10]}];
/** ordre de la barre d'armes (touches 1 à 4) */
export const ORDRE=[2,1,3,0];
/** pouvoirs : ils se rechargent tout seuls (cd en secondes) */
export const GADGETS=[{id:'rempart',nom:'Rempart',cd:16},{id:'brume',nom:'Brume',cd:18},{id:'ruee',nom:'Ruée',cd:6}];
export const CAMPS=[{nom:'AZUR',c:'#38b6ff',s:'#0f5f9c'},{nom:'BRAISE',c:'#ff7f2e',s:'#a13c0c'}];
const P=(w,h,d,m,x,y,z,a=.008,rx=0,rz=0)=>{const q=boite(w,h,d,m,x,y,z,{a});q.rotation.set(rx,0,rz);return q};
const T=(r1,r2,l,m,x,y,z,n=14)=>{const q=cylindre(r1,r2,l,m,x,y,z,{n});q.rotation.x=-Math.PI/2;return q};
/**
 * Modèle d'arme : canon vers −Z, poignée à l'origine, échelle réelle.
 * Renvoie {g, chargeur, culasse, bouche} : le corps est fusionné, le chargeur et la culasse bougent.
 */
export function fabrique(n,accent,entier){return garde('arme'+n+accent+(entier?1:0),()=>modele(n,accent,entier),1)}
function modele(n,accent,entier){
 const c=new THREE.Group(),ch=new THREE.Group(),cu=new THREE.Group(),bouche=new THREE.Object3D();
 const noir=mat('#1d2434',{r:.5,m:.35}),gris=mat('#5b6b84',{r:.35,m:.75}),clair=mat('#c9d4e4',{r:.35,m:.6}),ac=mat(accent,{r:.45,m:.1}),lum=mat('#8ff3ff',{e:'#35d8ff',ei:1,r:.2}),verre=mat('#17465e',{e:'#0d5a78',ei:.5,r:.08,m:.4}),jaune=mat('#ffd21f',{r:.5}),bois=mat('#7a4526',{r:.7});
 if(n===0){ // Grelot : gros pistolet rond
  c.add(P(.058,.075,.3,clair,0,.055,-.12,.016),P(.05,.05,.24,noir,0,.005,-.1,.012),P(.05,.15,.075,bois,0,-.075,.03,.016,.22),P(.054,.02,.08,ac,0,-.152,.048,.006,.22),T(.017,.017,.05,gris,0,.058,-.29),T(.024,.022,.03,jaune,0,.058,-.268),P(.012,.022,.018,jaune,0,.103,-.25,.003),P(.009,.02,.014,noir,-.0135,.1,.012,.003),P(.009,.02,.014,noir,.0135,.1,.012,.003),P(.06,.02,.12,ac,0,.045,-.13,.006),P(.012,.05,.012,noir,0,-.03,-.045,.003),P(.012,.012,.06,noir,0,-.052,-.07,.003));
  ch.add(P(.036,.12,.05,gris,0,-.085,.032,.006,.22));cu.add(P(.062,.045,.14,gris,0,.072,-.03,.01));for(let i=0;i<4;i++)cu.add(P(.066,.034,.007,noir,0,.072,.005+i*.016,.002));bouche.position.set(0,.058,-.32)}
 else if(n===1){ // Mésange : fin, clair, rapide
  c.add(P(.058,.085,.4,clair,0,.03,-.08,.018),P(.05,.05,.3,ac,0,.02,-.42,.016),T(.013,.015,.42,gris,0,.032,-.74),T(.024,.024,.09,noir,0,.032,-.95),T(.027,.027,.014,jaune,0,.032,-.9),P(.046,.05,.2,noir,0,.02,.2,.014),P(.05,.13,.07,noir,0,.0,.33,.02),P(.05,.045,.14,ac,0,.062,.26,.016),P(.046,.13,.062,noir,0,-.085,.05,.016,.3),P(.012,.012,.08,noir,0,-.05,-.03,.003),P(.03,.012,.34,noir,0,.082,-.1,.003));
  c.add(T(.026,.026,.22,noir,0,.128,-.07,16),T(.036,.028,.07,noir,0,.128,-.21,16),T(.031,.031,.05,noir,0,.128,.055,16),T(.0325,.0325,.01,jaune,0,.128,.076,16),T(.025,.025,.004,verre,0,.128,.083,16),T(.031,.031,.004,lum,0,.128,-.247,16),P(.02,.035,.024,gris,0,.096,-.02,.003),P(.02,.035,.024,gris,0,.096,-.13,.003),cylindre(.012,.012,.03,jaune,0,.16,-.07,{n:10}));
  for(let i=0;i<4;i++)c.add(P(.053,.008,.03,noir,0,.048,-.32-i*.055,.002));
  ch.add(P(.034,.13,.07,gris,0,-.075,-.13,.01,-.12),P(.038,.02,.075,jaune,0,-.14,-.122,.005,-.12));cu.add(P(.03,.02,.06,noir,.034,.045,-.06,.006),boule(.013,jaune,.056,.045,-.05,{n:10}));bouche.position.set(0,.032,-1.01)}
 else if(n===3){ // Frelon : court, trapu, chargeur courbe
  c.add(P(.066,.1,.34,noir,0,.03,-.1,.02),P(.07,.05,.3,ac,0,.052,-.12,.016),P(.06,.06,.16,clair,0,.03,-.34,.016),T(.02,.02,.14,gris,0,.036,-.46),T(.03,.03,.09,noir,0,.036,-.52),T(.032,.032,.014,jaune,0,.036,-.48),P(.046,.13,.065,noir,0,-.08,.05,.016,.3),P(.012,.012,.08,noir,0,-.045,-.03,.003),P(.03,.035,.2,noir,0,.04,.16,.01),P(.05,.13,.045,ac,0,.01,.27,.016),P(.03,.012,.3,gris,0,.086,-.1,.003),P(.046,.008,.04,noir,0,.092,-.08,.003),P(.046,.006,.03,noir,0,.143,-.08,.002),P(.006,.052,.03,noir,-.021,.117,-.08,.002),P(.006,.052,.03,noir,.021,.117,-.08,.002),P(.04,.09,.045,noir,0,-.05,-.32,.014,-.15));
  for(let i=0;i<4;i++)c.add(P(.064,.01,.02,noir,0,.058,-.29-i*.035,.002));
  ch.add(P(.036,.12,.06,gris,0,-.08,-.12,.01,-.1),P(.036,.1,.058,gris,0,-.17,-.14,.01,-.3),P(.04,.02,.064,jaune,0,-.215,-.155,.005,-.3));cu.add(P(.03,.02,.05,jaune,.04,.06,-.06,.006));bouche.position.set(0,.036,-.57)}
 else{ // Tonnerre : long, lourd, frein de bouche massif
  c.add(P(.074,.105,.46,noir,0,.02,-.08,.018),P(.084,.075,.4,ac,0,.0,-.46,.022),P(.05,.03,.38,noir,0,-.046,-.46,.01),T(.019,.023,.66,gris,0,.035,-.95,16),T(.03,.03,.5,noir,0,.035,-.78,16),P(.075,.062,.15,noir,0,.035,-1.32,.016),P(.08,.03,.022,jaune,0,.035,-1.35,.004),P(.08,.03,.022,jaune,0,.035,-1.29,.004),T(.02,.02,.02,gris,0,.035,-1.4),P(.055,.06,.24,noir,0,.02,.24,.016),P(.062,.15,.24,ac,0,-.012,.4,.03),P(.066,.17,.035,noir,0,-.014,.53,.012),P(.05,.035,.17,noir,0,.08,.36,.012),P(.052,.15,.07,noir,0,-.1,.06,.018,.3),P(.014,.012,.09,noir,0,-.055,-.03,.003),P(.034,.014,.42,gris,0,.08,-.1,.003));
  c.add(T(.034,.034,.3,noir,0,.142,-.08,18),T(.052,.036,.1,noir,0,.142,-.27,18),T(.052,.052,.05,noir,0,.142,-.34,18),T(.042,.036,.06,noir,0,.142,.09,18),T(.0435,.0435,.012,jaune,0,.142,.116,18),T(.034,.034,.004,verre,0,.142,.124,18),T(.045,.045,.004,lum,0,.142,-.366,18),T(.0535,.0535,.012,jaune,0,.142,-.33,18),P(.026,.05,.03,gris,0,.1,-.01,.004),P(.026,.05,.03,gris,0,.1,-.17,.004),cylindre(.017,.017,.04,gris,0,.186,-.09,{n:10}));const l=cylindre(.015,.015,.03,gris,.045,.142,-.09,{n:10});l.rotation.z=1.57;c.add(l);
  for(const k of[-1,1])c.add(P(.014,.014,.24,gris,k*.032,-.07,-.55,.004));for(let i=0;i<5;i++)c.add(P(.088,.01,.022,noir,0,.02,-.33-i*.06,.002));
  ch.add(P(.044,.12,.11,gris,0,-.08,-.15,.012),P(.048,.018,.115,jaune,0,-.142,-.15,.005));const q=cylindre(.009,.009,.075,clair,.062,.03,-.03,{n:8});q.rotation.z=1.25;cu.add(P(.03,.03,.1,clair,.03,.045,-.05,.008),q,boule(.02,noir,.1,.018,-.03,{n:12}));bouche.position.set(0,.035,-1.43)}
 const g=new THREE.Group();if(entier){g.add(c,ch,cu);const q=soude(g);return{geo:q.geometry,m:q.material,bouche:bouche.position,dispose(){q.geometry.dispose()}}}
 return{C:soude(c),H:soude(ch),U:soude(cu),bouche:bouche.position,dispose(){for(const k of['C','H','U'])this[k].geometry.dispose()}}}
/** arme en un seul objet, pour les personnages. bouche : bout du canon */
export function armeSimple(n,accent){const f=fabrique(n,accent,1),g=new THREE.Mesh(f.geo,f.m),b=new THREE.Object3D();b.position.copy(f.bouche);g.add(b);return{g,bouche:b}}
/** arme de la vue du joueur : le chargeur et la culasse bougent */
export function armeMain(n,accent){const f=fabrique(n,accent),g=new THREE.Group(),b=new THREE.Object3D();b.position.copy(f.bouche);g.add(f.C,f.H,f.U,b);return{g,chargeur:f.H,culasse:f.U,bouche:b}}
/** Bras de la vue première personne, aux couleurs du héros. Main au centre du groupe, avant-bras vers l'arrière. */
export function bras(peau,manche,k,accent='#ffd21f'){const g=new THREE.Group(),p=mat(peau,{r:.8}),m=mat(manche,{r:.85}),D=new THREE.Vector3(...(k>0?[.05,-.2,.34]:[-.3,-.22,.16])).normalize(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),D);
 const tube=(r1,r2,l,c,d)=>{const e=cylindre(r1,r2,l,c,D.x*d,D.y*d-.01,D.z*d,{n:14});e.quaternion.copy(q);g.add(e)};
 const paume=boule(.043,p,0,0,0,{n:14});paume.scale.set(1,.85,1.15);g.add(paume);for(let i=0;i<4;i++){const d=boule(.0165,p,k*-.03,.012,-.034+i*.021,{n:8});d.scale.set(1.2,1.7,1);g.add(d)}const d=boule(.017,p,k*.026,.028,-.012,{n:8});d.scale.set(1,1.5,1.3);g.add(d);
 tube(.03,.034,.07,p,.055);tube(.043,.043,.026,mat(accent,{r:.6}),.092);tube(.037,.08,.9,m,.55);return soude(g)}
// Petits dessins du magasin
const S=c=>'<svg viewBox="0 0 64 34" fill="none" stroke="#111" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+c+'</svg>';
export const ICONES={
 grelot:S('<path d="M14 8h36v8H30l-3 15h-9l3-15h-7z" fill="#dfe8f5"/><path d="M46 10h9v4h-9z" fill="#ffd21f"/>'),
 frelon:S('<path d="M4 10h10v4h28v8H30l2 10h-8l-2-10h-4l-3 9H9l3-9H4z" fill="#1d2434"/><path d="M16 9h22v6H16z" fill="#ff9d2f"/><path d="M42 15h14v5H42z" fill="#8ea1bd"/>'),
 mesange:S('<path d="M3 18h17v-5h10v5h4v5H20l-3 8h-6l2-8H3z" fill="#dfe8f5"/><path d="M34 17h22v3H34z" fill="#8ea1bd"/><path d="M20 7h18v5H20z" fill="#1d2434"/><path d="M56 15h6v7h-6z" fill="#ffd21f"/>'),
 tonnerre:S('<path d="M2 14h12l4 2h22v7H20l-3 9h-6l2-9H2z" fill="#38b6ff"/><path d="M40 17h16v4H40z" fill="#5b6b84"/><path d="M55 14h8v10h-8z" fill="#ffd21f"/><path d="M16 5h22v6H16zM36 3h7v10h-7z" fill="#1d2434"/><path d="M24 23h7v7h-7z" fill="#8ea1bd"/>'),
 rempart:S('<path d="M6 31V12l8-6 7 6v19z" fill="#9be9ff"/><path d="M23 31V7l9-5 9 5v24z" fill="#d6f8ff"/><path d="M43 31V12l7-6 8 6v19z" fill="#9be9ff"/>'),
 brume:S('<path d="M12 29a8 8 0 0 1 2-16 11 11 0 0 1 20-6 9 9 0 0 1 14 7 8 8 0 0 1 2 15z" fill="#f2f6ff"/><path d="M20 21h16M27 15h14"/>'),
 ruee:S('<path d="M36 3 20 18h9l-5 13 20-18H34z" fill="#ffd21f"/><path d="M4 9h13M2 17h11M6 25h10"/>')};
