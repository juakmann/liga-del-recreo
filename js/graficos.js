// Motor 2.5D en WebGL2: suelo en perspectiva, sprites de pie, sombras proyectadas y porterías en 3D.
const VERT_F=16;
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec4 aP; layout(location=1) in vec4 aU; layout(location=2) in vec4 aC; layout(location=3) in vec4 aM;
out vec2 vU; out vec2 vW; out vec4 vC; flat out vec4 vM;
void main(){gl_Position=aP;vU=aU.xy;vW=aU.zw;vC=aC;vM=aM;}`;
const FS=`#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 vU; in vec2 vW; in vec4 vC; flat in vec4 vM; out vec4 o;
uniform sampler2DArray uK; uniform sampler2D uPal,uCosas,uFach,uLetras; uniform mat3 uBola; uniform vec3 uLuz; uniform float uT;
// un téxel del atlas de niños -> color premultiplicado
vec4 kid(ivec2 p,int capa,int fila){ivec3 q=ivec3(texelFetch(uK,ivec3(p,capa),0).rgb*255.+.5);int a=q.g>>4,b=q.g&15;float m=float(q.b)/255.;float s=float(q.r)/255.*1.5;
  vec3 c;float al=1.;if(a==b){al=m;c=texelFetch(uPal,ivec2(a,fila),0).rgb;}else c=mix(texelFetch(uPal,ivec2(a,fila),0).rgb,texelFetch(uPal,ivec2(b,fila),0).rgb,m);
  float t=clamp((s-.3)/.7,0.,1.);c*=s*mix(vec3(.80,.74,.98),vec3(1.),t);c+=max(0.,s-1.02)*.35;return vec4(min(c,1.)*al,al);}
void main(){int m=int(vM.x+.5);vec2 dx=dFdx(vU),dy=dFdy(vU);vec4 c;
  if(m==2||m==3){ivec2 lo=ivec2(vW),t;vec2 u=vU-.5;ivec2 i=ivec2(floor(u));vec2 f=u-floor(u);int fila=int(vM.y+.5),capa=int(vM.z+.5);ivec2 hi=lo+ivec2(int(vM.w)&1023,int(vM.w)>>10)-1;
    vec4 a=kid(clamp(i,lo,hi),capa,fila),b=kid(clamp(i+ivec2(1,0),lo,hi),capa,fila),d=kid(clamp(i+ivec2(0,1),lo,hi),capa,fila),e=kid(clamp(i+1,lo,hi),capa,fila);
    // bordes del rectángulo: transparente fuera
    if(i.x<lo.x)a=d=vec4(0);if(i.x+1>hi.x)b=e=vec4(0);if(i.y<lo.y)a=b=vec4(0);if(i.y+1>hi.y)d=e=vec4(0);
    c=mix(mix(a,b,f.x),mix(d,e,f.x),f.y);
    if(m==3){c=vec4(vC.rgb*c.a*vC.a,c.a*vC.a);}else{c.rgb*=vC.rgb*uLuz;c*=vC.a;}}
  else if(m==1){c=textureGrad(uCosas,vU,dx,dy);c.rgb*=vC.rgb*uLuz;c*=vC.a;if(vM.y>.5)c=vec4(vC.rgb*c.a,c.a);}
  else if(m==4){float r=dot(vU,vU);if(r>1.)discard;vec3 n=vec3(vU,sqrt(1.-r));vec3 q=uBola*n;float best=-1.,seg=-1.;const float g=.8506508,h=.5257311;
    vec3 v[6]=vec3[6](vec3(0.,h,g),vec3(0.,-h,g),vec3(h,g,0.),vec3(-h,g,0.),vec3(g,0.,h),vec3(g,0.,-h));for(int i=0;i<6;i++){float d=abs(dot(q,v[i]));if(d>best){seg=best;best=d;}else if(d>seg)seg=d;}
    float w=fwidth(best)*1.2;float neg=smoothstep(.915-w,.915+w,best);float cos1=1.-smoothstep(.0,.022+w,abs(best-seg));vec3 k=mix(vec3(1.),vec3(.13,.12,.17),max(neg,cos1*.55*step(best,.93)));
    float l=clamp(dot(n,normalize(vec3(-.45,.65,.6))),0.,1.);k*=mix(vec3(.55,.55,.72),vec3(1.05,1.03,.98),smoothstep(0.,.7,l));k+=pow(l,20.)*.4;float ed=smoothstep(.78,.90,r);k=mix(k,vec3(.12,.10,.15),ed);float a=1.-smoothstep(.96,1.,r);c=vec4(k*uLuz*a,a);}
  else if(m==5){c=textureGrad(uFach,vU,dx,dy);c.rgb*=vC.rgb*uLuz;}
  else if(m==6){float r=length(vU);float a=(1.-smoothstep(vM.y,1.,r))*vC.a;c=vec4(vC.rgb*a,a);}
  else if(m==7){vec2 g=vU;if(vM.y>.5)g=vec2(vU.x+vU.y,vU.x-vU.y);vec2 w=fwidth(g);vec2 a=abs(fract(g-.5)-.5)/max(w,1e-4);float th=vM.z;float l=1.-smoothstep(th*.5,th*.5+1.,min(a.x,a.y));float fade=clamp(.5/max(w.x,w.y),0.,1.);l=mix(.22,l,fade);float al=l*vC.a;c=vec4(vC.rgb*uLuz*al,al);}
  else if(m==8){float s=.72+.45*sqrt(max(0.,1.-(vU.x-.12)*(vU.x-.12)*.9));float ed=smoothstep(.72,.95,abs(vU.x));vec3 k=vC.rgb;if(vM.y>.5&&fract(vU.y)<.5)k=vec3(.90,.16,.14);c=vec4(mix(k*s*.92,k*.28,ed)*uLuz,1.);}
  else if(m==9){float r=length(vU);float w=fwidth(r);float a=smoothstep(vM.y-w,vM.y,r)*(1.-smoothstep(1.-w,1.,r))*vC.a;c=vec4(vC.rgb*a,a);}
  else if(m==10){c=textureGrad(uLetras,vU,dx,dy);c*=vC.a;}
  else {c=vec4(vC.rgb*vC.a,vC.a);}
  if(c.a<.012)discard;o=c;}`;
const RUIDO=`
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.37);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+17.3;a*=.5;}return s;}`;
// El suelo de cada patio se pinta una vez, a 60 px por unidad, en una textura.
const FS_SUELO=`#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform int uTipo; uniform sampler2D uArte; uniform vec2 uEsc;
const float LX=18.,LY=11.,GW=2.1,AR=5.2;${RUIDO}
float caja(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float grieta(vec2 p,float e){vec2 q=p+vec2(fb(p*1.3),fb(p*1.3+9.))*1.6;vec2 i=floor(q*e),f=fract(q*e);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 r=g+vec2(h2(i+g),h2(i+g+7.7))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
float lineas(vec2 p,float w){vec2 a=abs(p);float d=abs(caja(p,vec2(LX,LY)));d=min(d,max(a.x,a.y-LY));d=min(d,abs(length(p)-2.6));d=min(d,length(p)-.07);
  float gx=LX-a.x;float ar;if(a.y<GW)ar=abs(gx-AR);else ar=abs(length(vec2(gx,a.y-GW))-AR);if(gx<0.)ar=9.;d=min(d,ar);d=min(d,length(vec2(gx-AR,p.y))-.07);
  float cr=abs(length(vec2(gx,LY-a.y))-.7);if(gx<0.||a.y>LY)cr=9.;d=min(d,cr);return 1.-smoothstep(w,w+.022,d);}
void main(){vec2 p=vec2(vU.x-.5,vU.y-.5)*vec2(68.,34.);vec2 a=abs(p);float dentro=1.-smoothstep(-.02,.02,caja(p,vec2(LX+.0,LY+.0)));float n=fb(p*.35),n2=fb(p*1.7+3.),n3=vn(p*22.),n4=vn(p*48.);vec3 c;float lin=lineas(p,.05);float gas=smoothstep(.30,.62,fb(p*2.6+40.)*.75+vn(p*13.)*.35);vec3 cl=vec3(.97,.97,.95);float al=.93;
  float boca=exp(-pow(length((vec2(LX-.9,0.)-vec2(a.x,p.y))/vec2(2.4,2.6)),2.));float uso=boca+.5*exp(-dot(p,p)*.12);
  if(uTipo==0){ // cemento
    c=mix(vec3(.66,.655,.63),vec3(.77,.755,.715),n);c*=.92+.12*n2;c*=.93+.09*n3;c+=(n4-.5)*.05;vec2 g=abs(fract(p/vec2(4.5,4.4))-.5);vec2 gd=(.5-g)*vec2(4.5,4.4);float j=min(gd.x,gd.y);c*=mix(.70,1.,smoothstep(.02,.06,j));c*=.97+.05*h2(floor(p/vec2(4.5,4.4)));float k=grieta(p*.55,.5);c*=mix(.62,1.,smoothstep(.0,.022,k+max(0.,.52-n)*.9));c=mix(c,c*vec3(.80,.79,.80),smoothstep(.62,.75,fb(p*.8+20.))*.6);if(a.x<LX&&a.y<LY)c=mix(c,c*vec3(.96,1.0,.95),.6);al=.55+.4*gas;}
  else if(uTipo==1){ // tierra
    c=mix(vec3(.80,.60,.38),vec3(.90,.73,.50),n);c*=.90+.16*n2;c*=.95+.07*n3;c+=(n4-.5)*.05;c=mix(c,vec3(.93,.80,.60),uso*.55);float pi=smoothstep(.80,.86,vn(p*7.));c=mix(c,vec3(.62,.50,.38),pi*.55);float hu=smoothstep(.60,.72,fb(p*.5+60.));c=mix(c,c*vec3(.78,.72,.68),hu*.7);float ye=smoothstep(.55,.7,fb(p*.7+90.))*smoothstep(.0,2.5,caja(p,vec2(LX+.6,LY+.3)));ye*=.6+.6*vn(p*vec2(16.,9.));c=mix(c,vec3(.50,.60,.27),clamp(ye,0.,.85));al=.50+.42*gas;cl=vec3(1.,.98,.92);}
  else if(uTipo==2){ // pista pintada
    vec3 f=vec3(.10,.44,.74),q=vec3(.09,.62,.60);float d2=length(vec2(max(LX-a.x,0.),max(a.y-GW,0.)))-AR;float ar=(a.x<LX?1.:0.)*(1.-smoothstep(-.01,.01,d2));float cc=1.-smoothstep(2.59,2.61,length(p));c=mix(vec3(.93,.46,.27),f,dentro);c=mix(c,q,max(ar,cc)*dentro);c*=.93+.09*n+.05*n2;c+=(n4-.5)*.035;c=mix(c,c*1.12+.03,smoothstep(.5,.8,n2)*.35);al=.96;}
  else if(uTipo==3){ // azotea
    vec2 t=p/1.0;vec2 id=floor(t),f=abs(fract(t)-.5);float j=(.5-max(f.x,f.y));c=mix(vec3(.72,.36,.25),vec3(.80,.45,.31),h2(id));c*=.92+.14*n2;c*=mix(.72,1.,smoothstep(.01,.04,j));c*=.95+.07*n3;if(dentro>.5){c=mix(vec3(.20,.55,.47),vec3(.25,.61,.52),n);c*=.94+.10*n2;c+=(n4-.5)*.05;float pel=smoothstep(.70,.74,fb(p*1.1+15.));c=mix(c,vec3(.64,.50,.42),pel*.8);}al=.75+.2*gas;}
  else if(uTipo==4){ // nieve
    c=mix(vec3(.86,.91,.97),vec3(.96,.98,1.),n);c*=.95+.06*n2;float hu=smoothstep(.52,.75,vn(p*vec2(5.,3.6)+n2*3.))*dentro;c=mix(c,vec3(.74,.82,.92),hu*.45);c=mix(c,vec3(.70,.76,.82),clamp(uso,0.,1.)*.45*dentro);float hi=smoothstep(.66,.76,fb(p*.7+33.));c=mix(c,vec3(.68,.84,.94),hi*.6);c+=(n4-.5)*.03;float bri=step(.993,h2(floor(p*30.)));c+=bri*.2;cl=vec3(.16,.42,.80);al=.55+.4*gas;}
  else if(uTipo==5){ // césped natural
    float fr=step(.5,fract(p.x/6.));c=mix(vec3(.33,.60,.20),vec3(.42,.70,.26),fr);c=mix(c,vec3(.46,.66,.25),smoothstep(.0,.6,caja(p,vec2(LX+.5,LY+.5))));float hb=vn(p*vec2(30.,12.))*.6+vn(p*vec2(55.,22.))*.4;c*=.80+.34*hb;c*=.90+.2*n;float ca=smoothstep(.35,.85,uso*1.1+(n2-.5)*.7);c=mix(c,vec3(.66,.50,.32)*(.86+.2*n3),ca*.85);float fl=step(.985,h2(floor(p*5.)))*smoothstep(.09,.05,length(fract(p*5.)-.5)/5.*3.);fl*=smoothstep(.5,1.5,caja(p,vec2(LX,LY)));c=mix(c,h2(floor(p*5.)+3.)>.5?vec3(1.,.95,.5):vec3(1.),fl);al=.88*(1.-ca*.5)*(.7+.3*gas);}
  else if(uTipo==6){ // césped artificial
    float fr=step(.5,fract(p.x/9.));c=mix(vec3(.16,.52,.27),vec3(.20,.58,.31),fr);float hb=vn(p*vec2(42.,20.));c*=.84+.26*hb;c*=.94+.10*n;c=mix(c,vec3(.10,.16,.12),step(.90,h2(floor(p*24.)))*.35);float bo=smoothstep(.55,.56,caja(p,vec2(LX+1.4,LY+1.0)));vec3 s=mix(vec3(.70,.62,.55),vec3(.80,.71,.62),n)*(.92+.1*n3);c=mix(c,s,bo);al=.97;}
  else { // asfalto de noche
    c=mix(vec3(.28,.29,.36),vec3(.35,.36,.44),n);c*=.86+.2*n3;c+=(n4-.5)*.07;float k=grieta(p*.5,.5);c*=mix(.6,1.,smoothstep(.0,.03,k+max(0.,.5-n)));float ar=length(vec2(max(LX-a.x,0.),max(a.y-GW,0.)))-AR;if(a.x<LX&&ar<0.)c=mix(c,vec3(.80,.22,.45)*(.7+.4*n2),.62);if(length(p)<2.6)c=mix(c,vec3(.15,.55,.72)*(.7+.4*n2),.62);al=.80+.15*gas;}
  // dibujos del patio (rayuela, pista de baloncesto…)
  vec4 t=texture(uArte,vec2(vU.x,1.-vU.y));if(uTipo!=5&&uTipo!=1){float w=(uTipo==4?.35:.85)*(.45+.55*gas);c=mix(c,t.rgb/max(t.a,.01),t.a*w);}else if(uTipo==1)c=mix(c,t.rgb/max(t.a,.01),t.a*.45*gas);
  c=mix(c,cl,lin*al);
  // sombra al pie del muro y viñeta general
  c*=mix(.62,1.,smoothstep(-15.2,-13.6,-p.y));
  if(uTipo==7){float L=0.;for(int i=0;i<4;i++){vec2 q=p-vec2(-15.+10.*float(i),6.5);L+=exp(-dot(q/vec2(6.5,7.5),q/vec2(6.5,7.5)));}L+=.35;c*=.62+.75*min(L,1.25)*vec3(1.05,1.,.82);}
  else{float so=smoothstep(.50,.62,fb(p*.42+vec2(5.,uTipo))+smoothstep(9.,14.,p.y)*.20-.09);c*=mix(vec3(1.),vec3(.76,.78,.90),so*(uTipo==3?0.:.75)*smoothstep(3.,10.,p.y));}
  o=vec4(c,1.);}`;
const VS_S=`#version 300 es
layout(location=0) in vec2 p; out vec2 vU; void main(){vU=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FS_G=`#version 300 es
precision highp float; in vec2 vU; in vec2 vW; in vec4 vC; flat in vec4 vM; out vec4 o; uniform sampler2D uSuelo; uniform vec3 uLuz;${RUIDO}
void main(){vec3 c=texture(uSuelo,vU).rgb;float g=vn(vW*70.)*.6+vn(vW*131.)*.4;float d=clamp(1.-length(fwidth(vW*70.))*.55,0.,1.);c*=1.+(g-.5)*.20*d;o=vec4(c*uLuz,1.);}`;

class Graficos{
  constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!gl)throw new Error('webgl2');
    this.pr=this.prog(VS,FS);this.pg=this.prog(VS,FS_G);this.ps=this.prog(VS_S,FS_SUELO);this.MAX=9000;this.buf=new Float32Array(this.MAX*VERT_F);this.n=0;
    this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,this.buf.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,VERT_F*4,i*16);}
    const ix=new Uint16Array(this.MAX/4*6);for(let i=0,j=0;i<this.MAX;i+=4){ix[j++]=i;ix[j++]=i+1;ix[j++]=i+2;ix[j++]=i;ix[j++]=i+2;ix[j++]=i+3;}const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
    this.vq=gl.createVertexArray();gl.bindVertexArray(this.vq);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    this.pal=new Uint8Array(16*64*4);this.tPal=this.tex(gl.TEXTURE_2D,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,16,64,0,gl.RGBA,gl.UNSIGNED_BYTE,this.pal);this.cam={x:0,y:0,giro:0,inc:30,fov:30,alto:10,sx:0,sy:0};this.bola=[1,0,0,0,1,0,0,0,1];this.luz=[1,1,1];this.esc=1;}
  prog(v,f){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));p.u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;p.u[a]=gl.getUniformLocation(p,a);}return p;}
  tex(tipo,fil,mip){const gl=this.gl,t=gl.createTexture();gl.bindTexture(tipo,t);gl.texParameteri(tipo,gl.TEXTURE_MAG_FILTER,fil);gl.texParameteri(tipo,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:fil);gl.texParameteri(tipo,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(tipo,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
  opcImg(pre){const gl=this.gl;gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);}
  ninos(im0,im1,J){const gl=this.gl;this.J=J;this.tK=this.tex(gl.TEXTURE_2D_ARRAY,gl.NEAREST);this.opcImg(false);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.RGB8,J.w,J.h,2);[im0,im1].forEach((m,k)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,k,J.w,J.h,1,gl.RGB,gl.UNSIGNED_BYTE,m));}
  imagen(im,mip=true,rep=false){const gl=this.gl,t=this.tex(gl.TEXTURE_2D,gl.LINEAR,mip);this.opcImg(true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);if(mip)gl.generateMipmap(gl.TEXTURE_2D);if(rep)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);return t;}
  paleta(f,cols){cols.forEach((c,i)=>{const v=parseInt(c.slice(1),16),k=(f*16+i)*4;this.pal[k]=v>>16;this.pal[k+1]=v>>8&255;this.pal[k+2]=v&255;this.pal[k+3]=255;});this.palSucia=true;}
  suelo(tipo,arte){const gl=this.gl,mx=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096?4096:2048;if(!this.tS){this.tS=this.tex(gl.TEXTURE_2D,gl.LINEAR,true);gl.texStorage2D(gl.TEXTURE_2D,12,gl.RGBA8,mx,mx/2);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);this.fb=gl.createFramebuffer();}
    if(this.tA)gl.deleteTexture(this.tA);this.tA=this.imagen(arte,true);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.tS,0);gl.viewport(0,0,mx,mx/2);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.useProgram(this.ps);gl.uniform1i(this.ps.u.uTipo,tipo);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tA);gl.uniform1i(this.ps.u.uArte,0);gl.bindVertexArray(this.vq);
    gl.enable(gl.SCISSOR_TEST);const n=8;for(let i=0;i<n;i++){gl.scissor(i*mx/n,0,mx/n,mx/2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,this.tS);gl.generateMipmap(gl.TEXTURE_2D);}
  tam(w,h,dpr){if(this.q===undefined)this.q=1;const e=Math.max(.75,Math.min(dpr,2,1100/Math.min(w,h))*this.q);const W=Math.round(w*e),H=Math.round(h*e);if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H;}this.w=w;this.h=h;}
  mira(){const c=this.cam,a=c.inc*Math.PI/180,s=Math.sin(a),k=Math.cos(a),f=1/Math.tan(c.fov*Math.PI/360),D=c.alto/2*f;this.ca=k;this.sa=s;this.Fy=f;this.Fx=f*this.cv.height/this.cv.width;const G=c.giro||0;this.cg=Math.cos(G);this.sg=Math.sin(G);this.gd=G/(Math.PI/8);this.ex=c.x+c.sx-this.sg*k*D;this.ey=c.y-this.cg*k*D;this.ez=s*D+c.sy;this.N=2;this.Fr=90;this.A=(this.Fr+this.N)/(this.Fr-this.N);this.B=-2*this.Fr*this.N/(this.Fr-this.N);}
  // mundo -> clip
  // lejanía de un punto sobre el suelo, para ordenar
  lejos(x,y){return x*this.sg+y*this.cg;}
  cl(x,y,z){const dx=x-this.ex,dy=y-this.ey,X=dx*this.cg-dy*this.sg,Y=dx*this.sg+dy*this.cg,Z=z-this.ez,w=Y*this.ca-Z*this.sa;return[X*this.Fx,(Y*this.sa+Z*this.ca)*this.Fy,this.A*w+this.B,w];}
  pant(x,y,z){const c=this.cl(x,y,z);return[(c[0]/c[3]*.5+.5)*this.w,(.5-c[1]/c[3]*.5)*this.h,this.Fy/c[3]*this.h/2];}
  v(p,u,v,a,b,r,g,bl,al,m,m1,m2,m3){const B=this.buf,i=this.n*VERT_F;B[i]=p[0];B[i+1]=p[1];B[i+2]=p[2];B[i+3]=p[3];B[i+4]=u;B[i+5]=v;B[i+6]=a;B[i+7]=b;B[i+8]=r;B[i+9]=g;B[i+10]=bl;B[i+11]=al;B[i+12]=m;B[i+13]=m1;B[i+14]=m2;B[i+15]=m3;this.n++;}
  cabe(){if(this.n+4>this.MAX)this.vuelca();}
  quad(P,U,c,al,m,m1=0,m2=0,m3=0,W=[0,0]){this.cabe();for(let i=0;i<4;i++)this.v(P[i],U[i*2],U[i*2+1],W[0],W[1],c[0],c[1],c[2],al,m,m1,m2,m3);}
  // vértice desplazado en pantalla desde un ancla, con profundidad de plano vertical
  des(c,dx,dy){const w=c[3],w2=w-dy/this.ca*this.sa;return[c[0]+dx*this.Fx,c[1]+dy*this.Fy,(this.A*w2+this.B)/w2*w,w];}
  cuadro(anim,fr,dir16){const A=this.J.anims[anim];let k=((Math.round(dir16+this.gd)%16)+16)%16,esp=false;if(k>8){k=16-k;esp=true;}let bi=0,bd=99;for(let i=0;i<A.dirs.length;i++){const d=Math.abs(A.dirs[i]-k);if(d<bd){bd=d;bi=i;}}return{f:A.f,i:(bi*A.n+Math.min(fr,A.n-1))*this.J.hair*6,esp};}
  nino(s){ // {x,y,z,anim,fr,dir,pal,pelo,al,tinte,esc}
    const q=this.cuadro(s.anim,s.fr,s.dir),c=this.cl(s.x,s.y,s.z||0),k=(s.esc||1)*1.0/this.J.ppu,t=s.tinte||[1,1,1];for(const h of s.pelo?[0,s.pelo]:[0]){const i=q.i+h*6,f=q.f,w=f[i+2],H=f[i+3];if(w<3)continue;let X=f[i],Y=f[i+1],capa=0;if(Y>=this.J.h){Y-=this.J.h;capa=1;}
      const ox=f[i+4],oy=f[i+5];let x0=-ox*k,x1=(w-ox)*k;if(q.esp){x0=ox*k;x1=-(w-ox)*k;}const y1=oy*k,y0=(oy-H)*k,m=.0;const bias=h?.004:0;const P=[this.des(c,x0,y1),this.des(c,x1,y1),this.des(c,x1,y0),this.des(c,x0,y0)];if(bias)for(const p of P)p[2]-=bias*p[3]*.02;
      this.quad(P,[X,Y,X+w,Y,X+w,Y+H,X,Y+H],t,s.al===undefined?1:s.al,2,s.pal,capa,w+H*1024,[X,Y]);}}
  sombra(s,al){const q=this.cuadro(s.anim,s.fr,s.dir),k=(s.esc||1)/this.J.ppu;for(const h of[0]){const i=q.i+h*6,f=q.f,w=f[i+2],H=f[i+3];let X=f[i],Y=f[i+1],capa=0;if(Y>=this.J.h){Y-=this.J.h;capa=1;}const ox=f[i+4],oy=f[i+5];let x0=-ox*k,x1=(w-ox)*k;if(q.esp){x0=ox*k;x1=-(w-ox)*k;}const y1=oy*k,y0=(oy-H)*k,z=s.z||0;
      const g=(dx,dy)=>this.cl(s.x+dx*this.cg+(dy+z)*.55,s.y-dx*this.sg+(dy+z)*.62,0);this.quad([g(x0,y1),g(x1,y1),g(x1,y0),g(x0,y0)],[X,Y,X+w,Y,X+w,Y+H,X,Y+H],[.06,.05,.16],al,3,0,capa,w+H*1024,[X,Y]);}}
  cosa(n,x,y,e=1,esp=false,t=[1,1,1]){const s=this.C.s[n];if(!s)return;const c=this.cl(x,y,0),k=e/s[6];let x0=-s[4]*k,x1=(s[2]-s[4])*k;if(esp){x0=-x0;x1=-x1;}const y1=s[5]*k,y0=(s[5]-s[3])*k,W=this.C.w,H=this.C.h;this.quad([this.des(c,x0,y1),this.des(c,x1,y1),this.des(c,x1,y0),this.des(c,x0,y0)],[s[0]/W,s[1]/H,(s[0]+s[2])/W,s[1]/H,(s[0]+s[2])/W,(s[1]+s[3])/H,s[0]/W,(s[1]+s[3])/H],t,1,1);}
  sombraCosa(n,x,y,e,al){const s=this.C.s[n];if(!s)return;const k=e/s[6],W=this.C.w,H=this.C.h,x0=-s[4]*k,x1=(s[2]-s[4])*k,y1=s[5]*k,y0=(s[5]-s[3])*k;const g=(dx,dy)=>this.cl(x+dx*this.cg+dy*.55,y-dx*this.sg+dy*.42,0);this.quad([g(x0,y1),g(x1,y1),g(x1,y0),g(x0,y0)],[s[0]/W,s[1]/H,(s[0]+s[2])/W,s[1]/H,(s[0]+s[2])/W,(s[1]+s[3])/H,s[0]/W,(s[1]+s[3])/H],[.06,.05,.16],al,1,1);}
  disco(x,y,rx,ry,c,al,suave=0,z=0,modo=6){const e=(a,b)=>this.cl(x+a*this.cg+b*this.sg,y-a*this.sg+b*this.cg,z);this.quad([e(-rx,ry),e(rx,ry),e(rx,-ry),e(-rx,-ry)],[-1,1,1,1,1,-1,-1,-1],c,al,modo,suave);}
  punto(x,y,z,r,c,al,suave=.6){const q=this.cl(x,y,z);this.quad([this.des(q,-r,r),this.des(q,r,r),this.des(q,r,-r),this.des(q,-r,-r)],[-1,1,1,1,1,-1,-1,-1],c,al,6,suave);}
  balon(x,y,z,r){const q=this.cl(x,y,z+r);this.quad([this.des(q,-r,r),this.des(q,r,r),this.des(q,r,-r),this.des(q,-r,-r)],[-1,1,1,1,1,-1,-1,-1],[1,1,1],1,4);}
  // tubo 3D orientado a cámara
  tubo(a,b,r,c,rayas=0){const A=this.cl(...a),B=this.cl(...b);if(A[3]<.5||B[3]<.5)return;const ax=A[0]/A[3]/this.Fx,ay=A[1]/A[3]/this.Fy,bx=B[0]/B[3]/this.Fx,by=B[1]/B[3]/this.Fy;let nx=-(by-ay),ny=bx-ax;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;if(nx>0||(nx===0&&ny<0)){nx=-nx;ny=-ny;}const L=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/.62;const o=(p,s)=>[p[0]+nx*r*s*this.Fx,p[1]+ny*r*s*this.Fy,p[2],p[3]];this.quad([o(A,1),o(A,-1),o(B,-1),o(B,1)],[-1,0,1,0,1,L,-1,L],c,1,8,rayas);}
  red(P,U,c,al,rombo=0,g=1){this.quad(P.map(p=>this.cl(...p)),U,c,al,7,rombo,g);}
  empieza(cielo){const gl=this.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.cv.width,this.cv.height);const h=parseInt(cielo.slice(1),16);gl.clearColor((h>>16)/255,(h>>8&255)/255,(h&255)/255,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);this.mira();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);this.n=0;
    if(this.palSucia){gl.bindTexture(gl.TEXTURE_2D,this.tPal);this.opcImg(false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,16,64,gl.RGBA,gl.UNSIGNED_BYTE,this.pal);this.palSucia=false;}}
  pintaSuelo(y1=15.4,x1=34){const P=[this.cl(-x1,y1,0),this.cl(x1,y1,0),this.cl(x1,-17,0),this.cl(-x1,-17,0)],v=y1/34+.5,u=x1/68+.5;this.cabe();const U=[1-u,v,u,v,u,0,1-u,0],W=[-x1,y1,x1,y1,x1,-17,-x1,-17];for(let i=0;i<4;i++)this.v(P[i],U[i*2],U[i*2+1],W[i*2],W[i*2+1],1,1,1,1,0,0,0,0);this.vuelca(true,false);}
  vuelca(suelo,prof=true){const gl=this.gl;if(!this.n)return;const p=suelo?this.pg:this.pr;gl.useProgram(p);gl.depthMask(prof);if(prof)gl.enable(gl.DEPTH_TEST);else gl.disable(gl.DEPTH_TEST);gl.uniform3fv(p.u.uLuz,this.luz);
    if(suelo){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tS);gl.uniform1i(p.u.uSuelo,0);}
    else{const b=(u,t,tx,n)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(t,tx||this.tPal);if(p.u[n])gl.uniform1i(p.u[n],u);};gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.tK);gl.uniform1i(p.u.uK,0);b(1,gl.TEXTURE_2D,this.tPal,'uPal');b(2,gl.TEXTURE_2D,this.tC,'uCosas');b(3,gl.TEXTURE_2D,this.tF,'uFach');b(4,gl.TEXTURE_2D,this.tL,'uLetras');gl.uniformMatrix3fv(p.u.uBola,false,this.bola);gl.activeTexture(gl.TEXTURE0);}
    gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.buf,0,this.n*VERT_F);gl.drawElements(gl.TRIANGLES,this.n/4*6,gl.UNSIGNED_SHORT,0);this.n=0;}
}
// ---------- retratos en 2D para los menús (mismos sprites, coloreados en CPU) ----------
class Retratos{constructor(im0,im1,J){this.im=[im0,im1];this.J=J;this.c=document.createElement('canvas');this.x=this.c.getContext('2d',{willReadFrequently:true});}
  pinta(cv,o){const J=this.J,A=J.anims[o.anim||'idle'],pal=o.pal.map(c=>{const v=parseInt(c.slice(1),16);return[v>>16,v>>8&255,v&255];});const g=cv.getContext('2d');const e=o.esc||1;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';if(!o.sin)g.clearRect(0,0,cv.width,cv.height);
    let bi=A.dirs.indexOf(o.dir||0);if(bi<0)bi=0;const b=(bi*A.n+(o.fr||0)%A.n)*J.hair*6;for(const h of o.pelo?[0,o.pelo]:[0]){const i=b+h*6,f=A.f,w=f[i+2],H=f[i+3];if(w<3)continue;let Y=f[i+1],k=0;if(Y>=J.h){Y-=J.h;k=1;}this.c.width=w;this.c.height=H;this.x.drawImage(this.im[k],f[i],Y,w,H,0,0,w,H);const d=this.x.getImageData(0,0,w,H),D=d.data;
      for(let p=0;p<D.length;p+=4){const s=D[p]/255*1.5,a=D[p+1]>>4,q=D[p+1]&15,m=D[p+2]/255,ca=pal[a],cb=pal[q];const t=clamp((s-.3)/.7,0,1),K=[.8+.2*t,.74+.26*t,1],al=a===q?m:1;for(let j=0;j<3;j++){const c=a===q?ca[j]:ca[j]+(cb[j]-ca[j])*m;D[p+j]=Math.min(255,c*s*K[j]);}D[p+3]=al*255;}this.x.putImageData(d,0,0);g.save();g.translate(o.x===undefined?cv.width/2:o.x,o.y===undefined?cv.height*.9:o.y);if(o.esp)g.scale(-1,1);g.drawImage(this.c,-f[i+4]*e,-f[i+5]*e,w*e,H*e);g.restore();}}}
