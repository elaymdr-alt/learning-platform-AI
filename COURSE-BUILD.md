# COURSE-BUILD.md — how to build every academy course (instructions for an AI agent)

You are building the 20 courses of a personal learning platform, one after another, with the SAME method.
The owner will tell you: "read COURSE-BUILD.md and build all courses". Do exactly what is written here.
Language of the lessons: fluent Persian. Language of these instructions: English.

## 0. Hard rules (never break)
- Facts come ONLY from the dataset passages in `data/academy/<course>/chunks.jsonl`. Never write from memory. Never invent an API, number or URL.
- WRITE only: `data/academy/<course>/syllabus.json`, `data/academy/<course>/lessons/*.json`, and (through the commands below) the generated files `packages/content/src/academy/courses/<course>.ts` + `index.ts`.
- Do NOT edit any other file (no code, no catalog, no scripts, no .env). Do NOT push. Do NOT run commands other than the ones listed in section 4.
- Never report "done" without the evidence required in section 5. If a check fails, fix the files and run it again; if you cannot fix it, say exactly what fails.
- No paid services. Do not call any model/API from scripts; you write the lessons yourself.

## 1. The 20 courses (id — topic — dataset size in passages)
Build them in THIS order (smaller/foundational first):
1. typescript — TypeScript (241) — already has 9 pilot lessons; rebuild fully (see section 6)
2. python — Python (298)
3. ml-foundations — ML foundations (457)
4. programming-foundations — programming foundations (488)
5. system-design — system design, Docker (580)
6. rag — RAG and embeddings (652)
7. dsa — data structures and algorithms (683)
8. fastapi — FastAPI (708)
9. git — Git (914)
10. react — React (975)
11. html-css — HTML and CSS (1013)
12. javascript — JavaScript (1136)
13. llm-prompting — LLMs and prompt engineering (1458)
14. nodejs — Node.js (2036)
15. ui-ux — UI/UX and accessibility (2523)
16. api-security — API design and web security (3154)
17. mobile — React Native and Expo (3464)
18. ai-agents — AI agents (3926)
19. android-kotlin — Android with Kotlin (4490)
20. sql — SQL and PostgreSQL (4765)

## 2. Which course is "done"
A course is DONE only if BOTH are true:
- `npx tsx scripts/academy/check-lessons.mts <course>` prints a final line ending with `OK`, and
- the course file `packages/content/src/academy/courses/<course>.ts` was generated from those lessons and committed by you (section 4, step D).
Before starting a course run the check. If it prints OK and `git log --oneline -- packages/content/src/academy/courses/<course>.ts` shows your commit "content(academy): <course> ..." then SKIP it. Otherwise (re)build it.
The existing course files for courses 2-20 are OLD (built from a flawed dataset). They must be replaced by your new version. Do not treat them as done.

## 3. How to build ONE course (method, identical for all)

### Step A — study the sources
Read `chunks.jsonl` (titles + urls first, then the relevant text). Understand what the official sources cover and in what order. The syllabus must cover the sources broadly, not only the first files.

### Step B — write `data/academy/<course>/syllabus.json`
A JSON array of 8-10 chapters (never fewer than 6), each with 3-5 lessons, ordered foundations -> advanced practice. Small datasets may have fewer lessons per chapter (minimum 2), large ones the maximum.
```
[{"id":"<course>-c1","title":"فارسی","summary":"یک جمله‌ی فارسی",
  "lessons":[{"id":"<course>-c1-l1","title":"عنوان فارسی (English term once in parentheses)",
              "objective":"what the learner can do afterwards, in Persian","queries":["2-3 English search phrases"]}]}]
```
Ids must be exactly `<course>-c<N>` and `<course>-c<N>-l<M>`. No duplicate lesson titles. Delete old `lessons/*.json` files that are not in the new syllabus.

### Step C — write each lesson `data/academy/<course>/lessons/<lesson id>.json`
```
{"id":"<lesson id>","title":"...","objective":"...","minutes":10,
 "sections":[{"heading":"...","paragraphs":["..."],"bullets":["optional"],
              "code":{"language":"python","code":"optional, copied from the passages"}}],
 "key_points":["4-6 items"],
 "pitfalls":["3-4 common mistakes, each with its fix"],
 "pro_tip":"one advanced insight",
 "sources":[{"title":"passage title","url":"EXACT url field of a passage you used"}],
 "quiz":[4 x {"prompt":"scenario question","options":["4 distinct options"],"answer_index":0,"why":"short explanation"}]}
```
Quality rules:
- Persian: fluent, natural, written for an adult learner aiming at senior level. Technical term in English once in parentheses. NEVER Finglish/transliteration of Persian words.
- Teach deeply: why it matters -> mental model -> details -> real example -> advanced notes. 900-1500 words per lesson, at least 3 sections (aim for 4-5).
- Code, commands, API names exactly as in the passages; set the real `language` (python, typescript, bash, sql, kotlin, html, css...).
- `sources`: 2-5 entries, every url DISTINCT and copied EXACTLY from a passage's `url` in chunks.jsonl.
- Quiz: exactly 4 questions per lesson, 4 distinct options, `answer_index` 0-3, correct answers spread over all four positions across the whole course (not mostly 0). Questions test understanding in realistic scenarios, not memory of wording.
- Valid JSON only (UTF-8). No comments, no trailing commas.
- Write the lessons one by one and do not stop until every lesson in the syllabus has its file.

## 4. After writing: check, assemble, commit (in this order)
A. Check — repeat until the last line ends with `OK`:
   `npx tsx scripts/academy/check-lessons.mts <course>`
   It prints every problem (word counts, quiz, urls, duplicates, Persian ratio...). Fix the listed files, run again.
B. Assemble the course file (no model is called; stop and report if it prints "failed" or tries to call a model):
   `npx tsx scripts/academy/build-course.mts <course>`
C. Validate against the dataset (must print `all checks passed`):
   `npx tsx scripts/academy/validate.mts <course>`
D. Commit ONLY the generated files:
   `git add packages/content/src/academy/courses/<course>.ts packages/content/src/academy/courses/index.ts`
   `git commit -m "content(academy): <course> course written from the dataset, checked"`
Then go to the next course. Never push.

## 5. Evidence to report (and nothing else)
When you finish ALL courses (or must stop), reply with one table: course | lessons | chapters | commit hash | check-lessons result | validate result.
Never claim a course is done without its commit hash and both results. List separately any course you could not finish and the exact error.

## 6. Special cases
- typescript: the 9 pilot lessons exist with duplicate source urls (old rule). Rewrite the syllabus to 8-10 chapters and replace/extend the lessons so that `check-lessons` prints OK.
- If you run out of room/time mid-course: stop after finishing the current lesson file. The owner will say "continue"; then resume from section 2 (the check tells you which lesson files are missing).
- If `check-lessons` complains the dataset is missing, stop and report; do not fetch anything.
- `npm run academy:status` shows progress for all courses; `npm run academy:validate` checks all datasets (read-only, safe to run).

## 7. Course `genai-apps` — Microsoft's 22-lesson course, one chapter per upstream lesson (special rules)
This course mirrors the official course "Generative AI for Beginners" (22 lessons, folders 00..21). It is built like every
other course (sections 3-5) with these differences. They override sections 1-3 where they conflict:
- **Exactly 22 chapters**, in the upstream order; chapter N is upstream lesson N-1 (c1 = `00-course-setup`, c2 = `01-introduction-to-genai`, ... c22 = `21-meta`).
  Use the Persian title of each upstream lesson as the chapter title (technical terms in English in parentheses once).
  `check-lessons` enforces 22 chapters for this course.
- **2 to 4 lessons per chapter** (split by the upstream lesson's own headings; roughly 2 for the short ones, 3-4 for the long ones such as
  04 prompt fundamentals, 05 advanced prompts, 06 text-generation apps, 10 low-code, 11 function calling). About 55-70 lessons in total.
- **Facts only from** `data/academy/genai-apps/chunks.jsonl` (the English lesson text; every passage id starts with the lesson folder, e.g.
  `genai-apps:04-prompt-engineering-fundamentals/README.md#3`). A chapter must be written from the passages of ITS folder (search the file by that prefix).
  `sources` urls must be copied exactly from those passages.
- **Terminology reference (not a source of facts):** the official Persian translation is on disk at
  `data/academy/genai-apps/fa-src/repo/translations/fa/<folder>/README.md`. It is a heavily shortened machine translation (about 30% of the English
  length), so do NOT copy it and do NOT cite it; only check how it renders a term (for example «ساختگی» for hallucination) and keep Persian terms
  consistent across the course. Do not invent a term the learner would not find in Persian technical writing.
- The upstream lessons are application-building lessons that use Azure OpenAI, OpenAI, GitHub Models or Hugging Face with Python/TypeScript/Jupyter.
  Keep the code from the passages exactly. Mention which service a snippet uses, and note when a free alternative exists in the passage; never assume the learner has a paid key.
- Order of work: write `syllabus.json` first (22 chapters, ids `genai-apps-c1` ... `genai-apps-c22`, lessons `genai-apps-c<N>-l<M>`), then the lessons chapter by chapter.
  The check, assemble and commit steps are the same (section 4). The commit message is `content(academy): genai-apps course (22 chapters) written from the dataset, checked`.
  If you run out of room, stop after finishing the current chapter; the check tells you which lesson files are missing.
