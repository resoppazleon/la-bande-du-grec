// Règles complètes des échecs + adversaire ordinateur. Cases 0..63 (0 = a8, 63 = h1). Majuscules = blancs.
(function(R){
const DEP='rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR';
const N=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],F=[[1,1],[1,-1],[-1,1],[-1,-1]],T=[[1,0],[-1,0],[0,1],[0,-1]],Q=F.concat(T);
const bl=p=>p!=='.'&&p<'a',no=p=>p>='a';
function debut(){return{b:DEP.split(''),t:1,r:'KQkq',e:-1,d:0,h:{}}}
function copie(s){return{b:s.b.slice(),t:s.t,r:s.r,e:s.e,d:s.d,h:s.h}}
function attaque(b,c,blanc){ // la case c est-elle attaquée par ce camp ?
 const x=c&7,y=c>>3,P=k=>blanc?k.toUpperCase():k;
 const dy=blanc?1:-1;for(const dx of[-1,1]){const X=x+dx,Y=y+dy;if(X>=0&&X<8&&Y>=0&&Y<8&&b[Y*8+X]===P('p'))return true}
 for(const[a,o]of N){const X=x+a,Y=y+o;if(X>=0&&X<8&&Y>=0&&Y<8&&b[Y*8+X]===P('n'))return true}
 for(const[L,k]of[[F,'b'],[T,'r']])for(const[a,o]of L){let X=x+a,Y=y+o,i=1;while(X>=0&&X<8&&Y>=0&&Y<8){const p=b[Y*8+X];if(p!=='.'){if(p===P(k)||p===P('q')||(i===1&&p===P('k')))return true;break}X+=a;Y+=o;i++}}
 return false}
const roi=(b,blanc)=>b.indexOf(blanc?'K':'k');
const echec=s=>attaque(s.b,roi(s.b,s.t),!s.t);
function pseudo(s,prises){const b=s.b,w=!!s.t,m=[],moi=w?bl:no,lui=w?no:bl;
 for(let c=0;c<64;c++){const p=b[c];if(!moi(p))continue;const x=c&7,y=c>>3,k=p.toLowerCase();
  if(k==='p'){const dy=w?-1:1,Y=y+dy,der=Y===0||Y===7,aj=v=>{if(der)for(const q of'qrbn')m.push([c,v,q]);else m.push([c,v])};
   if(!prises||der){if(b[Y*8+x]==='.'){aj(Y*8+x);if(y===(w?6:1)&&b[(y+2*dy)*8+x]==='.')m.push([c,(y+2*dy)*8+x])}}
   for(const dx of[-1,1]){const X=x+dx;if(X<0||X>7)continue;const v=Y*8+X;if(lui(b[v])||v===s.e)aj(v)}}
  else if(k==='n'||k==='k'){for(const[a,o]of k==='n'?N:Q){const X=x+a,Y=y+o;if(X<0||X>7||Y<0||Y>7)continue;const q=b[Y*8+X];if(moi(q)||(prises&&q==='.'))continue;m.push([c,Y*8+X])}
   if(k==='k'&&!prises){const l=w?56:0;if(c===l+4&&!attaque(b,c,!w)){
     if(s.r.includes(w?'K':'k')&&b[l+5]==='.'&&b[l+6]==='.'&&b[l+7]===(w?'R':'r')&&!attaque(b,l+5,!w))m.push([c,l+6]);
     if(s.r.includes(w?'Q':'q')&&b[l+3]==='.'&&b[l+2]==='.'&&b[l+1]==='.'&&b[l]===(w?'R':'r')&&!attaque(b,l+3,!w))m.push([c,l+2])}}}
  else for(const[a,o]of k==='b'?F:k==='r'?T:Q){let X=x+a,Y=y+o;while(X>=0&&X<8&&Y>=0&&Y<8){const v=Y*8+X,q=b[v];if(moi(q))break;if(q!=='.'||!prises)m.push([c,v]);if(q!=='.')break;X+=a;Y+=o}}}
 return m}
function joue(s,m){const n=copie(s),b=n.b,[a,v,pr]=m,p=b[a],w=!!s.t,k=p.toLowerCase();let prise=b[v]!=='.';
 b[v]=pr?(w?pr.toUpperCase():pr):p;b[a]='.';if(k==='p'&&v===s.e){b[v+(w?8:-8)]='.';prise=true}
 if(k==='k'&&Math.abs(a-v)===2){const l=v&56;if((v&7)===6){b[l+5]=b[l+7];b[l+7]='.'}else{b[l+3]=b[l];b[l]='.'}}
 n.e=k==='p'&&Math.abs(a-v)===16?(a+v)/2:-1;
 if(n.r)for(const c of[a,v]){const z={60:'KQ',56:'Q',63:'K',4:'kq',0:'q',7:'k'}[c];if(z)for(const q of z)n.r=n.r.replace(q,'')}
 n.d=k==='p'||prise?0:s.d+1;n.t=s.t?0:1;return n}
const legal=(s,m)=>{const n=joue(s,m);return!attaque(n.b,roi(n.b,s.t),!s.t)};
const coups=s=>pseudo(s).filter(m=>legal(s,m));
const cle=s=>s.b.join('')+s.t+s.r+s.e;
function avance(s,m){const n=joue(s,m);n.h=Object.assign({},s.h);const k=cle(n);n.h[k]=(n.h[k]||0)+1;return n}
function fin(s){if(!coups(s).length)return echec(s)?{g:s.t?0:1,t:'Échec et mat'}:{g:-1,t:'Pat, match nul'};
 if(s.d>=100)return{g:-1,t:'Nulle, 50 coups sans prise'};if((s.h[cle(s)]||0)>=3)return{g:-1,t:'Nulle, trois fois la même position'};
 const r=s.b.filter(p=>p!=='.'&&p.toLowerCase()!=='k');if(!r.length||(r.length===1&&'bn'.includes(r[0].toLowerCase())))return{g:-1,t:'Nulle, plus assez de pièces'};return null}
// ---- ordinateur ----
const V={p:100,n:320,b:330,r:500,q:900,k:0};
function place(k,x,y,fin){const c=3.5-Math.abs(x-3.5),l=3.5-Math.abs(y-3.5);switch(k){case'p':return(6-y)*(fin?12:5)+(y<5?c*4:0)+(c>2.4&&y<=4?14:0);case'n':return(c+l)*9-28;case'b':return(c+l)*5-10;case'r':return y===1?18:c*2;case'q':return(c+l)*2;default:return fin?(c+l)*9:(y===7?(x>5||x<3?26:0):-22*(7-y))}}
function note(s){let v=0,m=0;for(const p of s.b)if(p!=='.')m+=V[p.toLowerCase()];const f=m<2700;for(let c=0;c<64;c++){const p=s.b[c];if(p==='.')continue;const w=p<'a',k=p.toLowerCase(),q=V[k]+place(k,c&7,w?c>>3:7-(c>>3),f);v+=w?q:-q}return s.t?v:-v}
let limite=0,trop=false;
function trie(s,m){const g=a=>{const c=s.b[a[1]];return(c!=='.'?10*V[c.toLowerCase()]-V[s.b[a[0]].toLowerCase()]+1000:0)+(a[2]?V[a[2]]:0)};return m.map(a=>[g(a),a]).sort((a,b)=>b[0]-a[0]).map(a=>a[1])}
function calme(s,a,b,p){const n=note(s);if(n>=b)return b;if(n>a)a=n;if(p<=0)return a;for(const m of trie(s,pseudo(s,true))){const q=joue(s,m);if(attaque(q.b,roi(q.b,s.t),!s.t))continue;const v=-calme(q,-b,-a,p-1);if(v>=b)return b;if(v>a)a=v}return a}
function cherche(s,p,a,b,ply){if(Date.now()>limite){trop=true;return 0}if(p<=0)return calme(s,a,b,5);let ok=false;for(const m of trie(s,pseudo(s))){const q=joue(s,m);if(attaque(q.b,roi(q.b,s.t),!s.t))continue;ok=true;const v=-cherche(q,p-1,-b,-a,ply+1);if(trop)return 0;if(v>=b)return b;if(v>a)a=v}return ok?a:(echec(s)?-99999+ply:0)}
function pense(s,niv){ // niv 0 facile, 1 normal, 2 dur
 const L=trie(s,coups(s));if(!L.length)return null;if(niv===0&&Math.random()<.3)return L[Math.random()*L.length|0];
 let mieux=L[0];limite=Date.now()+[250,700,1800][niv];trop=false;const max=[1,2,5][niv],bruit=[70,18,4][niv];
 for(let p=1;p<=max;p++){let a=-1e6,best=null;for(const m of[mieux,...L.filter(x=>x!==mieux)]){const n=avance(s,m);let v=-cherche(n,p-1,-1e6,1e6,1);if(trop)break;if(n.h[cle(n)]>=2)v-=v>50?200:0;v+=Math.random()*bruit;if(v>a){a=v;best=m}}if(trop)break;if(best)mieux=best;if(a>90000)break}
 return mieux}
R.Echecs={debut,coups,avance,joue,fin,echec,pense,roi,cle};
})(typeof window!=='undefined'?window:typeof module!=='undefined'?module.exports:self);
if(typeof window==='undefined'&&typeof importScripts==='function')onmessage=e=>postMessage({n:e.data.n,m:self.Echecs.pense(e.data.s,e.data.niv)});
