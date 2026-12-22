# Tools

- Use this run's tools (files, shell, web), the kits (`kits/`) and helpers you install. No skills, MCP servers, subagents or screen control (Computer Use): the office splits the work; a browser (an install wizard, an admin) is a headless Playwright script.
- The first agent that checks what the computer has (node, git, a browser, Python) records it in project memory `tools:`; later agents use that list.
- Helpers stay out of the project, in the two temp folders your prompt names: shared tools (Playwright, sharp; install what it lacks, never delete; kit tools run in place) and the project's scratch (screenshots, downloads, one-off scripts). The project holds only the product, its tests and design/; `git status` shows nothing else.
- Web search: official docs first; check the date. A missing tool: install it (autonomy.md). Helper scripts in Node; Python only if `tools:` lists it.
- Delegate long downloads, installs, pulls, builds and emulator launches to the app (task/lead protocol). Never poll.

## Checks
- First task creates one **check command** (`npm run check` or `scripts/check.*`) in memory `tools:`. All roles reuse it.
- It runs build, types, lint and tests; for web pages `kits/web/page-check.js` (layout, contrast, console, forms, phone menu, focus); for a bot, parser or API a smoke run on a real sample.
- Add missing checks there. Print only failures and a count (`kits/check`).
- No hardcoded local paths. Find shared tools via env or OS temp.
