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

## 4. Quality audit of 20 random lessons (2026-10-24; nothing fixed yet)
Automatic check of 20 random lessons of the mirrored courses (rust-book, d2l, deep-rl, kubernetes-hard-way, security-101) plus a read of 3 more. Script: `data/tools/audit20.mts` (git-ignored).
- **Quiz bias (the main defect):** the correct option is the longest one in 65 of 80 questions (81%; chance is 25%). An earlier repair pass had brought it to 36%, but the later mirror courses were built before it. Fix idea: a pass that rewrites the wrong options to a similar length and plausibility (WorkBuddy or a script), then re-measures.
- **Length:** average about 820 words; 9 of 20 lessons are under 800 (security-101 about 610-670; middle of rust-book about 640-700). WorkBuddy reported 929 for rust-book, but the sample of chapters 14-18 was lower.
- **Padding:** little (12 generic phrases in 20 lessons), but "this sentence is important"-style filler exists in deep-rl lessons written in the expansion pass.
- **Code examples:** about 68% of code lines were not found verbatim in the cited passages. Not conclusive: the fetch cleaner strips `<...>` from the source, so Rust generics differ. Some examples (for instance `async fn fetch` in rust-book-c18-l3) look invented by the writer. Check 5-10 lessons by hand.
- **Numbers:** too few to judge. In rust-book-c8-l1 the edition "2021" and in kubernetes-hard-way-c1-l1 "22.04" are not in the cited passages.
- Persian reads fluently, with a few literal calques; no technical error was seen in the 3 lessons read.

## 5. More courses like Microsoft's "for Beginners" (found 2026-10-24, licences read from the GitHub API; not fetched)
Worth adding (open licence, lesson-structured, text in the repo):
- `huggingface/smol-course` (Apache-2.0, 11 MB): fine-tuning and post-training small language models. Fits the AI path, hands-on.
- `huggingface/diffusion-models-class` (Apache-2.0): image generation with diffusion models.
- `microsoft/Web-Dev-For-Beginners` (MIT, large because of translations; fetch the English folders only): project-based web course (terrarium, typing game, browser extension, space game, banking app).
- `microsoft/generative-ai-with-javascript` (MIT, small): the generative-AI lessons in JavaScript.
- `microsoft/Mastering-GitHub-Copilot-for-Paired-Programming` (MIT): working with an AI pair programmer.
- `huggingface/audio-transformers-course` (Apache-2.0): speech and audio models.
- `huggingface/mcp-course` (Apache-2.0, 2 MB): a second MCP course (overlaps mcp-for-beginners).
- `microsoft/PhiCookBook` (MIT, large): running and tuning small Phi models locally.
Skipped: `microsoft/IoT-For-Beginners` (needs hardware), DataTalksClub zoomcamps (no licence file), `Made-With-ML` (notebooks only), `anthropics/courses` (licence not stated), the OpenAI and Gemini cookbooks (examples, not a course), `mlabonne/llm-course` (mostly one README plus notebooks).
Already in the platform: Microsoft AI-For-Beginners, Data-Science, ML, generative-ai, ai-agents, mcp, Security-101; Hugging Face LLM course, agents course, deep-rl class.
