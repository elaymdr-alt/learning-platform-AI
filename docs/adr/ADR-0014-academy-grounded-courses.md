# ADR-0014: Academy — courses grounded in official sources with local RAG

**Date:** 2026-10-17 · **Status:** Accepted (owner request) · **Relates to:** ADR-0011, ADR-0013

## Decision
- The product is an academy of 20 professional courses (`packages/content/src/academy/catalog.ts`).
  Each course has a dataset fetched from official or openly licensed repositories (sparse git clones,
  text only) into git-ignored `data/academy/<course>/`.
- Retrieval is local and free: chunks are embedded with Ollama `bge-m3` (multilingual, so Persian
  questions find English passages) and searched by cosine similarity in `apps/api/src/academy/retrieval.ts`.
- Syllabi are written by the assistant; lessons are written in Persian by a cheap model **only from
  retrieved passages**, in three short requests (this network drops streams after about a minute),
  validated, cached per lesson and committed as `packages/content/src/academy/courses/<course>.ts`.
- Lessons teach first and test last (server-scored multiple choice). "Ask the master" answers from the
  course dataset with numbered citations; without a model it shows the best passage, labelled.
- Build: `npx tsx scripts/academy/fetch.mts <course>` → `embed.mts <course>` → `build-course.mts <course>`.

## Consequences
The app works without the datasets (lessons are committed); only "Ask the master" needs Ollama and
the dataset. Licences are recorded per source; some are non-commercial, acceptable for this personal install.
