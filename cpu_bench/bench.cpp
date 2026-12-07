#include "solver.hpp"
#include "physics.hpp"
#include <thread>
#include <mutex>
#include <condition_variable>
#include <chrono>
#include <fstream>
#include <iostream>
#include <algorithm>
#include <stdexcept>
#ifdef __linux__
#include <sched.h>
#endif

// Reusable generation barrier. Each worker publishes its completed planes
// before anyone can read a neighboring plane for the next time step.
class Barrier {
    std::mutex lock;
    std::condition_variable cv;
    int count, left, generation = 0;
public:
    explicit Barrier(int n):count(n),left(n){}
    void wait() {
        std::unique_lock<std::mutex> guard(lock);
        int old = generation;
        if (--left == 0) {
            left = count;
            ++generation;
            cv.notify_all();
        } else cv.wait(guard,[&]{return generation != old;});
    }
};

void bind_core(int core) {
#ifdef __linux__
    cpu_set_t mask;
    CPU_ZERO(&mask);
    if (core < 0 || core >= CPU_SETSIZE) throw std::runtime_error("invalid CPU ID");
    CPU_SET(core,&mask);
    if (sched_setaffinity(0,sizeof(mask),&mask)) throw std::runtime_error("CPU binding failed");
#else
    (void)core;
#endif
}

class Threaded : public Solver {
    SimConfig cfg;
    std::vector<int> cores;
    std::vector<float> field[3];
    int done=0;
public:
    explicit Threaded(const std::vector<int>& ids):cores(ids){}
    void init(const SimConfig& c) override {
        cfg=c; done=0;
        for(auto& f:field) f.assign(c.n_cells(),0.f);
    }
    void step() override {run(1);}
    void run(int steps) override {
        int p=cores.size(), nx=cfg.nx, ny=cfg.ny, nz=cfg.nz;
        if(p>nz-2) throw std::runtime_error("more workers than interior planes");
        Barrier fence(p);
        auto worker=[&](int id){
            bind_core(cores[id]);
            const int lo=1+(nz-2)*id/p, hi=1+(nz-2)*(id+1)/p;
            const float r2=cfg.r2();
            for(int n=done;n<done+steps;++n){
                const float* cur=field[n%3].data();
                const float* prev=field[(n+2)%3].data();
                float* next=field[(n+1)%3].data();
                for(int k=lo;k<hi;++k)
                    for(int j=1;j<ny-1;++j)
                        for(int i=1;i<nx-1;++i)
                            next[idx(i,j,k,nx,ny)]=update_cell(cur,prev,i,j,k,nx,ny,r2);
                // Only the plane owner writes sources, including coincident ones.
                for(const auto& s:cfg.sources)
                    if(s.k>=lo && s.k<hi)
                        next[idx(s.i,s.j,s.k,nx,ny)]+=source_value(s,(n+1)*cfg.dt());
                fence.wait();
            }
        };
        std::vector<std::thread> threads;
        for(int i=1;i<p;++i) threads.emplace_back(worker,i);
        worker(0);
        for(auto& t:threads) t.join();
        done+=steps;
    }
    void copy_field_to_host(std::vector<float>& out) override {out=field[done%3];}
    int steps_done() const override{return done;}
    const char* name() const override{return "threaded";}
};

int main(int argc,char** argv) try {
    if(argc<5) throw std::runtime_error("bench config output serial|threaded core [core...]");
    auto cfg=load_config(argv[1]);
    std::vector<int> cores;
    for(int i=4;i<argc;i++) cores.push_back(std::stoi(argv[i]));
    bool serial=std::string(argv[3])=="serial";
    if(serial) bind_core(cores.front());
    using Clock=std::chrono::steady_clock;
    auto a=Clock::now();
    std::unique_ptr<Solver> solver=serial?make_cpu_solver():std::unique_ptr<Solver>(new Threaded(cores));
    solver->init(cfg);
    auto b=Clock::now();
    solver->run(cfg.steps);
    auto c=Clock::now();
    std::vector<float> result;
    solver->copy_field_to_host(result);
    auto d=Clock::now();
    std::ofstream f(argv[2],std::ios::binary);
    f.write(reinterpret_cast<const char*>(result.data()),result.size()*sizeof(float));
    f.close();
    if(!f) throw std::runtime_error("field write failed");
    auto ms=[](auto dt){return std::chrono::duration<double,std::milli>(dt).count();};
    std::cout.precision(12);
    std::cout<<ms(b-a)<<" "<<ms(c-b)<<" "<<ms(d-c)<<" "<<ms(d-a)<<"\n";
} catch(const std::exception& e){std::cerr<<e.what()<<"\n";return 1;}
