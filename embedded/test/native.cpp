#include "Game.h"
#include <cassert>
void run(Game &g){for(int i=0;i<300&&g.state==Game::Flight;i++)g.step(.01f,0,0);}
int main(){Game g;g.shoot(.5);run(g);assert(g.state==Game::Saved);g.reset();g.aim=3;g.shoot(.5);run(g);assert(g.state==Game::Goal);g.reset();g.aim=5;g.shoot(.5);run(g);assert(g.state==Game::Miss);g.reset();float c=g.coverage();g.limit=3;for(int i=0;i<200;i++)g.step(.01f,0,1);assert(g.ky==3&&g.coverage()>c);g.reset();g.aim=3;g.shoot(0);for(int i=0;i<300&&g.state==Game::Flight;i++)g.step(.01f,.55f,0);assert(g.state==Game::Saved);}
