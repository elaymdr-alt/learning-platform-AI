# Course task: algorithmic-thinking

- Upstream: cp-algorithms (https://github.com/cp-algorithms/cp-algorithms), licence CC BY-SA 4.0. Not in `catalog.ts` yet: its entry is in `data/pending/extra-courses.json` (convert it to the `catalog.ts` syntax when you register the course).
- Expect **13 chapters and 101 lessons** (`npx tsx scripts/academy/make-syllabus.mts algorithmic-thinking --dry` shows the plan): graph search, shortest paths, spanning trees and connectivity, trees and LCA, flows and matchings, dynamic programming, range data structures, advanced data structures, two string chapters, number theory, counting, games and puzzles. Geometry and numerical methods are left out on purpose.
- Platform placement: foundations track; hard edge on the `dsa` course (its first chapters), so a learner meets this after the basic algorithms. Follow the pattern of the existing entries in `graph.ts`.
- Notes: this is the hard, problem-solving course. Teach the way of thinking: what to notice in a problem, how the idea arises, why it is correct, what it costs. Keep the C++ code exactly and explain it line by line where it matters. A lesson is written from the passages of one article (up to 15k characters): cover all of them.
- Steps: follow `docs/workbuddy/README.md` with `<c>` = `algorithmic-thinking`.
- Commit message: `content(academy): algorithmic-thinking course from cp-algorithms (13 chapters, 101 lessons), checked`
