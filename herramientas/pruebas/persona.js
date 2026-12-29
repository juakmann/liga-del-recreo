// Bot "persona": reacciona tarde, sostiene el balón, apunta con error. node persona.js nivel n [dirjs]
const dir=process.argv[4]||require('path').join(__dirname,'../../js');const D=require(dir+'/datos.js'),{Partido,LX,LY}=require(dir+'/partido.js');
const niv=+process.argv[2],n=+process.argv[3];const REAC=.32,DEDO=.10;
let W=0,E=0,GF=0,GA=0,T=[0,0],pases=0,buenos=0,tp=[],dp=[],aire=[],perd=0,toques=0,cerca=0,mio=0,robH=0,falt=0,out=0,maxd=0,ult=-9;
for(let i=0;i<n;i++){const h=i%2,m=new Partido({local:D.COLEGIOS[i%8],visita:D.COLEGIOS[(i*3+3)%8===i%8?(i+1)%8:(i*3+3)%8],nivel:niv,humano:h,patio:D.COLEGIOS[i%8].patio,mitad:90,copa:false,niveles:D.NIVELES,patios:D.PATIOS});m.iniciar();ult=-9;
 let fin=0,s=0,hist=[],ord={x:0,y:0,esp:false},hold=null,sig=0,tomo=0,decide=0,lastDue=null,pase=null,cog=null;
 while(!fin&&s<60*900){s++;const t=s/60,b=m.b,eq=m.eq[h],riv=m.eq[1-h],at=eq.att;
  // lo que "ve" es de hace REAC segundos
  hist.push({f:m.fase,bx:b.x,by:b.y,bz:b.z,due:b.due||b.manos,r:riv.j.map(p=>[p.x,p.y]),e:eq.j.map(p=>[p.x,p.y]),sel:m.sel,rec:m.recep});if(hist.length>REAC*60)hist.shift();const v=hist[0];
  const I={x:0,y:0,esprint:false,b:{},pul:{},sol:{}};if(hold){hold.t-=1/60;if(hold.t<=0){I.sol[hold.b]=true;hold=null;}else I.b[hold.b]=true;}
  const pulsa=(k,d=.09)=>{if(!hold){I.pul[k]=true;I.b[k]=true;hold={b:k,t:d};}};
  const p=m.sel,due=b.due||b.manos;
  if(due!==lastDue){if(due&&due===p){tomo=t;decide=t+.45+Math.random()*1.3;}lastDue=due;}
  if(t>=sig&&p){sig=t+DEDO+Math.random()*.1; // cada cierto tiempo mueve el dedo
   if(m.fase==='juego'){if(due===p&&t-tomo>.15){const dx=at*LX-p.x;let a=Math.atan2(-p.y*.6,dx),q=9,qr=null;for(const r of v.r){const d=Math.hypot(r[0]-p.x,r[1]-p.y);if(d<q){q=d;qr=r;}}if(qr&&q<2.6&&(qr[0]-p.x)*at>-.5)a+=((qr[1]-p.y)>0?-1:1)*at*.9;a+=(Math.random()-.5)*.5;ord={x:Math.cos(a),y:Math.sin(a),esp:q>3||Math.random()<.4};}
    else if(due&&due.eq===eq||m.recep&&m.recep.eq===eq){ord=Math.random()<.5?{x:0,y:0,esp:false}:{x:at*.6,y:0,esp:false};}
    else{const a=Math.atan2(v.by-p.y,v.bx-at*.3-p.x)+(Math.random()-.5)*.4;ord={x:Math.cos(a),y:Math.sin(a),esp:Math.hypot(v.bx-p.x,v.by-p.y)>2.5};}}
   else if(m.fase==='centro')ord={x:at,y:0,esp:false};else ord={x:0,y:(Math.random()-.5)*1.4,esp:false};}
  I.x=ord.x;I.y=ord.y;I.esprint=ord.esp;
  if(m.fase==='juego'&&p){if(due===p&&!b.manos&&t>decide&&!hold){const dg=Math.hypot(at*LX-p.x,p.y);if(dg<9&&Math.random()<.8){pulsa('tiro',.12+Math.random()*.4);ord.y=(Math.random()<.5?-1:1)*Math.random();}else{ // elige compañero por delante, con error
      let bo=null,bv=-9;for(const o of v.e.slice(1)){const X=o[0]-p.x,Y=o[1]-p.y,d=Math.hypot(X,Y);if(d<2)continue;const q=X*at*.15+Math.random()*2-Math.abs(d-6)*.1;if(q>bv){bv=q;bo=[X/d,Y/d];}}if(bo){const a=Math.atan2(bo[1],bo[0])+(Math.random()-.5)*.6;ord={x:Math.cos(a),y:Math.sin(a),esp:false};I.x=ord.x;I.y=ord.y;}pulsa(Math.random()<.2?'hondo':Math.abs(p.y)>5&&p.x*at>9?'centro':'pase',.09);}decide=t+.8;}
   else if(b.manos===p&&t>decide){pulsa('pase');decide=t+1;}
   else if(v.due&&v.due.eq===riv&&!hold){const d=Math.hypot(v.bx-p.x,v.by-p.y);if(d<1.3&&t>decide){pulsa(Math.random()<.85?'centro':'tiro');decide=t+.5+Math.random()*.4;}else if(d>7&&t>decide){pulsa('pase');decide=t+1.2;}}}
  else if(m.fase==='parado'&&m.set.listo&&m.set.k===h&&t>decide){pulsa(m.directo(m.set)||m.set.tipo==='corner'?'tiro':'pase',.3+Math.random()*.4);decide=t+1.5;}
  m.ent=I;m.paso(1/60);
  // medidas
  if(m.fase==='juego'){const d=b.due;let q=9;for(const r of riv.j)if(!r.por)q=Math.min(q,Math.hypot(r.x-b.x,r.y-b.y));if(d&&d===m.sel){mio++;if(q<1.4)cerca++;if(!cog||cog.p!==d){cog={p:d,t,ok:false};toques++;}if(!cog.ok&&q<1.4&&t>cog.t){cog.ok=true;if(cog.t===ult)aire.push(t-cog.t);}}else{if(cog&&cog.t===ult&&!cog.ok&&t-cog.t>.3)aire.push(Math.max(t-cog.t,3));cog=null;}}
  for(const e of m.ev){if(e.q==='chut'&&e.tipo==='pase'&&b.ult&&b.ult.eq===eq&&m.fase==='juego'){pase={t,x:b.x,y:b.y,de:b.ult};pases++;}
   if(e.q==='toca'&&pase){if(e.p.eq===eq&&e.p!==pase.de){buenos++;ult=t;tp.push(t-pase.t);dp.push(Math.hypot(e.p.x-pase.x,e.p.y-pase.y));}pase=null;}if(e.q==='robo'){if(e.p.eq===riv)perd++;else robH++;}if(e.q==='parado'){pase=null;if(e.tipo==='falta')falt++;if(e.tipo==='banda'&&e.k!==h)out++;}
   if(e.q==='finGol')m.seguir();if(e.q==='descanso')m.segunda();if(e.q==='final')fin=1;}m.ev.length=0;if(!isFinite(b.x+b.y+b.z+m.sel.x))throw Error('NaN');}
 if(!fin)throw Error('no acaba '+m.fase);const a=m.eq[h],c=m.eq[1-h];GF+=a.goles;GA+=c.goles;T[0]+=a.tiros;T[1]+=c.tiros;if(a.goles>c.goles)W++;else if(a.goles===c.goles)E++;}
const med=a=>a.sort((x,y)=>x-y)[a.length>>1]||0,sm=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
console.log(`nivel ${niv} | gana ${Math.round(W/n*100)}% empata ${Math.round(E/n*100)}% goles ${(GF/n).toFixed(1)}-${(GA/n).toFixed(1)} tiros ${(T[0]/n).toFixed(0)}-${(T[1]/n).toFixed(0)} | aire ${med(aire).toFixed(2)}s encima ${Math.round(cerca/mio*100)}% | pase ok ${Math.round(buenos/pases*100)}% ${(sm(dp)/sm(tp)).toFixed(1)}m/s ${sm(tp).toFixed(2)}s | le roban ${(perd/n).toFixed(1)} roba ${(robH/n).toFixed(1)} faltas ${(falt/n).toFixed(1)} fuera ${(out/n).toFixed(1)}`);
