// Pinta un partido: patio, público, niños, balón, porterías, partículas, cámara y repetición.
const hexa=h=>{const v=parseInt(h.slice(1),16);return[(v>>16)/255,(v>>8&255)/255,(v&255)/255];};
function semilla(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// 16 materiales: ambos, piel, pelo, camisa, raya, manga, banda, pantalón, ribete, media, bota, blanco, oscuro, boca, mano, accesorio
function paletaDe(c,piel,pelo,portero){const cam=portero?c.portero:c.camisa,ray=portero?cam:c.raya,L=!portero&&c.dibujo==='rayas',B=!portero&&c.dibujo==='banda';const man=portero?cam:c.manga;
  return[L||B?ray:cam,PIEL[piel],PELO[pelo],cam,L?ray:cam,man,B?ray:cam,portero?'#2b2f3e':c.pantalon,portero?'#ffffff':c.ribete,portero?cam:c.media,c.bota,'#ffffff','#241820','#d8485a',portero?'#fff3c4':PIEL[piel],c.raya===c.camisa?c.manga:c.raya];}
function paletaCalle(r){const col=['#e8483f','#3f7fe0','#f2c230','#42a85a','#9a5bd0','#f08a3c','#f3f3ee','#ef7fb0','#38b8b0','#5a6478'];const q=()=>col[r()*col.length|0];const a=q(),b=q(),L=r()<.35,p=PIEL[r()*5|0];const pa=['#3c5a94','#54483e','#7a7f8a','#2f3440'][r()*4|0];return[L?b:a,p,PELO[r()*6|0],a,L?b:a,r()<.3?b:a,L?a:r()<.3?b:a,pa,pa,'#f3f3f3',q(),'#ffffff','#241820','#d8485a',p,q()];}

class Escena{
  constructor(g){this.g=g;this.par=[];this.t=0;this.estela=[];this.red=[null,null];this.tiembla=0;this.R=[[1,0,0],[0,1,0],[0,0,1]];this.cam={x:0,y:0,alto:10,inc:30,giro:0,fov:24};this.atras=null;this.nombres=Object.keys(g.J.anims);this.idx={};this.nombres.forEach((n,i)=>this.idx[n]=i);this.rep=[];this.quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;this.mostrarAyuda=true;}
  // prepara patio y paletas
  async monta(m,cargaImg){const g=this.g,pt=this.pt=m.patio;this.m=m;this.par.length=0;this.estela.length=0;this.rep.length=0;const r=semilla(m.o.local.id.length*977+pt.suelo*131+7);
    m.eq.forEach((e,k)=>e.j.forEach((p,i)=>{p.fila=k*6+i;g.paleta(p.fila,paletaDe(e.c.c,p.piel,p.pelo,p.por));}));
    m.manos=p=>{const a=this.anima(p);const A=g.J.anims[a[0]];return A.hands[Math.min(a[1],A.n-1)];};
    // público: mitad con los colores de cada colegio
    this.pub=[];const huecos=[];this.cosas=[];const yB=LY+(pt.jaula?1.9:2.0);let xs=-21;let ci=0;
    if(pt.arboles.length)for(let i=0;i<6;i++){const x=-20+i*8+(r()-.5)*2.2;const n=pt.arboles[r()*pt.arboles.length|0];this.cosas.push([n,x,pt.noche?LY+3.2:LY+3.35+r()*.5,n==='farola'?1.15:.95+r()*.2,r()<.5]);}
    for(const x of[-13.5,-9,-5.5,5.2,9.5,13])this.cosas.push([pt.cosas[ci++%pt.cosas.length],x+(r()-.5),yB+.35+r()*.5,1.1,r()<.5]);
    for(const s of[-1,1])for(let i=0;i<4;i++){this.cosas.push([pt.cosas[ci++%pt.cosas.length],s*(LX+4.2+r()*4),-8+i*4.6+r()*2,1.1,r()<.5]);}
    if(pt.suelo===0||pt.suelo===2||pt.suelo===7)for(const s of[-1,1])this.cosas.push(['canasta',s*8,LY+3.0,1.15,false]);
    if(pt.arboles[0]&&!pt.noche)for(const s of[-1,1])this.cosas.push([pt.arboles[0],s*(LX+8),2+r()*4,1.1,r()<.5],[pt.arboles[0],s*(LX+7),-6-r()*3,1.0,r()<.5]);
    let f=12;for(let i=0;i<26;i++){const x=-19+i*1.52+(r()-.5)*.8,y=yB-.35+r()*.8;const forofo=r();const pal=paletaCalle(r);if(forofo<.55){const c=m.eq[forofo<.32?0:1].c.c;pal[3]=pal[4]=pal[5]=c.camisa;pal[0]=pal[6]=c.raya;}g.paleta(f,pal);this.pub.push({x,y,fila:f,pelo:r()*7|0,fase:r(),k:forofo<.32?0:forofo<.55?1:-1,tipo:r()<.45?'clap':'idle'});f++;}
    for(const s of[-1,1])for(let i=0;i<5;i++){g.paleta(f,paletaCalle(r));this.pub.push({x:s*(LX+3.4+r()*1.2),y:2.5+i*1.9+r(),fila:f,pelo:r()*7|0,fase:r(),k:-1,tipo:'idle',mira:s<0?3:13});f++;}
    g.suelo(pt.suelo,this.arte(m,r));if(g.tF)g.gl.deleteTexture(g.tF);if(pt.fachada){const im=await cargaImg('arte/'+pt.fachada+'.webp');g.tF=g.imagen(im,true,false);}else g.tF=g.imagen(this.ciudad(r),true);
    if(g.tL)g.gl.deleteTexture(g.tL);g.tL=g.imagen(this.pancartas(m),true);g.luz=pt.luz.slice();this.camInicio();}
  camInicio(){this.atras=null;Object.assign(this.cam,{x:0,y:2.5,alto:this.altoBase(),inc:26,giro:0,fov:24});}
  altoBase(){const a=this.g.w/this.g.h;return a>=1?Math.max(9.0,14.8/a):Math.min(20,10/a);}
  arte(m,r){const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d'),E=2048/68;const T=this.pt.suelo;x.translate(1024,512);x.scale(E,-E);x.lineWidth=.07;
    if([0,2,7,4].includes(T)){x.strokeStyle=T===2?'#ffe27a':T===7?'#ffb13d':T===4?'#e06a5a':'#e9c23a';x.strokeRect(-14,-7.5,28,15);x.beginPath();x.arc(0,0,1.8,0,7);x.stroke();for(const s of[-1,1]){x.strokeRect(s>0?8.2:-14,-2.4,5.8,4.8);x.beginPath();x.arc(s*8.2,0,1.8,0,7);x.stroke();x.beginPath();x.arc(s*12.4,0,6.6,s>0?Math.PI*.55:-Math.PI*.45,s>0?Math.PI*1.45:Math.PI*.45);x.stroke();}}
    const txt=(s,a,b,t,col,rot=0,f='900')=>{x.save();x.translate(a,b);x.rotate(rot);x.scale(1/20,-1/20);x.font=`${f} ${t*20}px Grandstander, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.fillText(s,0,0);x.restore();};
    if(T!==5){const cols=['#ff7a6b','#ffd25a','#7fd0ff','#9be08a','#ffa3d5'];const ray=(ox,oy)=>{x.lineWidth=.06;x.strokeStyle='#fff';let n=1;const cel=(a,b)=>{x.fillStyle=cols[n%5];x.globalAlpha=.75;x.fillRect(ox+a,oy+b,.9,.9);x.globalAlpha=1;x.strokeRect(ox+a,oy+b,.9,.9);txt(''+n,ox+a+.45,oy+b+.45,.7,'#fff',Math.PI/2*0);n++;};[[0,0],[.9,0],[1.8,-.45],[1.8,.45],[2.7,0],[3.6,-.45],[3.6,.45],[4.5,0]].forEach(q=>cel(...q));};ray(-15,-13.4);ray(8,-13.4);
      x.lineWidth=.08;for(const s of[-1,1]){x.strokeStyle=cols[s+2];x.beginPath();for(let a=0;a<Math.PI*6;a+=.1){const q=.18+a*.085;x.lineTo(s*27+Math.cos(a)*q,-3+Math.sin(a)*q);}x.stroke();}}
    txt(m.o.local.nombre.toUpperCase(),0,-12.55,1.15,T===4?'#c9252f':'#ffffff');if(T===0||T===7||T===2)txt(m.o.local.corto,0,0,1.5,'rgba(255,255,255,.55)');return c;}
  ciudad(r){const c=document.createElement('canvas');c.width=2048;c.height=512;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#ffbf8a');g.addColorStop(.5,'#ffdcb8');g.addColorStop(1,'#e7b9a8');x.fillStyle=g;x.fillRect(0,0,2048,512);
    for(let cap=0;cap<3;cap++){let X=-20;while(X<2048){const w=70+r()*110,h=[330,250,165][cap]+r()*90;const y=512-h;const col=[['#d8a59b','#caa0a6','#dfb09a'],['#b87f7c','#a7798a','#c98f76'],['#8d5a63','#76506a','#a5695a']][cap][r()*3|0];x.fillStyle=col;x.fillRect(X,y,w,h);x.fillStyle='rgba(255,235,200,.35)';x.fillRect(X,y,w,4);x.fillStyle='rgba(60,20,50,.13)';x.fillRect(X+w*.72,y,w*.28,h);
        for(let j=y+16;j<512;j+=24)for(let i=X+10;i<X+w-14;i+=20){x.fillStyle=r()<.22?'#ffe9a8':'rgba(70,35,60,.35)';x.fillRect(i,j,9,13);}
        if(r()<.5){x.fillStyle='#6b4a55';x.fillRect(X+w*.3,y-26,4,26);x.fillRect(X+w*.3-9,y-24,22,3);x.fillRect(X+w*.3-6,y-17,16,3);}else if(r()<.6){x.fillStyle='#9a6a55';x.fillRect(X+w*.5,y-20,26,18);x.beginPath();x.moveTo(X+w*.5-4,y-20);x.lineTo(X+w*.5+13,y-34);x.lineTo(X+w*.5+30,y-20);x.fill();}X+=w+(cap?r()*14:0);}x.fillStyle='rgba(255,205,170,.20)';x.fillRect(0,0,2048,512);}return c;}
  pancartas(m){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');const L=m.o.local;const pon=(X,Y,w,h,f,t,col,s)=>{x.save();x.translate(X+w/2,Y+h/2);x.fillStyle=f;x.fillRect(-w/2+4,-h/2+4,w-8,h-8);x.strokeStyle='rgba(20,15,30,.75)';x.lineWidth=5;x.strokeRect(-w/2+4,-h/2+4,w-8,h-8);x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';let z=s;do{x.font=`900 ${z}px Grandstander, sans-serif`;z-=4;}while(x.measureText(t).width>w-44&&z>12);x.fillText(t,0,5);x.restore();};
    pon(0,0,1024,150,L.c.camisa==='#ffffff'||L.c.camisa==='#f4f8ff'?L.c.manga==='#f4f8ff'?'#c9252f':L.c.manga:L.c.camisa,'COLEGIO '+L.nombre.toUpperCase(),L.id==='huerta'?'#1d5b2a':L.id==='mar'?'#0d3f7a':'#fff',96);pon(0,160,500,130,'#fffbe8','¡ÁNIMO '+L.corto+'!','#e2303f',80);pon(520,160,500,130,'#ffe14d','HOY NO HAY MATES','#1d3c8f',70);pon(0,300,500,130,'#bfe9ff','¡A POR LA COPA!','#14406e',74);pon(520,300,500,130,'#ffc4dc','MI PRIMO ES EL 9','#8a1f5c',66);return c;}
  // ---------- animación de cada jugador ----------
  anima(p){const m=this.m,b=m.b,J=this.g.J;if(p.act){const A=J.anims[p.act.n];return[p.act.n,clamp(Math.floor(p.act.t/p.act.dur*A.n),0,A.n-1)];}const s=hyp(p.vx,p.vy);
    if(b.manos===p){const n=p.agarra||'gkhold';return[n,n==='gkhold'?Math.floor(this.t*6)%4:0];}
    const loco=(n,f)=>[n,Math.floor(f*J.anims[n].n)%J.anims[n].n];
    if(p.festejo==='plane')return s>1?loco('plane',p.fase):loco('cheer',(this.t*1.6+p.i*.17)%1);if(p.festejo==='cheer'&&s<1)return loco('cheer',(this.t*1.6+p.i*.23)%1);if(p.festejo==='sad'&&s<1)return p.i%2?loco('sad',(this.t+p.i*.2)%1):loco('idle',(this.t*.6)%1);
    if(p.muro&&s<.5)return loco('wall',(this.t*.8+p.i*.3)%1);
    if(p.por&&s<1.1&&m.fase!=='final'&&hyp(b.x-p.x,b.y-p.y)<13)return loco('gkready',(this.t*1.4)%1);
    if(s<.45)return loco('idle',(this.t*.85+p.i*.31)%1);return loco(s>4.9?'sprint':'run',p.fase);}
  dir(a){return Math.round((a+Math.PI/2)/(Math.PI/8));}
  foto(){const b=this.m.b,v=[];for(const p of this.m.todos){const a=this.anima(p);v.push(p.x,p.y,p.z,this.idx[a[0]],a[1],this.dir(p.ang),p.fila,p.peinado);}return{v,b:[b.x,b.y,b.z],R:this.R.map(r=>r.slice()),n:this.red.map(q=>q&&{...q})};}
  giraBalon(dt){const b=this.m.b;const g=this.g,cg=g.cg===undefined?1:g.cg,sg=g.sg||0;const wx=-(b.vx*sg+b.vy*cg)/BR,wy=(b.vx*cg-b.vy*sg)/BR,sa=g.sa||.5,ca=g.ca||.86;let ax=wx,ay=wy*sa,az=-wy*ca+(b.ef||0)*20;const w=hyp(ax,ay,az)*dt;if(w<1e-4)return;const n=w/dt;ax/=n;ay/=n;az/=n;const t=Math.min(w,1.2),c=Math.cos(t),s=Math.sin(t),k=1-c;const Q=[[c+ax*ax*k,ax*ay*k-az*s,ax*az*k+ay*s],[ay*ax*k+az*s,c+ay*ay*k,ay*az*k-ax*s],[az*ax*k-ay*s,az*ay*k+ax*s,c+az*az*k]];const R=this.R;this.R=Q.map(q=>[0,1,2].map(j=>q[0]*R[0][j]+q[1]*R[1][j]+q[2]*R[2][j]));
    // reortonormalizar
    const a=this.R[0],l=hyp(...a);for(let i=0;i<3;i++)a[i]/=l;const B=this.R[1],d=a[0]*B[0]+a[1]*B[1]+a[2]*B[2];for(let i=0;i<3;i++)B[i]-=d*a[i];const q=hyp(...B);for(let i=0;i<3;i++)B[i]/=q;this.R[2]=[a[1]*B[2]-a[2]*B[1],a[2]*B[0]-a[0]*B[2],a[0]*B[1]-a[1]*B[0]];}
  // ---------- partículas ----------
  polvo(x,y,n,v=1.2,col=this.pt.polvo){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=Math.random()*v;this.par.push({x,y,z:.05,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:.4+Math.random()*1.2,t:0,d:.35+Math.random()*.35,r:.09+Math.random()*.14,c:hexa(col),al:.5,g:1.5});}}
  chispa(x,y,z,n,cols,v=3){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=v*(.4+Math.random());this.par.push({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,vz:1+Math.random()*v,t:0,d:.4+Math.random()*.4,r:.05+Math.random()*.05,c:hexa(cols[Math.random()*cols.length|0]),al:1,g:7});}}
  confeti(cols){const c=this.cam;for(let i=0;i<110;i++)this.par.push({x:c.x+(Math.random()-.5)*20,y:c.y+(Math.random()-.5)*9,z:3+Math.random()*3,vx:(Math.random()-.5)*2,vy:0,vz:-1-Math.random()*1.5,t:0,d:3+Math.random()*1.6,r:.045+Math.random()*.03,c:hexa(cols[i%cols.length]),al:1,g:.2,papel:Math.random()*6});}
  suceso(e){const b=this.m.b;switch(e.q){case'chut':this.polvo(e.x,e.y,e.f>10?7:3);if(e.f>13)this.tiembla=Math.max(this.tiembla,.10);break;case'bote':if(e.f>3)this.polvo(e.x,e.y,4,.8);break;case'barrida':this.polvo(e.x,e.y,10,2);break;case'golpe':this.chispa(e.x,e.y,.7,6,['#ffffff','#ffe14d'],2.5);break;case'palo':this.tiembla=.22;this.chispa(e.x,e.y,b.z,9,['#ffffff','#ff6a5a'],3);break;case'parada':this.chispa(b.x,b.y,b.z,7,['#ffffff','#ffe14d'],2.4);this.tiembla=Math.max(this.tiembla,.08);break;case'red':this.red[b.x>0?1:0]={y:e.y,z:e.z,f:Math.min(e.f,16),t:0};break;case'gol':{const q=this.m.eq[e.k].c.c;this.tiembla=.35;if(!this.quieto)this.confeti([q.camisa,q.raya,q.manga,'#ffffff']);break;}case'final':case'golpen':break;case'valla':this.tiembla=Math.max(this.tiembla,.06);break;}}
  avanza(dt){this.t+=dt;const m=this.m;for(let i=this.par.length-1;i>=0;i--){const p=this.par[i];p.t+=dt;if(p.t>p.d){this.par.splice(i,1);continue;}p.vz-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.z<.02){p.z=.02;p.vz=0;p.vx*=.8;p.vy*=.8;}}
    for(const r of this.red)if(r)r.t+=dt;this.tiembla*=Math.exp(-7*dt);
    for(const p of m.todos){const s=hyp(p.vx,p.vy);if(p.act&&p.act.n==='slide'&&s>2&&Math.random()<.5)this.polvo(p.x,p.y,1,.8);else if(s>5&&Math.random()<dt*(this.pt.suelo===1||this.pt.suelo===4?9:2.5))this.polvo(p.x-p.vx*.05,p.y-p.vy*.05,1,.4);}
    this.giraBalon(dt);const b=m.b;const sp=hyp(b.vx,b.vy,b.vz);if(sp>10&&!b.due&&!b.manos)this.estela.push({x:b.x,y:b.y,z:b.z+BR,t:0,e:Math.abs(b.ef)});for(const e of this.estela)e.t+=dt;while(this.estela.length&&this.estela[0].t>.26)this.estela.shift();}
  // el joystick siempre va según se ve la pantalla
  orienta(E){const G=this.cam.giro;if(!G)return E;const c=Math.cos(G),s=Math.sin(G),x=E.x,y=E.y;E.x=x*c+y*s;E.y=y*c-x*s;if(this.atras)E.ap=-this.atras.at*x;return E;}
  // tus faltas directas y todos los penaltis se ven desde detrás del balón, hasta que alguien lo toca
  mirarAtras(){const m=this.m,S=m.set,b=m.b;if(m.hum<0||!S||!m.directo(S))return this.atras=null;
    if(m.fase==='parado'){if(S.k!==m.hum&&S.tipo!=='penalti')return this.atras=null;if(!this.atras||this.atras.S!==S){const dx=m.eq[S.k].att*LX-S.x;this.atras={S,x:S.x,y:S.y,giro:Math.atan2(dx,-S.y),at:Math.sign(dx)};}}
    else if(this.atras&&!(m.fase==='pen-tiro'||m.fase==='gol'&&m.ft<.9||m.fase==='juego'&&S.lanzado&&m.ft<2.2&&(m.ft<.45||b.ult===S.q)&&!b.due&&!b.manos))this.atras=null;
    return this.atras;}
  camara(dt,modo){const m=this.m,b=m.b,c=this.cam,B=this.altoBase();let tx,ty,al=B,inc=28.5;const ap=this.g.w/this.g.h,vis=B*ap/2;const S=m.set;
    const lim=Math.max(0,LX+(this.tactil&&ap>1?6.8:4.2)-vis);tx=clamp(b.x+clamp(b.vx*.22,-2.4,2.4),-lim,lim);ty=clamp(b.y*.62+.4,-4.2,4.4);let k=3.6;
    if(m.fase==='parado'&&S&&S.tipo==='corner'){const at=m.eq[S.k].att;tx=at*(LX-2.5)+(at>0&&this.tactil&&ap>1?2.5:0);ty=clamp(S.y*.32,-3,3);k=3;}
    else if(m.fase==='parado'&&S&&m.directo(S)){const at=m.eq[S.k].att;tx=clamp((S.x+at*LX)/2+at*.4,-LX-4+vis*.6,LX+4-vis*.6)+(at>0&&this.tactil&&ap>1?1.6:0);if(vis<6)tx=S.x+at*Math.min(vis*.7,(at*LX-S.x)*at*.5);ty=clamp(S.y*.45+.3,-3,3);al=B*(ap<1?1.05:.96);k=3;}
    else if(m.fase==='pen-tiro'){tx=c.x;ty=c.y;al=c.alto;}
    else if(m.fase==='gol'){const g=m.ultGol.quien;const o=g&&!m.ultGol.pp?g:m.ultGol.e.j[5];if(m.ft>.9){tx=o.x;ty=o.y+.5;al=B*.62;inc=25;k=2.6;}}
    else if(m.fase==='final'||m.fase==='descanso'){al=B*.9;inc=27;ty=1.5;k=1;tx=clamp(b.x*.5,-lim,lim);}
    if(modo==='demo'){al=B*.95;inc=27;ty+=ap<1?0:1;tx-=ap>1.2?vis*.36:0;k=1.6;}
    let giro=0,fov=24,kh=2.4;const A=modo==='demo'?null:this.mirarAtras();
    if(A){giro=A.giro;fov=ap<1?40:32;inc=21;const D=4.1/Math.sin(21*Math.PI/180);al=2*D*Math.tan(fov*Math.PI/360);const v=D*Math.cos(21*Math.PI/180)-7.6;tx=A.x+Math.sin(giro)*v;ty=A.y+Math.cos(giro)*v;k=kh=5;}else if(Math.abs(c.giro)>.02)k=kh=7;
    if(this.quieto&&Math.abs(giro-c.giro)>.3){Object.assign(c,{x:tx,y:ty,alto:al,inc,giro,fov});return;}
    const fg=1-Math.exp(-(A?5:7)*dt);c.giro+=(giro-c.giro)*fg;if(!A&&Math.abs(c.giro)<.02)c.giro=0;c.fov+=(fov-c.fov)*fg;
    const f=1-Math.exp(-k*dt),h=1-Math.exp(-kh*dt);c.x+=(tx-c.x)*f;c.y+=(ty-c.y)*f;c.alto+=(al-c.alto)*h;c.inc+=(inc-c.inc)*h;}
  // ---------- porterías ----------
  porteria(s,it,red){const g=this.g,x=s*LX,f=s*1.25,r=.075,bl=[.97,.97,.97];const N=8,zt=GH,xb=x+f,xt=x+f*.62;
    const bul=(y,z)=>{if(!red)return 0;const d=((y-red.y)**2)/.9+((z-red.z)**2)/.6;return s*red.f*.055*Math.exp(-d)*Math.exp(-3.2*red.t)*Math.cos(red.t*11);};
    // fondo y techo por tiras
    for(let i=0;i<N;i++){const y0=-GW+i*2*GW/N,y1=y0+2*GW/N;it.push([g.lejos(xb,y0)+.01,()=>{const M=5;for(let j=0;j<M;j++){const a=j/M,b=(j+1)/M;const X=q=>xb+(xt-xb)*q;const P=[[X(b)+bul(y0,b*zt),y0,b*zt],[X(b)+bul(y1,b*zt),y1,b*zt],[X(a)+bul(y1,a*zt),y1,a*zt],[X(a)+bul(y0,a*zt),y0,a*zt]];const e=5.2;g.red(P,[y0*e,b*zt*e,y1*e,b*zt*e,y1*e,a*zt*e,y0*e,a*zt*e],[1,1,1],.62);}
        g.red([[x,y0,zt],[x,y1,zt],[xt+bul(y1,zt)*.6,y1,zt],[xt+bul(y0,zt)*.6,y0,zt]],[y0*5.2,0,y1*5.2,0,y1*5.2,4,y0*5.2,4],[1,1,1],.5);}]);it.push([g.lejos(x,y0)+.01,()=>g.tubo([x,y0,zt],[x,y1,zt],r,bl,1)]);}
    for(const y of[GW,-GW])it.push([g.lejos(g.sg?(x+xb)/2:x,y)+(y>0?.02:-.02),()=>{const e=5.2;g.red([[x,y,zt],[xt,y,zt],[xb,y,0],[x,y,0]],[0,zt*e,f*.62*e,zt*e,f*e,0,0,0],[1,1,1],.5);g.tubo([xb,y,0],[xt,y,zt],.035,[.75,.77,.8]);g.tubo([x,y,zt],[xt,y,zt],.035,[.75,.77,.8]);g.tubo([x,y,0],[xb,y,0],.035,[.75,.77,.8]);}]);
    for(const y of[GW,-GW])it.push([g.lejos(x,y)+(y>0?.02:-.02),()=>g.tubo([x,y,0],[x,y,zt+.03],r,bl,1)]);
    it.push([g.sg?g.lejos(xb,0)+.6:GW+.03,()=>{g.tubo([xb,-GW,.02],[xb,GW,.02],.035,[.75,.77,.8]);g.tubo([xt,-GW,zt],[xt,GW,zt],.035,[.75,.77,.8]);}]);}
  valla(it,x0,y0,x1,y1,h,al=.6,col=[.80,.84,.86]){const g=this.g,L=hyp(x1-x0,y1-y0),n=Math.max(1,Math.round(L/2.4));for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,X=q=>x0+(x1-x0)*q,Y=q=>y0+(y1-y0)*q;const e=2.6;it.push([Math.min(g.lejos(X(a),Y(a)),g.lejos(X(b),Y(b))),()=>{g.red([[X(a),Y(a),h],[X(b),Y(b),h],[X(b),Y(b),0],[X(a),Y(a),0]],[a*L*e,h*e,b*L*e,h*e,b*L*e,0,a*L*e,0],col,al,1,1.1);g.tubo([X(a),Y(a),0],[X(a),Y(a),h+.06],.045,col.map(q=>q*.85));if(i===n-1)g.tubo([X(b),Y(b),0],[X(b),Y(b),h+.06],.045,col.map(q=>q*.85));g.tubo([X(a),Y(a),h],[X(b),Y(b),h],.04,col.map(q=>q*.85));}]);}}
  // ---------- dibujo ----------
  pinta(foto,o={}){const g=this.g,m=this.m,pt=this.pt,c=this.cam;const F=foto||this.foto();const tb=this.quieto?0:this.tiembla;Object.assign(g.cam,{x:c.x,y:c.y,alto:c.alto,inc:c.inc,fov:c.fov,giro:c.giro,sx:(Math.random()-.5)*tb,sy:(Math.random()-.5)*tb});g.empieza(pt.cielo);const nx=pt.noche?.75:1;
    // fondo
    if(Math.abs(g.sg)>.02)this.fondoGirado();else{
    if(pt.fachada){const y=LY+4.4,h=5/Math.cos(22*Math.PI/180);for(let i=-2;i<=2;i++){const x=i*20-0;g.quad([g.cl(x-10,y,h),g.cl(x+10,y,h),g.cl(x+10,y,0),g.cl(x-10,y,0)],[.001,.002,.999,.002,.999,.998,.001,.998],[1,1,1],1,5);}g.quad([g.cl(-7,y-.12,3.02),g.cl(3.2,y-.12,3.02),g.cl(3.2,y-.12,2.55),g.cl(-7,y-.12,2.55)].map(q=>q),[0,0,1,0,1,.29,0,.29],[1,1,1],1,10);}
    else{for(let i=-1;i<=1;i++)g.quad([g.cl(i*52-26+c.x*.35,36,8),g.cl(i*52+26+c.x*.35,36,8),g.cl(i*52+26+c.x*.35,36,-9),g.cl(i*52-26+c.x*.35,36,-9)],[0,0,1,0,1,1,0,1],[1,1,1],1,5);}
    g.vuelca(false,false);g.pintaSuelo(pt.fachada?15.4:LY+2.9);}
    // sombras y marcas
    const N=F.v.length/8,V=F.v;const S=(i)=>({x:V[i*8],y:V[i*8+1],z:V[i*8+2],anim:this.nombres[V[i*8+3]],fr:V[i*8+4],dir:V[i*8+5],pal:V[i*8+6],pelo:V[i*8+7]});const al=pt.noche?.26:.34;
    for(const q of this.cosas)if(!pt.noche||q[0]!=='farola')g.sombraCosa(q[0],q[1],q[2],q[3],al*.8);
    if(!o.limpio)this.marcas();
    for(const p of this.pub){const a=this.animaPub(p);g.sombra({x:p.x,y:p.y,anim:a[0],fr:a[1],dir:p.mira||0},al*.8);}
    for(let i=0;i<N;i++){const s=S(i);g.disco(s.x+.03,s.y+.02,.30,.20,[.05,.04,.12],.32,.2);g.sombra(s,al);}
    const B=F.b;{const e=clamp(1-B[2]*.12,.35,1);g.disco(B[0]+B[2]*.55,B[1]+B[2]*.62,BR*1.15*(1+B[2]*.12),BR*.85*(1+B[2]*.12),[.05,.04,.12],.48*e,.35);}
    g.vuelca(false,false);
    // objetos ordenados de lejos a cerca
    const K=(x,y)=>g.lejos(x,y);const it=[];for(const q of this.cosas)it.push([K(q[1],q[2]),()=>g.cosa(q[0],q[1],q[2],q[3],q[4])]);
    for(const p of this.pub){const a=this.animaPub(p);it.push([K(p.x,p.y),()=>g.nino({x:p.x,y:p.y,anim:a[0],fr:a[1],dir:p.mira||0,pal:p.fila,pelo:p.pelo})]);}
    for(let i=0;i<N;i++){const s=S(i);it.push([K(s.x,s.y),()=>g.nino(s)]);}
    it.push([K(B[0],B[1])-.02,()=>{const R=F.R;g.bola=[...R[0],...R[1],...R[2]];g.balon(B[0],B[1],B[2],BR*1.08);}]);
    this.porteria(-1,it,F.n[0]);this.porteria(1,it,F.n[1]);
    if(pt.jaula){const X=LX+2.05,Y=LY+1.05;this.valla(it,-X,Y,X,Y,3.0,.55);this.valla(it,-X,-Y,-X,Y,3.0,.5);this.valla(it,X,-Y,X,Y,3.0,.5);this.valla(it,-X,-Y,X,-Y,.55,.35);}
    else for(const s of[-1,1])this.valla(it,s*(LX+2.5),-5.2,s*(LX+2.5),5.2,2.7,.5);
    const pan=(u,v,x,y)=>it.push([K(x,y),()=>{g.tubo([x-1.3,y,0],[x-1.3,y,1.25],.035,[.6,.5,.4]);g.tubo([x+1.3,y,0],[x+1.3,y,1.25],.035,[.6,.5,.4]);g.quad([g.cl(x-1.35,y-.02,1.3),g.cl(x+1.35,y-.02,1.3),g.cl(x+1.35,y-.02,.62),g.cl(x-1.35,y-.02,.62)],[u,v,u+.488,v,u+.488,v+.254,u,v+.254],[1,1,1],1,10);}]);
    if(!pt.jaula){pan(0,.3125,-11.4,LY+2.75);pan(.508,.3125,0.2,LY+2.75);pan(0,.586,11.2,LY+2.75);pan(.508,.586,16.6,LY+2.75);}
    for(const e of this.estela){const k=1-e.t/.26;const cu=e.e>.18;it.push([K(e.x,e.y),()=>g.punto(e.x,e.y,e.z,BR*(.5+.6*k),cu?[1,.78,.2]:[1,1,1],.36*k)]);}
    for(const p of this.par){const k=1-p.t/p.d;it.push([K(p.x,p.y),()=>{if(p.papel!==undefined){const w=p.r*Math.abs(Math.cos(this.t*7+p.papel))+.012,q=g.cl(p.x+Math.sin(this.t*3+p.papel)*.2,p.y,p.z);g.quad([g.des(q,-w,p.r),g.des(q,w,p.r),g.des(q,w,-p.r),g.des(q,-w,-p.r)],[0,0,1,0,1,1,0,1],p.c,Math.min(1,k*3),12);}else g.punto(p.x,p.y,p.z,p.r*(1.5-k*.5),p.c,p.al*k);}]);}
    it.sort((a,b)=>b[0]-a[0]);for(const q of it)q[1]();
    if(pt.noche)for(const q of this.cosas)if(q[0]==='farola'){const s=q[4]?-1:1;g.punto(q[1]+s*.52,q[2]-.15,5.15,1.0,[1,.92,.65],.30,.0);g.punto(q[1]+s*.52,q[2]-.15,5.15,.35,[1,.97,.85],.75,.1);}
    if(pt.nieva)for(let i=0;i<70;i++){const s=i*12.9898,z=6.5-((this.t*(.7+.4*((i*7)%5)/5)+s)%6.5);const x=c.x-12+((i*3.77+this.t*.35+Math.sin(this.t+i)*.4)%24+24)%24,y=c.y-6+((i*5.31)%13);g.punto(x,y,z,.045+.02*(i%3),[1,1,1],.85,.3);}
    g.vuelca(false,true);if(!o.limpio){this.encima();g.vuelca(false,false);}}
  // con la cámara girada el patio se ve cerrado: tapias en los fondos y a los dos lados
  fondoGirado(){const g=this.g,pt=this.pt,F=pt.fachada,U=F?[.001,.002,.999,.002,.999,.998,.001,.998]:[0,0,1,0,1,1,0,1],X=F?LX+10:52,Y=F?LY+4.4:44,Y0=F?-17:-44,h=F?5/Math.cos(22*Math.PI/180):15,z=F?0:-12,L=F?20:44;
    const muro=(a,b,c,d)=>{const l=hyp(c-a,d-b),n=Math.ceil(l/L);for(let i=0;i<n;i++){const p=i*L/l,q=Math.min(1,(i+1)*L/l),u=(q-p)*l/L,x0=a+(c-a)*p,y0=b+(d-b)*p,x1=a+(c-a)*q,y1=b+(d-b)*q,V=U.slice();V[2]=V[4]=U[0]+(U[2]-U[0])*u;g.quad([g.cl(x0,y0,h),g.cl(x1,y1,h),g.cl(x1,y1,z),g.cl(x0,y0,z)],V,[1,1,1],1,5);}};
    const pon=()=>{const s=g.sg>0?1:-1;muro(-X,Y,X,Y);muro(X,Y0,-X,Y0);if(s>0)muro(X,Y,X,Y0);else muro(-X,Y0,-X,Y);g.vuelca(false,false);};
    if(F){g.pintaSuelo(Y,X);pon();}else{pon();g.pintaSuelo(LY+2.9,LX+3.4);}}
  animaPub(p){const J=this.g.J,m=this.m;const n=m.fase==='gol'&&m.ft<4.5&&(p.k===m.ultGol.e.k||p.k<0&&p.fase<.5)||m.fase==='final'?'cheer':p.tipo;const A=J.anims[n];return[n,Math.floor((this.t*A.fps/A.n+p.fase)*A.n)%A.n];}
  marcas(){const g=this.g,m=this.m,h=m.hum;if(h<0||!m.sel)return;const b=m.b;const p=m.sel;const pul=.5+.5*Math.sin(this.t*6);
    if(['juego','centro','parado'].includes(m.fase)){const mia=(b.due||b.manos)===p;g.disco(p.x,p.y,.50,.36,mia?[1,.86,.15]:[1,1,1],.95,.74,0,9);g.disco(p.x,p.y,.47,.33,[1,.85,.2],.20,.5);
      if(mia||m.fase==='parado'&&m.set.k===h&&m.set.tipo!=='penalti'){const o=m.elige(p,m.ent.x,m.ent.y);if(o){g.disco(o.x,o.y,.40+.05*pul,.28+.035*pul,[.35,.95,1],.8,.72,0,9);}}
      if(hyp(m.ent.x,m.ent.y)>.3&&(m.fase==='juego'||m.fase==='parado')){const a=Math.atan2(m.ent.y,m.ent.x),c=Math.cos(a),s=Math.sin(a);const q=(d,l)=>g.cl(p.x+c*d-s*l,p.y+s*d+c*l,0);g.quad([q(.98,0),q(.66,.16),q(.72,0),q(.66,-.16)],[0,0,1,0,1,1,0,1],[1,.86,.15],.9,12);}}
    const S=m.set;if(m.fase==='parado'&&S.k===h&&S.listo&&(m.directo(S)||S.tipo==='corner')){const pen=S.tipo==='penalti';const k=m.calcula(S,m.carga?m.carga.v:.42,S.ap,S.cur);let x=S.x,y=S.y,z=0,vx=k.vx,vy=k.vy,vz=k.vz,ef=k.ef;const dt=.03,n=Math.min(70,Math.ceil(k.t/dt));this.guia=[];for(let i=0;i<n;i++){vz-=GRAV*dt;const ax=-vy*ef*dt,ay=vx*ef*dt;vx+=ax;vy+=ay;ef*=1-.55*dt;x+=vx*dt;y+=vy*dt;z=Math.max(0,z+vz*dt);if(i%2===1&&i<n*(S.tipo==='corner'?1:pen?.8:.85))this.guia.push([x,y,z,i/n]);}
      if(S.tipo==='corner')g.disco(k.tx,k.ty,.7+.1*pul,.5+.07*pul,[1,.86,.15],.9,.78,0,9);this.meta=S.tipo==='corner'?null:[k.tx,k.ty,k.hz];}else{this.guia=null;this.meta=null;}
    if(m.recep&&m.recep.eq.k===h&&m.pred.length&&!b.due&&!b.manos&&b.tipo&&b.tipo!=='tiro'){const c=m.corta(m.recep);g.disco(c.x,c.y,.26,.18,[.35,.95,1],.55,.55,0,9);}}
  encima(){const g=this.g,m=this.m;if(m.hum<0||!m.sel)return;const p=m.sel;if(this.guia){for(const q of this.guia)g.punto(q[0],q[1],q[2]+BR,.075,[1,1,1],.95*(1-q[3]*.6),.5);}
    if(this.meta){const at=m.eq[m.set.k].att,[x,y,z]=this.meta;const q=g.cl(x,y,z),r=.27+.03*Math.sin(this.t*7);g.quad([g.des(q,-r,r),g.des(q,r,r),g.des(q,r,-r),g.des(q,-r,-r)],[-1,1,1,1,1,-1,-1,-1],[1,.86,.15],1,9,.72);g.punto(x,y,z,.07,[1,.25,.25],1,.5);}
    if(['juego','centro','parado'].includes(m.fase)){const z=1.52+.05*Math.sin(this.t*5),q=g.cl(p.x,p.y,z);const t=(w,h,c)=>g.quad([g.des(q,-w,h),g.des(q,w,h),g.des(q,0,-h),g.des(q,0,-h)],[0,0,1,0,1,1,0,1],c,1,12);t(.17,.12,[.10,.08,.2]);t(.115,.075,[1,.86,.15]);
      const bar=(v,c,dy,W=.52,H=.055)=>{const k=g.cl(p.x,p.y,1.75);const r=(x0,x1,h,c)=>g.quad([g.des(k,x0,dy+h),g.des(k,x1,dy+h),g.des(k,x1,dy-h),g.des(k,x0,dy-h)],[0,0,1,0,1,1,0,1],c,1,12);r(-W-.03,W+.03,H+.03,[.10,.08,.2]);r(-W,W,H,[.32,.30,.42]);r(-W,-W+2*W*v,H,c);};
      if(m.carga)bar(m.carga.v,m.carga.v>.85?[1,.3,.25]:m.carga.v>.55?[1,.75,.15]:[.45,.9,.35],.10,.62,.08);else if(p.aire<.97)bar(p.aire,p.aire<.25?[1,.35,.3]:[.45,.85,1],.06,.34,.035);}}
}
