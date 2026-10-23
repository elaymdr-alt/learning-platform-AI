# Course task: mcp-for-beginners

- Upstream: MCP for Beginners (Microsoft) (https://github.com/microsoft/mcp-for-beginners), licence MIT.
- Expect **22 chapters and 104 lessons** (`npx tsx scripts/academy/make-syllabus.mts mcp-for-beginners --dry` shows the plan). The three big upstream modules (03 GettingStarted, 05 AdvancedTopics, 11 MCPServerHandsOnLabs) are cut into several chapters by their sub-lesson folders; modules 06 and 07 (community links, early-adopter news) are left out on purpose.
- Platform placement: ai track; soft edge on python-c2 (follow the pattern of the deep-rl entries in `graph.ts`).
- Notes: practical course (build MCP servers and clients, security, a hands-on lab). Keep code exactly and name the language of each snippet. A lesson is written from about 15k characters of passages: cover all of them, but explain, do not paste.
- Steps: follow `docs/workbuddy/README.md` with `<c>` = `mcp-for-beginners`.
- Commit message: `content(academy): mcp-for-beginners course mirrored from upstream (22 chapters, 104 lessons), checked`
