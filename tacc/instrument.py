from pathlib import Path
s=Path('cpu_bench/bench.cpp').read_text()
assert s.count('fence.wait();')==1
s=s.replace('Barrier fence(p);','Barrier fence(p);\n        std::vector<double> waits(p), work(p);')
s=s.replace('for(int n=done;', '''using Clock=std::chrono::steady_clock;
            double w=0, c=0;
            fence.wait(); // exclude launch skew from the instrumented regions
            for(int n=done;''')
s=s.replace('const float* cur=', 'auto start=Clock::now();\n                const float* cur=')
s=s.replace('                fence.wait();\n            }','''                auto arrived=Clock::now();
                fence.wait();
                auto released=Clock::now();
                c+=std::chrono::duration<double,std::milli>(arrived-start).count();
                w+=std::chrono::duration<double,std::milli>(released-arrived).count();
            }
            waits[id]=w; work[id]=c;''')
s=s.replace('done+=steps;', '''for(int i=0;i<p;++i) std::cerr<<i<<","<<work[i]<<","<<waits[i]<<"\\n";
        done+=steps;''')
assert 'waits[id]=w' in s
Path('out/probe.cpp').write_text(s)
