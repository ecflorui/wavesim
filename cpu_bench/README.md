# WaveSim CPU scaling on Lonestar6

Run from the repository root. This is a standalone CPU benchmark. Only the cpu_bench directory is new. Copy that directory into a matching existing checkout or use the included project. No GPU, CUDA, OpenMP or Python packages are needed. Use GCC 9+ and Python 3.6+.

```
sbatch -A YOUR_ALLOCATION cpu_bench/ls6.slurm
squeue -u "$USER"
```

Replace YOUR_ALLOCATION with your TACC project code. The script requests one normal node, one task, 32 CPUs and 30 minutes. Use a compute node for testing. Do not launch multiple benchmark jobs in the same checkout simultaneously.

After completion look for wave-cpu-JOBID.log and out/cpu-JOBID-TIMESTAMP/. Keep the log and entire output directory. COMPLETE indicates all checks passed. If the affinity check fails, inspect taskset and lscpu in the log before running again. Do not launch with 32 separate MPI processes.

## Experiments

The benchmark links the original make_cpu_solver and the new threaded Solver with identical flags. For 128³ it measures serial and 1, 2, 4, 8, 16 and 32 workers. Other sizes (64³, 192³ and 256³) compare serial with a fixed 32 workers. Each point uses three fresh processes, 1,000 steps, a centered Ricker pulse and no snapshots. Inputs match tools/run_results.py. The main thread participates in the stated count. The team is created once per run. Each worker owns contiguous interior z planes, applies sources on those planes and waits once per step. All threads use the same three time levels. Allocation and zeroing are serial. On Linux each worker binds to a distinct allowed physical core in lscpu order. Page placement follows serial initialization, so consider NUMA effects when interpreting scaling.

## Reading the data

- raw.csv contains all 39 trials, CPU IDs, phase times and full-field SHA-256 checks. Any mismatch stops the run and preserves the fields for inspection.
- summary.csv contains 13 rows. For Figure 1 filter grid=128 and backend=threaded. Plot threads versus total_speedup with ideal y=x. For Figure 2 use the four serial rows and four threaded rows at 32 workers. Convert ms to seconds if needed.
- Total includes initialization, stepping (including worker startup and joining) and final field copy. File I/O and hashing are outside timers. Each timing column is a separate median. Speedup divides serial median by the corresponding median. Efficiency is total speedup divided by worker count. Effective serial fraction uses (1/speedup - 1/p)/(1 - 1/p), including overhead. It cannot identify a bottleneck by itself.
- Compare CPU and GPU timings with node and compiler details explicitly identified. For a strictly matched comparison, rerun on the same GPU node with sufficient CPU cores allocated. This script does not run CUDA, profiling or sanitizer checks.

Optional smoke test on an allocated compute node with four available cores:

```
bash cpu_bench/build.sh
python3 cpu_bench/run.py --quick
```

This uses 23 steps on 33³ and 64³ grids. Do not report smoke-test timings.
