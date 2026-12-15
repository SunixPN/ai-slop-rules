# Tools

- Work with the tools this run gives you (files, shell, web), the kits (`kits/`) and helpers you install. No skills, MCP servers or subagents: the office splits the work.
- The first agent that checks what the computer has (node, git, a browser, Python) records it in project memory `tools:`; later agents use that list.
- Your helpers stay out of the project, in the two temp folders your prompt names: the shared tools folder (Playwright, sharp; install what it lacks, never delete; kit tools run in place) and the project's scratch folder (screenshots, downloads, one-off scripts). The project holds only the product, its tests and design/; `git status` shows nothing else.
- Web search: official docs first; check the date. A missing tool: install it (autonomy.md). Helper scripts in Node; Python only if `tools:` lists it.

## Checks
- One **check command** per project (`npm run check`, or `scripts/check.*`), in memory `tools:`. The first task makes it; later tasks and the tester run it.
- It runs build, types, lint and tests; for web pages `kits/web/page-check.js` (layout, contrast, console, forms, phone menu, focus); for a bot, parser or API a smoke run on a real sample.
- A missing check goes into it, not into a one-off script.
