#!/usr/bin/env bash
# Embeds every course (smallest first); retries a course until its vectors exist. Log: data/academy/embed-all.log
cd "$(dirname "$0")/../.."
for c in typescript python ml-foundations programming-foundations system-design rag dsa git react fastapi html-css javascript llm-prompting nodejs ui-ux api-security mobile ai-agents android-kotlin sql; do
  for try in 1 2 3 4 5 6; do
    [ -f "data/academy/$c/vectors.json" ] && break
    echo "$(date +%H:%M) $c try $try"
    npx tsx scripts/academy/embed.mts "$c" 2>&1 | tr '\r' '\n' | tail -1
    [ -f "data/academy/$c/vectors.json" ] || { powershell -Command "Get-Process llama-server,ollama -EA 0 | Stop-Process -Force; Start-Process ollama -ArgumentList serve -WindowStyle Hidden"; sleep 8; }
  done
done
echo "EMBED ALL DONE $(date +%H:%M)"
