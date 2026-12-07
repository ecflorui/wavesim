#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p results
submit() {
    local name=$1 queue=$2 cores=$3 duration=$4
    local id
    id=$(sbatch --parsable -A "${TACC_ACCOUNT:?Set TACC_ACCOUNT to your allocation}" -p "$queue" -N 1 -n 1 -c "$cores" -t "$duration" -J "ws-$name" -o "results/$name-%j.slurm.log" tacc/job.sh "$name")
    echo "$name submitted as $id" | tee -a results/submissions.txt
}
case "${1:-both}" in
 cpu) submit cpu normal 32 00:20:00 ;;
 gpu) submit gpu gpu-a100-dev 1 00:45:00 ;;
 both) submit cpu normal 32 00:20:00; submit gpu gpu-a100-dev 1 00:45:00 ;;
 *) echo 'Use bash submit.sh [cpu|gpu|both]'; exit 2 ;;
esac
