#!/bin/bash
set -eu
cd "$(dirname "$0")"
cat results/submissions.txt
for d in results/cpu-*/ results/gpu-*/; do
    [ -d "$d" ] || continue
    echo "$d"
    cat "$d/status.txt" 2>/dev/null || true
    if [ ! -f "$d/COMPLETE" ]; then echo 'Incomplete. Include logs for diagnosis.'; fi
done
tar -czf WaveSim-Evidence.tar.gz results
ls -lh WaveSim-Evidence.tar.gz
