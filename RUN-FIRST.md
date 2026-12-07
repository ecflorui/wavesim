# WaveSim remaining LS6 evidence

From this folder on the login node, run export TACC_ACCOUNT=YOUR_ALLOCATION and then bash submit.sh once. The jobs are independent. Use squeue -u cmc to check them. Once BOTH leave the queue run bash collect.sh and download WaveSim-Evidence.tar.gz. Include the archive even if a step failed. Upload and extract in a fresh folder. If retrying just one job, wait for its previous run to finish and use bash submit.sh cpu or bash submit.sh gpu. Avoid concurrent copies of the same job in one directory.

CPU job (normal, 32 CPUs, 20 minutes)
- The original timed sweep is already complete. This follow-up uses bench_128, 1,000 steps, three trials per worker count. It instruments the same solver in a generated copy. workers.csv contains per-worker milliseconds. barrier.csv reports mean compute and barrier time and the ratio of mean barrier time to mean measured time. Barrier time includes imbalance, synchronization and scheduling. It is not additive across workers. The additional clock calls and initial barrier affect timings. Keep the original job 3644398 for speedups.
- The separate ThreadSanitizer build uses the original threaded solver on tiny_33 with four workers. A failed runtime or build is not a clean diagnostic.

GPU job (gpu-a100-dev, 45 minutes)
- Three unprofiled fresh processes per case, 1,000 steps, snapshots off, serial CPU, GPU and hybrid with two CPU layers at 64³, 128³, 192³ and 256³. Serial runs are pinned. timings.csv stores raw phases, checksums and relative L2 errors. medians.csv uses the matching serial baseline. The earlier 32-worker sweep used a different node.
- At 128³ compare 8×8×8 with the current 32×4×4 layout at equal block size. This is an experimental comparison and does not presume either layout wins. Nsight Compute profiles one matching stencil launch after ten skipped launches on each version. Inspect reports for hardware-counter restrictions and kernel selection.
- Nsight Systems profiles GPU and hybrid with CPU ranges in the hybrid loop. Use the timeline to measure overlap, waits, kernels and transfers. Do not add overlapping intervals or use profiler runtimes for speedups. NVTX build failures fall back to plain CUDA tracing.
- Compute Sanitizer memcheck runs on both backends with tiny_33. Current kernels do not use explicit shared memory. Add racecheck if that changes.
- Job logs record versions, source hashes, commands and individual failures. No profile is guaranteed if the cluster restricts counters. No optional profiler failure invalidates an independently completed sweep.

Before final submission, include the benchmark and tacc files in the team repository, tag the submitted version, and have a teammate reproduce the results from a fresh clone. Set TACC_ACCOUNT to your approved allocation before submitting.
