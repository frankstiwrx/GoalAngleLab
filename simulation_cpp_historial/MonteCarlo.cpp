#include <algorithm>
#include <cmath>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <random>
#include <vector>
#include <string>
#include <cstdint>
struct Shot { double x, depth, target, speed, reaction, error; };
struct Result { int goals=0, saves=0, misses=0; };
constexpr double post=3.66, radius=1.01;
// Swept relative collision between ball and goalkeeper over one step.
bool collision(double x,double y,double dx,double dy) {
    double a=dx*dx+dy*dy;
    double t=a>0?std::clamp(-(x*dx+y*dy)/a,0.0,1.0):0;
    return std::hypot(x+t*dx,y+t*dy)<=radius;
}
int simulate(const Shot& s,double advance) {
    double length=std::hypot(s.x,s.depth);
    double travel=std::min(advance,length-1.15);
    double gx=s.x*travel/length, gy=s.depth*travel/length;
    double bx=s.x,by=s.depth;
    double norm=std::hypot(s.target-s.x,s.depth);
    double vx=s.speed*(s.target-s.x)/norm,vy=-s.speed*s.depth/norm;
    double elapsed=0;
    while(by>1e-9) {
        double dt=std::min(0.01,by/-vy);
        double next=gx;
        if(elapsed>=s.reaction) {
            double target=s.target+(s.x-s.target)*gy/s.depth+s.error;
            next+=std::clamp(target-gx,-4.0*dt,4.0*dt);
            next=std::clamp(next,-5.0,5.0);
        }
        if(collision(bx-gx,by-gy,vx*dt-(next-gx),vy*dt)) return 1;
        bx+=vx*dt; by+=vy*dt; gx=next; elapsed+=dt;
    }
    return std::abs(s.target)<=post-0.11?0:2;
}
int main(int argc,char** argv) {
    int n=1000000; unsigned seed=42;
    try { if(argc>1)n=std::stoi(argv[1]); if(argc>2)seed=std::stoul(argv[2]); } catch(...) { std::cerr<<"Usage: monte_carlo [trials] [seed]\n"; return 1; }
    if(n<9 || n>100000000) { std::cerr<<"Trials must be between 9 and 100000000\n"; return 1; }
    std::mt19937 rng(seed);
    std::uniform_real_distribution<double> lateral(-2,2),depth(5.5,11),aim(-4.2,4.2),speed(12,30),reaction(.15,.35);
    std::normal_distribution<double> error(0,.5);
    std::vector<Result> results(9);
    // Common random numbers: each strategy sees the same shots.
    int samples=n/9;
    for(int i=0;i<samples;++i) {
        Shot s{lateral(rng),depth(rng),aim(rng),speed(rng),reaction(rng),error(rng)};
        for(int j=0;j<9;++j) {
            int outcome=simulate(s,j*.5);
            auto& r=results[j];
            if(outcome==0)++r.goals; else if(outcome==1)++r.saves; else ++r.misses;
        }
    }
    std::ofstream csv("results.csv");
    if(!csv) { std::cerr<<"Cannot write results.csv\n"; return 1; }
    csv<<"advance_m,trials,goals,saves,misses,save_pct,goal_pct,save_ci95_halfwidth_pp\n";
    std::cout<<"GoalAngle Lab | Monte Carlo | seed "<<seed<<" | "<<samples*9<<" simulations\n";
    int best=0;
    for(int j=0;j<9;++j) {
        auto r=results[j]; double p=double(r.saves)/samples;
        double ci=196*std::sqrt(p*(1-p)/samples);
        csv<<j*.5<<','<<samples<<','<<r.goals<<','<<r.saves<<','<<r.misses<<','<<100*p<<','<<100.0*r.goals/samples<<','<<ci<<'\n';
        std::cout<<std::fixed<<std::setprecision(2)<<j*.5<<" m | saves "<<100*p<<"% | goals "<<100.0*r.goals/samples<<"%\n";
        if(r.saves>results[best].saves)best=j;
    }
    std::cout<<"Best tested advance: "<<best*.5<<" m\nResults: results.csv\n";
}
