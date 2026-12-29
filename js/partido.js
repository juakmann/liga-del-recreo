// Simulación del partido: física, reglas, IA. No toca el DOM (se puede probar con node).
const LX=18,LY=11,GW=2.1,GH=1.9,GRAV=12,BR=.16,AREA=5.2;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,hyp=Math.hypot,sgn=x=>x<0?-1:1,mezcla=(a,b,t)=>a+(b-a)*t;
const difAng=(a,b)=>{let d=(a-b)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d;};
const FORM=[[-.955,0],[-.55,-.34],[-.55,.34],[-.05,-.62],[-.05,.62],[.32,0]];
const DUR={pass:.39,shoot:.5,poke:.38,slide:.92,header:.5,chilena:.75,fall:1.25,throwin:.5,gkthrow:.5,gkcatch:.4,diveLH:.85,diveRH:.85,diveLL:.85,diveRL:.85};

class Jugador{
  constructor(eq,i,d){Object.assign(this,{eq,i,nombre:d[0],num:d[1],piel:d[2],pelo:d[3],peinado:d[4],vel:d[5],tiro:d[6],tec:d[7],def:d[8],
    x:0,y:0,z:0,vx:0,vy:0,ang:0,fase:Math.random(),act:null,frio:0,aire:1,tonto:0,tx:0,ty:0,pensar:Math.random()*.3,loco:null,festejo:null,corre:null});this.por=i===0;}
  get rap(){return 3.95+this.vel*.13;}
}
class Partido{
  constructor(o){ // {local,visita,nivel,humano:0|1|-1,patio,mitad(seg),copa,colegios,patios,niveles}
    this.o=o;this.niv=o.niveles[o.nivel];this.patio=o.patios[o.patio];this.hum=o.humano;
    this.eq=[o.local,o.visita].map((c,k)=>({k,c,att:k?-1:1,goles:0,tiros:0,puerta:0,pos:0,j:null}));
    for(const e of this.eq)e.j=e.c.j.map((d,i)=>new Jugador(e,i,d));
    this.todos=[...this.eq[0].j,...this.eq[1].j];
    this.b={x:0,y:0,z:0,vx:0,vy:0,vz:0,ef:0,due:null,ult:null,tiro:null,edad:9,manos:null,red:null};
    this.t=0;this.reloj=0;this.parte=1;this.ev=[];this.pred=[];this.sel=null;this.recep=null;
    this.ent={x:0,y:0,esprint:false,b:{},pul:{},sol:{}};this.carga=null;this.cola=null;this.cambio=0;this.goleadores=[];this.lento=1;
    this.fase='previa';this.ft=0;this.saque=0;this.pens=null;this.tDue=0;this.tuvo=-9;this.colocar(0,true);}
  avisa(k,d){this.ev.push(Object.assign({q:k},d));}
  factor(e){ // rendimiento según nivel y fuerza del colegio
    if(e.k===this.hum)return 1; if(this.hum<0)return .97; return this.niv.vel+(e.c.fuerza-3)*.018;}
  rival(e){return this.eq[1-e.k];}
  // ---------- colocación ----------
  colocar(kSaca,ya){const b=this.b;Object.assign(b,{x:0,y:0,z:0,vx:0,vy:0,vz:0,ef:0,due:null,ult:null,tiro:null,manos:null,red:null});
    for(const e of this.eq)e.j.forEach((p,i)=>{let u=FORM[i][0],v=FORM[i][1];if(i===5)u=e.k===kSaca?-.012:-.2;else if(!p.por)u=Math.min(u*.8-.08,-.12);
      p.tx=u*LX*e.att;p.ty=v*LY*(e.att>0?1:-1);if(i===5&&e.k===kSaca)p.ty=0;if(i===4&&e.k===kSaca){p.tx=-1.2*e.att;p.ty=2.1;}
      p.festejo=null;p.act=null;p.tonto=0;p.corre=null;if(ya){p.x=p.tx;p.y=p.ty;p.vx=p.vy=0;p.ang=e.att>0?0:Math.PI;}});
    this.saque=kSaca;}
  iniciar(){this.aFase('centro');this.avisa('pita',{n:1});}
  aFase(f){this.fase=f;this.ft=0;this.carga=null;this.cola=null;if(f!=='juego')this.recep=null;}
  // ---------- balón ----------
  patada(p,vx,vy,vz,ef=0,tipo='pase'){const b=this.b;b.due=null;b.manos=null;b.vx=vx;b.vy=vy;b.vz=clamp(vz,-7,tipo==='tiro'?7.2:8.8);b.ef=ef;b.ult=p;b.edad=0;b.id=(b.id||0)+1;for(const e of this.eq)e.j[0].penal=false;b.tiro=tipo==='tiro'?p:null;b.tipo=tipo;b.esq=false;if(p){p.frio=.38;}
    if(tipo==='tiro'&&p)p.eq.tiros++;this.avisa('chut',{f:hyp(vx,vy),x:b.x,y:b.y,tipo});this.predecir();}
  predecir(){const b=this.b,P=this.pred;let {x,y,z,vx,vy,vz,ef}=b;P.length=0;const h=.05;for(let i=0;i<44;i++){P.push([x,y,z,Math.hypot(vx,vy)]);const s=hyp(vx,vy);
      if(z>.02||vz>.5){vz-=GRAV*h;const d=1-.10*h;vx*=d;vy*=d;}else{const n=Math.max(0,s-this.patio.fr*h);if(s>1e-3){vx*=n/s;vy*=n/s;}}
      if(ef){const ax=-vy*ef*h,ay=vx*ef*h;vx+=ax;vy+=ay;ef*=1-.55*h;}
      x+=vx*h;y+=vy*h;z+=vz*h;if(z<0){z=0;vz=vz<-1.2?-vz*this.patio.bote:0;}
      if(this.patio.jaula){if(Math.abs(y)>LY+.8){vy*=-.6;y=clamp(y,-LY-.8,LY+.8);}if(Math.abs(x)>LX+1.8){vx*=-.6;x=clamp(x,-LX-1.8,LX+1.8);}}}}
  balon(dt){const b=this.b,pt=this.patio;b.edad+=dt;
    if(b.manos){const p=b.manos,h=this.mano(p);b.x=h[0];b.y=h[1];b.z=h[2];b.vx=p.vx;b.vy=p.vy;b.vz=0;return;}
    if(b.due){const p=b.due,s=hyp(p.vx,p.vy),run=clamp(s/6,0,1);const d=.36+run*(.20+.16*(.5+.5*Math.sin(p.fase*4*Math.PI)));const c=Math.cos(p.ang),q=Math.sin(p.ang);
      const gx=p.x+c*d-q*.07,gy=p.y+q*d+c*.07;const k=1-Math.exp(-15*dt);const nx=mezcla(b.x,gx,k)+p.vx*dt*(1-k),ny=mezcla(b.y,gy,k)+p.vy*dt*(1-k);b.vx=(nx-b.x)/dt;b.vy=(ny-b.y)/dt;b.x=nx;b.y=ny;b.z=Math.max(0,b.z-4*dt);b.vz=0;b.ef=0;this.fuera();return;}
    const sp=hyp(b.vx,b.vy),ox=b.x;
    // efecto dirigido con el joystick después de chutar
    if(b.tiro&&b.edad<.9&&b.tiro.eq.k===this.hum&&this.hum>=0&&sp>6){const lat=(-b.vy*this.ent.x+b.vx*this.ent.y)/sp;b.ef=clamp(b.ef+lat*2.1*dt,-.62,.62);}
    if(b.z>.02||b.vz>.4){b.vz-=GRAV*dt;const d=1-.10*dt;b.vx*=d;b.vy*=d;}else{const n=Math.max(0,sp-pt.fr*dt-(pt.suelo===4?sp*.18*dt:0));if(sp>1e-3){b.vx*=n/sp;b.vy*=n/sp;}}
    if(b.ef&&!b.red){const ax=-b.vy*b.ef*dt,ay=b.vx*b.ef*dt;b.vx+=ax;b.vy+=ay;b.ef*=1-.55*dt;}
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    if(b.z<0){b.z=0;if(b.vz<-1.2){this.avisa('bote',{f:-b.vz,x:b.x,y:b.y});b.vz*=-pt.bote;b.vx*=.90;b.vy*=.90;if(pt.suelo===1){b.vx+=(Math.random()-.5)*.8;b.vy+=(Math.random()-.5)*.8;}}else b.vz=0;}
    this.palos(ox);this.fuera();}
  palos(ox){const b=this.b,s=sgn(b.x),gx=s*LX;
    if(b.red){const f=b.red;const m=gx+s*1.25;if(Math.abs(b.x)>Math.abs(m)){if(Math.abs(b.vx)>2)this.avisa('red',{x:m,y:b.y,z:b.z,f:Math.abs(b.vx)});b.x=m;b.vx*=-.12;b.vy*=.4;}
      if(Math.abs(b.y)>GW-.15){b.y=sgn(b.y)*(GW-.15);b.vy*=-.2;}if(b.z>GH-.15){b.z=GH-.15;b.vz=-Math.abs(b.vz)*.2;}if(Math.abs(b.x)<LX+.2&&sgn(b.vx)!==f){b.x=f*(LX+.2);b.vx=0;}return;}
    if(Math.abs(b.x)<LX-1||Math.abs(b.x)>LX+1.6)return;
    for(const py of[-GW,GW]){const dx=b.x-gx,dy=b.y-py,d=hyp(dx,dy);if(d<.22&&b.z<GH+.1&&d>1e-4){const nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.7*vn*nx;b.vy-=1.7*vn*ny;b.x=gx+nx*.23;b.y=py+ny*.23;b.ef=0;if(-vn>2)this.avisa('palo',{f:-vn,x:b.x,y:b.y});this.predecir();}}}
    if(Math.abs(b.y)<GW){const dx=b.x-gx,dz=b.z-GH,d=hyp(dx,dz);if(d<.21&&d>1e-4){const nx=dx/d,nz=dz/d,vn=b.vx*nx+b.vz*nz;if(vn<0){b.vx-=1.7*vn*nx;b.vz-=1.7*vn*nz;b.x=gx+nx*.22;b.z=GH+nz*.22;b.ef=0;if(-vn>2)this.avisa('palo',{f:-vn,x:b.x,y:b.y});this.predecir();}}}
    if(Math.abs(b.x)>LX+BR&&Math.abs(ox)<=LX+BR+.6&&Math.abs(b.y)<GW&&b.z<GH&&sgn(b.vx)===s&&!b.red){b.red=s;if(this.fase==='juego'||this.fase==='pen-tiro')this.gol(s);return;}
    // desde fuera, la portería es un obstáculo
    if(Math.abs(b.x)>LX+.2&&Math.abs(b.x)<LX+1.3&&Math.abs(b.y)<GW+.12&&b.z<GH){if(Math.abs(b.y)>GW-.5){b.y=sgn(b.y)*(GW+.14);b.vy=sgn(b.y)*Math.abs(b.vy)*.4;}else{b.x=s*(LX+1.35);b.vx=s*Math.abs(b.vx)*.4;}}}
  fuera(){if(this.fase!=='juego')return;const b=this.b;if(b.red)return;
    if(this.patio.jaula){let r=0;if(Math.abs(b.y)>LY+.85){r=Math.abs(b.vy);b.y=sgn(b.y)*(LY+.85);b.vy*=-.62;}if(Math.abs(b.x)>LX+1.85){r=Math.max(r,Math.abs(b.vx));b.x=sgn(b.x)*(LX+1.85);b.vx*=-.62;}if(r>2&&!b.due){b.ef=0;this.avisa('valla',{f:r,x:b.x,y:b.y});this.predecir();}return;}
    const ul=b.due||b.ult,ke=ul?ul.eq.k:0;
    if(Math.abs(b.y)>LY+BR){this.balonParado('banda',1-ke,clamp(b.x,-LX+.5,LX-.5),sgn(b.y)*LY);}
    else if(Math.abs(b.x)>LX+BR&&!(Math.abs(b.y)<GW&&b.z<GH)){const s=sgn(b.x),def=this.eq.find(e=>e.att===-s);
      if(ke===def.k)this.balonParado('corner',1-def.k,s*(LX-.15),sgn(b.y)*(LY-.15));else{this.avisa('uy',{});this.balonParado('puerta',def.k,s*(LX-1.6),sgn(b.y)*1.2);}}}
  gol(s){const e=this.eq.find(q=>q.att===s),b=this.b;
    if(this.pens){this.pens.gol=true;this.avisa('golpen',{k:e.k});return;}
    e.goles++;const a=b.tiro||b.ult;let pp=false;let au=a;if(!a||a.eq!==e){const w=this.ultAt&&this.ultAt.eq===e?this.ultAt:null;if(w&&b.toque){au=w;}else pp=true;}
    if(e.puerta<e.tiros)e.puerta++;this.goleadores.push({k:e.k,n:au?au.nombre:'?',m:this.minuto(),pp});this.ultGol={e,p:pp?null:au,pp,quien:au};
    this.aFase('gol');this.avisa('gol',{k:e.k,p:au,pp});this.lento=.35;
    for(const p of this.todos){p.act=null;p.festejo=p.eq===e?(p===au&&!pp?'plane':Math.random()<.5?'cheer':'plane'):'sad';}}
  minuto(){return Math.min(20,Math.floor(((this.parte-1)+Math.min(1,this.reloj/this.o.mitad))*10)+1);}
  // ---------- balón parado ----------
  balonParado(tipo,k,x,y){const e=this.eq[k],r=this.rival(e),b=this.b;this.aFase('parado');const S=this.set={tipo,k,x,y,ap:0,cur:0,listo:false,pot:0,barrera:[]};
    b.due=null;b.manos=null;b.tiro=null;Object.assign(b,{vx:0,vy:0,vz:0,ef:0,x,y,z:0,red:null});
    this.avisa('parado',{tipo,k});const at=e.att,cerca=e.j.filter(p=>!p.por).sort((p,q)=>hyp(p.x-x,p.y-y)-hyp(q.x-x,q.y-y));
    let q=cerca[0];if(tipo==='puerta')q=e.j[0];if(tipo==='falta'||tipo==='penalti')q=e.j.slice(1).sort((a,c)=>c.tiro+c.tec-a.tiro-a.tec)[0];if(tipo==='corner')q=e.j[y>0?4:3];S.q=q;
    const rest=e.j.filter(p=>p!==q&&!p.por),def=r.j.filter(p=>!p.por);const pon=(p,X,Y)=>{p.tx=clamp(X,-LX+.4,LX-.4);p.ty=clamp(Y,-LY+.4,LY-.4);};
    const gx=at*LX;
    if(tipo==='banda'){q.tx=x;q.ty=sgn(y)*(LY+.25);const o=[[2.2,3.2],[-2.8,3.4],[6.2,4.4],[-6.5,5.5]];rest.forEach((p,i)=>pon(p,x+at*o[i][0],y-sgn(y)*o[i][1]));def.forEach((p,i)=>pon(p,x+at*([4.9,-.3,8.6,11,2][i]),y-sgn(y)*([5.2,6.4,5.6,8,9][i])));}
    else if(tipo==='corner'){q.tx=x+at*.45;q.ty=y+sgn(y)*.45;const o=[[-3.2,.5],[-4.6,-1.8],[-2.4,-1.4],[-9.5,2]];rest.sort((a,c)=>c.tiro-a.tiro).forEach((p,i)=>pon(p,gx+at*o[i][0],sgn(y)*o[i][1]));const d=[[-1.6,1.6],[-2.6,-.2],[-3.9,-1.2],[-5,1.8],[-9,0]];def.forEach((p,i)=>pon(p,gx+at*d[i][0],sgn(y)*d[i][1]));}
    else if(tipo==='puerta'){q.tx=x-at*.6;q.ty=y;rest.forEach((p,i)=>pon(p,x+at*[5,5,12,12,17][i],[-6,6,-6.5,6.5,0][i]));def.forEach((p,i)=>pon(p,x+at*[10,10.5,15,15,20][i],[-3.5,3.5,-6,6,0][i]));}
    else if(tipo==='falta'){const dx=gx-x,dy=-y,d=hyp(dx,dy);S.dist=d;S.aPorteria=d<15.5;q.tx=x-dx/d*1.35-dy/d*.95;q.ty=y-dy/d*1.35+dx/d*.95;
      const o=[[-3.5,3.4],[-4,-3.4],[-6.5,0]];const lejos=[[4,-4],[5,4],[8.5,0]];rest.forEach((p,i)=>{if(i===3)pon(p,x-at*7,y>0?-5:5);else if(S.aPorteria)pon(p,gx+at*o[i][0],o[i][1]);else pon(p,x+at*lejos[i][0],y*.6+lejos[i][1]);});
      if(S.aPorteria){const n=d<12?3:2,ux=dx/d,uy=(dy)/d,bd=Math.min(3.1,d*.45);const w=def.slice().sort((p,c)=>hyp(p.x-x,p.y-y)-hyp(c.x-x,c.y-y)).slice(0,n);S.barrera=w;w.forEach((p,i)=>{const l=(i-(n-1)/2)*.52+.22*sgn(y||1)*0;p.tx=x+ux*bd-uy*l;p.ty=y+uy*bd+ux*l;p.muro=true;});def.filter(p=>!w.includes(p)).forEach((p,i)=>pon(p,gx-at*[3,3.4,6][i],[2.4,-2.6,0][i]));}
      else def.forEach((p,i)=>pon(p,x+at*[4,6,6.5,10,12][i],y*.5+[0,-4,4,-2.5,2.5][i]));}
    else if(tipo==='penalti'){b.x=S.x=gx-at*AREA;b.y=S.y=0;q.tx=S.x-at*1.45;q.ty=at*.95;[...rest,...def].forEach((p,i)=>pon(p,gx-at*(AREA+3.0+(i>>1)*.7),(i%2?1:-1)*(3.6+(i>>1)*1.25)));}
    const gp=e.j[0];if(gp!==q){gp.tx=-at*(LX-(tipo==='puerta'?0:4));gp.ty=0;}const g=r.j[0];g.tx=gx-at*(tipo==='penalti'?.15:.7);g.ty=tipo==='corner'?-.3*sgn(y):tipo==='falta'?clamp(-y*.10,-1,1):0;
    if(this.hum>=0)this.sel=k===this.hum?q:(tipo==='penalti'?g:this.mejorDef());
    S.espera=.55+Math.random()*.5;}
  mejorDef(){const e=this.eq[this.hum],b=this.b;let m=null,mv=1e9;for(const p of e.j){if(p.por||p.tonto>0||p.muro)continue;const d=hyp(p.x-b.x,p.y-b.y)+((p.x-b.x)*e.att>0?2.5:0);if(d<mv){mv=d;m=p;}}return m||e.j[1];}
  parado(dt){const S=this.set,q=S.q,b=this.b,T=this.ft;b.x=S.x;b.y=S.y;b.due=null;
    for(const p of this.todos){const d=hyp(p.tx-p.x,p.ty-p.y);if(p===q)this.ir(p,p.tx,p.ty,1.25,dt);else this.ir(p,p.tx,p.ty,1.12,dt);if(d<.25)this.mira(p,S.x+(S.x===p.x?.1:0),S.y,dt);
      if(T>(S.tipo==='banda'&&p===q?.9:1.7)&&d>.3&&(p===q||p.muro||p.por)&&!p.act){p.x=p.tx;p.y=p.ty;p.vx=p.vy=0;}}
    if(S.tipo==='banda'){b.manos=hyp(q.tx-q.x,q.ty-q.y)<.4?q:null;if(b.manos)q.agarra='throwin';}
    if(!S.listo){if(S.k===this.hum&&T>.15)for(const k in this.ent.pul)S.pide=k;if(T>(S.tipo==='banda'?.5:.75)&&hyp(q.tx-q.x,q.ty-q.y)<.3&&(T>1.75||S.tipo!=='falta'&&S.tipo!=='penalti')){S.listo=true;S.t0=T;this.avisa('listo',{tipo:S.tipo,k:S.k});if(S.tipo==='falta'||S.tipo==='penalti')this.avisa('pita',{n:1});}}
    if(!S.listo)return;const tl=T-S.t0,at=q.eq.att;
    this.mira(q,S.tipo==='banda'?S.x+at:at*LX,S.tipo==='banda'?0:S.tipo==='corner'?0:S.tipo==='falta'?0:S.y*.3,dt);
    if(S.k===this.hum)this.paradoHumano(S,q,dt,tl);else if(tl>S.espera)this.paradoIA(S,q);}
  directo(S){return S.tipo==='penalti'||(S.tipo==='falta'&&S.aPorteria);}
  paradoHumano(S,q,dt,tl){const E=this.ent,ay=E.ap===undefined?E.y:E.ap;
    if(this.directo(S)||S.tipo==='corner'){
      if(this.carga){ // mientras cargas: joystick = efecto
        this.carga.v=Math.min(1,this.carga.v+dt/1.0);if(S.tipo!=='penalti')S.cur=mezcla(S.cur,ay,1-Math.exp(-6*dt));S.pot=this.carga.v;
        if(E.sol[this.carga.b]||!E.b[this.carga.b]||this.carga.v>=1){const pot=this.carga.v;this.carga=null;this.lanza(S,q,pot,S.ap,S.cur);return;}
      }else{const mx=S.tipo==='corner'?1:1.25;S.ap=clamp(S.ap+ay*dt*1.35,-mx,mx);
        if(E.pul.tiro||(S.tipo==='corner'&&E.pul.centro)||(S.tipo==='penalti'&&(E.pul.pase||E.pul.centro||E.pul.hondo))){this.carga={b:['tiro','centro','pase','hondo'].find(k=>E.pul[k]),v:0};S.cur=0;}
        else if(E.pul.pase&&S.tipo!=='penalti'){this.pasar(q,E.x,E.y,'pase');return;}
        else if(E.pul.centro&&S.tipo==='falta'){this.centrar(q,.6);return;}
        else if(E.pul.hondo&&S.tipo==='falta'){this.pasar(q,E.x,E.y,'hondo');return;}}
      if(tl>14)this.lanza(S,q,.6,S.ap,0);
    }else{const dx=E.x,dy=E.y;if(hyp(dx,dy)>.3){q.ang=Math.atan2(dy,dx);}for(const k in E.pul)S.pide=k;let k=S.pide;
      // en la banda, lo pulsado espera (0,9 s como mucho) a que haya un compañero libre
      if(k&&S.tipo==='banda'&&tl<.9){const o=this.aQuien(q,dx,dy,k==='pase'||k==='tiro'?9.5:15);if(!o||this.libre(o)<2.3||this.tapado(q,o)>.15||hyp(o.tx-o.x,o.ty-o.y)>1.2)k=null;}
      if(k==='pase'||k==='hondo'||(S.tipo==='banda'&&k==='tiro'))this.sacar(S,q,dx,dy,k==='hondo'?'hondo':'pase');else if(k)this.sacar(S,q,dx,dy,'largo');else if(tl>4.5){const o=this.libreMejor(q,S.tipo==='banda'?9.5:14);this.sacar(S,q,o?o.x-q.x:0,o?o.y-q.y:0,'pase');}}}
  sacar(S,q,dx,dy,modo){if(S.tipo==='banda'){this.sueltaBanda(q,dx,dy,modo==='largo'||modo==='hondo');return;}if(modo==='largo')this.centrar(q,.7,dx,dy);else this.pasar(q,dx,dy,modo);}
  // a quién va el saque: el que señalas o, si está muy marcado, el más libre
  aQuien(q,dx,dy,L){const m=this.libreMejor(q,L);if(hyp(dx,dy)<=.25)return m;const o=this.elige(q,dx,dy,L,true);return o&&(this.libre(o)>1.5||!m||m===o)?o:m||o;}
  sueltaBanda(q,dx,dy,largo){const b=this.b,L=largo?15:9.5;const o=this.aQuien(q,dx,dy,L);const tx=o?o.x+o.vx*.3:q.x+q.eq.att*4,ty=o?clamp(o.y+o.vy*.3,-LY+.7,LY-.7):q.y-sgn(q.y)*3.5;this.accion(q,'throwin',.18,()=>{const h=this.mano(q);b.x=h[0];b.y=h[1];b.z=h[2];const d=hyp(tx-b.x,ty-b.y),v=clamp(4.2+d*.62,5.5,11.5),t=d/v;b.y=clamp(b.y,-LY+.05,LY-.05);this.patada(q,(tx-b.x)/t,(ty-b.y)/t,(.30-b.z+.5*GRAV*t*t)/t,0,'pase');this.recibe(o);this.sigue(q);});q.ang=Math.atan2(ty-q.y,tx-q.x);this.aJuego();}
  aJuego(){this.fase='juego';this.ft=0;for(const p of this.todos){p.muro=false;}this.carga=null;}
  // lanzamiento directo: ap apunta sobre la línea de gol, pot potencia/altura, cur efecto
  calcula(S,pot,ap,cur){const at=this.eq[S.k].att;
    if(S.tipo==='corner'){const tx=at*(LX-2.6-1.6*Math.abs(ap)*.3),ty=-S.y*.0+ap*3.6-sgn(S.y)*.3;const dx=tx-S.x,dy=ty-S.y,d=hyp(dx,dy),v=9.2+pot*4.2,t=d/v,ef=cur*.42*0+ -cur*.40;const lat=.5*ef*v*t*t*v/v;const nx=-dy/d,ny=dx/d;return{vx:dx/t-nx*lat*v/ (v*t)*1,vy:dy/t-ny*lat*v/(v*t)*1,vz:(1.15-0+.5*GRAV*t*t)/t,ef,t,tx,ty};}
    const tx=at*LX,ty=ap*GW,dx=tx-S.x,dy=ty-S.y,d=hyp(dx,dy),pen=S.tipo==='penalti';const v=pen?10.5+pot*5.5:11.5+pot*5.2,t=d/v;const hz=pen?.12+Math.pow(pot,1.7)*2.05:.25+Math.pow(pot,1.35)*2.05;
    const ef=cur*.34*at;const lat=.5*ef*v*t*t;const nx=-dy/d,ny=dx/d;return{vx:dx/t-nx*lat/t,vy:dy/t-ny*lat/t,vz:(hz+.5*GRAV*t*t)/t*1.0,ef,t,tx,ty,hz};}
  lanza(S,q,pot,ap,cur){const er=(1-q.tec/11)*(q.eq.k===this.hum?.10:.16*this.niv.error);ap+=(Math.random()-.5)*2*er*(.6+pot);const k=this.calcula(S,clamp(pot+(Math.random()-.5)*er*.4,0,1.05),ap,cur);const pen=!!this.pens;S.lanzado=true;
    this.accion(q,'shoot',.30,()=>{this.b.z=.05;this.patada(q,k.vx,k.vy,k.vz,k.ef,'tiro');if(S.tipo==='corner'){this.b.tiro=null;this.b.tipo='centro';}this.avisa('fuerte',{});for(const p of S.barrera)if(Math.random()<.8)p.act={n:'header',t:.08,dur:.5,salto:true};if(S.tipo==='penalti')this.tiraPortero(S,k);},{x:S.x,y:S.y});
    q.corrida={x:S.x-Math.cos(q.ang)*.35,y:S.y-Math.sin(q.ang)*.35};if(pen){this.fase='pen-tiro';this.ft=0;}else this.aJuego();
    this.recep=null;}
  tiraPortero(S,k){const g=this.rival(this.eq[S.k]).j[0];let lado;if(g.eq.k===this.hum){{const y=this.ent.ap===undefined?this.ent.y:this.ent.ap;lado=Math.abs(y)>.3?sgn(y):0;}g.manual=true;}else{const lee=Math.random()<.08+.30*this.niv.portero;lado=lee?(Math.abs(k.ty)<.55?0:sgn(k.ty)):[-1,0,1][Math.floor(Math.random()*3)];if(lado===0&&Math.random()<.5&&!lee)lado=1;}
    g.lado=lado;g.penalti=k;if(lado){g.act={n:'dive'+(lado>0?'L':'R')+(k.hz>.9?'H':'L'),t:0,dur:.85};g.vy=lado*clamp(.72/k.t,1.2,4.6);g.vx=0;}else g.act={n:'gkcatch',t:0,dur:.7};g.penal=true;}
  paradoIA(S,q){const at=q.eq.att;S.espera=1e9;
    if(S.tipo==='penalti'){this.lanza(S,q,.35+Math.random()*.42,(Math.random()<.5?-1:1)*(.45+Math.random()*.42),0);}
    else if(S.tipo==='falta'&&S.aPorteria){const l=Math.random()<.5?-1:1;this.lanza(S,q,.42+Math.random()*.3,l*(.5+Math.random()*.4),l*(.4+Math.random()*.6));}
    else if(S.tipo==='corner'){if(Math.random()<.2)this.pasar(q,0,0,'pase');else this.lanza(S,q,.3+Math.random()*.5,(Math.random()-.5)*1.4,Math.random()-.5);}
    else if(S.tipo==='banda')this.sueltaBanda(q,0,0,Math.random()<.25);
    else if(S.tipo==='puerta'){const o=this.libreMejor(q,13);o&&Math.random()<.7?this.pasar(q,o.x-q.x,o.y-q.y,'pase'):this.centrar(q,.6,at,Math.random()-.5);}
    else Math.random()<.6?this.pasar(q,0,0,'pase'):this.centrar(q,.6);}
  // ---------- acciones ----------
  accion(p,n,cuando,fn,suelo){p.act={n,t:0,dur:DUR[n]||.5,cuando,fn,suelo};}
  mano(p){const c=Math.cos(p.ang),s=Math.sin(p.ang),M=this.manos&&this.manos(p);let f=.2,l=0,h=.62;if(M){f=M[0];l=M[1];h=M[2];}return[p.x+c*f-s*l,p.y+s*f+c*l,p.z+Math.max(0,h-.1)];}
  recibe(o){this.recep=o||null;if(o){o.corre=null;if(o.eq.k===this.hum&&!o.por){this.sel=o;this.cambio=.5;}}}
  // elige compañero por dirección del joystick
  elige(p,dx,dy,max=16,cerca){let m=null,mv=-1e9;const hay=hyp(dx,dy)>.25,at=p.eq.att;if(!hay){dx=Math.cos(p.ang);dy=Math.sin(p.ang);}const n=hyp(dx,dy)||1;dx/=n;dy/=n;
    for(const o of p.eq.j){if(o===p||o.tonto>0)continue;const X=o.x-p.x,Y=o.y-p.y,d=hyp(X,Y);if(d<1.2||d>max+4)continue;const c=(X*dx+Y*dy)/d;let v=c*(hay?5.5:2.2)-Math.abs(d-6)*.12-(d>max?3:0);v+=Math.min(2,this.libre(o))*.7+X*at/d*(hay?.3:1);v-=this.tapado(p,o)*1.2;if(o.por)v-=3.5;if(hay&&c<.35)v-=4;if(v>mv){mv=v;m=o;}}return m;}
  libreMejor(p,max){let m=null,mv=-1e9;const at=p.eq.att;for(const o of p.eq.j){if(o===p||o.por||o.tonto>0)continue;const d=hyp(o.x-p.x,o.y-p.y);if(d<1.8||d>max)continue;const v=Math.min(3.2,this.libre(o))*1.1-this.tapado(p,o)*2-Math.abs(d-5)*.12+(o.x-p.x)*at*.05;if(v>mv){mv=v;m=o;}}return m;}
  libre(o){let m=9;for(const r of this.rival(o.eq).j)m=Math.min(m,hyp(r.x-o.x,r.y-o.y));return m;}
  tapado(a,o){const X=o.x-a.x,Y=o.y-a.y,d=hyp(X,Y)||1;let k=0;for(const r of this.rival(a.eq).j){const u=((r.x-a.x)*X+(r.y-a.y)*Y)/d;if(u<.5||u>d-.2)continue;const l=Math.abs(-(r.x-a.x)*Y+(r.y-a.y)*X)/d;if(l<1.1)k+=1.1-l;}return k;}
  err(p,k=1){const e=(p.eq.k===this.hum?.55*(1-.4*this.niv.ayuda):this.niv.error)*(11-p.tec)/7*k;return(Math.random()+Math.random()-1)*e;}
  pasar(p,dx,dy,modo){const par=this.fase==='parado';let o=this.elige(p,dx,dy);const at=p.eq.att,b=this.b;
    const hu=modo==='hondo'?this.hueco(p,dx,dy):null;if(hu)o=hu.o;
    const manos=b.manos===p&&p.por;const lanza=()=>{let tx,ty;b.ult=p;
      if(o){const d0=hyp(o.x-b.x,o.y-b.y);if(hu){tx=hu.x;ty=hu.y;}
        else{const t=this.tPase(p,d0);tx=clamp(o.x+o.vx*t*.8,-LX+.6,LX-.6);ty=clamp(o.y+o.vy*t*.8,-LY+.5,LY-.5);}}
      else{const n=hyp(dx,dy)>.2?Math.atan2(dy,dx):p.ang;tx=b.x+Math.cos(n)*7;ty=b.y+Math.sin(n)*7;}
      const d=hyp(tx-b.x,ty-b.y);const v=hu?d/hu.t+.5*this.patio.fr*hu.t:this.velPase(p,d,0)*(manos?.92:1);const a=Math.atan2(ty-b.y,tx-b.x)+this.err(p,.075);
      if(hu&&hu.alto){const w=d/hu.t;this.patada(p,Math.cos(a)*w,Math.sin(a)*w,.5*GRAV*hu.t*.86,0,'hondo');}else this.patada(p,Math.cos(a)*v,Math.sin(a)*v,manos?1.5:.25,0,modo);
      this.recibe(o);if(p.eq.k!==this.hum||!o)this.sigue(p);};
    const A=hu?Math.atan2(hu.y-p.y,hu.x-p.x):o?Math.atan2(o.y-p.y,o.x-p.x):hyp(dx,dy)>.2?Math.atan2(dy,dx):p.ang;p.ang=A;
    if(manos)this.accion(p,'gkthrow',.22,lanza);else this.accion(p,par&&p.por?'shoot':'pass',par?.16:.07,lanza,par?{x:b.x,y:b.y}:null);if(par){p.corrida={x:b.x-Math.cos(A)*.35,y:b.y-Math.sin(A)*.35};this.aJuego();}}
  // prueba puntos por delante de cada compañero y se queda con el que más ventaja da sobre los rivales
  hueco(p,dx,dy){const b=this.b,at=p.eq.att,e=p.eq,R=this.rival(e),hay=hyp(dx,dy)>.25,n=hyp(dx,dy)||1,fe=this.patio.corre*this.factor(e)*1.22,fr=this.patio.corre*this.factor(R)*1.18,area=p.x*at>LX*.4;let m=null,mv=-1e9;
    for(const o of e.j){if(o===p||o.por||o.tonto>0||(o.x-p.x)*at<(area?-9:-5))continue;for(const av of area?[.8,2.5,4.5,6.5]:[2.5,4.5,6.5,8.5])for(const la of[-3.4,-1.6,0,1.6,3.4]){const x=o.x+at*av,y=o.y+la;if(Math.abs(x)>LX-1.9||Math.abs(y)>LY-1.1)continue;const X=x-b.x,Y=y-b.y,d=hyp(X,Y);if(d<3||d>19||X*at<(area?-3.5:2.5))continue;
        const tq=hyp(x-o.x,y-o.y)/(o.rap*fe)+.12;const tap=this.tapado(p,{x,y}),alto=tap>.25;const tb=this.tPase(p,d)*(alto?1.45:1);const t=Math.max(tb,tq*.95);if(t>tb*2.1||t>(alto?1.45:2.1))continue;
        let tr=9;for(const q of R.j){if(q.tonto>0)continue;const dq=hyp(q.x-x,q.y-y);if(q.por&&Math.abs(x)<LX-AREA-1)continue;tr=Math.min(tr,Math.max(0,dq-.4)/(q.rap*fr)+.10);}
        const g=tr-Math.max(t,tq),c=(X*dx+Y*dy)/(d*n);const v=clamp(g,-1.5,1)*2.6+(area?-hyp(x-at*(LX-4),y)*.2:Math.min(X*at,11)*.22)-Math.abs(y)*.05-(alto?.45:0)+(hay?c*2.4-(c<.3?3:0):0);if(v>mv){mv=v;m={o,x,y,t,alto,g};}}}return m;}
  // un pase llega en un tiempo fijo según la distancia, sea cual sea el suelo
  tPase(p,d){return(.22+d*.062)*(this.hum>=0&&p.eq.k!==this.hum?this.niv.pase:1);}
  velPase(p,d,espera){const t=Math.max(this.tPase(p,d),Math.min(espera*.88,this.tPase(p,d)*1.7));return clamp(d/t+.5*this.patio.fr*t+(this.patio.suelo===4?d*.09:0),5.5,16.5);}
  sigue(p){const at=p.eq.att;if(!p.por)p.corre={x:clamp(p.x+at*5,-LX+2,LX-2.4),y:clamp(p.y+(Math.random()-.5)*3,-LY+1,LY-1),t:1.4};}
  centrar(p,pot,dx=this.ent.x,dy=this.ent.y){const b=this.b,at=p.eq.att,par=this.fase==='parado';const prof=p.x*at>LX*.38;let o=null,tx,ty;
    if(p.eq.k!==this.hum&&!par){dx=dy=0;}
    if(prof){let mv=-1e9;for(const q of p.eq.j){if(q===p||q.por)continue;const d=hyp(q.x-at*(LX-2.8),q.y);const v=-d+q.tiro*.15+Math.min(2,this.libre(q))*.6+(dy?-Math.abs(q.y-dy*3)*.4:0);if(v>mv){mv=v;o=q;}}
      tx=at*(LX-2.5-(1-pot)*.8);ty=clamp((o?o.y*.45:0)+dy*1.8-sgn(p.y)*(pot-.5)*2.6,-3.2,3.2);if(o){o.corre={x:tx,y:ty,t:1.8};}}
    else{o=this.elige(p,dx,dy,22);if(o){tx=o.x+o.vx*.7+at*1.2*pot;ty=o.y+o.vy*.7;}else{const a=hyp(dx,dy)>.2?Math.atan2(dy,dx):p.ang;tx=p.x+Math.cos(a)*(8+pot*8);ty=p.y+Math.sin(a)*(8+pot*8);}}
    tx=clamp(tx,-LX+1,LX-1);ty=clamp(ty,-LY+1,LY-1);const A=Math.atan2(ty-p.y,tx-p.x);p.ang=A;const manos=b.manos===p;
    this.accion(p,manos?'gkthrow':'shoot',manos?.22:par?.28:.10,()=>{tx+=this.err(p,.8);ty+=this.err(p,.8);const d=Math.max(.5,hyp(tx-b.x,ty-b.y)),v=clamp(prof?7+d*.38:8+d*.40,7.6,14.5),t=Math.max(.4,d/v);const ef=prof?-sgn(b.y)*at*.10*(at>0?1:1)*1:0,lat=.5*ef*v*t*t,nx=-(ty-b.y)/d,ny=(tx-b.x)/d;
      this.patada(p,(tx-b.x)/t-nx*lat/t,(ty-b.y)/t-ny*lat/t,((prof?1.0:.3)-b.z+.5*GRAV*t*t)/t,ef,'centro');this.recibe(o);this.sigue(p);},par?{x:b.x,y:b.y}:null);if(par){p.corrida={x:b.x-Math.cos(A)*.35,y:b.y-Math.sin(A)*.35};this.aJuego();}}
  chutar(p,pot,dy,remate){const b=this.b,at=p.eq.att,g=this.rival(p.eq).j[0];const gx=at*LX;let ay;if(Math.abs(dy)>.25)ay=dy*(GW-.28);else{const l=g.y-p.y*.15>0?-1:1;ay=l*(GW*.62);}
    const d=hyp(gx-p.x,ay-p.y);p.ang=Math.atan2(ay-p.y,gx-p.x);const esp=this.presion(p);
    const go=()=>{const z0=b.z;let v=11+pot*7.2+(p.tiro-6)*.32;if(remate)v=remate==='header'?9.5+p.tiro*.25:13.5+p.tiro*.3;const e=this.err(p,.75+d*.06+esp*.6)*(remate?1.25:1);const y=ay+e;const D=hyp(gx-b.x,y-b.y),t=D/v;let hz=remate?(remate==='header'?.35+Math.random()*.9:.3+Math.random()*1.3):.16+Math.pow(pot,1.6)*1.75;hz+=Math.abs(this.err(p,.22+d*.018))*(pot>.85?2:1);
      this.patada(p,(gx-b.x)/t,(y-b.y)/t,(hz-z0+.5*GRAV*t*t)/t,0,'tiro');if(pot>.7||remate)this.avisa('fuerte',{});this.recep=null;};
    if(remate)this.accion(p,remate,remate==='chilena'?.0:.0,go);else this.accion(p,'shoot',.12,go);
    if(remate){p.act.t=remate==='header'?.2:remate==='chilena'?.22:.14;p.act.cuando=0;if(remate!=='shoot')this.avisa('remate',{n:remate,p});}}
  presion(p){let m=9;for(const r of this.rival(p.eq).j)if(!r.por)m=Math.min(m,hyp(r.x-p.x,r.y-p.y));return clamp(1.6-m,0,1.2);}
  // ---------- movimiento ----------
  ir(p,x,y,f,dt,esp){const dx=x-p.x,dy=y-p.y,d=hyp(dx,dy);let v=p.rap*f*this.patio.corre;const fr=esp?.4:1.1;if(d<fr)v*=d/fr;if(d<.08){this.mueve(p,0,0,dt);return d;}this.mueve(p,dx/d*v,dy/d*v,dt);return d;}
  mueve(p,vx,vy,dt){const r=this.patio.resbala||1,s=hyp(p.vx,p.vy);const a=(s>4.8?19:26)*r*dt;let dx=vx-p.vx,dy=vy-p.vy;const d=hyp(dx,dy);if(d>a){dx*=a/d;dy*=a/d;}p.vx+=dx;p.vy+=dy;const n=hyp(p.vx,p.vy);if(n>.35){const w=Math.atan2(p.vy,p.vx),g=difAng(w,p.ang);p.ang+=clamp(g,-13*dt,13*dt);}}
  mira(p,x,y,dt){if(p.act)return;const g=difAng(Math.atan2(y-p.y,x-p.x),p.ang);if(hyp(p.vx,p.vy)<.8)p.ang+=clamp(g,-10*dt,10*dt);}
  // instante y punto en que p alcanza el balón
  corta(p,f=1){const v=p.rap*1.18*f;const P=this.pred;for(let i=1;i<P.length;i++){const q=P[i];if(q[2]>1.35)continue;const d=hyp(q[0]-p.x,q[1]-p.y)-.35;if(d<=v*i*.05)return{t:i*.05,x:q[0],y:q[1],z:q[2]};}const q=P[P.length-1]||[this.b.x,this.b.y,0];return{t:2.4+hyp(q[0]-p.x,q[1]-p.y)/v,x:q[0],y:q[1],z:0};}
  // ---------- cerebro ----------
  piensa(dt){const b=this.b,due=b.due||b.manos;const ca=this.eq.map(e=>{let m=null,t=1e9;for(const p of e.j){if(p.tonto>0||p.act&&p.act.n!=='pass')continue;if(p.por)continue;const c=this.corta(p,this.factor(e));if(c.t<t){t=c.t;m=p;p.ct=c;}}return{p:m,t};});this.ca=ca;
    const tR=this.recep?this.corta(this.recep).t:0;for(const e of this.eq){const mia=due?due.eq===e:(this.recep?this.recep.eq===e:ca[e.k].t<ca[1-e.k].t);const f=this.factor(e);
      let pres=null,cub=null;if(due&&due.eq!==e){const l=e.j.filter(p=>!p.por&&p.tonto<=0).map(p=>({p,d:hyp(p.x-due.x,p.y-due.y)+((p.x-due.x)*e.att>0?1.6:0)})).sort((a,c)=>a.d-c.d);pres=l[0]&&l[0].p;cub=l[1]&&l[1].p;if(e.k===this.hum&&pres===this.sel){pres=this.ent.b.hondo?cub:null;}else if(e.k===this.hum&&!this.ent.b.hondo)pres=hyp(this.sel.x-due.x,this.sel.y-due.y)>mezcla(4.5,2.2,this.niv.ayuda)?pres:null;}
      for(const p of e.j){if(p===this.sel||p.act&&p.act.n!=='pass'||p.tonto>0)continue;if(p.por){this.portero(p,dt,f);continue;}
        if(p===due){this.conBalon(p,dt,f);continue;}
        // pase del jugador que no llego a cortar: no me echo encima del que recibe
        if(!due&&this.recep&&this.esRival(e)&&this.recep.eq!==e&&ca[e.k].p===p&&ca[e.k].t>tR+this.niv.corta){const c=this.pred[Math.min(this.pred.length-1,Math.round(tR/.05))]||[b.x,b.y];this.aguanta(p,c[0],c[1],this.niv.hueco,dt,f);continue;}
        if(!due&&(this.recep===p||(ca[e.k].p===p&&(!this.recep||this.recep.eq!==e||ca[e.k].t<this.corta(this.recep).t-.35)&&!(e.k===this.hum&&ca[e.k].p!==p)))){const c=this.recep===p?this.corta(p,f):p.ct;if(e.k===this.hum||p.reac===undefined||this.b.edad>this.niv.reac||this.recep===p)this.ir(p,c.x,c.y,(b.tipo==='hondo'&&this.recep===p?1.25:1.18*(this.recep===p&&c.t>.9?.92:1))*f,dt,true);this.rematar(p);continue;}
        if(p===pres){this.presiona(p,due,dt,f);continue;}
        if(p.corre){p.corre.t-=dt;if(p.corre.t<=0||hyp(p.corre.x-p.x,p.corre.y-p.y)<.4)p.corre=null;else{this.ir(p,p.corre.x,p.corre.y,1.2*f,dt);continue;}}
        this.sitio(p,e,mia,due,dt,f);}}}
  sitio(p,e,mia,due,dt,f){const b=this.b;p.pensar-=dt;if(p.pensar<=0){p.pensar=.28+Math.random()*.25;const at=e.att,bu=b.x*at/LX,[u0,v0]=FORM[p.i];let u,v;const lado=at>0?1:-1;
      if(mia){u=u0*.62+bu*.62+(p.i>=3?.22:.04);if(p.i<3)u=Math.min(u,bu-.12,.35);u=clamp(u,-.8,p.i===5?.84:.78);v=v0*lado*(p.i>=3?1.05:.9)+(b.y/LY)*.18;
        // desmarque: probar varios puntos y quedarse con el más libre
        let best=-1e9,bx=u*LX*at,by=v*LY;for(let i=0;i<7;i++){const x=clamp(u*LX*at+(i?(Math.random()-.5)*6:0),-LX+1.5,LX-1.8),y=clamp(v*LY+(i?(Math.random()-.5)*5:0),-LY+1,LY-1);let l=9;for(const r of this.rival(e).j)l=Math.min(l,hyp(r.x-x,r.y-y));let s=Math.min(l,3.5)*.9;const d=hyp(x-b.x,y-b.y);if(d<4)s-=(4-d)*1.3;if(due)s-=this.tapado(due,{x,y})*1.3;s-=hyp(x-u*LX*at,y-v*LY)*.16;for(const o of e.j)if(o!==p&&hyp(o.tx-x,o.ty-y)<3.2)s-=1.6;s-=hyp(x-p.x,y-p.y)*.06;if(s>best){best=s;bx=x;by=y;}}p.tx=bx;p.ty=by;
        if(p.i>=3&&due&&Math.random()<.10+(due.eq===e?.05:0)&&(p.x-due.x)*at>-3)p.corre={x:clamp(p.x+at*(4+Math.random()*4),-LX+2,LX-2.6),y:clamp(p.y*.75+(Math.random()-.5)*3,-LY+1,LY-1),t:1.2+Math.random()*.5};
      }else{u=u0*.62+bu*.48-.20;u=clamp(u,-.86,.45);v=v0*lado*.72+(b.y/LY)*.30;let x=u*LX*at,y=v*LY;
        // marcar al rival más cercano a mi zona, entre él y mi portería
        let m=null,md=5.2;for(const r of this.rival(e).j){if(r.por||r===due)continue;const d=hyp(r.x-x,r.y-y);if(d<md){md=d;m=r;}}if(m&&p.i!==5){const gx=-at*LX,dx=gx-m.x,dy=-m.y,d=hyp(dx,dy)||1;const ri=this.esRival(e),k=ri?this.niv.marca:.6,h=ri?mezcla(3,1.2,this.niv.marca):1.3;x=mezcla(x,m.x+dx/d*h,k);y=mezcla(y,m.y+dy/d*h,k);}
        if(this.esRival(e)&&due){const h=this.niv.hueco+.8,dx=x-b.x,dy=y-b.y,d=hyp(dx,dy)||1;if(d<h){x=b.x+dx/d*h;y=b.y+dy/d*h;}}p.tx=clamp(x,-LX+.5,LX-.5);p.ty=clamp(y,-LY+.5,LY-.5);}}
    const d=hyp(p.tx-p.x,p.ty-p.y);const urg=clamp(d/5,.35,1.12)*(d>5?1.05:1);const r=this.ir(p,p.tx,p.ty,urg*f,dt);if(r<.6)this.mira(p,b.x,b.y,dt);}
  esRival(e){return this.hum>=0&&e.k!==this.hum;}
  // aguanta a distancia, entre el balón y su portería, sin meter el pie
  aguanta(p,x,y,h,dt,f){const gx=-p.eq.att*LX,hx=gx-x,hy=-y,hd=hyp(hx,hy)||1;h=Math.min(h,hd*.7);this.ir(p,x+hx/hd*h,y+hy/hd*h,1.02*f,dt);if(hyp(p.vx,p.vy)<1.2)this.mira(p,x,y,dt);}
  presiona(p,due,dt,f){const b=this.b,at=p.eq.att,gx=-at*LX;const hx=gx-due.x,hy=-due.y,hd=hyp(hx,hy)||1;const d=hyp(b.x-p.x,b.y-p.y);
    if(this.esRival(p.eq)){const N=this.niv,c=hd<7.5?.55:1;if(this.t-this.tDue<N.respiro*c||p.calma>0||b.manos){this.aguanta(p,b.x+due.vx*.15,b.y+due.vy*.15,N.hueco*(b.manos?2:c),dt,f);if(d<.7&&!b.manos&&p.frio<=0&&!(p.calma>0)&&Math.random()<N.robo*dt)this.robar(p);return;}}const lead=clamp(d*.16,0,.6);const k=clamp((d-1)*.35,0,1.1);const tx=b.x+due.vx*lead+hx/hd*k,ty=b.y+due.vy*lead+hy/hd*k;this.ir(p,tx,ty,(d>1.6?1.16:1.06)*f,dt);
    if(b.manos)return;const tasa=(p.eq.k===this.hum?.8+.6*this.niv.ayuda:this.niv.robo)*(.6+p.def*.08);if(d<1.15&&p.frio<=0&&Math.random()<tasa*3*dt)this.robar(p);
    else if(d<2.3&&d>1.2&&p.frio<=0&&p.eq.k!==this.hum&&(due.x-p.x)*at<.8&&Math.random()<tasa*.2*dt)this.barrida(p,Math.atan2(b.y+due.vy*.25-p.y,b.x+due.vx*.25-p.x));}
  conBalon(p,dt,f){const at=p.eq.att,r=this.rival(p.eq),gx=at*LX;p.pensar-=dt;const dg=hyp(gx-p.x,p.y),pr=this.presion(p);
    if(p.pensar<=0){const N=p.eq.k===this.hum||this.hum<0?this.o.niveles[3]:this.niv;p.pensar=N.decide*(.7+Math.random()*.7);
      // disparo
      const ang=Math.abs(Math.atan2(GW-p.y,Math.abs(gx-p.x))-Math.atan2(-GW-p.y,Math.abs(gx-p.x)));let sh=ang*1.75-this.tapado(p,{x:gx,y:0})*.22+(p.tiro-6)*.03-(dg>11.5?.5:0)+(dg<5?.45:0);const sm=.60+N.error*.04;
      if(dg<12.5&&sh>sm&&Math.random()<.5*(this.esRival(p.eq)?this.niv.tira:1)){this.chutar(p,clamp(.30+dg*.042+Math.random()*.18,.2,.9),0+(Math.random()<.75?(this.rival(p.eq).j[0].y>0?-1:1)*(.6+Math.random()*.4):0));return;}
      // centro
      if(Math.abs(p.y)>4.6&&p.x*at>LX*.52&&Math.random()<.38){const en=p.eq.j.some(q=>q!==p&&!q.por&&q.x*at>LX*.45&&Math.abs(q.y)<4.5);if(en){this.centrar(p,.35+Math.random()*.4);return;}}
      // pases
      let bo=null,bv=1.25+(pr>0?-pr*1.35:.5)+N.error*.12;for(const o of p.eq.j){if(o===p||o.tonto>0)continue;const d=hyp(o.x-p.x,o.y-p.y);if(d<2||d>15)continue;let v=(o.x-p.x)*at*.13+Math.min(3,this.libre(o))*.42-this.tapado(p,o)*1.5-Math.abs(d-6.5)*.045+(Math.random()-.5)*N.error*.7;if(o.por)v-=1.6;if(o.x*at>LX*.5)v+=.25;if(v>bv){bv=v;bo=o;}}
      if(bo){const X=bo.x-p.x,Y=bo.y-p.y;let gapBig=true;for(const q of r.j)if(!q.por&&(q.x-bo.x)*at>.4&&(q.x-bo.x)*at<6&&Math.abs(q.y-bo.y)<1.8)gapBig=false;
        if(gapBig&&bo.i>=3&&bo.x*at<LX*.62&&(bo.x-p.x)*at>-1&&Math.random()<.22)this.pasar(p,X,Y,'hondo');else if(hyp(X,Y)>11)this.centrar(p,.5,X,Y);else this.pasar(p,X/hyp(X,Y),Y/hyp(X,Y),'pase');return;}
      // conducir: elegir rumbo con menos rivales
      let ba=0,bs=-1e9;for(let i=-4;i<=4;i++){const a=Math.atan2(-p.y*.35,(gx-p.x))+i*.42;const x=p.x+Math.cos(a)*2.6,y=p.y+Math.sin(a)*2.6;let s=Math.cos(a)*at*1.5-Math.abs(i)*.05;for(const q of r.j){if(q.por)continue;const d=hyp(q.x-x,q.y-y);if(d<2.8)s-=(2.8-d)*1.05;}if(Math.abs(y)>LY-.7||Math.abs(x)>LX-.8)s-=3;s+=(Math.random()-.5)*N.error*.35;if(s>bs){bs=s;ba=a;}}p.rumbo=ba;if(Math.abs(p.x)>LX-.9)p.rumbo=Math.atan2(-sgn(p.y)*.35,-sgn(p.x));}
    const a=p.rumbo===undefined?(at>0?0:Math.PI):p.rumbo;let ab=true;for(const q of r.j)if((q.x-p.x)*Math.cos(a)+(q.y-p.y)*Math.sin(a)>0&&hyp(q.x-p.x,q.y-p.y)<3)ab=false;const v=p.rap*(ab?1.12:.95)*f*this.patio.corre;this.mueve(p,Math.cos(a)*v,Math.sin(a)*v,dt);}
  // remates de primeras con el balón en el aire (IA)
  rematar(p){const b=this.b,at=p.eq.att;if(b.due||b.manos||p.act||p.frio>0||b.edad<.25)return;const d=hyp(b.x-p.x,b.y-p.y),dg=hyp(at*LX-p.x,p.y);if(d>.62||dg>8.5||p.x*at<LX*.45)return;if(b.z>.45&&b.z<1.75&&(b.tipo==='centro'||b.z>.7))this.alaVolea(p,0,0);}
  alaVolea(p,dx,dy){const b=this.b,at=p.eq.att;let n='shoot';const esp=Math.cos(p.ang)*at<-.1;if(b.z>1.02)n=esp&&b.z<1.65&&Math.random()<.75?'chilena':'header';else if(b.z>.6&&esp)n='chilena';this.ultAt=p;this.chutar(p,.6,Math.abs(dy)>.25?dy:(Math.random()<.5?-.8:.8),n);if(n==='chilena')p.ang=Math.atan2(p.y,-at*LX+p.x)+0;}
  // ---------- robar / barrida ----------
  robar(p){const b=this.b;p.frio=.55;p.ang=Math.atan2(b.y-p.y,b.x-p.x);p.vx+=Math.cos(p.ang)*2;p.vy+=Math.sin(p.ang)*2;p.act={n:'poke',t:0,dur:DUR.poke,cuando:.10,fn:()=>{const due=b.due;const d=hyp(b.x-p.x,b.y-p.y);if(!due){if(d<.9&&b.z<.6)this.toma(p);return;}if(due.eq===p.eq)return;if(this.esRival(p.eq))p.calma=this.niv.calma;if(d>1.02)return;
        const fr=Math.cos(difAng(Math.atan2(p.y-due.y,p.x-due.x),due.ang));let pr=.50+(p.def-due.tec)*.045+fr*.16;if(p.eq.k===this.hum)pr+=.14;else pr*=.72+.2*this.niv.robo;if(Math.random()<pr){due.frio=.6;due.tonto=.28;b.due=null;b.ult=p;this.avisa('robo',{p});if(Math.random()<.72)this.toma(p);else{const a=p.ang+(Math.random()-.5);b.vx=Math.cos(a)*5;b.vy=Math.sin(a)*5;b.edad=0;b.tipo='rebote';this.predecir();}}}};}
  barrida(p,a){p.ang=a;p.frio=1;p.act={n:'slide',t:0,dur:DUR.slide};p.vx=Math.cos(a)*7.4;p.vy=Math.sin(a)*7.4;p.toco=false;this.avisa('barrida',{x:p.x,y:p.y});}
  enBarrida(p){const b=this.b,fx=p.x+Math.cos(p.ang)*.5,fy=p.y+Math.sin(p.ang)*.5;if(p.act.t>.55)return;
    if(!p.toco&&!b.manos&&b.z<.6&&hyp(b.x-fx,b.y-fy)<.62){p.toco=true;const due=b.due;b.due=null;b.ult=p;b.tiro=null;b.edad=0;b.tipo='rebote';const a=p.ang+(Math.random()-.5)*.7;b.vx=Math.cos(a)*7;b.vy=Math.sin(a)*7;b.vz=1.4;if(due)due.frio=.5;this.avisa('robo',{p});this.predecir();}
    for(const r of this.rival(p.eq).j){if(r.act&&(r.act.n==='fall'||r.act.n==='slide')||r.tonto>.5||p.victima===r)continue;if(hyp(r.x-fx,r.y-fy)<.52){p.victima=r;setTimeout0(()=>0);const det=Math.cos(difAng(r.ang,p.ang))>.45;r.act={n:'fall',t:0,dur:DUR.fall};r.tonto=DUR.fall;r.vx+=Math.cos(p.ang)*2;r.vy+=Math.sin(p.ang)*2;if(b.due===r){b.due=null;b.ult=r;b.edad=0;b.tipo='rebote';b.vx*=.6;b.vy*=.6;this.predecir();}
        this.avisa('golpe',{x:r.x,y:r.y});if((!p.toco||det)&&this.fase==='juego'){this.falta(p,r);return;}}}}
  falta(p,r){const e=r.eq,x=clamp(r.x,-LX+1,LX-1),y=clamp(r.y,-LY+.6,LY-.6);const enArea=x*e.att>LX-AREA&&Math.abs(y)<GW+AREA*.8;this.avisa('pita',{n:2});this.balonParado(enArea?'penalti':'falta',e.k,x,y);}
  toma(p){const b=this.b;if(b.due!==p)this.tDue=this.t;b.due=p;b.ult=p;b.tiro=null;b.ef=0;b.tipo=null;this.ultAt=p;this.recep=null;p.corre=null;p.pensar=Math.min(p.pensar,.12+(p.eq.k===this.hum?0:this.niv.reac*.6));if(p.eq.k===this.hum&&!p.por)this.sel=p;this.avisa('toca',{p});}
  controla(){const b=this.b;if(b.due||b.manos||b.red)return;let m=null,md=1e9;for(const p of this.todos){if(p.frio>0||p.tonto>0||p.act&&(p.act.n!=='pass'))continue;const d=hyp(b.x-p.x,b.y-p.y);const alc=p.por?.6:hyp(b.vx,b.vy)<3?.62:.48;if(d>alc||b.z>1.15)continue;const rel=hyp(b.vx-p.vx,b.vy-p.vy);
      if(p.por&&this.enSuArea(p)){if(!(b.ult&&b.ult.eq===p.eq&&b.tipo!=='rebote')||b.edad>1.5){this.atrapa(p,rel);return;}}
      if(b.z>.55&&rel>5&&!p.por){if(b.tiro&&b.tiro.eq!==p.eq&&d<.42){this.rebota(p);return;}if(b.z>.8)continue;}
      if(b.tiro&&b.tiro.eq!==p.eq&&rel>9.5&&d<.40&&!p.por){this.rebota(p);return;}if(d<md){md=d;m=p;}}
    if(!m)return;const rel=hyp(b.vx-m.vx,b.vy-m.vy);if(rel>12.5&&m!==this.recep&&Math.random()<.5){this.rebota(m);return;}this.toma(m);}
  rebota(p){const b=this.b,s=hyp(b.vx,b.vy),a=Math.atan2(b.y-p.y,b.x-p.x)+(Math.random()-.5)*.8;b.vx=Math.cos(a)*s*.38;b.vy=Math.sin(a)*s*.38;b.vz=1.5+Math.random()*2.5;b.ef=0;b.toque=true;b.edad=0;b.tipo='rebote';b.ult=p;b.tiro=null;p.frio=.3;this.avisa('golpe',{x:p.x,y:p.y});this.predecir();}
  // ---------- portero ----------
  enSuArea(p){return -p.x*p.eq.att>LX-AREA-.6&&Math.abs(p.y)<GW+AREA;}
  atrapa(p,rel){const b=this.b;b.due=null;b.manos=p;b.ult=p;b.tiro=null;b.ef=0;b.tipo=null;this.recep=null;p.act={n:'gkcatch',t:.12,dur:DUR.gkcatch};p.agarra='gkhold';p.espera=.9+Math.random()*.8;p.vx*=.3;p.vy*=.3;this.avisa('parada',{p,f:rel});if(p.eq.k===this.hum){this.sel=p;p.espera=3.5;}for(const q of this.todos)q.pensar=0;}
  portero(p,dt,f){const b=this.b,at=p.eq.att,gx=-at*LX,hum=p.eq.k===this.hum;const sk=(hum?.70+.14*this.niv.ayuda:this.hum<0?.70:this.niv.portero)+(p.def-7)*.025;
    if(b.manos===p){p.espera-=dt;this.mira(p,0,0,dt);const lib=p.x*at<-LX+3.2;this.mueve(p,lib&&!hum?at*2.2:0,0,dt);if(p.espera<=0&&!p.act){const o=this.libreMejor(p,14);if(o&&Math.random()<.75)this.pasar(p,o.x-p.x,o.y-p.y,'pase');else this.centrar(p,.6,at,(Math.random()-.5));}return;}
    if(b.due===p){if(!p.act){const o=this.libreMejor(p,14);if(o)this.pasar(p,o.x-p.x,o.y-p.y,'pase');else this.centrar(p,.7,at,0);}return;}
    // ¿va a puerta?
    const vx=b.vx*-at;let am=null;if(!b.due&&vx>4.5){const px=p.x+at*.05;const t=(px-b.x)/b.vx;if(t>0&&t<1.5){const i=clamp(Math.round(t/.05),0,this.pred.length-1),q=this.pred[i];if(q&&Math.abs(q[1])<GW+.55&&q[2]<GH+.5)am={t,y:q[1],z:q[2]};}}
    if(am){const reac=hum?.16:this.niv.reac;if(b.edad<reac*.8){this.mueve(p,0,0,dt);return;}
      const dy=am.y-p.y,ad=Math.abs(dy);if(ad>.45&&am.t<.50+.0*sk){const lim=3.8+sk*3.8;const v=clamp(ad-.62,0,9)/Math.max(am.t,.12);p.vy=sgn(dy)*clamp(v+1.2,1.6,lim);p.vx=0;p.act={n:'dive'+(dy>0?'L':'R')+(am.z>.75?'H':'L'),t:am.t<.2?.10:0,dur:DUR.diveLH};p.ang=at>0?0:Math.PI;return;}
      this.mueve(p,0,clamp(dy*9,-3.6*sk-1,3.6*sk+1),dt);p.ang=at>0?0:Math.PI;return;}
    // salir a por balones sueltos
    if(!b.due&&-b.x*at>LX-AREA-1.5&&Math.abs(b.y)<6.5&&b.edad>.15){const c=this.corta(p,f);const o=this.ca[1-p.eq.k];if(c.t<o.t-.12&&c.z<1.2&&-c.x*at>LX-AREA-.5){this.ir(p,c.x,c.y,1.2,dt);return;}}
    const due=b.due;let sal=.85;if(due&&due.eq!==p.eq){const d=hyp(b.x-gx,b.y);if(d<9){sal=clamp(1.1+(9-d)*.28,.85,2.7);let def=false;for(const q of p.eq.j)if(q!==p&&hyp(q.x-b.x,q.y-b.y)<2.2&&(b.x-q.x)*at>-.2)def=true;if(!def&&d<6.5)sal=Math.min(d-.4,2.6+sk);
        if(hyp(b.x-p.x,b.y-p.y)<.85&&p.frio<=0&&Math.random()<(2.2+3*sk)*dt*3){p.frio=.7;if(Math.random()<.35+sk*.35){const o=due;o.tonto=.4;o.frio=.7;this.atrapa(p,3);return;}}}}
    else if(!due||due.eq===p.eq){sal=clamp(1+(b.x*at+LX)*.09,1,4);}
    const dx=b.x-gx,dy=b.y,d=hyp(dx,dy)||1;const tx=gx+dx/d*sal,ty=clamp(dy/d*sal,-GW+.35,GW-.35);this.ir(p,tx,ty,1.0,dt);this.mira(p,b.x,b.y,dt);}
  salvar(){const b=this.b;if(b.due||b.manos||b.red)return;for(const e of this.eq){const p=e.j[0];if(!p.act||!(p.act.n.startsWith('dive')||p.act.n==='gkcatch')||p.salva===b.id)continue;if(!this.enSuArea(p))continue;
      const vuela=p.act.n.startsWith('dive');if(Math.abs(b.x-p.x)>.42||b.vx*-e.att<1)continue;const l=vuela?(p.act.n[4]==='L'?1:-1):0,ext=vuela?clamp(p.act.t/.22,0,1)*.62:0;const cy=p.y+l*ext,cz=vuela?(p.act.n[5]==='H'?1.0:.35):.65;const dy=Math.abs(b.y-cy),dz=Math.abs(b.z-cz);
      if(dy<(vuela?.80:.56)&&dz<(vuela?.72:.80)){p.salva=b.id;const s=hyp(b.vx,b.vy),hum=e.k===this.hum,sk=(hum?.72+.14*this.niv.ayuda:this.hum<0?.72:this.niv.portero)+(p.def-7)*.025;let pr=clamp(sk+.36-(s-11)*.03-dy*.15,.1,.97);if(this.pens||p.penal)pr=hum?.85:clamp(pr*.78,.3,.85);if(Math.random()>pr)continue;
        if(b.tiro)b.tiro.eq.puerta++;if(s<12.5&&Math.random()<sk*.75&&!this.pens){this.atrapa(p,s);if(vuela)p.act={n:p.act.n,t:p.act.t,dur:DUR.diveLH};}
        else{{const fu=Math.abs(cy)>.9&&Math.random()<.6;b.vx=fu?-e.att*(3+Math.random()*3):e.att*(1.5+Math.random()*3.5);if(fu)b.y=sgn(b.y)*Math.max(Math.abs(b.y),GW+.3);}b.vy=(l||sgn(b.y))*(3+Math.random()*4.5);b.vz=1.5+Math.random()*2.5;b.ef=0;b.tiro=null;b.ult=p;b.tipo='rebote';b.edad=0;b.toque=true;this.avisa('parada',{p,f:s,desvio:true});if(this.pens)this.pens.parado=true;this.predecir();}return;}}}
  // ---------- humano ----------
  humano(dt){const E=this.ent,p=this.sel,b=this.b;if(!p)return;const mia=(b.due||b.manos)===p;const eq=p.eq,at=eq.att;this.cambio-=dt;const m=hyp(E.x,E.y);
    const due=b.due||b.manos;
    if(b.manos===p){this.mueve(p,0,0,dt);if(m>.3)p.ang+=clamp(difAng(Math.atan2(E.y,E.x),p.ang),-8*dt,8*dt);p.espera-=dt;for(const k in E.pul)p.pide=k;if(!p.act&&this.fase==='juego'){const k=p.pide;p.pide=null;if(k==='pase'||k==='hondo')this.pasar(p,E.x,E.y,k);else if(k)this.centrar(p,.7,E.x,E.y);else if(p.espera<=0){const o=this.libreMejor(p,14);this.pasar(p,o?o.x-p.x:0,o?o.y-p.y:0,'pase');}}return;}
    // tiro cargado
    if(this.carga){this.carga.v=Math.min(1,this.carga.v+dt/.62);const c=this.carga;if(E.sol[c.b]||!E.b[c.b]||c.v>=1){this.carga=null;const v=c.v;if(mia&&!p.act){c.b==='tiro'?this.chutar(p,v,E.y):this.centrar(p,v,E.x,E.y);}else this.cola={b:c.b,v,t:.55};}}
    if(!p.act&&p.tonto<=0){let f=E.esprint&&p.aire>.02&&m>.6?1.27:1;if(f>1)p.aire=Math.max(0,p.aire-dt*.20);const v=p.rap*f*(mia?.95:1)*this.patio.corre*Math.min(1,m*1.15);
      let vx=m>.12?E.x/m*v:0,vy=m>.12?E.y/m*v:0;
      if(!due&&(this.recep===p||(!this.recep&&this.ca&&this.ca[eq.k].p===p&&m<.15))){ // ayuda al receptor
        const c=this.corta(p),d=hyp(c.x-p.x,c.y-p.y)||1;const ho=b.tipo==='hondo';const k=m<.15?1:ho?.88:.55;const w=p.rap*(ho?1.26:1.15)*this.patio.corre*Math.min(1,d/.4);vx=mezcla(vx,(c.x-p.x)/d*w,k);vy=mezcla(vy,(c.y-p.y)/d*w,k);}
      this.mueve(p,vx,vy,dt);if(m<.12&&!mia)this.mira(p,b.x,b.y,dt);}
    if(mia){this.tuvo=this.t; // no se sale solo por la banda si va conduciendo
      if(!this.patio.jaula){const L=LY-.35;if(Math.abs(p.y)>L-.25&&p.vy*p.y>0){p.vy*=Math.max(0,1-14*dt);if(Math.abs(p.y)>L)p.y=sgn(p.y)*L;}const X=LX-.55;if(Math.abs(p.x)>X-.2&&p.vx*p.x>0&&Math.abs(p.y)>GW+.1){p.vx*=Math.max(0,1-14*dt);if(Math.abs(p.x)>X)p.x=sgn(p.x)*X;}}}
    if(mia&&!p.act){
      if(this.cola&&this.cola.t>0){const c=this.cola;this.cola=null;if(c.b==='tiro')this.chutar(p,c.v,E.y);else if(c.b==='centro')this.centrar(p,c.v,E.x,E.y);else this.pasar(p,E.x,E.y,c.b);return;}
      if(E.pul.pase)this.pasar(p,E.x,E.y,'pase');else if(E.pul.hondo)this.pasar(p,E.x,E.y,'hondo');else if(E.pul.tiro)this.carga={b:'tiro',v:.08};else if(E.pul.centro)this.carga={b:'centro',v:.1};return;}
    if(this.cola){this.cola.t-=dt;if(this.cola.t<=0)this.cola=null;}
    if(!mia){const nuestro=due?due.eq===eq:(this.recep&&this.recep.eq===eq);
      if(nuestro){ // esperando un pase: se puede encadenar de primeras
        for(const k of['pase','hondo','tiro','centro'])if(E.pul[k]){if(k==='tiro')this.cola={b:k,v:.55,t:1.1};else this.cola={b:k,v:.5,t:.8};}
        if(this.cola&&this.cola.b==='tiro'&&!due&&!p.act&&hyp(b.x-p.x,b.y-p.y)<.75&&b.z>.45&&b.z<1.8&&p.frio<=0&&p.x*at>0){this.cola=null;this.alaVolea(p,E.x,E.y);}
      }else if(!p.act&&p.tonto<=0){if(E.pul.pase)this.cambiar();else if(E.pul.tiro&&p.frio<=0&&this.t-this.tuvo>.4){this.barrida(p,m>.3?Math.atan2(E.y,E.x):p.ang);}else if(this.niv.ayuda>0&&due&&!b.manos&&p.frio<=0&&!E.pul.centro&&hyp(b.x-p.x,b.y-p.y)<.85&&Math.random()<2.4*this.niv.ayuda*dt)this.robar(p);else if(E.pul.centro&&p.frio<=0){if(!due&&b.z>.45&&hyp(b.x-p.x,b.y-p.y)<.8&&b.z<1.8)this.despeja(p);else this.robar(p);}
        if(!due&&b.z>.75&&b.z<1.75&&hyp(b.x-p.x,b.y-p.y)<.5&&-p.x*at>LX*.4&&!p.act&&p.frio<=0)this.despeja(p);}}
    // cambio automático
    if(this.cambio<=0&&!mia){if(due&&due.eq===eq&&!due.por&&due!==p){this.sel=due;this.cambio=.3;}else if(!due&&!this.recep&&this.ca[eq.k].p&&this.ca[eq.k].p!==p){const c=this.corta(p);if(c.t>this.ca[eq.k].t+.45){this.sel=this.ca[eq.k].p;this.cambio=.7;}}
      else if(due&&due.eq!==eq&&hyp(p.x-b.x,p.y-b.y)>8.5){const n=this.mejorDef();if(n!==p){this.sel=n;this.cambio=.8;}}}}
  cambiar(){const b=this.b,e=this.eq[this.hum];const l=e.j.filter(p=>!p.por&&p!==this.sel&&p.tonto<=0).map(p=>({p,v:hyp(p.x-b.x,p.y-b.y)+((p.x-b.x)*e.att>0?2:0)})).sort((a,c)=>a.v-c.v);if(l[0]){this.sel=l[0].p;this.cambio=1.2;this.avisa('cambio',{});}}
  despeja(p){const b=this.b,at=p.eq.att;p.act={n:b.z>.9?'header':'shoot',t:.18,dur:.5};p.frio=.4;const a=(at>0?0:Math.PI)+(Math.random()-.5)*1.1;p.ang=a;this.patada(p,Math.cos(a)*7.5,Math.sin(a)*7.5,3.2,0,'despeje');}
  // ---------- paso ----------
  paso(dt){this.t+=dt;this.ft+=dt;this.lento=mezcla(this.lento,1,1-Math.exp(-2.2*dt));const b=this.b;
    for(const p of this.todos){if(p.frio>0)p.frio-=dt;if(p.tonto>0)p.tonto-=dt;if(p.calma>0)p.calma-=dt;if(!(p===this.sel&&this.ent.esprint))p.aire=Math.min(1,p.aire+dt*.11);
      if(p.act){const a=p.act;a.t+=dt;if(a.fn&&a.t>=a.cuando){const f=a.fn;a.fn=null;if(a.suelo){b.x=a.suelo.x;b.y=a.suelo.y;}else if(!b.due&&!b.manos&&(a.n==='pass'||a.n==='shoot')&&a.cuando>0&&hyp(b.x-p.x,b.y-p.y)>1.1){p.act=a.t>=a.dur?null:a;continue;}f();}if(a.t>=a.dur){p.act=null;if(a.n==='slide')p.victima=null;}}}
    const F=this.fase;
    if(F==='centro'){for(const p of this.todos){this.ir(p,p.tx,p.ty,1.2,dt);if(this.ft>1.8){p.x=p.tx;p.y=p.ty;}this.mira(p,0,0,dt);}b.x=b.y=0;const q=this.eq[this.saque].j[5];if(this.hum>=0)this.sel=this.saque===this.hum?q:this.mejorDef();
      const E=this.ent;if(this.ft>.9&&hyp(q.x-q.tx,q.y-q.ty)<.3){const h=this.saque===this.hum;if(!h||hyp(E.x,E.y)>.4||E.pul.pase||E.pul.tiro||E.pul.centro||E.pul.hondo||this.ft>4){this.aJuego();this.toma(q);q.pensar=0;this.avisa('inicio',{});if(!h){this.pasar(q,-q.eq.att,.8,'pase');}}}}
    else if(F==='parado')this.parado(dt);
    else if(F==='juego'){this.reloj+=dt;const d=b.due||b.manos;if(d)d.eq.pos+=dt;if(!b.due&&!b.manos&&((this.t*60|0)%4===0||!this.pred.length))this.predecir();if(this.recep&&!b.due&&!b.manos&&(b.edad>2.6||b.edad>.7&&hyp(b.vx,b.vy)<1.2||this.recep.tonto>0))this.recep=null;this.piensa(dt);if(this.hum>=0)this.humano(dt);}
    else if(F==='gol'){this.festejar(dt);if(this.ft>3.4)this.avisa1('finGol');}
    else if(F==='pen-tiro'){this.predecir();if(this.pens.gol||this.pens.parado||this.ft>1.9||Math.abs(b.x)>LX+1||hyp(b.vx,b.vy)<.4&&this.ft>.8)this.finPenalti(dt);}
    else if(F==='descanso'||F==='final'){for(const p of this.todos)p.festejo?this.bailar(p,dt):this.mueve(p,0,0,dt);}
    for(const p of this.todos){const a=p.act;if(a){if(a.n==='slide'){const k=Math.exp(-(a.t>.4?5:1.1)*dt);p.vx*=k;p.vy*=k;this.enBarrida(p);}else if(a.n.startsWith('dive')){if(a.t>.42){p.vx*=Math.exp(-9*dt);p.vy*=Math.exp(-9*dt);}}else if(p.corrida&&a.fn){const d=hyp(p.corrida.x-p.x,p.corrida.y-p.y);p.vx=(p.corrida.x-p.x)*9;p.vy=(p.corrida.y-p.y)*9;}else{const k=Math.exp(-(a.n==='pass'||a.n==='poke'?3.2:a.n==='fall'?3.4:5)*dt);p.vx*=k;p.vy*=k;p.corrida=null;}}
      p.x+=p.vx*dt;p.y+=p.vy*dt;const s=hyp(p.vx,p.vy);p.fase=(p.fase+s*dt/(s>5?2.35:1.85))%1;const mx=LX+(this.patio.jaula?1.5:1),my=LY+(this.patio.jaula?.6:1);p.x=clamp(p.x,-mx,mx);p.y=clamp(p.y,-my,my);if(Math.abs(p.x)>LX-.1&&Math.abs(p.y)<GW+.25&&F!=='gol'&&!p.por)p.x=sgn(p.x)*(LX-.1);}
    this.choques();if(F!=='parado'||this.set.tipo==='banda')this.balon(dt);if(this.fase===F&&(F==='juego'||F==='pen-tiro')){this.salvar();if(this.fase==='juego')this.controla();}
    if(F==='juego'&&this.reloj>=this.o.mitad){const peligro=b.tiro&&b.edad<1.2;if(!peligro||this.reloj>this.o.mitad+6)this.finParte();}
    this.ent.pul={};this.ent.sol={};}
  avisa1(k){if(!this.ya){this.ya=true;this.avisa(k,{});}}
  saltaGol(){if(this.fase==='gol'&&this.ft>.7)this.ft=9;}
  seguir(){this.ya=false;this.lento=1;const e=this.ultGol.e;this.colocar(1-e.k,true);this.aFase('centro');}
  choques(){const T=this.todos;for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const p=T[i],q=T[j];if(p.muro&&q.muro)continue;const dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy);const r=.5;if(d<r&&d>1e-4){if(p.act&&p.act.n==='slide'||q.act&&q.act.n==='slide')continue;const k=(r-d)*.5/d;const a=p.muro?0:q.muro?2:1;p.x-=dx*k*a;p.y-=dy*k*a;q.x+=dx*k*(2-a);q.y+=dy*k*(2-a);}}}
  festejar(dt){const g=this.ultGol;const au=g.quien;for(const p of this.todos){if(p.act){continue;}if(p.eq===g.e&&!p.por){if(p===au&&!g.pp){const a=this.ft<1.5?Math.atan2(sgn(p.y||1)*(LY-1.5)-p.y,g.e.att*(LX-3)-p.x):p.ang;const v=this.ft<2.2?5:0;this.mueve(p,Math.cos(a)*v,Math.sin(a)*v,dt);if(this.ft>2.2)p.festejo='cheer';}else{const o=au&&!g.pp?au:g.e.j[5];const d=hyp(o.x-p.x,o.y-p.y);if(d>1.3){this.ir(p,o.x,o.y,1.15,dt);p.festejo='plane';}else{this.mueve(p,0,0,dt);p.festejo='cheer';}}}else{this.mueve(p,0,0,dt);if(p.eq===g.e)p.festejo='cheer';}}}
  bailar(p,dt){this.mueve(p,0,0,dt);}
  finParte(){if(this.parte===1){this.aFase('descanso');this.avisa('timbre',{});this.avisa('descanso',{});}else this.finPartido();}
  segunda(){this.parte=2;this.reloj=0;for(const e of this.eq)e.att*=-1;this.colocar(1,true);this.aFase('centro');this.avisa('pita',{n:1});}
  finPartido(){const[a,c]=this.eq;if(this.o.copa&&a.goles===c.goles&&!this.pens){this.aFase('final');this.avisa('timbre',{});this.avisa('aPenaltis',{});return;}this.acaba();}
  acaba(){const[a,c]=this.eq;this.aFase('final');const ga=a.goles*100+(this.pens?this.pens.r[0]:0),gc=c.goles*100+(this.pens?this.pens.r[1]:0);for(const p of this.todos){p.act=null;p.festejo=ga===gc?null:(p.eq.k===0?ga>gc:gc>ga)?'cheer':'sad';}this.avisa('timbre',{});this.avisa('final',{});}
  // ---------- tanda ----------
  tanda(){this.eq[0].att=1;this.eq[1].att=1;this.pens={r:[0,0],n:[0,0],turno:Math.random()<.5?0:1,lista:[[],[]]};for(const p of this.todos){p.festejo=null;}this.penalti();}
  penalti(){const P=this.pens,k=P.turno;P.gol=P.parado=false;P.cerrado=false;this.eq[k].att=1;this.eq[1-k].att=-1;const e=this.eq[k];this.balonParado('penalti',k,LX-AREA,0);const S=this.set;const orden=e.j.slice(1).sort((a,c)=>c.tiro-a.tiro);S.q=orden[P.n[k]%5];
    const rest=this.todos.filter(p=>p!==S.q&&p!==this.eq[1-k].j[0]);rest.forEach((p,i)=>{p.tx=LX-AREA-6-(p.eq.k===k?0:1.4);p.ty=(i-4.5)*.9;p.festejo=null;});S.q.tx=S.x-1.7;S.q.ty=0;const g=this.eq[1-k].j[0];g.tx=LX-.15;g.ty=0;for(const p of[S.q,g]){p.x=p.tx;p.y=p.ty;p.vx=p.vy=0;p.act=null;}if(this.hum>=0)this.sel=k===this.hum?S.q:g;this.avisa('turno',{k});}
  finPenalti(){const P=this.pens;if(!P.cerrado){P.cerrado=true;P.tf=this.ft;const k=P.turno;P.n[k]++;if(P.gol)P.r[k]++;P.lista[k].push(!!P.gol);this.avisa('penfin',{gol:P.gol,k});this.set.q.festejo=P.gol?'cheer':'sad';}
    if(this.ft<P.tf+1.7)return;const[a,c]=P.r,[na,nc]=P.n,N=3;let fin=false;if(na<=N&&nc<=N){if(a>c+(N-nc)||c>a+(N-na))fin=true;}if(na===nc&&na>=N&&a!==c)fin=true;if(na>N||nc>N)fin=na===nc&&a!==c;if(fin){this.acaba();return;}P.turno=1-P.turno;this.penalti();}
}
function setTimeout0(){}
if(typeof module!=='undefined')module.exports={Partido,LX,LY,GW,GH};
