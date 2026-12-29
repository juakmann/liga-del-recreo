// Generador de sprites de los niños: esqueleto + poses + trazado de rayos sobre SDF -> atlas.
// Uso: kid preview <anim> <dir> <pelo> salida.ppm | kid atlas prefijo
#include "sdf.h"
#include <thread>
#include <atomic>
#include <map>
#include <cstring>
#include <cstdlib>
using namespace std;
// ---------- materiales (la paleta la pone el juego en tiempo real) ----------
enum{BOTH=0,SKIN,HAIR,SHIRT,STRIPE,SLEEVE,BAND,SHORTS,TRIM,SOCKS,SHOES,WHITE,DARK,MOUTH,HAND,ACC};
struct Pose{ float
 air=0,pitch=0,roll=0,yaw=0, sb=0,st=0,sr=0, hp=0,hy=0,hr=0,
 LhF=0,LhA=3,LhT=4,LkF=0,LaF=0, RhF=0,RhA=3,RhT=4,RkF=0,RaF=0,
 LsF=0,LsA=12,LsT=0,LeF=15, RsF=0,RsA=12,RsT=0,ReF=15,
 mouth=0,eyes=1,brow=0, tail=0; };
static const int NP=sizeof(Pose)/4;
Pose lerp(const Pose&a,const Pose&b,float t){Pose r;for(int i=0;i<NP;i++)((float*)&r)[i]=mixf(((float*)&a)[i],((float*)&b)[i],t);return r;}
struct K{float t;Pose p;};
Pose keys(const vector<K>&k,float t){
  if(t<=k[0].t)return k[0].p; for(size_t i=1;i<k.size();i++) if(t<=k[i].t){
    const Pose&a=k[i>1?i-2:0].p,&b=k[i-1].p,&c=k[i].p,&d=k[min(i+1,k.size()-1)].p;
    float u=(t-k[i-1].t)/(k[i].t-k[i-1].t);Pose r;
    for(int j=0;j<NP;j++){float A=((float*)&a)[j],B=((float*)&b)[j],C=((float*)&c)[j],D=((float*)&d)[j];
      float m1=(C-A)*.35f,m2=(D-B)*.35f,u2=u*u,u3=u2*u;((float*)&r)[j]=(2*u3-3*u2+1)*B+(u3-2*u2+u)*m1+(-2*u3+3*u2)*C+(u3-u2)*m2;}
    r.air=max(0.f,r.air);r.eyes=clampf(r.eyes,0,1);r.mouth=max(0.f,r.mouth);return r;}
  return k.back().p;}
// ---------- animaciones ----------
struct Anim{const char*name;int n;float fps;bool loop;vector<int>dirs;function<Pose(float)>f;};
vector<int> D9={0,1,2,3,4,5,6,7,8},D5={0,2,4,6,8},DL={2},DR={6},D0={0};
Pose P(function<void(Pose&)>f){Pose p;f(p);return p;}
float S(float a){return sinf(a*2*PI);} float C(float a){return cosf(a*2*PI);}
Pose runPose(float t,float A,float lean,float kn,float arm,float hop){
  Pose p;auto leg=[&](float ph,float&h,float&k,float&a){float s=S(ph),c=C(ph);h=A*.28f+A*s;
     float sw=max(0.f,cosf((ph-.93f)*2*PI));k=14+kn*powf(sw,1.15f)+12*max(0.f,-s)*(1-sw);a=8*s-22*max(0.f,-S(ph+.06f))+10*sw;};
  leg(t,p.LhF,p.LkF,p.LaF);leg(t+.5f,p.RhF,p.RkF,p.RaF);
  float s=S(t+.02f);p.LsF=-arm*s-4;p.RsF=arm*s-4;p.LeF=88-14*s;p.ReF=88+14*s;p.LsA=p.RsA=16;p.LsT=p.RsT=14;
  p.pitch=lean;p.sb=lean*.45f;p.hp=-lean*1.05f;p.st=-13*S(t);p.yaw=8*S(t);p.hy=5*S(t);p.roll=3*C(t);p.sr=-3*C(t);
  p.air=hop*powf(max(0.f,C(2*(t-.045f))),1.3f);p.LhA=p.RhA=2;p.tail=S(2*t);p.mouth=.15;return p;}
vector<Anim> anims(){
  vector<Anim> v;
  v.push_back({"idle",8,8,true,D9,[](float t){Pose p;float s=S(t);p.LhF=16+2*s;p.RhF=10+2*s;p.LkF=26+4*s;p.RkF=24+4*s;p.LaF=10;p.RaF=12;p.LhA=p.RhA=9;p.LhT=p.RhT=14;
    p.pitch=5;p.sb=6+1.5f*s;p.hp=-14-1.5f*s;p.LsF=8+3*s;p.RsF=6-2*s;p.LsA=p.RsA=26+2*s;p.LeF=52+4*s;p.ReF=54+4*s;p.LsT=p.RsT=20;p.tail=.3f*S(t+.2f);return p;}});
  v.push_back({"run",12,1,true,D9,[](float t){return runPose(t,34,9,78,34,.035);}});
  v.push_back({"sprint",12,1,true,D9,[](float t){Pose p=runPose(t,48,20,104,56,.06);p.mouth=.6;return p;}});
  v.push_back({"pass",7,18,false,D5,[](float t){
    Pose a=P([](Pose&p){p.LhF=14;p.LkF=22;p.LaF=8;p.RhF=-30;p.RkF=58;p.RhT=22;p.pitch=6;p.st=-14;p.LsF=22;p.LsA=38;p.RsF=-26;p.RsA=34;p.LeF=40;p.ReF=40;p.hp=8;});
    Pose b=P([](Pose&p){p.LhF=6;p.LkF=18;p.LaF=12;p.RhF=24;p.RkF=14;p.RhT=62;p.RaF=14;p.pitch=-3;p.sb=8;p.st=10;p.LsF=-18;p.LsA=46;p.RsF=26;p.RsA=36;p.LeF=36;p.ReF=36;p.hp=6;});
    Pose c=P([](Pose&p){p.LhF=2;p.LkF=12;p.LaF=10;p.RhF=48;p.RkF=16;p.RhT=48;p.pitch=-6;p.sb=8;p.st=16;p.LsF=-26;p.LsA=44;p.RsF=30;p.RsA=34;p.LeF=36;p.ReF=36;p.hp=-4;});
    Pose d=P([](Pose&p){p.LhF=10;p.LkF=20;p.LaF=10;p.RhF=18;p.RkF=26;p.LsA=26;p.RsA=26;p.LeF=46;p.ReF=46;p.pitch=4;p.hp=-8;});
    return keys({{0,a},{.3f,b},{.6f,c},{1,d}},t);}});
  v.push_back({"shoot",9,18,false,D5,[](float t){
    Pose a=P([](Pose&p){p.LhF=22;p.LkF=30;p.LaF=8;p.RhF=-38;p.RkF=70;p.pitch=8;p.st=-20;p.LsF=40;p.LsA=52;p.RsF=-44;p.RsA=40;p.LeF=30;p.ReF=44;p.hp=6;p.mouth=.4;p.brow=1;});
    Pose b=P([](Pose&p){p.LhF=18;p.LkF=34;p.LaF=16;p.RhF=-52;p.RkF=112;p.RaF=-34;p.pitch=2;p.sb=-6;p.st=-30;p.LsF=62;p.LsA=70;p.RsF=-58;p.RsA=46;p.LeF=24;p.ReF=30;p.hp=14;p.mouth=.6;p.brow=1;});
    Pose c=P([](Pose&p){p.LhF=4;p.LkF=22;p.LaF=16;p.RhF=26;p.RkF=26;p.RaF=-40;p.pitch=-8;p.sb=12;p.st=6;p.LsF=-10;p.LsA=66;p.RsF=6;p.RsA=52;p.LeF=26;p.ReF=30;p.hp=10;p.mouth=.8;p.brow=1;});
    Pose d=P([](Pose&p){p.air=.05;p.LhF=-4;p.LkF=12;p.LaF=-16;p.RhF=88;p.RkF=6;p.RaF=-34;p.pitch=-20;p.sb=26;p.st=24;p.LsF=-46;p.LsA=52;p.RsF=52;p.RsA=48;p.LeF=30;p.ReF=26;p.hp=-6;p.mouth=.8;p.brow=1;});
    Pose e=P([](Pose&p){p.LhF=6;p.LkF=22;p.LaF=10;p.RhF=62;p.RkF=40;p.pitch=-6;p.sb=14;p.st=12;p.LsF=-26;p.LsA=38;p.RsF=30;p.RsA=38;p.LeF=40;p.ReF=36;p.hp=-8;p.mouth=.3;});
    Pose f=P([](Pose&p){p.LhF=12;p.LkF=22;p.LaF=10;p.RhF=14;p.RkF=26;p.LsA=26;p.RsA=26;p.LeF=46;p.ReF=46;p.pitch=5;p.hp=-10;});
    return keys({{0,a},{.18f,b},{.36f,c},{.55f,d},{.78f,e},{1,f}},t);}});
  v.push_back({"poke",6,16,false,D5,[](float t){
    Pose a=P([](Pose&p){p.LhF=20;p.LkF=44;p.LaF=16;p.RhF=0;p.RkF=30;p.pitch=12;p.LsA=40;p.RsA=40;p.LeF=40;p.ReF=40;p.hp=-6;});
    Pose b=P([](Pose&p){p.LhF=30;p.LkF=76;p.LaF=30;p.RhF=66;p.RkF=8;p.RaF=10;p.RhT=20;p.pitch=2;p.sb=18;p.st=16;p.LsF=-36;p.LsA=58;p.RsF=26;p.RsA=52;p.LeF=30;p.ReF=30;p.hp=-8;p.mouth=.6;p.brow=1;});
    return keys({{0,a},{.4f,b},{.65f,b},{1,a}},t);}});
  v.push_back({"slide",9,14,false,D5,[](float t){
    Pose a=P([](Pose&p){p.LhF=46;p.LkF=60;p.RhF=-10;p.RkF=50;p.pitch=-6;p.LsA=46;p.RsA=46;p.LeF=30;p.ReF=30;p.brow=1;p.mouth=.5;});
    Pose b=P([](Pose&p){p.LhF=58;p.LkF=112;p.LhA=16;p.RhF=74;p.RkF=8;p.RaF=-14;p.pitch=-44;p.roll=12;p.sb=20;p.LsF=-60;p.LsA=42;p.RsF=26;p.RsA=60;p.LeF=20;p.ReF=30;p.hp=26;p.mouth=.8;p.brow=1;});
    Pose c=P([](Pose&p){p.LhF=50;p.LkF=118;p.LhA=26;p.RhF=80;p.RkF=4;p.RaF=-20;p.pitch=-62;p.roll=16;p.sb=26;p.LsF=-70;p.LsA=46;p.RsF=40;p.RsA=66;p.LeF=14;p.ReF=26;p.hp=36;p.mouth=.8;p.brow=1;});
    Pose d=P([](Pose&p){p.LhF=70;p.LkF=110;p.RhF=50;p.RkF=70;p.pitch=-10;p.sb=22;p.LsF=-30;p.LsA=40;p.RsF=20;p.RsA=40;p.LeF=30;p.ReF=40;});
    Pose e=P([](Pose&p){p.LhF=16;p.LkF=30;p.RhF=10;p.RkF=26;p.pitch=8;p.LsA=28;p.RsA=28;p.LeF=46;p.ReF=46;p.hp=-8;});
    return keys({{0,a},{.18f,b},{.36f,c},{.66f,c},{.84f,d},{1,e}},t);}});
  v.push_back({"header",8,16,false,D5,[](float t){
    Pose a=P([](Pose&p){p.LhF=46;p.RhF=40;p.LkF=84;p.RkF=80;p.LaF=36;p.RaF=36;p.pitch=18;p.LsF=-40;p.RsF=-40;p.LsA=p.RsA=24;p.LeF=p.ReF=40;p.hp=-24;});
    Pose b=P([](Pose&p){p.air=.24;p.LhF=-8;p.RhF=4;p.LkF=30;p.RkF=50;p.LaF=-26;p.RaF=-26;p.pitch=-6;p.sb=-18;p.LsF=40;p.RsF=40;p.LsA=p.RsA=56;p.LeF=p.ReF=60;p.hp=-26;p.brow=1;p.mouth=.4;p.tail=-1;});
    Pose c=P([](Pose&p){p.air=.34;p.LhF=22;p.RhF=26;p.LkF=60;p.RkF=66;p.LaF=-26;p.RaF=-26;p.pitch=8;p.sb=28;p.LsF=-34;p.RsF=-34;p.LsA=p.RsA=50;p.LeF=p.ReF=50;p.hp=18;p.eyes=0;p.brow=1;p.mouth=.5;p.tail=1;});
    Pose d=P([](Pose&p){p.LhF=34;p.RhF=30;p.LkF=60;p.RkF=58;p.LaF=26;p.RaF=26;p.pitch=12;p.LsA=p.RsA=36;p.LeF=p.ReF=40;p.hp=-10;});
    Pose e=P([](Pose&p){p.LhF=16;p.LkF=28;p.RhF=10;p.RkF=26;p.pitch=6;p.LsA=28;p.RsA=28;p.LeF=46;p.ReF=46;p.hp=-8;});
    return keys({{0,a},{.3f,b},{.52f,c},{.82f,d},{1,e}},t);}});
  v.push_back({"chilena",10,16,false,D5,[](float t){
    Pose a=P([](Pose&p){p.LhF=40;p.RhF=20;p.LkF=70;p.RkF=60;p.LaF=26;p.RaF=20;p.pitch=-10;p.LsA=p.RsA=50;p.LsF=60;p.RsF=60;p.LeF=p.ReF=30;p.hp=-20;p.brow=1;});
    Pose b=P([](Pose&p){p.air=.35;p.LhF=100;p.LkF=30;p.RhF=10;p.RkF=80;p.pitch=-62;p.sb=10;p.LsF=20;p.RsF=20;p.LsA=p.RsA=70;p.LeF=p.ReF=20;p.hp=16;p.brow=1;p.mouth=.8;});
    Pose c=P([](Pose&p){p.air=.55;p.LhF=30;p.LkF=70;p.RhF=104;p.RkF=4;p.RaF=-24;p.pitch=-104;p.sb=18;p.LsF=-20;p.RsF=-20;p.LsA=p.RsA=74;p.LeF=p.ReF=16;p.hp=30;p.brow=1;p.mouth=1;p.tail=1;});
    Pose d=P([](Pose&p){p.air=.08;p.LhF=50;p.LkF=60;p.RhF=76;p.RkF=40;p.pitch=-92;p.sb=26;p.LsF=-30;p.RsF=-30;p.LsA=p.RsA=60;p.LeF=p.ReF=30;p.hp=36;p.eyes=0;p.mouth=.6;});
    Pose e=P([](Pose&p){p.LhF=60;p.LkF=90;p.RhF=70;p.RkF=80;p.pitch=-70;p.sb=30;p.LsF=-50;p.RsF=-40;p.LsA=p.RsA=40;p.LeF=p.ReF=30;p.hp=30;});
    Pose f=P([](Pose&p){p.LhF=60;p.LkF=100;p.RhF=50;p.RkF=90;p.LaF=20;p.RaF=20;p.pitch=10;p.sb=16;p.LsA=p.RsA=36;p.LeF=p.ReF=40;});
    return keys({{0,a},{.2f,b},{.38f,c},{.58f,d},{.78f,e},{1,f}},t);}});
  v.push_back({"fall",12,13,false,D5,[](float t){
    Pose a=P([](Pose&p){p.LhF=30;p.RhF=-30;p.LkF=20;p.RkF=50;p.pitch=26;p.LsF=70;p.RsF=50;p.LsA=p.RsA=40;p.LeF=p.ReF=20;p.hp=-20;p.mouth=.8;p.brow=-1;});
    Pose b=P([](Pose&p){p.air=.10;p.LhF=-10;p.RhF=-26;p.LkF=40;p.RkF=60;p.pitch=64;p.LsF=130;p.RsF=120;p.LsA=p.RsA=26;p.LeF=p.ReF=20;p.hp=-30;p.mouth=1;p.brow=-1;p.tail=1;});
    Pose c=P([](Pose&p){p.LhF=-6;p.RhF=-4;p.LkF=20;p.RkF=36;p.LaF=-50;p.RaF=-50;p.pitch=90;p.LsF=150;p.RsF=140;p.LsA=p.RsA=34;p.LeF=30;p.ReF=36;p.hp=-24;p.eyes=0;p.mouth=.5;p.brow=-1;});
    Pose d=P([](Pose&p){p.LhF=60;p.RhF=20;p.LkF=90;p.RkF=60;p.LaF=-20;p.RaF=-20;p.pitch=62;p.LsF=70;p.RsF=60;p.LsA=p.RsA=20;p.LeF=p.ReF=10;p.hp=-20;p.brow=-1;});
    Pose e=P([](Pose&p){p.LhF=60;p.RhF=10;p.LkF=80;p.RkF=80;p.LaF=20;p.pitch=26;p.LsF=36;p.RsF=20;p.LsA=p.RsA=26;p.LeF=p.ReF=40;p.hp=-6;p.brow=-1;});
    Pose f=P([](Pose&p){p.LhF=16;p.LkF=28;p.RhF=10;p.RkF=26;p.pitch=8;p.LsA=28;p.RsA=28;p.LeF=46;p.ReF=46;p.hp=-6;p.brow=-1;});
    return keys({{0,a},{.14f,b},{.3f,c},{.58f,c},{.74f,d},{.88f,e},{1,f}},t);}});
  v.push_back({"cheer",8,13,true,D5,[](float t){float j=max(0.f,S(t));Pose p;p.air=.3f*j;float cr=max(0.f,-S(t));p.LhF=8+44*cr-4*j;p.RhF=6+42*cr+18*j;p.LkF=18+66*cr+22*j;p.RkF=18+66*cr+62*j;p.LaF=p.RaF=30*cr-26*j;
    p.LsF=p.RsF=168;p.LsA=p.RsA=26-6*j;p.LeF=26+30*cr;p.ReF=26+30*cr;p.pitch=6*cr-4*j;p.hp=-16;p.mouth=1;p.tail=j-cr;return p;}});
  v.push_back({"plane",10,1,true,D5,[](float t){Pose p=runPose(t,40,12,86,0,.05);p.LsF=p.RsF=0;p.LsA=86+14*S(t);p.RsA=86-14*S(t);p.LeF=p.ReF=6;p.LsT=p.RsT=0;p.sr=9*S(t);p.st=0;p.hp=-18;p.mouth=1;return p;}});
  v.push_back({"sad",6,6,true,D5,[](float t){Pose p;float s=S(t);p.LhF=8;p.RhF=6;p.LkF=14;p.RkF=12;p.LaF=6;p.RaF=6;p.pitch=6;p.sb=14+2*s;p.hp=26+3*s;p.LsF=p.RsF=128;p.LsA=p.RsA=34;p.LeF=p.ReF=128;p.LsT=p.RsT=-30;p.eyes=0;p.brow=-1;p.mouth=.3;return p;}});
  v.push_back({"throwin",7,14,false,D5,[](float t){
    Pose a=P([](Pose&p){p.LhF=8;p.RhF=6;p.LkF=14;p.RkF=14;p.LaF=p.RaF=6;p.LsF=p.RsF=150;p.LsA=p.RsA=10;p.LsT=p.RsT=34;p.LeF=p.ReF=50;p.hp=-6;});
    Pose b=P([](Pose&p){p.LhF=12;p.RhF=8;p.LkF=34;p.RkF=30;p.LaF=p.RaF=16;p.pitch=-10;p.sb=-14;p.LsF=p.RsF=166;p.LsA=p.RsA=12;p.LsT=p.RsT=34;p.LeF=p.ReF=86;p.hp=0;p.mouth=.4;p.brow=1;});
    Pose c=P([](Pose&p){p.LhF=20;p.RhF=-16;p.LkF=18;p.RkF=30;p.LaF=2;p.RaF=-20;p.pitch=12;p.sb=22;p.LsF=p.RsF=112;p.LsA=p.RsA=12;p.LsT=p.RsT=10;p.LeF=p.ReF=10;p.hp=-20;p.mouth=.7;p.brow=1;});
    return keys({{0,a},{.4f,b},{.7f,c},{1,c}},t);}});
  v.push_back({"gkthrow",8,16,false,D5,[](float t){
    Pose a=P([](Pose&p){p.LhF=20;p.RhF=-14;p.LkF=16;p.RkF=40;p.pitch=-8;p.st=-40;p.LsF=70;p.LsA=20;p.LeF=10;p.RsF=-60;p.RsA=60;p.ReF=30;p.hy=30;p.brow=1;});
    Pose b=P([](Pose&p){p.LhF=30;p.RhF=-20;p.LkF=14;p.RkF=40;p.pitch=-4;p.st=0;p.LsF=40;p.LsA=40;p.LeF=30;p.RsF=170;p.RsA=20;p.ReF=30;p.mouth=.6;p.brow=1;});
    Pose c=P([](Pose&p){p.LhF=34;p.RhF=-34;p.LkF=36;p.RkF=30;p.RaF=-20;p.pitch=22;p.st=36;p.sb=16;p.LsF=-20;p.LsA=30;p.LeF=50;p.RsF=64;p.RsA=-6;p.ReF=10;p.hy=-20;p.hp=-20;p.mouth=.6;p.brow=1;});
    Pose d=P([](Pose&p){p.LhF=16;p.LkF=28;p.RhF=10;p.RkF=26;p.pitch=8;p.LsA=28;p.RsA=28;p.LeF=46;p.ReF=46;p.hp=-10;});
    return keys({{0,a},{.3f,a},{.5f,b},{.7f,c},{1,d}},t);}});
  v.push_back({"gkhold",4,6,true,D5,[](float t){Pose p;float s=S(t);p.LhF=12;p.RhF=8;p.LkF=22+3*s;p.RkF=20+3*s;p.LaF=p.RaF=9;p.pitch=4;p.hp=-8;p.LhA=p.RhA=7;p.LsF=p.RsF=22+2*s;p.LsA=p.RsA=22;p.LsT=p.RsT=46;p.LeF=p.ReF=96;return p;}});
  v.push_back({"gkready",6,9,true,D5,[](float t){Pose p;float s=S(t);p.LhF=40+5*s;p.RhF=40+5*s;p.LkF=66+7*s;p.RkF=66+7*s;p.LaF=p.RaF=26;p.LhA=p.RhA=18;p.LhT=p.RhT=24;p.pitch=16;p.sb=12;p.hp=-32;p.LsF=p.RsF=34;p.LsA=p.RsA=50;p.LeF=p.ReF=40+6*s;p.brow=1;return p;}});
  v.push_back({"gkcatch",6,16,false,D5,[](float t){
    Pose a=P([](Pose&p){p.LhF=30;p.RhF=30;p.LkF=50;p.RkF=50;p.LaF=p.RaF=20;p.pitch=14;p.LsF=p.RsF=70;p.LsA=p.RsA=20;p.LeF=p.ReF=20;p.LsT=p.RsT=20;p.hp=-14;p.brow=1;});
    Pose b=P([](Pose&p){p.LhF=36;p.RhF=36;p.LkF=64;p.RkF=64;p.LaF=p.RaF=26;p.pitch=18;p.sb=24;p.LsF=p.RsF=40;p.LsA=p.RsA=16;p.LeF=p.ReF=92;p.LsT=p.RsT=46;p.hp=8;p.eyes=0;p.brow=1;});
    Pose c=P([](Pose&p){p.LhF=12;p.RhF=8;p.LkF=22;p.RkF=20;p.LaF=p.RaF=9;p.pitch=4;p.hp=-8;p.LhA=p.RhA=7;p.LsF=p.RsF=22;p.LsA=p.RsA=22;p.LsT=p.RsT=46;p.LeF=p.ReF=96;});
    return keys({{0,a},{.45f,b},{1,c}},t);}});
  // estiradas: s=+1 hacia su izquierda, -1 hacia su derecha
  auto dive=[](float s,float hi){return [s,hi](float t){
    auto side=[&](Pose p){ if(s<0){swap(p.LhF,p.RhF);swap(p.LhA,p.RhA);swap(p.LkF,p.RkF);swap(p.LaF,p.RaF);swap(p.LsF,p.RsF);swap(p.LsA,p.RsA);swap(p.LeF,p.ReF);swap(p.LsT,p.RsT);p.roll*=-1;p.sr*=-1;p.hr*=-1;} return p;};
    Pose a=side(P([](Pose&p){p.LhF=56;p.RhF=30;p.LkF=90;p.RkF=50;p.LhA=20;p.RhA=16;p.LaF=p.RaF=26;p.roll=-22;p.pitch=12;p.LsF=60;p.RsF=60;p.LsA=40;p.RsA=30;p.LeF=p.ReF=30;p.hp=-14;p.brow=1;}));
    Pose b=side(P([hi](Pose&p){p.air=.22f*hi+.04f;p.LhF=10;p.RhF=26;p.LkF=20;p.RkF=70;p.RhA=20;p.LaF=p.RaF=-26;p.roll=-58-10*(1-hi);p.sr=-10;p.LsF=165;p.RsF=150;p.LsA=10;p.RsA=-4;p.LeF=8;p.ReF=16;p.hp=-14;p.mouth=.8;p.brow=1;p.tail=1;}));
    Pose c=side(P([hi](Pose&p){p.air=.42f*hi+.02f;p.LhF=-8;p.RhF=20;p.LkF=20;p.RkF=56;p.RhA=26;p.LaF=p.RaF=-30;p.roll=-84;p.sr=-10;p.LsF=172;p.RsF=164;p.LsA=4;p.RsA=-6;p.LeF=2;p.ReF=6;p.hp=-14;p.mouth=.9;p.brow=1;p.tail=1;}));
    Pose d=side(P([](Pose&p){p.LhF=16;p.RhF=40;p.LkF=30;p.RkF=66;p.RhA=16;p.LaF=p.RaF=-20;p.roll=-90;p.LsF=150;p.RsF=130;p.LsA=6;p.RsA=0;p.LeF=30;p.ReF=36;p.hp=6;p.eyes=0;p.mouth=.4;}));
    Pose e=side(P([](Pose&p){p.LhF=66;p.RhF=50;p.LkF=110;p.RkF=70;p.LaF=10;p.RaF=20;p.roll=-34;p.pitch=20;p.LsF=40;p.RsF=60;p.LsA=40;p.RsA=20;p.LeF=20;p.ReF=30;}));
    Pose f=side(P([](Pose&p){p.LhF=30;p.RhF=26;p.LkF=50;p.RkF=46;p.LaF=p.RaF=20;p.LhA=p.RhA=14;p.pitch=12;p.LsF=p.RsF=30;p.LsA=p.RsA=40;p.LeF=p.ReF=40;p.hp=-16;}));
    return keys({{0,a},{.16f,b},{.34f,c},{.52f,d},{.7f,d},{.86f,e},{1,f}},t);};};
  v.push_back({"diveLH",10,14,false,DL,dive(1,1)});v.push_back({"diveRH",10,14,false,DR,dive(-1,1)});
  v.push_back({"diveLL",10,14,false,DL,dive(1,0)});v.push_back({"diveRL",10,14,false,DR,dive(-1,0)});
  v.push_back({"wall",4,6,true,D5,[](float t){Pose p;float s=S(t);p.LhF=8;p.RhF=8;p.LkF=14+3*s;p.RkF=14+3*s;p.LaF=p.RaF=6;p.pitch=4;p.sb=6;p.hp=-6+2*s;p.LsF=p.RsF=26;p.LsA=p.RsA=2;p.LsT=p.RsT=62;p.LeF=p.ReF=26;p.eyes=t<.3f?0:1;p.brow=-1;p.mouth=.2;return p;}});
  v.push_back({"clap",6,9,true,D0,[](float t){Pose p;float s=.5f+.5f*S(t);p.LhF=6;p.RhF=6;p.LkF=12+6*s;p.RkF=12+6*s;p.LaF=p.RaF=4;p.LsF=p.RsF=70;p.LsA=p.RsA=8+26*s;p.LsT=p.RsT=20;p.LeF=p.ReF=60;p.hp=-6;p.sr=4*S(t);p.mouth=.8;return p;}});
  return v;}
// ---------- esqueleto ----------
struct Rig{ M pel,ch,hd; V pp,cp,hc; struct Leg{V h,k,a;M t,s,f;}l[2]; struct Arm{V s,e,w,h,cut;M u,f;}a[2]; Pose p; int hair; V tail[4]; };
Rig rig(const Pose&p,float yaw,int hair){
  Rig r;r.p=p;r.hair=hair;r.pel=Rz(yaw+p.yaw)*Rx(p.roll)*Ry(p.pitch);r.pp={0,0,0};
  r.ch=r.pel*Rz(p.st)*Rx(p.sr)*Ry(p.sb);r.cp=r.pp+r.pel*V(0,0,.045);
  r.hd=r.ch*Rz(p.hy)*Rx(p.hr)*Ry(p.hp);r.hc=r.cp+r.ch*V(.004,0,.235)+r.hd*V(.012,0,.195);
  for(int i=0;i<2;i++){float sg=i?-1:1;auto&L=r.l[i];const float*q=i?&p.RhF:&p.LhF;
    L.h=r.pp+r.pel*V(0,sg*.062f,-.02);L.t=r.pel*Ry(-q[0])*Rx(sg*q[1])*Rz(sg*q[2]);L.k=L.h+L.t*V(0,0,-.205);L.s=L.t*Ry(q[3]);L.a=L.k+L.s*V(0,0,-.2);L.f=L.s*Ry(-q[4]);
    auto&A=r.a[i];const float*w=i?&p.RsF:&p.LsF;A.s=r.cp+r.ch*V(-.002,sg*.128f,.188);A.u=r.ch*Ry(-w[0])*Rx(sg*w[1])*Rz(-sg*w[2]);A.e=A.s+A.u*V(0,0,-.155);A.f=A.u*Ry(-w[3]);A.w=A.e+A.f*V(0,0,-.135);A.h=A.w+A.f*V(0,0,-.035);A.cut=A.s+A.u*V(0,0,-.098);}
  float lo=1e9;auto g=[&](V v,float rad){lo=min(lo,v.z-rad);};
  for(auto&L:r.l){g(L.a+L.f*V(-.035,0,-.014),.045);g(L.a+L.f*V(.09,0,-.016),.043);g(L.k,.052);g(L.h,.09);}
  for(auto&A:r.a){g(A.h,.04);g(A.e,.04);}g(r.hc,.18);g(r.pp+r.pel*V(0,0,-.02),.1);g(r.cp+r.ch*V(0,0,.12),.115);
  V up(0,0,p.air-lo);r.pp=r.pp+up;r.cp=r.cp+up;r.hc=r.hc+up;for(auto&L:r.l){L.h=L.h+up;L.k=L.k+up;L.a=L.a+up;}for(auto&A:r.a){A.s=A.s+up;A.e=A.e+up;A.w=A.w+up;A.h=A.h+up;A.cut=A.cut+up;}
  return r;}
struct Hit{int a,b;float m;};
static inline float hairD(const Rig&r,V h,int&mat){ // h en ejes de la cabeza
  mat=HAIR;float d=1e9;int H=r.hair;if(!H)return d;
  V face=h-V(.15,0,-.075);float fc=sdEll(face,{.125,.143,.135});
  auto cap=[&](float t,float bottom,float fringe){float s=sdEll(h-V(-.012,0,.012),{.178f+t,.178f+t,.190f+t});
     s=smax(s,-(h.z-bottom)*1.f,.03f);V f2=h-V(.16,0,-.075f+fringe*0);float c=sdEll(f2,{.13,.15,.10f+fringe});return smax(s,-c,.02f);};
  if(H==1){ // de punta
    d=cap(.010,-.05,.145);static const float sp[13][2]={{0,0},{38,0},{38,60},{38,120},{38,180},{38,240},{38,300},{66,30},{66,90},{66,150},{66,210},{66,270},{66,330}};
    for(auto&s:sp){float a=s[0]*D2R,b=s[1]*D2R;V dir(sinf(a)*cosf(b),sinf(a)*sinf(b),cosf(a));V tip=dir*.262f+V(.030,0,.022);if(s[0]>60&&dir.x>.2f)tip=tip+V(.0,0,.045);d=smin(d,sdCone(h,dir*.135f+V(-.01,0,.02),tip,.068,.007),.022);}
  }else if(H==2){ // tazón
    float wav=.004f*sinf(atan2f(h.y,h.x)*22);d=cap(.026f+wav,-.085,.118);
  }else if(H==3){ // rizos afro
    V q=h-V(-.03,0,.055);float b=sdEll(q,{.222,.236,.218});float bump=sinf(h.x*62+1)*sinf(h.y*62)*sinf(h.z*62+2);b-=.012f*bump;b=smax(b,-(h.z+.12f),.05);d=smax(b,-sdEll(h-V(.19,0,-.07),{.15,.148,.165}),.03)*.8f;
  }else if(H==4){ // coleta
    d=cap(.012,-.075,.150);float sw=r.p.tail;V a(-.165,0,.075),b(-.245,.010f*sw,.045f+.03f*sw),c(-.275,.020f*sw,-.045f+.075f*fabsf(sw)),e(-.262,.03f*sw,-.135f+.10f*fabsf(sw));
    d=smin(d,sdCone(h,b,c,.052,.050),.02);d=smin(d,sdCone(h,c,e,.050,.014),.03);d=smin(d,sdCap(h,a,b,.03),.02);
    float fl=sdEll(h-V(.105,.05,.150),{.085,.10,.045});d=smin(d,fl,.03);
    float t=len(h-V(-.200,0,.066))-.036f;if(t<d){d=t;mat=ACC;}
  }else if(H==5){ // dos coletas
    d=cap(.014,-.07,.135);float sw=r.p.tail;V m(h.x,fabsf(h.y),h.z);d=smin(d,sdCone(m,{-.05f,.235f,.055f+.02f*sw},{-.07f,.275f,-.055f+.05f*fabsf(sw)},.058,.022),.02);
    float part=.006f-fabsf(h.y)*1.f;if(h.z>.1f)d=smax(d,part-.0f-.004f,.012);
    float t=len(m-V(-.035,.188,.06))-.034f;if(t<d){d=t;mat=ACC;}
  }else if(H==6){ // melena con cinta
    float s=cap(.026,-.2,.142);V q=h-V(-.055,0,-.09);float back=sdEll(q,{.145,.19,.17});back=smax(back,-sdEll(h-V(.17,0,-.09),{.19,.158,.2}),.03);back=smax(back,-(h.z+.215f+.012f*sinf(h.y*70)),.02);d=smin(s,back,.03);
    d-=.004f*sinf(atan2f(h.y,h.x-.02f)*16);
    float tz=h.z-.088f+.25f*(h.x*-.25f);float band=fabsf(tz)-.019f;float sh=sdEll(h-V(-.012,0,.012),{.209,.209,.221});float t=smax(sh,band,.006);if(t<d){d=t;mat=ACC;}
  }
  return d*.92f;}
float mapK(const Rig&r,V p,int*mt=nullptr,V*loc=nullptr){
  float d=1e9;int m=-1;V lc;auto put=[&](float x,int id){if(x<d){d=x;m=id;}};
  // cabeza
  float hb=len(p-r.hc)-(r.hair==4||r.hair==5?.36f:.31f);
  if(hb<.05f){V h=inv(r.hd,p-r.hc);float k=sdEll(h,{.168,.170,.182});k=smin(k,len(h-V(.028,0,-.072))-.128f,.07);
    V e(h.x+.005f,fabsf(h.y)-.170f,h.z+.012f);k=smin(k,sdEll(e,{.026,.020,.038}),.018);k=smin(k,len(h-V(.180,0,-.040))-.017f,.020);
    if(k<d){d=k;m=100;lc=h;}
    int hm;float q=hairD(r,h,hm);if(q<d){d=q;m=hm;lc=h;}
  }else d=hb;
  // tronco
  float tb=len(p-(r.cp+r.ch*V(0,0,.09)))-.30f;
  if(tb<d){if(tb>.06f)d=tb;else{
    put(sdCap(p,r.cp+r.ch*V(0,0,.17),r.hc+r.hd*V(-.02,0,-.12),.05),SKIN);
    V q=inv(r.ch,p-r.cp);V qs(q.x,q.y/1.22f,q.z);float t=sdCone(qs,{.004f,0,.0f},{0,0,.150f},.102f,.096f);
    t=smin(t,sdCap(q,{-.004,-.088,.178},{-.004,.088,.178},.056),.05);
    V b=inv(r.pel,p-r.pp);V bs(b.x,b.y/1.2f,b.z);float bl=sdCone(bs,{0,0,.05f},{0,0,-.05f},.104f,.121f);bl=smax(bl,-(b.z+.052f),.012);t=smin(t,bl,.04);
    float sl=1e9;for(auto&A:r.a){float s=sdCone(p,A.s,A.cut,.056,.064);V dn=A.u*V(0,0,-1);s=smax(s,dot(p-A.cut,dn),.010);sl=min(sl,s);}
    float u=smin(t,sl,.030);if(u<d){d=u;lc=q;bool bot=bl<t+.02f&&b.z<.03f;
      if(sl<t-.004f){m=SLEEVE;for(auto&A:r.a){V dn=A.u*V(0,0,-1);if(dot(p-A.cut,dn)>-.017f&&len(p-A.cut)<.09f)m=TRIM;}}
      else{ float yy=bot?b.y:q.y,zz=q.z;bool st=cosf(yy*2*PI/.098f)>.05f;bool bd=zz>.045f&&zz<.125f;m=st&&bd?BOTH:st?STRIPE:bd?BAND:SHIRT;
        V nk=q-V(0,0,.235);if(sqrtf(nk.x*nk.x+nk.y*nk.y)<.074f&&q.z>.17f)m=TRIM;}}
  }}
  // brazos
  for(auto&A:r.a){float b=len(p-A.e)-.24f;if(b>d)continue;put(sdCone(p,A.s,A.e,.037,.034),SKIN);put(sdCone(p,A.e,A.w,.035,.027),SKIN);
    V h=inv(A.f,p-A.h);float sg=&A==&r.a[0]?1:-1;float hd=sdEll(h,{.034,.026,.043});hd=smin(hd,sdCap(h,{.012,-sg*.006f,.012},{.040,-sg*.012f,-.008},.013),.012);put(hd,HAND);}
  // pantalón y piernas
  float lb=len(p-r.pp)-.60f;
  if(lb<d){V b=inv(r.pel,p-r.pp);float s=sdEll(b-V(0,0,-.012),{.108,.128,.085});float ls=1e9;int li=0;
    for(int i=0;i<2;i++){auto&L=r.l[i];V e=L.h+L.t*V(0,0,-.135);float c=sdCone(p,L.h,e,.080,.088);c=smax(c,dot(p-e,L.t*V(0,0,-1)),.010);if(c<ls){ls=c;li=i;}}
    s=smin(s,ls,.03);if(s<d){d=s;m=SHORTS;auto&L=r.l[li];V q=inv(L.t,p-L.h);float o=li?-q.y:q.y;V e=L.h+L.t*V(0,0,-.135);if((o>.055f&&fabsf(q.x)<.020f)||(dot(p-e,L.t*V(0,0,-1))>-.016f&&ls<.02f))m=TRIM;}
    for(auto&L:r.l){float c=len(p-L.k)-.33f;if(c>d)continue;put(sdCone(p,L.h,L.k,.060,.046),SKIN);
      V sh=L.a-L.k;float calf=sdCone(p,L.k,L.a,.046,.036);calf=smin(calf,len(p-(L.k+sh*.35f+L.s*V(-.012,0,0)))-.043f,.03);put(calf,SKIN);
      V so=L.k+sh*.42f;float sk=sdCone(p,so,L.a,.049,.041);sk=smax(sk,dot(p-so,sh)*(-1/len(sh)),.008);sk=min(sk,sdCap(p,so+sh*.03f,so+sh*.10f,.0515f)+max(0.f,-dot(p-so,sh)));if(sk<d){d=sk;float q=dot(p-so,sh)/len(sh);m=q<.026f?TRIM:SOCKS;}
      V f=inv(L.f,p-L.a);float ft=sdCone(V(f.x,f.y*1.06f,f.z),{-.030,0,-.012},{.078,0,-.016},.047,.046);ft=smin(ft,sdCap(f,{0,0,.012},{0,0,.02},.042),.02);ft=smax(ft,-(f.z+.057f),.010);
      if(ft<d){d=ft;m=f.z<-.036f?WHITE:SHOES;if(f.z>-.03f&&f.x>.018f&&f.x<.062f&&fabsf(f.y)<.022f&&fmodf(f.x+1,.018f)<.009f)m=WHITE;if(f.x>.092f&&f.z<-.012f)m=WHITE;}}
  }
  if(mt)*mt=m;if(loc)*loc=lc;return d;}
Hit paint(const Rig&r,int m,V h){
  if(m!=100)return{m,m,0};
  float y=fabsf(h.y),z=h.z;Hit s{SKIN,SKIN,0};
  // pelo rapado de base
  if(!r.hair){float lim=h.x>.02f?.098f-.25f*max(0.f,y-.11f):.098f-(.02f-h.x)*1.6f;lim=max(lim,-.09f);float ear=len(V(h.x+.005f,y-.17f,z+.012f));if(z>lim&&ear>.045f)return{HAIR,SKIN,.10f+.25f*(1-sstep(0,.03,z-lim))};}
  if(h.x<.03f)return s;
  float u=y-.066f,v=z+.010f;float bt=r.p.brow;
  float bl=v-.072f-(bt>0?.42f*u*bt:.38f*u*bt)+(bt>0?.012f*bt:0)+u*u*6;if(fabsf(bl)<.0085f&&fabsf(u)<.036f)return{HAIR,DARK,.45f};
  if(r.p.eyes<.45f){float c=v-.006f+u*u*18-.012f;if(fabsf(c)<.0065f&&fabsf(u)<.034f)return{DARK,DARK,0};}
  else{float e=(u/.0335f)*(u/.0335f)+(v/.050f)*(v/.050f);
    if(e<1){float pu=u+.005f,pv=v+.004f;float hx=h.y*(h.y>0?1:1);float gl=len(V(h.y-(h.y>0?.066f:-.066f)-.007f*-1.f,v-.018f,0));(void)hx;if(gl<.0105f)return{WHITE,WHITE,0};
      if((pu/.0225f)*(pu/.0225f)+(pv/.037f)*(pv/.037f)<1)return{DARK,DARK,0};return{WHITE,WHITE,0};}
    if(e<1.42f&&v>.004f)return{DARK,DARK,0};}
  float mo=r.p.mouth,mz=z+.108f;
  if(mo>.3f){float hh=.016f+.026f*mo,w=.030f+.018f*mo;float q=(h.y/w)*(h.y/w)+((mz)/hh)*((mz)/hh);if(q<1&&mz<.006f){if(mz>-.007f)return{WHITE,WHITE,0};return{MOUTH,MOUTH,0};}if(q<1.35f&&mz<.012f)return{DARK,SKIN,.35f};}
  else{float c=mz-h.y*h.y*9*(bt<0?-1:1)+.006f;if(fabsf(c)<.0058f&&y<.040f)return{DARK,SKIN,.25f};}
  float b=len(V((y-.116f),(z+.066f),0));if(b<.034f)return{SKIN,MOUTH,.34f*(1-sstep(.016,.034,b))};
  return s;}
// ---------- render ----------
static const int SS=3; float PPU=92;
struct Img{int w=0,h=0,ox=0,oy=0;vector<uint8_t>d;}; // rgb; ox,oy = ancla (suelo) relativa a la esquina
struct Sub{float t;uint8_t a,b;float m,s;};
static const int CW=248,CH=250,AX=124,AY=184; // celda de trabajo
const float EL=30*D2R;const V VD(0,cosf(EL),-sinf(EL)),VU(0,sinf(EL),cosf(EL)),VR(1,0,0);const V SUN=norm({-.50,-.62,.86}),RIM=norm({.7,.55,.35});
V nrm(const Rig&r,V p){const float e=.0022f;V a(1,-1,-1),b(-1,-1,1),c(-1,1,-1),d(1,1,1);return norm(a*mapK(r,p+a*e)+b*mapK(r,p+b*e)+c*mapK(r,p+c*e)+d*mapK(r,p+d*e));}
void trace(const Rig&r,vector<Sub>&buf,int x0,int y0,int x1,int y1){
  int W=CW*SS;float s=1/(PPU*SS);
  for(int y=y0;y<y1;y++)for(int x=x0;x<x1;x++){Sub&o=buf[y*W+x];o.t=1e9;o.a=o.b=0;o.m=0;o.s=0;
    V ro=VR*((x+.5f-AX*SS)*s)+VU*((AY*SS-y-.5f)*s)-VD*2.f;float t=.6f;int m;V l;bool hit=false;
    for(int i=0;i<90&&t<3.6f;i++){float d=mapK(r,ro+VD*t);if(d<.0012f){hit=true;break;}t+=d*.88f;}
    if(!hit)continue;V p=ro+VD*t;mapK(r,p,&m,&l);if(m<0)continue;V n=nrm(r,p);Hit h=paint(r,m,l);
    float sh=1,tt=.02f;for(int i=0;i<22&&tt<.9f;i++){float d=mapK(r,p+n*.006f+SUN*tt);sh=min(sh,9*d/tt);if(sh<.02f)break;tt+=clampf(d,.012,.09);}sh=clampf(sh,0,1);
    float ao=0,w=1;for(int i=1;i<=4;i++){float q=.028f*i;ao+=(q-mapK(r,p+n*q))*w;w*=.72f;}ao=clampf(1-ao*4.2f,0,1);
    float nl=dot(n,SUN);float df=sstep(-.12f,.50f,nl)*mixf(.18f,1,sh);float fr=powf(1-max(0.f,-dot(n,VD)),2.6f);
    float v=.50f+.56f*df+.10f*n.z;v*=mixf(.66f,1,ao);v+=fr*max(0.f,dot(n,RIM))*.42f*ao;
    V hv=norm(SUN-VD);float sp=powf(max(0.f,dot(n,hv)),h.a==HAIR?22.f:h.a==SHOES?30.f:14.f);v+=sp*(h.a==HAIR?.30f:h.a==SHOES?.30f:h.a==SKIN||h.a==HAND?.10f:.04f)*sh;
    if(m==100&&(h.a==WHITE||h.a==DARK))v=max(v,.92f);
    o.t=t;o.a=h.a;o.b=h.b;o.m=h.m;o.s=v;}}
Img resolve(const vector<Sub>&src){ // contorno + reducción
  int W=CW*SS,H=CH*SS;vector<Sub> b=src;const int R=4;
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){const Sub&c=src[y*W+x];float best=1e9;const Sub*bs=nullptr;
    for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){int q=i*i+j*j;if(q>R*R||!q)continue;int X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const Sub&n=src[Y*W+X];if(n.t>1e8)continue;
      bool ok=c.t>1e8?true:(q<=7&&n.t<c.t-.050f);if(ok&&q<best){best=q;bs=&n;}}
    if(bs){Sub&o=b[y*W+x];o.t=1;o.a=o.b=(bs->a==WHITE||bs->a==DARK)?DARK:bs->a;o.m=0;o.s=c.t>1e8?.21f:.33f;if(o.a==DARK)o.s=.6f;}}
  Img im;im.w=CW;im.h=CH;im.d.assign(CW*CH*3,0);
  for(int y=0;y<CH;y++)for(int x=0;x<CW;x++){float w[16]={0},s=0,c=0;for(int j=0;j<SS;j++)for(int i=0;i<SS;i++){const Sub&q=b[(y*SS+j)*W+x*SS+i];if(q.t>1e8)continue;c++;s+=q.s;w[q.a]+=1-q.m;w[q.b]+=q.m;}
    if(c==0)continue;s/=c;int A=0,B=-1;for(int i=1;i<16;i++)if(w[i]>w[A])A=i;for(int i=0;i<16;i++)if(i!=A&&w[i]>0&&(B<0||w[i]>w[B]))B=i;
    uint8_t*o=&im.d[(y*CW+x)*3];o[0]=(uint8_t)clampf(s/1.5f*255+.5f,1,255);float cov=c/(SS*SS);
    if(cov<.999f||B<0||w[B]/(w[A]+w[B])<.04f){o[1]=A*16+A;o[2]=(uint8_t)(cov*255+.5f);}
    else{o[1]=A*16+B;o[2]=(uint8_t)(w[B]/(w[A]+w[B])*255+.5f);}}
  return im;}
bool empty(const uint8_t*p){return (p[1]>>4)==(p[1]&15)&&p[2]==0;}
Img trim(const Img&a,const Img*base){ // si base!=null sólo lo que cambia
  int x0=1e9,y0=1e9,x1=-1,y1=-1;vector<uint8_t> keep(a.w*a.h);
  for(int y=0;y<a.h;y++)for(int x=0;x<a.w;x++){int i=(y*a.w+x)*3;bool k=!empty(&a.d[i]);if(k&&base){const uint8_t*p=&a.d[i],*q=&base->d[i];k=p[1]!=q[1]||abs(p[0]-q[0])>14||abs(p[2]-q[2])>30;}
    if(k){keep[y*a.w+x]=1;x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);}}
  Img o;if(x1<0){o.w=o.h=1;o.d.assign(3,0);return o;}o.w=x1-x0+1;o.h=y1-y0+1;o.ox=AX-x0;o.oy=AY-y0;o.d.assign(o.w*o.h*3,0);
  for(int y=0;y<o.h;y++)for(int x=0;x<o.w;x++)if(keep[(y+y0)*a.w+x+x0])memcpy(&o.d[(y*o.w+x)*3],&a.d[((y+y0)*a.w+x+x0)*3],3);return o;}
static const int NH=7;
void renderPose(const Pose&p,float yaw,Img out[NH],int only=-1){
  int W=CW*SS,H=CH*SS;vector<Sub> base(W*H);Rig r=rig(p,yaw,0);trace(r,base,0,0,W,H);Img b=resolve(base);if(only<=0)out[0]=trim(b,nullptr);
  V c=r.hc;int cx=dot(c,VR)*PPU*SS+AX*SS,cy=AY*SS-dot(c,VU)*PPU*SS;int R=.46f*PPU*SS;
  for(int h=1;h<NH;h++){if(only>=0&&h!=only)continue;vector<Sub> q=base;Rig rh=rig(p,yaw,h);trace(rh,q,max(0,cx-R),max(0,cy-R),min(W,cx+R),min(H,cy+R));Img f=resolve(q);out[h]=trim(f,&b);if(only==h){out[h]=trim(f,nullptr);}}}
void ppm(const char*f,int w,int h,const vector<uint8_t>&d){FILE*o=fopen(f,"wb");fprintf(o,"P6\n%d %d\n255\n",w,h);fwrite(d.data(),1,d.size(),o);fclose(o);}
float yawOf(int d){return -90+22.5f*d;}
template<class F>void par(int n,F f){atomic<int>i{0};vector<thread>t;for(int k=0;k<4;k++)t.emplace_back([&]{int j;while((j=i++)<n)f(j);});for(auto&x:t)x.join();}
int main(int c,char**v){
  auto A=anims();
  if(!strcmp(v[1],"preview")){ // hoja de contacto: anim dir pelo
    int dir=atoi(v[3]),hair=atoi(v[4]);Anim*a=nullptr;for(auto&x:A)if(x.name==string(v[2]))a=&x;int n=a->n;vector<uint8_t> d(CW*n*CH*3,0);
    par(n,[&](int i){Img o[NH];renderPose(a->f(a->loop?i/(float)n:i/(float)(n-1)),yawOf(dir),o,hair);Img&m=o[hair];for(int y=0;y<m.h;y++)for(int x=0;x<m.w;x++){int X=i*CW+AX-m.ox+x,Y=AY-m.oy+y;memcpy(&d[(Y*CW*n+X)*3],&m.d[(y*m.w+x)*3],3);}});
    ppm(v[5],CW*n,CH,d);return 0;}
  // atlas
  struct Job{int an,di,fr;};vector<Job>J;for(int a=0;a<(int)A.size();a++)for(int d=0;d<(int)A[a].dirs.size();d++)for(int f=0;f<A[a].n;f++)J.push_back({a,d,f});
  vector<Img> im(J.size()*NH);atomic<int>done{0};
  par(J.size(),[&](int j){auto&q=J[j];auto&a=A[q.an];renderPose(a.f(a.loop?q.fr/(float)a.n:q.fr/(float)(a.n-1)),yawOf(a.dirs[q.di]),&im[j*NH]);int k=++done;if(k%50==0){fprintf(stderr,"%d/%zu\n",k,J.size());}});
  // empaquetado por estantes; duplica no
  vector<int>ord(im.size());for(size_t i=0;i<ord.size();i++)ord[i]=i;sort(ord.begin(),ord.end(),[&](int a,int b){return im[a].h!=im[b].h?im[a].h>im[b].h:im[a].w>im[b].w;});
  const int TW=4096;vector<pair<int,int>>pos(im.size());int x=1,y=1,row=0;for(int i:ord){auto&m=im[i];if(x+m.w+1>TW){x=1;y+=row+1;row=0;}pos[i]={x,y};x+=m.w+1;row=max(row,m.h);}int TH=(y+row+1+3)/4*4;
  vector<uint8_t> T((size_t)TW*TH*3,0);for(size_t i=0;i<im.size();i++){auto&m=im[i];for(int r=0;r<m.h;r++)memcpy(&T[((size_t)(pos[i].second+r)*TW+pos[i].first)*3],&m.d[r*m.w*3],m.w*3);}
  string pre=v[2];ppm((pre+".ppm").c_str(),TW,TH,T);fprintf(stderr,"atlas %dx%d, %zu sprites\n",TW,TH,im.size());
  FILE*o=fopen((pre+".json").c_str(),"w");fprintf(o,"{\"w\":%d,\"h\":%d,\"ppu\":%g,\"hair\":%d,\"anims\":{",TW,TH,PPU,NH);size_t j=0;
  for(size_t a=0;a<A.size();a++){fprintf(o,"%s\"%s\":{\"n\":%d,\"fps\":%g,\"loop\":%d,\"dirs\":[",a?",\n":"",A[a].name,A[a].n,A[a].fps,A[a].loop);for(size_t d=0;d<A[a].dirs.size();d++)fprintf(o,"%s%d",d?",":"",A[a].dirs[d]);
    fprintf(o,"],\"hands\":[");for(int f=0;f<A[a].n;f++){Rig r=rig(A[a].f(A[a].loop?f/(float)A[a].n:f/(float)(A[a].n-1)),0,0);V h=(r.a[0].h+r.a[1].h)*.5f;if(!strcmp(A[a].name,"gkthrow"))h=r.a[1].h;fprintf(o,"%s[%.3f,%.3f,%.3f]",f?",":"",h.x,h.y,h.z);}
    fprintf(o,"],\"f\":[");for(size_t k=0;k<A[a].dirs.size()*A[a].n;k++,j++)for(int h=0;h<NH;h++){auto&m=im[j*NH+h];auto&p=pos[j*NH+h];fprintf(o,"%s%d,%d,%d,%d,%d,%d",k+h?",":"",p.first,p.second,m.w,m.h,m.ox,m.oy);}fprintf(o,"]}");}
  fprintf(o,"}}");fclose(o);}
