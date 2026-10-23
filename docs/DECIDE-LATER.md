# Decide later (owner's parking lot, written 2026-10-24)

Nothing here is started. Each item says what was found, so the decision can be taken without redoing the research.

## 1. Labs (exercises) for the mirrored courses
The owner wants lab exercises for the courses built from upstream sources, after their lessons exist. Courses without labs of their own today:
ai-for-beginners, deep-rl, rust-book, mcp-for-beginners, deep-learning-d2l, missing-semester, security-101, data-science,
kubernetes-hard-way, and the two being written (algorithmic-thinking, project-design).
Existing labs are linked to skills through `packages/content/src/academy/lab-links*.ts` and `lab-skill-map.ts`; how the
exercises themselves are stored has not been studied yet. First step when this is picked up: read how an existing lab is
built, then propose a way to make them for the new courses.

## 2. Course: Full Stack Open (found, not fetched)
- Source: `fullstack-hy2020/fullstack-hy2020.github.io`, branch `source`, text in `src/content/<N>/en/*.md`.
- Licence: CC BY-NC-SA 3.0 (read from its LICENSE file). Non-commercial: fine for this personal platform.
- Parts 0-11 have real content (about 1.6 MB: React, server communication, Node/Express, backend and React testing, Redux,
  router and hooks, GraphQL, TypeScript, React Native, CI/CD). Parts 12 (containers) and 13 are 300-byte stubs in this repo.
- Estimate: 60-70 lessons. Overlaps the existing react / nodejs / typescript / mobile courses, but is project-driven.

## 3. Course: LangGraph and LangSmith (agents in production; found, not fetched)
- Source: `langchain-ai/docs` (MIT per the GitHub API; LICENSE file not read), branch `main`:
  `src/oss/langgraph` (36 files) and a chosen part of `src/langsmith` (544 files: keep tracing, evaluation, datasets, feedback, prompts).
- Optional extras: `openai/openai-agents-python` (MIT; tracing and guardrails), `open-telemetry/semantic-conventions` (Apache-2.0; GenAI conventions).
- Estimate: 30-40 lessons. Fills the gap "evaluate, observe and deploy an agent" that no current course covers.
- Rejected: Arize Phoenix (licence unclear), NirDiamant/agents-towards-production (custom non-commercial licence), LangChain Academy (notebooks only).

## How a course is prepared (when decided)
Add the entry to `data/pending/extra-courses.json`, run `npx tsx scripts/academy/fetch.mts <id>` then `embed.mts <id>` (a VPN proxy is
needed for GitHub and Hugging Face: `HTTPS_PROXY=http://127.0.0.1:10808`), add a layout rule in `scripts/academy/upstream.mts`,
write `docs/workbuddy/courses/<id>.md`, and let WorkBuddy write the lessons (it is busy with algorithmic-thinking and project-design first).
