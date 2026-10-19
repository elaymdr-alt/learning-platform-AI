#!/usr/bin/env bash
# Every 15 minutes: if no lesson/vector file changed, a stage is stuck. Restart Ollama if it is slow
# or down, then restart the rebuild (which resumes). Stops after REBUILD DONE.
cd "$(dirname "$0")/../.."
snapshot() { find data/academy -newermt "-14 minutes" \( -path '*/lessons/*.json' -o -name vectors.json -o -name chunks.jsonl -o -name syllabus.json \) 2>/dev/null | wc -l; }
progress() { tail -c 400 data/academy/rebuild.log | tr '\r' '\n' | tail -1; }
last="$(progress)"
while true; do
  sleep 900
  grep -q "REBUILD DONE" data/academy/rebuild.log && { echo "$(date +%H:%M) done" >> data/academy/watchdog.log; exit 0; }
  now="$(progress)"
  if [ "$now" = "$last" ] && [ "$(snapshot)" -eq 0 ]; then
    echo "$(date +%H:%M) stalled, restarting ollama + rebuild" >> data/academy/watchdog.log
    t=$(curl -s -m 20 -o /dev/null -w '%{time_total}' http://127.0.0.1:11434/api/embed -d '{"model":"bge-m3","input":["x"]}' || echo 99)
    if [ "${t%.*}" -ge 8 ]; then
      powershell -NoProfile -Command "Get-Process llama-server,ollama* -ErrorAction SilentlyContinue | Stop-Process -Force"
      sleep 3; (ollama serve > /dev/null 2>&1 &); sleep 8
    fi
    powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -match 'rebuild.sh|build-course|embed.mts|fetch.mts' -and \$_.CommandLine -notmatch 'CimInstance' } | ForEach-Object { try { Stop-Process -Id \$_.ProcessId -Force -ErrorAction Stop } catch {} }"
    (bash scripts/academy/rebuild.sh >> data/academy/rebuild.log 2>&1 &)
  else
    echo "$(date +%H:%M) ok" >> data/academy/watchdog.log
  fi
  last="$now"
done
