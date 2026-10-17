#!/usr/bin/env bash
# Builds every academy course end to end: fetch → embed → syllabus + lessons. Resumable.
cd "$(dirname "$0")/../.."
for c in react llm-prompting rag ml-foundations python programming-foundations dsa git html-css javascript typescript react ui-ux fastapi nodejs sql api-security mobile android-kotlin system-design; do
  echo "=== $c $(date +%H:%M)"
  npx tsx scripts/academy/fetch.mts "$c" || { echo "fetch failed: $c"; continue; }
  npx tsx scripts/academy/embed.mts "$c" || { echo "embed failed: $c"; continue; }
  npx tsx scripts/academy/build-course.mts "$c" 2>&1 | tail -3
done
echo "=== ALL DONE $(date +%H:%M)"
