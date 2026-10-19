#!/usr/bin/env bash
# Full verified rebuild: for each course fetch -> embed -> validate the DATASET -> build lessons -> validate lessons.
# A course whose dataset fails validation is skipped, never built. Logs to data/academy/rebuild.log.
cd "$(dirname "$0")/../.."
ORDER="ai-agents llm-prompting rag ml-foundations python programming-foundations dsa git html-css javascript typescript react ui-ux fastapi nodejs sql api-security mobile android-kotlin system-design"
for c in $ORDER; do
  echo "=== $c $(date +%H:%M)"
  npx tsx scripts/academy/fetch.mts "$c" 2>&1 | tail -1
  npx tsx scripts/academy/embed.mts "$c" 2>&1 | tr '\r' '\n' | tail -1
  if ! npx tsx scripts/academy/validate.mts "$c" 2>&1 | grep -q "all checks passed"; then
    echo "SKIPPED $c: dataset validation failed"; npx tsx scripts/academy/validate.mts "$c" 2>&1 | grep '^✗' | head -3; continue
  fi
  for pass in 1 2 3; do
    npx tsx scripts/academy/build-course.mts "$c" 2>&1 | tail -1
    npx tsx scripts/academy/status.mts | grep -q "✅ $c" && break
  done
  npx tsx scripts/academy/validate.mts "$c" 2>&1 | grep -E "^✗|passed" | head -3
done
echo "=== REBUILD DONE $(date +%H:%M)"
