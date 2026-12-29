// Liga y copa: calendario, simulación de los demás partidos y clasificación. Sin DOM.
const T_AZAR=()=>Math.random();
function poisson(l){let k=0,p=Math.exp(-l),s=p,u=T_AZAR();while(u>s&&k<9){k++;p*=l/k;s+=p;}return k;}
function simulaMarcador(a,b){const A=COLEGIOS[a].fuerza+.35,B=COLEGIOS[b].fuerza;return[poisson(clamp(2+(A-B)*.42,.5,4.5)),poisson(clamp(2-(A-B)*.42,.5,4.5))];}
function goleadoresAzar(e,n){const j=COLEGIOS[e].j,w=[0,.3,.35,1,1.1,2.2],r=[];for(let i=0;i<n;i++){const t=j.map((p,k)=>w[k]*p[6]);let u=T_AZAR()*t.reduce((a,b)=>a+b);let k=0;while(u>t[k]&&k<5){u-=t[k];k++;}r.push(j[k][0]);}return r;}
const Liga={
  nueva(eq,nivel,vuelta){const n=8,ids=[...Array(n).keys()].sort(()=>T_AZAR()-.5),cal=[];let l=ids.slice();for(let r=0;r<n-1;r++){const j=[];for(let i=0;i<n/2;i++){const a=l[i],b=l[n-1-i];j.push((r+i)%2?[a,b]:[b,a]);}cal.push(j);l=[l[0],l[n-1],...l.slice(1,n-1)];}
    if(vuelta)cal.push(...cal.map(j=>j.map(([a,b])=>[b,a])));return{eq,nivel,cal,jor:0,res:cal.map(()=>[]),gol:{},fin:false};},
  mio(L){return L.cal[L.jor].find(p=>p.includes(L.eq));},
  apunta(L,e,ns){for(const n of ns){const k=e+'|'+n;L.gol[k]=(L.gol[k]||0)+1;}},
  cierra(L,g,go){const j=L.cal[L.jor];L.res[L.jor]=j.map(([a,b])=>{if(a===L.eq||b===L.eq){this.apunta(L,a,go[0]);this.apunta(L,b,go[1]);return g;}const s=simulaMarcador(a,b);this.apunta(L,a,goleadoresAzar(a,s[0]));this.apunta(L,b,goleadoresAzar(b,s[1]));return s;});L.jor++;if(L.jor>=L.cal.length){L.jor=L.cal.length-1;L.fin=true;}},
  tabla(L){const T=COLEGIOS.map((c,i)=>({i,j:0,g:0,e:0,p:0,gf:0,gc:0,pt:0}));L.res.forEach((r,q)=>r.forEach((s,k)=>{const[a,b]=L.cal[q][k];for(const[x,f,c]of[[T[a],s[0],s[1]],[T[b],s[1],s[0]]]){x.j++;x.gf+=f;x.gc+=c;if(f>c){x.g++;x.pt+=3;}else if(f===c){x.e++;x.pt++;}else x.p++;}}));return T.sort((a,b)=>b.pt-a.pt||(b.gf-b.gc)-(a.gf-a.gc)||b.gf-a.gf||COLEGIOS[a.i].nombre.localeCompare(COLEGIOS[b.i].nombre));},
  pichichi(L){return Object.entries(L.gol).map(([k,n])=>{const[e,m]=k.split('|');return{e:+e,n:m,g:n};}).sort((a,b)=>b.g-a.g||a.n.localeCompare(b.n)).slice(0,12);}
};
const Copa={
  nueva(eq,nivel){const s=[...Array(8).keys()].sort(()=>T_AZAR()-.5);return{eq,nivel,r:0,ll:[[0,1,2,3].map(i=>({a:s[i*2],b:s[i*2+1]}))],vivo:true,fin:false,campeon:null};},
  mio(C){return C.vivo&&!C.fin?C.ll[C.r].find(q=>q.a===C.eq||q.b===C.eq):null;},
  gana(q){return q.g[0]>q.g[1]||(q.g[0]===q.g[1]&&q.p&&q.p[0]>q.p[1])?q.a:q.b;},
  simula(q){q.g=simulaMarcador(q.a,q.b);if(q.g[0]===q.g[1])q.p=T_AZAR()<.5?[3,2]:[1,3];},
  cierra(C,g,p){const m=this.mio(C);if(m){m.g=g;if(p)m.p=p;if(this.gana(m)!==C.eq)C.vivo=false;}for(const q of C.ll[C.r])if(!q.g)this.simula(q);const w=C.ll[C.r].map(q=>this.gana(q));if(w.length===1){C.fin=true;C.campeon=w[0];return;}const s=[];for(let i=0;i<w.length;i+=2)s.push({a:w[i],b:w[i+1]});C.ll.push(s);C.r++;if(!C.vivo)this.cierra(C);}
};
if(typeof module!=='undefined')module.exports={Liga,Copa};
