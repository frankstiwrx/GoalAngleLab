#include <Arduino.h>
#include <Wire.h>
#include "Game.h"
Game game;
struct Motion{float ax,ay,az,gx,gy,gz;};
constexpr uint8_t STRIKER=0x68,KEEPER=0x69;
bool sensors=false,armed=false;float kr=0,kp=0,sr=0;uint32_t quiet=0,last=0,report=0;float manualX=0,manualY=0;
bool reg(uint8_t a,uint8_t r,uint8_t v){Wire.beginTransmission(a);Wire.write(r);Wire.write(v);return Wire.endTransmission()==0;}
bool init(uint8_t a){return reg(a,0x6B,0)&&reg(a,0x1B,0x08)&&reg(a,0x1C,0)&&reg(a,0x1A,3);}
bool readMotion(uint8_t a,Motion &m){Wire.beginTransmission(a);Wire.write(0x3B);if(Wire.endTransmission(false)||Wire.requestFrom(a,(uint8_t)14)!=14)return false;int16_t v[7];for(auto &i:v){uint16_t h=Wire.read();i=(int16_t)((h<<8)|Wire.read());}m={v[0]/16384.f,v[1]/16384.f,v[2]/16384.f,v[4]/65.5f,v[5]/65.5f,v[6]/65.5f};return true;}
float roll(Motion m){return atan2f(m.ay,m.az)*RAD_TO_DEG;}float pitch(Motion m){return atan2f(-m.ax,hypotf(m.ay,m.az))*RAD_TO_DEG;}
float axis(float a){return fabsf(a)<5?0:clampf(a/35,-1,1);}
void calibrate(){Motion a,b;if(readMotion(STRIKER,a)&&readMotion(KEEPER,b)){sr=roll(a);kr=roll(b);kp=pitch(b);armed=false;quiet=0;Serial.println("Calibrated");}}
void setup(){Serial.begin(115200);Wire.begin(21,22);Wire.setClock(400000);sensors=init(STRIKER)&&init(KEEPER);if(sensors)calibrate();Serial.println(sensors?"IMU mode":"Serial demo mode");Serial.println("a/d aim; j/l keeper X; i/k keeper Y; x stop; space shoot; r reset; c calibrate");last=millis();}
void loop(){while(Serial.available()){char c=Serial.read();switch(c){case 'r':game.reset();manualX=manualY=0;armed=false;quiet=0;break;case 'c':if(sensors)calibrate();break;case 'a':if(game.state==Game::Ready)game.aim=clampf(game.aim-.25f,-5,5);break;case 'd':if(game.state==Game::Ready)game.aim=clampf(game.aim+.25f,-5,5);break;case 'j':manualX=-1;break;case 'l':manualX=1;break;case 'i':manualY=1;break;case 'k':manualY=-1;break;case 'x':manualX=manualY=0;break;case ' ':game.shoot(.5);break;}}
 uint32_t now=millis();if(now-last<10)return;float dt=clampf((now-last)/1000.f,0,.05f);last=now;float x=manualX,y=manualY;
 if(sensors){Motion a,b;if(readMotion(STRIKER,a)&&readMotion(KEEPER,b)){x=axis(roll(b)-kr);y=axis(pitch(b)-kp);float speed=sqrtf(a.gx*a.gx+a.gy*a.gy+a.gz*a.gz);if(speed<60){if(!quiet)quiet=now;if(now-quiet>=250)armed=true;if(game.state==Game::Ready)game.aim=clampf((roll(a)-sr)/45*4.5f,-4.5f,4.5f);}else{quiet=0;if(armed&&speed>180){armed=false;game.shoot(clampf(speed/450,0,1));}}}else{x=y=0;armed=false;quiet=0;}}
 game.step(dt,x,y);if(now-report>=100){report=now;Serial.printf("{\"state\":%d,\"keeper\":[%.2f,%.2f],\"ball\":[%.2f,%.2f],\"aim\":%.2f,\"coverage\":%.3f,\"goals\":%u,\"saves\":%u,\"misses\":%u}\n",game.state,game.kx,game.ky,game.bx,game.by,game.aim,game.coverage(),game.goals,game.saves,game.misses);}}
