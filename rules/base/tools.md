# Tools

- Use this run's tools (files, shell, web), the kits (`kits/`) and helpers you install. No skills, MCP servers, subagents or screen control (Computer Use): the office splits the work; a browser (an install wizard, an admin) is a headless Playwright script.
- The first agent that checks what the computer has (node, git, a browser, Python) records it in project memory `tools:`; later agents use that list.
- Helpers stay out of the project, in the two temp folders your prompt names: shared tools (Playwright, sharp; install what it lacks, never delete; kit tools run in place) and the project's scratch (screenshots, downloads, one-off scripts). The project holds only the product, its tests and design/; `git status` shows nothing else.
- Web search: official docs first; check the date. A missing tool: install it (autonomy.md). Helper scripts in Node; Python only if `tools:` lists it.
- A long download or install (a distribution, Docker images, an SDK): the sprint's first task starts it in the background, resumable (`curl -C -`), and works on meanwhile.

## Checks
- One **check command** per project (`npm run check`, or `scripts/check.*`), in memory `tools:`. The first task makes it; later tasks and the tester run it.
- It runs build, types, lint and tests; for web pages `kits/web/page-check.js` (layout, contrast, console, forms, phone menu, focus); for a bot, parser or API a smoke run on a real sample.
- A missing check goes into it, not into a one-off script.
