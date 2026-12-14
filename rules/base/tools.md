# Tools

- Work with the tools this run gives you (files, shell, web), the kits (`kits/`) and helpers you install. Don't look for skills, MCP servers or subagents: the office splits the work itself.
- The first agent that checks what the computer has (node, git, a browser, Python) records it in project memory `tools:`; later agents use that list instead of checking again.
- Browser automation (Playwright or similar) is the default way to check web UI: screenshots, clicks, console errors.
- Your helpers stay out of the project, in the two temp folders your prompt names: the shared tools folder (installed helpers for every project: Playwright, sharp; install what its node_modules lacks, never delete; kit tools run in place) and the project's scratch folder (screenshots, downloads, one-off scripts). None named: a temp folder noted in memory `tools:`. The project holds only the product, its tests and design/; before the report `git status` lists nothing else.
- Web search is allowed. Prefer official documentation, then well-known sources; check the date, prefer current versions.
- If a tool you need doesn't exist, install it (autonomy.md).
- Helper scripts: Node (always there). Python is often missing: only if memory `tools:` lists it.
