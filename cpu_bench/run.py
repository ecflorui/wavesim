#!/usr/bin/env python3
import csv, os, sys, subprocess, platform, hashlib
from pathlib import Path
from statistics import median
from datetime import datetime

os.chdir(str(Path(__file__).resolve().parents[1]))
quick = sys.argv[1:] == ['--quick']
if sys.argv[1:] and not quick:
    sys.exit("Use --quick for a smoke test or no arguments for the full suite.")
out = Path('out') / ('cpu-' + os.getenv('SLURM_JOB_ID','local') + '-' + datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
out.mkdir(parents=True)
print('Results:',out,flush=True)
if sys.platform.startswith('linux'):
    seen=set()
    cores=[]
    topology=subprocess.check_output(['lscpu','-p=CPU,CORE,SOCKET']).decode()
    for line in topology.splitlines():
        if line.startswith('#') or not line: continue
        cpu,core,socket=map(int,line.split(','))
        if cpu in os.sched_getaffinity(0) and (socket,core) not in seen:
            cores.append(cpu)
            seen.add((socket,core))
    (out/'topology.txt').write_text(topology)
else:
    if not quick: sys.exit('Use Linux for the full pinned sweep.')
    cores=list(range(os.cpu_count() or 1))
    print('Smoke test only, no CPU binding on this platform.')
if len(cores)<(4 if quick else 32):
    sys.exit('Insufficient physical cores in the job affinity mask: '+str(cores))
(out/'environment.txt').write_text(platform.platform()+' '+platform.node()+'\nCPU order: '+str(cores)+'\nBinary SHA256: '+hashlib.sha256(Path('out/cpu-bench').read_bytes()).hexdigest()+'\n')
raw=(out/'raw.csv').open('w',newline='')
summary=(out/'summary.csv').open('w',newline='')
rw,sw=csv.writer(raw),csv.writer(summary)
cols=['grid','steps','backend','threads']
times=['init_ms','steps_ms','copy_ms','total_ms']
rw.writerow(cols+['trial','cpu_ids']+times+['sha256','matches_serial'])
sw.writerow(cols+['runs']+times+['total_speedup','steps_speedup','efficiency','effective_serial_fraction'])
for n in ([33,64] if quick else [128,64,192,256]):
    steps=23 if quick else 1000
    repeats=1 if quick else 3
    cfg=out/('grid%d.cfg'%n)
    cfg.write_text(('nx = {0}\nny = {0}\nnz = {0}\ndx = 0.01\nc = 343\ncfl = 0.5\nsteps = {1}\nsnapshot_every = 0\noutput_dir = out/bench_{0}\nsource = {2} {2} {2} ricker 2000 1.0\n').format(n,steps,n//2))
    ref=None
    counts=[1,2,3,4] if quick else ([1,2,4,8,16,32] if n==128 else [32])
    for backend,p in [('serial',1)]+[('threaded',k) for k in counts]:
        runs=[]
        for r in range(1,repeats+1):
            field=out/'current.bin'
            cmd=['out/cpu-bench',str(cfg),str(field),backend]+list(map(str,cores[:p]))
            result=list(map(float,subprocess.check_output(cmd).decode().strip().splitlines()[-1].split()))
            assert len(result)==4 and field.stat().st_size==4*n**3
            digest=hashlib.sha256(field.read_bytes()).hexdigest()
            if ref is None:
                ref=digest
                field.rename(out/'reference.bin')
            rw.writerow([n,steps,backend,p,r,' '.join(cmd[4:])]+result+[digest,digest==ref])
            raw.flush()
            if digest!=ref: sys.exit('Field differs from serial. Both binaries saved in '+str(out))
            runs.append(result)
        med=[median(x) for x in zip(*runs)]
        if backend=='serial': baseline=med
        speed=baseline[3]/med[3]
        frac=(1/speed-1/p)/(1-1/p) if p>1 else ''
        sw.writerow([n,steps,backend,p,repeats]+med+[speed,baseline[1]/med[1],speed/p,frac])
        summary.flush()
        print('%d^3 %s %d workers: %.3f ms, %.3fx, exact match'%(n,backend,p,med[3],speed),flush=True)
    for name in ['reference.bin','current.bin']: (out/name).unlink()
raw.close()
summary.close()
(out/'COMPLETE').write_text('Smoke test only\n' if quick else 'Full sweep passed\n')
