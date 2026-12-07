import os,csv,subprocess,hashlib,sys,statistics
from pathlib import Path
quick='--quick' in sys.argv
out=Path(os.environ['EVIDENCE'])
cores=[]
if quick: cores=list(range(4))
else:
    seen=set()
    for line in subprocess.check_output(['lscpu','-p=CPU,CORE,SOCKET']).decode().splitlines():
        if line.startswith('#') or not line: continue
        cpu,core,socket=map(int,line.split(','))
        if cpu in os.sched_getaffinity(0) and (core,socket) not in seen:
            seen.add((core,socket));cores.append(cpu)
    if len(cores)<32:sys.exit('Fewer than 32 physical cores visible')
f=(out/'workers.csv').open('w',newline='')
g=(out/'barrier.csv').open('w',newline='')
w=csv.writer(f); b=csv.writer(g)
w.writerow(['threads','trial','worker','cpu','compute_ms','barrier_ms'])
b.writerow(['threads','trial','mean_compute_ms','mean_barrier_ms','barrier_fraction','total_instrumented_ms','sha256'])
path=Path('out/field.bin')
cfg='configs/tiny_33.cfg' if quick else 'configs/bench_128.cfg'
def digest():return hashlib.sha256(path.read_bytes()).hexdigest()
subprocess.check_call(['out/probe',cfg,str(path),'serial',str(cores[0])])
ref=digest()
for p in ([1,2,4] if quick else [1,2,4,8,16,32]):
    for trial in range(1,2 if quick else 4):
        cmd=['out/probe',cfg,str(path),'threaded']+list(map(str,cores[:p]))
        q=subprocess.run(cmd,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
        if q.returncode:sys.exit(q.stderr.decode())
        if digest()!=ref:sys.exit('Field mismatch')
        rows=list(csv.reader(q.stderr.decode().splitlines()))
        assert len(rows)==p
        for i,c,t in rows:w.writerow([p,trial,i,cores[int(i)],c,t])
        c,t=[statistics.mean(float(row[k]) for row in rows) for k in (1,2)]
        b.writerow([p,trial,c,t,t/(c+t),q.stdout.decode().split()[-1],ref])
        f.flush();g.flush()
        print(p,trial,'mean barrier fraction',round(t/(c+t),4),flush=True)
