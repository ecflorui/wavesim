# Wave Sim — ECE 379K

WaveSim models sound propagation in a 3D box. The main runner supports serial CPU, CUDA and hybrid CPU–GPU execution. The separate threaded CPU benchmark uses the same update equations.

## Final report results

Lonestar6, 128³ cells, 1,000 steps, centered Ricker pulse, snapshots off. Times are medians of three fresh processes including initialization and final field retrieval, excluding file output. Speedups use the serial solver on the same node.

| Run | Node | Serial | Comparison | Speedup |
|---|---|---:|---:|---:|
| GPU, job 3645305 | c301-001, A100 PCIe 40 GB | 2,829.74 ms | 525.99 ms | 5.38× |
| Hybrid, two CPU layers, job 3645305 | c301-001 | 2,829.74 ms | 568.33 ms | 4.98× |
| 32 CPU workers, job 3644398 | c308-008, EPYC 7763 | 3,056.28 ms | 185.48 ms | 16.48× |

The December 5 GPU sweep passed all 27 field comparisons with maximum relative L2 error 2.58 × 10⁻⁶. The 32 × 4 × 4 block reduced median stepping time from 46.04 to 32.53 ms compared with 8 × 8 × 8. The separate barrier experiment (job 3645304) measured 34.05% of worker time at the barrier with 32 workers. The November 26 result of 5.7× in docs/RESULTS.md is an earlier run on c301-004.

## Team responsibilities

| Piece | Owner | Files |
|---|---|---|
| CPU reference, hybrid split, live view | Krish | `include/physics.hpp`, `src/cpu_solver.cpp`, `include/hybrid.hpp`, `src/hybrid_solver.cpp`, `src/gpu_slab.cu`, `src/live_api.cpp`, `tools/test_cpu.cpp`, `tools/test_hybrid.cpp`, `tools/check_cpu.sh`, `tools/run_results.py`, `tools/results.slurm`, `tools/live_gui.*`, `docs/PHYSICS.md`, `docs/CPU.md` |
| Configuration and plotting | Rishik | `include/config.hpp`, `src/config.cpp`, `configs/`, `tools/plot_slice.py` |
| CUDA, LS6 benchmark integration and report figures | Connor | `src/gpu_solver.cu` (shares `include/solver.hpp` with Krish), `cpu_bench/`, `tacc/`, `tools/report_figures.py` |
| Runner + tests | Venthan | `include/output.hpp`, `src/main.cpp`, `src/output.cpp`, `tools/compare.py`, `tools/bench.sh` |

![Live view](docs/img/gui-one-pulse-view.png)

## Quick start (Linux, WSL or Lonestar6)

```bash
make cpu                                          # build ./wavesim
./wavesim configs/one_source_64.cfg --backend cpu # run one config, writes out/one_source_64/cpu/
make check                                        # CPU + hybrid-split checks, every config
make gui && python3 tools/live_gui.py             # live view at http://localhost:8000
python3 tools/plot_slice.py out/one_source_64/cpu --all   # PNGs + GIF of the saved slices
```

On a Lonestar6 GPU node:

```bash
module load cuda && make gpu
./wavesim configs/bench_128.cfg --backend gpu                    # GPU only
./wavesim configs/bench_128.cfg --backend hybrid --cpu-layers 2  # CPU+GPU split
python3 tools/run_results.py     # all comparisons and timings -> docs/RESULTS.md
```

or from a login node: `mkdir -p out/results && sbatch tools/results.slurm`.

Example configs live in `configs/`: `tiny_33`, `one_source_64`, `two_source_64`,
`bench_128`, `sine_64`, and `bad_cfl` (deliberately rejected).

The [CPU notes](docs/CPU.md), [CUDA notes](docs/GPU.md), [test guide](docs/TESTING.md) and [earlier results](docs/RESULTS.md) document development milestones. The slice plotter uses NumPy, Matplotlib and Pillow for images and GIFs. The report figures use only Python’s standard library.

## Reproduce the final report benchmarks

Use a fresh checkout on Lonestar6 with GCC 9+, Python 3.9 and your own TACC allocation.
Run from the project root. The CPU scaling job and the two follow-up jobs are independent.

```bash
export TACC_ACCOUNT=YOUR_ALLOCATION
make clean && make check
sbatch -A "$TACC_ACCOUNT" cpu_bench/ls6.slurm
bash submit.sh
squeue -u "$USER"
```

Run the historical suite separately with `mkdir -p out/results && sbatch -A "$TACC_ACCOUNT" tools/results.slurm` to reproduce the reference validation and layer sweep. This updates docs/RESULTS.md in place. Wait for the other GPU job to finish before running it in the same checkout.

After all three final-report jobs finish, check the CPU and GPU COMPLETE markers and status logs.
Choose the directories for one full run of each suite. In a fresh checkout:

```bash
bash collect.sh
python3 tools/report_figures.py out/cpu-*/ results/gpu-*/
```

The standard-library script writes three SVGs to out/figures. Use explicit paths if
multiple jobs exist. Keep the CPU sweep directory and wave-cpu log separately
from WaveSim-Evidence.tar.gz, which contains only the two follow-up jobs.
See [CPU scaling](cpu_bench/README.md) and [profiling](RUN-FIRST.md) for methods,
sanitizer coverage, profiling requirements and failure handling.
