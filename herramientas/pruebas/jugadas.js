// Mide saques de banda, porteros y pases al hueco: node jugadas.js <nivel> <partidos> [carpeta js]
const d=process.argv[4]||require('path').join(__dirname,'../../js');const D=require(d+'/datos.js'),{Partido,LX,LY}=require(d+'/partido.js');
const niv=+process.argv[2],n=+process.argv[3];const B={yo:{n:0,bien:0,mal:0,fuera:0,t:0,puls:0},rival:{n:0,bien:0,mal:0,fuera:0,t:0,puls:0}},P={n:0,t:0,max:0,pie:0,piemax:0},H={n:0,bien:0,mal:0,fuera:0,avance:0,tiro:0},ej=[];
for(let i=0;i<n;i++){const h=i%2,m=new Partido({local:D.COLEGIOS[i%8],visita:D.COLEGIOS[(i+3)%8],nivel:niv,humano:h,patio:D.COLEGIOS[i%8].patio,mitad:90,copa:false,niveles:D.NIVELES,patios:D.PATIOS});m.iniciar();let fin=0,s=0,band=null,hon=null,x=0,y=0,manT=0,pieT=0,sig=0,ult=null;
 while(!fin&&s++<60*600){const t=s/60,b=m.b,at=m.eq[h].att,I={x,y,esprint:false,b:{},pul:{},sol:{}};
  if(t>sig&&m.sel){sig=t+.3;const p=m.sel,a=b.due===p?Math.atan2(-p.y*.5,at*LX-p.x)+(Math.random()-.5):Math.atan2(b.y-p.y,b.x-p.x);x=Math.cos(a);y=Math.sin(a);
   if(m.fase==='juego'&&b.due===p&&Math.random()<.35){I.pul[Math.random()<.5?'hondo':'pase']=true;x=at*.9;y=(Math.random()-.5);}else if(m.fase==='juego'&&b.manos===p)I.pul.pase=true;else if(m.fase==='juego'&&b.due&&b.due.eq.k!==h)I.pul.centro=true;
   else if(m.fase==='parado'&&m.set.k===h){I.pul[m.directo(m.set)||m.set.tipo==='corner'?'tiro':'pase']=true;if(band)band.puls++;x=at*.7;y=-Math.sign(m.set.y)*.7;}}
  I.x=x;I.y=y;const f0=m.fase;m.ent=I;m.paso(1/60);
  if(m.fase==='juego'){manT=b.manos&&b.manos.por?manT+1/60:0;P.max=Math.max(P.max,manT);pieT=b.due&&b.due.por?pieT+1/60:0;if(pieT>0&&pieT<.02)P.pie++;P.piemax=Math.max(P.piemax,pieT);}
  for(const e of m.ev){if(e.q==='parado'){if(band&&band.sac){const q=B[band.k===h?'yo':'rival'];q.fuera++;}if(hon){H.fuera++;hon=null;}band=e.tipo==='banda'?{k:e.k,t,sac:0,puls:0}:null;if(band)B[e.k===h?'yo':'rival'].n++;}
   if(e.q==='chut'){if(band&&!band.sac){band.sac=t;const q=B[band.k===h?'yo':'rival'];q.t+=t-band.t;q.puls+=band.puls;}else if(e.tipo==='hondo'&&b.ult.eq.k===h){H.n++;hon={p:b.ult,x:b.x};}else if(e.tipo==='tiro'&&hon&&hon.ok&&t-hon.ok<4&&b.ult.eq.k===h){H.tiro++;hon=null;}}
   if(e.q==='toca'||e.q==='parada'){const p=e.p;if(band&&band.sac){const q=B[band.k===h?'yo':'rival'];p.eq.k===band.k?q.bien++:q.mal++;band=null;}if(hon&&!hon.ok&&p!==hon.p){if(p.eq.k===h){H.bien++;H.avance+=(p.x-hon.x)*at;hon.ok=t;}else{H.mal++;hon=null;}}}
   if(e.q==='finGol')m.seguir();if(e.q==='descanso')m.segunda();if(e.q==='final')fin=1;}m.ev.length=0;}}
const pc=(a,b)=>Math.round(a/(b||1)*100)+'%';for(const k in B){const q=B[k];console.log(`nivel ${niv} banda ${k}: ${q.n} | bien ${pc(q.bien,q.n)} rival ${pc(q.mal,q.n)} otra vez fuera ${pc(q.fuera,q.n)} | tarda ${(q.t/q.n).toFixed(2)}s pulsaciones ${(q.puls/q.n).toFixed(1)}`);}
console.log(`portero: máx con la mano ${P.max.toFixed(1)}s | con el pie ${P.pie} veces, máx ${P.piemax.toFixed(1)}s`);console.log(`al hueco: ${H.n} | bien ${pc(H.bien,H.n)} rival ${pc(H.mal,H.n)} fuera ${pc(H.fuera,H.n)} | avanza ${(H.avance/(H.bien||1)).toFixed(1)}m | acaba en tiro ${pc(H.tiro,H.n)}`);
