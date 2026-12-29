const d=require('path').join(__dirname,'../../js');const D=require(d+'/datos.js'),{Partido,LX,LY}=require(d+'/partido.js');
const modo=process.argv[2],K=['pase','tiro','centro','hondo'];const max={},prob={};let N=0;const nota=(k,x)=>{(prob[k]=prob[k]||[]).push(x);};
for(const pt of Object.keys(D.PATIOS))for(let niv=0;niv<5;niv++){N++;const m=new Partido({local:D.COLEGIOS[N%8],visita:D.COLEGIOS[(N+1+niv)%8===N%8?(N+1)%8:(N+1+niv)%8],nivel:niv,humano:N%2,patio:pt,mitad:60,copa:true,niveles:D.NIVELES,patios:D.PATIOS});m.iniciar();
 let s=0,fin=0,muerto=0,quieto=0,ft0=0,fa='',b={},x=0,y=0,esp=false,bx=0,by=0,man=0;const donde=()=>`${pt}/${niv} ${m.pens?'pens'+m.pens.n+'='+m.pens.r:''} ${m.o.mitad}/${m.reloj.toFixed(0)}p${m.parte} ${m.fase} t${m.t.toFixed(1)} b(${m.b.x.toFixed(1)},${m.b.y.toFixed(1)},${m.b.z.toFixed(1)}) ${m.set?m.set.tipo:''} recep:${!!m.recep}`;
 while(!fin&&s<60*600){s++;const pul={},sol={};if(modo!=='nada'){if(Math.random()<.04){const a=Math.random()*7,r=Math.random()<.2?0:1;x=Math.cos(a)*r;y=Math.sin(a)*r;esp=Math.random()<.5;}for(const k of K){if(!b[k]&&Math.random()<(modo==='machaca'?.12:.012)){b[k]=1;pul[k]=true;}else if(b[k]&&Math.random()<(modo==='machaca'?.3:.05)){b[k]=0;sol[k]=true;}}}
  if(modo==='esquina'){x=1;y=1;esp=true;}
  m.ent={x,y,esprint:esp,b:{...b},pul,sol};m.paso(1/60);const q=m.b;
  if(m.fase!==fa){fa=m.fase;ft0=m.t;}const dur=m.t-ft0;if(m.fase!=='juego'||m.b.edad<.05)muerto=0;if(m.fase!=='juego'&&m.fase!=='final'){const k=m.fase+(m.fase==='parado'?':'+m.set.tipo:'');max[k]=Math.max(max[k]||0,dur);if(dur>18)  {nota('atasco',donde());break;}}
  if(m.fase==='juego'){if(!q.due&&!q.manos)muerto+=1/60;else muerto=0;max.suelto=Math.max(max.suelto||0,muerto);if(muerto>6){nota('balon suelto',donde()+` v${Math.hypot(q.vx,q.vy).toFixed(1)}`);muerto=0;}man=q.manos?man+1/60:0;max.manos=Math.max(max.manos||0,man);if(man>8){nota('manos',donde());man=0;}
   if(q.due&&Math.hypot(q.x-bx,q.y-by)<.01)quieto+=1/60;else quieto=0;bx=q.x;by=q.y;if(q.due&&q.due.eq.k!==m.hum&&quieto>4){nota('rival parado con balon',donde());quieto=0;}
   if(q.due&&Math.hypot(q.x-q.due.x,q.y-q.due.y)>1.5)max.lejos=Math.max(max.lejos||0,Math.hypot(q.x-q.due.x,q.y-q.due.y));if(Math.abs(q.x)>LX+3||Math.abs(q.y)>LY+2)nota('balon fuera del mundo',donde());}
  for(const p of m.todos)if(!isFinite(p.x+p.y+p.ang+p.vx+q.x+q.y+q.z+q.vx)){nota('NaN',donde());fin=2;break;}
  for(const e of m.ev){if(e.q==='finGol')m.seguir();if(e.q==='descanso')m.segunda();if(e.q==='aPenaltis')m.tanda();if(e.q==='final')fin=1;}m.ev.length=0;}
 if(!fin)nota('no acaba',donde());}
console.log(modo,N,'partidos','max',JSON.stringify(Object.fromEntries(Object.entries(max).map(([k,v])=>[k,+v.toFixed(1)]))));for(const k in prob)console.log('  ',k,prob[k].length,prob[k].slice(0,4));
