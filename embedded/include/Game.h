#pragma once
#include <cmath>
#include <algorithm>
inline float clampf(float x,float a,float b){return std::max(a,std::min(b,x));}
struct Game {
 enum State {Ready, Flight, Goal, Saved, Miss};
 State state=Ready;
 float kx=0,ky=0,bx=0,by=11,vx=0,vy=0,aim=0,limit=8;
 unsigned goals=0,saves=0,misses=0;
 void reset(){state=Ready;kx=ky=bx=vx=vy=aim=0;by=11;}
 void shoot(float power){if(state!=Ready)return;float d=std::hypot(aim,11.f), speed=8+22*clampf(power,0,1);vx=aim/d*speed;vy=-11/d*speed;state=Flight;}
 float coverage() const {float d=std::hypot(kx,11-ky), h=std::atan2(3.66f,11.f), c=std::atan2(kx,11-ky), a=std::asin(clampf(.9f/d,0,1));return clampf((std::min(h,c+a)-std::max(-h,c-a))/(2*h),0,1);}
 void step(float dt,float x,float y){if(state!=Ready&&state!=Flight)return;float ox=kx,oy=ky;float n=std::max(1.f,std::hypot(x,y));kx=clampf(kx+4*x/n*dt,-5,5);ky=clampf(ky+4*y/n*dt,0,clampf(limit,0,9.8f));if(state!=Flight)return;
 float t=std::min(dt,by/-vy), f=t/dt;float dx=vx*t-(kx-ox)*f,dy=vy*t-(ky-oy)*f,rx=bx-ox,ry=by-oy;float a=dx*dx+dy*dy,b=2*(rx*dx+ry*dy),c=rx*rx+ry*ry-1.01f*1.01f,disc=b*b-4*a*c;float u=c<=0?0:2;if(c>0&&a>0&&disc>=0)u=(-b-std::sqrt(disc))/(2*a);if(u>=0&&u<=1){bx+=vx*t*u;by+=vy*t*u;state=Saved;saves++;return;}bx+=vx*t;by+=vy*t;if(t<dt||by<=.00001f){by=0;if(std::fabs(bx)<=3.55f){state=Goal;goals++;}else{state=Miss;misses++;}} }
};
