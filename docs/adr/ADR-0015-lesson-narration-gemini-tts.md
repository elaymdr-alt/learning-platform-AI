# ADR-0015: Lesson narration is generated offline with Gemini TTS (free tier) and played from disk

**Date:** 2026-10-22
**Status:** Approved by the owner (`elaymdr@gmail.com`, 2026-10-22), after listening to a test sentence
**Relates to:** ADR-0006 (financial gate), ADR-0011 (model provider)

## Problem

Lesson read-aloud used the browser's `speechSynthesis`. It is free and offline, but it needs a Persian voice
installed on the machine; on most machines the pronunciation is wrong, and the owner found it unusable.

## Options considered

1. **Browser voice only.** Free, but quality depends on the device. Rejected as the primary path.
2. **A paid cloud TTS.** Out of scope (no paid spend).
3. **Gemini TTS through Google AI Studio, free tier, generated once by a local script.** The owner
   listened to a Persian test sentence and approved the quality. Chosen.

## Decision

- `prv_speech-synthesis` is recorded as `approved` in `technology-decisions.ts`. The approved set is now **5**
  (language, schema, postgres, model provider, speech synthesis); the CI financial gate and CLAUDE.md §3 say 5.
- Generation is a script (`npm run audio:generate`), never a request path. The app only plays files.
  `GEMINI_API_KEY` is read from the git-ignored `.env`; without it the script refuses to start.
- Output is `data/audio/<lesson-id>/` (git-ignored): `manifest.json` plus numbered `.mp3` segments. A segment
  is a run of consecutive lesson blocks, short enough for one request. The script is **resumable**: finished
  segments are skipped, rate limits are waited out, and a daily quota stops it cleanly so it can continue tomorrow.
- The API serves the manifest and files under `/v1/learners/:id/academy/audio/...`. The lesson page plays the
  recorded narration when a manifest exists and otherwise falls back to the browser voice. Both work offline.

## Consequences

- Only public lesson text is sent to Google; never learner data.
- The free tier is a preview model with its own limits. A full run takes several days; this is expected.
- Moving to a paid tier is a new cost decision and needs its own ADR.
- The key was pasted into a chat: delete it in AI Studio and create a fresh one when the batch is finished.
