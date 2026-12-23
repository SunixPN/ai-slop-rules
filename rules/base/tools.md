# Tools

- Use this run's tools (files, shell, web), the kits (`kits/`) and helpers you install. No skills, MCP servers, subagents or screen control: the office splits the work; a browser is a headless Playwright script.
- The first agent to check what the computer has (node, git, browser) records it in memory `tools:`.
- Helpers stay in the two temp folders your prompt names: shared tools (Playwright, sharp; install what it lacks, never delete; kit tools run in place) and the project's scratch (screenshots, downloads, scripts). The project holds only the product, its tests and design/; `git status` shows no more.
- Web: official docs first; check dates. Missing tool: install it (autonomy.md). Scripts in Node; Python only if `tools:` lists it.
- Delegate long downloads, installs, pulls, builds and emulator launches to the app (task/lead protocol). Never poll.

## Checks
- First task creates one **check command** (`npm run check` or `scripts/check.*`) in memory `tools:`. All reuse it.
- It runs build, types, lint and tests; for web pages `kits/web/page-check.js` (layout, contrast, console, forms, phone menu, focus); for a bot, parser or API a smoke run on a real sample.
- Add missing checks there; print only failures (`kits/check`).
- While working run the steps you touch (`--only=a,b`), the whole check once at the end. Over 90 s: `parallel: true` where no data is shared (kits/check); drop nothing.
- No hardcoded local paths. Shared tools: via env or OS temp.
