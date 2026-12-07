import os,sys,subprocess,csv,statistics,re,hashlib
from pathlib import Path
out=Path(os.environ['EVIDENCE'])
core=min(os.sched_getaffinity(0))
raw=(out/'timings.csv').open('w',newline='')
med=(out/'medians.csv').open('w',newline='')
rw,sw=csv.writer(raw),csv.writer(med)
cols=['init_ms','steps_ms','copy_ms','total_ms']
rw.writerow(['grid','backend','trial']+cols+['relative_l2','field_sha256'])
sw.writerow(['grid','backend','runs']+cols+['speedup_vs_serial'])
for n in (128,64,192,256):
    cfg=out/('grid%d.cfg'%n)
    cfg.write_text(('nx = {0}\nny = {0}\nnz = {0}\ndx = 0.01\nc = 343\ncfl = 0.5\nsteps = 1000\nsnapshot_every = 0\noutput_dir = out/grid{0}\nsource = {1} {1} {1} ricker 2000 1.0\n').format(n,n//2))
    for name in ['cpu','gpu','hybrid']+(['gpu_8x8x8'] if n==128 and Path('out/alternative').exists() else []):
        cmd=['./wavesim',str(cfg),'--backend',name]
        if name=='cpu':cmd=['taskset','-c',str(core)]+cmd
        if name=='hybrid':cmd+=['--cpu-layers','2']
        if name=='gpu_8x8x8':cmd=['out/alternative',str(cfg),'--backend','gpu']
        runs=[]
        for trial in range(1,4):
            log=subprocess.check_output(cmd).decode()
            folder=Path(re.search(r'^run_dir=(.*)$',log,re.M).group(1))
            times=list(map(float,(folder/'timing.txt').read_text().split()))
            field=folder/'final.bin'
            assert len(times)==4 and field.stat().st_size==4*n**3
            digest=hashlib.sha256(field.read_bytes()).hexdigest()
            if name=='cpu':
                if trial==1:ref=folder;refhash=digest
                if refhash!=digest:sys.exit('Serial mismatch')
                err=0
            else:
                check=subprocess.check_output([sys.executable,'tools/compare.py',str(ref),str(folder)]).decode()
                err=float(re.search(r'relative_l2=(\S+)',check).group(1))
                assert err<0.01
            rw.writerow([n,name,trial]+times+[err,digest]);raw.flush()
            runs.append(times)
        m=[statistics.median(x) for x in zip(*runs)]
        if name=='cpu':baseline=m[-1]
        sw.writerow([n,name,3]+m+[baseline/m[-1]]);med.flush()
        print(n,name,m,'speedup',baseline/m[-1],flush=True)
