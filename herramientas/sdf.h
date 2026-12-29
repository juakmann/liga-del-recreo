// Utilidades de campos de distancia (SDF) para "esculpir" con código.
#pragma once
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstdint>
#include <cstdio>
#include <functional>
#include <string>
using std::vector; using std::min; using std::max;
static const float PI=3.14159265f, D2R=PI/180.f;
struct V{float x,y,z;V(float a=0,float b=0,float c=0):x(a),y(b),z(c){}};
inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}
inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
inline V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};}
inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float len(V a){return sqrtf(dot(a,a));}
inline V norm(V a){float l=len(a);return a*(1.f/(l+1e-9f));}
inline float clampf(float x,float a,float b){return x<a?a:x>b?b:x;}
inline float sstep(float a,float b,float x){float t=clampf((x-a)/(b-a),0,1);return t*t*(3-2*t);}
inline float mixf(float a,float b,float t){return a+(b-a)*t;}
inline V mixv(V a,V b,float t){return a+(b-a)*t;}
struct M{V a,b,c;}; // columnas: adelante, izquierda, arriba
inline V operator*(const M&m,V v){return m.a*v.x+m.b*v.y+m.c*v.z;}
inline V inv(const M&m,V v){return{dot(m.a,v),dot(m.b,v),dot(m.c,v)};}
inline M operator*(const M&m,const M&n){return{m*n.a,m*n.b,m*n.c};}
inline M Rx(float d){float c=cosf(d*D2R),s=sinf(d*D2R);return{{1,0,0},{0,c,s},{0,-s,c}};}
inline M Ry(float d){float c=cosf(d*D2R),s=sinf(d*D2R);return{{c,0,-s},{0,1,0},{s,0,c}};}
inline M Rz(float d){float c=cosf(d*D2R),s=sinf(d*D2R);return{{c,s,0},{-s,c,0},{0,0,1}};}
inline float smin(float a,float b,float k){float h=max(k-fabsf(a-b),0.f)/k;return min(a,b)-h*h*k*.25f;}
inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
inline float sdCap(V p,V a,V b,float r){V pa=p-a,ba=b-a;float h=clampf(dot(pa,ba)/(dot(ba,ba)+1e-9f),0,1);return len(pa-ba*h)-r;}
// cono redondeado
inline float sdCone(V p,V a,V b,float r1,float r2){V ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1/l2;V pa=p-a;float y=dot(pa,ba),z=y-l2;V q=pa*l2-ba*y;float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2;float k=(rr>0?1:rr<0?-1:0)*rr*rr*x2;
 if((z>0?1:-1)*a2*z2>k)return sqrtf(x2+z2)*il2-r2; if((y>0?1:-1)*a2*y2<k)return sqrtf(x2+y2)*il2-r1; return (sqrtf(x2*a2*il2)+y*rr)*il2-r1;}
inline float sdEll(V p,V r){V q{p.x/r.x,p.y/r.y,p.z/r.z};float k0=len(q);V q2{p.x/(r.x*r.x),p.y/(r.y*r.y),p.z/(r.z*r.z)};float k1=len(q2);return k0<1e-4f?-min(r.x,min(r.y,r.z)):k0*(k0-1)/k1;}
inline float sdBox(V p,V b,float r=0){V q{fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r};return len(V(max(q.x,0.f),max(q.y,0.f),max(q.z,0.f)))+min(max(q.x,max(q.y,q.z)),0.f)-r;}
inline float sdCyl(V p,float r,float h,float rd=0){float dx=sqrtf(p.x*p.x+p.y*p.y)-r+rd,dy=fabsf(p.z)-h+rd;return min(max(dx,dy),0.f)+sqrtf(max(dx,0.f)*max(dx,0.f)+max(dy,0.f)*max(dy,0.f))-rd;}
inline float sdTor(V p,float R,float r){float q=sqrtf(p.x*p.x+p.y*p.y)-R;return sqrtf(q*q+p.z*p.z)-r;}
inline float hsh(int x,int y,int z){uint32_t h=x*374761393u+y*668265263u+z*2147483647u*31u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777216.f;}
inline float noise(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float fx=p.x-x,fy=p.y-y,fz=p.z-z;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);
 auto L=[&](int k){return mixf(mixf(hsh(x,y,z+k),hsh(x+1,y,z+k),fx),mixf(hsh(x,y+1,z+k),hsh(x+1,y+1,z+k),fx),fy);};return mixf(L(0),L(1),fz);}
inline float fbm(V p,int o=4){float a=.5,s=0;for(int i=0;i<o;i++){s+=a*noise(p);p=p*2.03f+V(17,31,7);a*=.5;}return s;}
