#!/bin/bash
#SBATCH -J wave-cpu
#SBATCH -p normal
#SBATCH -N 1
#SBATCH -n 1
#SBATCH -c 32
#SBATCH -t 00:30:00
#SBATCH -o wave-cpu-%j.log
set -eo pipefail
cd "$SLURM_SUBMIT_DIR"
hostname
date
module list 2>&1 || true
lscpu
taskset -pc $$
git rev-parse HEAD 2>/dev/null || true
sha256sum cpu_bench/* src/cpu_solver.cpp src/config.cpp include/*.hpp
export CXX=g++
g++ --version
python3 --version
bash cpu_bench/build.sh
python3 cpu_bench/run.py
