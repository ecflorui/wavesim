#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p out
set -x
"${CXX:-g++}" -std=c++17 -O2 -pthread -Wall -Wextra -Iinclude cpu_bench/bench.cpp src/cpu_solver.cpp src/config.cpp -o out/cpu-bench
