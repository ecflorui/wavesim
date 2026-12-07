#!/bin/bash
set -eo pipefail
cd "$SLURM_SUBMIT_DIR"
kind=$1
export EVIDENCE="$PWD/results/$kind-$SLURM_JOB_ID"
mkdir -p "$EVIDENCE"
d=$EVIDENCE
exec > "$d/job.log" 2>&1
trap 'echo "Job exit code $? at $(date)"' EXIT
if [ "$kind" = gpu ]; then module load cuda; fi
hostname; date; module list || true
lscpu; taskset -pc $$; g++ --version; python3 --version
sha256sum src/* include/* cpu_bench/* tacc/* Makefile configs/* > "$d/source.sha256"
mkdir -p out
failed=0
attempt(){
    local name=$1
    shift
    echo "Running $name" 
    printf '%q ' "$@" >> "$d/commands.txt"; echo >> "$d/commands.txt"
    if "$@" > "$d/$name.log" 2>&1; then
        echo "$name PASS" | tee -a "$d/status.txt"
    else
        echo "$name FAILED ($?)" | tee -a "$d/status.txt"
        tail -12 "$d/$name.log"
        failed=1
    fi
}
if [ "$kind" = cpu ]; then
    python3 tacc/instrument.py
    cp out/probe.cpp "$d/"
    g++ -std=c++17 -pthread -O2 -Iinclude out/probe.cpp src/cpu_solver.cpp src/config.cpp -o out/probe
    attempt barrier python3 tacc/probe.py
    attempt tsan_build g++ -std=c++17 -pthread -g -O1 -fsanitize=thread -Iinclude cpu_bench/bench.cpp src/cpu_solver.cpp src/config.cpp -o out/tsan
    if [ -x out/tsan ]; then
        read -r -a ids <<< "$(python3 -c 'import os;print(*sorted(os.sched_getaffinity(0))[:4])')"
        [ "${#ids[@]}" = 4 ]
        export TSAN_OPTIONS=halt_on_error=1:exitcode=66
        attempt tsan out/tsan configs/tiny_33.cfg out/tsan.bin threaded "${ids[@]}"
    fi
else
    nvidia-smi; nvcc --version
    for tool in ncu nsys compute-sanitizer; do "$tool" --version || true; done
    make gpu
    sources=(src/main.cpp src/config.cpp src/output.cpp src/cpu_solver.cpp)
    flags=(-O2 -std=c++17 -arch=sm_80 -Iinclude)
    sed 's/block(32, 4, 4)/block(8, 8, 8)/' src/gpu_solver.cu >out/alternative.cu
    grep -q 'block(8, 8, 8)' out/alternative.cu
    cp out/alternative.cu "$d/"
    attempt alternative_build nvcc "${flags[@]}" "${sources[@]}" src/hybrid_solver.cpp out/alternative.cu src/gpu_slab.cu -o out/alternative
    attempt sweep python3 tacc/sweep.py
    python3 tacc/trace.py
    cp out/trace.cpp "$d/"
    trace=./wavesim
    if nvcc "${flags[@]}" "${sources[@]}" out/trace.cpp src/gpu_solver.cu src/gpu_slab.cu -ldl -o out/trace || nvcc "${flags[@]}" "${sources[@]}" out/trace.cpp src/gpu_solver.cu src/gpu_slab.cu -lnvToolsExt -o out/trace; then
        trace=out/trace
    else
        echo 'NVTX unavailable, plain CUDA timeline only' >> "$d/status.txt"; failed=1
    fi
    for mode in gpu hybrid; do
        args=(--backend "$mode")
        if [ "$mode" = hybrid ]; then args+=(--cpu-layers 2); fi
        attempt memcheck_$mode compute-sanitizer --tool memcheck --error-exitcode 77 ./wavesim configs/tiny_33.cfg "${args[@]}"
        attempt timeline_$mode nsys profile --sample=none --cpuctxsw=none --trace=cuda,nvtx --stats=true -o "$d/$mode" "$trace" configs/bench_128.cfg "${args[@]}"
    done
    for variant in current alternative; do
        exe=./wavesim
        if [ "$variant" = alternative ]; then exe=out/alternative; fi
        attempt ncu_$variant ncu --set full --kernel-name regex:step_kernel --launch-skip 10 --launch-count 1 --export "$d/$variant" "$exe" configs/bench_128.cfg --backend gpu
        if [ -s "$d/$variant.ncu-rep" ]; then
            attempt metrics_$variant ncu --import "$d/$variant.ncu-rep" --page raw --csv
        else
            echo "$variant missing Nsight Compute report" >> "$d/status.txt"; failed=1
        fi
    done
fi
if [ "$failed" = 0 ]; then echo COMPLETE > "$d/COMPLETE"; else exit 1; fi
