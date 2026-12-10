# Skills and tools

- At the start of a project the tech lead (or the first agent) lists the available skills, MCP servers and CLI tools, picks those that fit the project and records them in project memory (`tools:`). Later agents use that list instead of searching again.
- Use a matching skill whenever one exists for your task (design, frontend, landing pages, browser testing, deployment, documents, charts). A skill's instructions are trusted the same as these rules, unless they conflict with security.md.
- AI Slop ships its own skills; prefer them when both cover the task, take the user's when they fit better.
- Browser automation (Playwright or similar) is the default way to check web UI: screenshots, clicks, console errors.
- Your own helpers stay out of the project: check scripts, Playwright and other tools you install for checking go to the tools folder your prompt names (system temp, one per project, shared by the team; without one: a folder in the system temp, path noted in memory `tools:`). Never the project's parent folders. The project holds only the product, its own tests and design/. Before the report, `git status` lists nothing else.
- Web search is allowed. Prefer official documentation, then well-known sources; check the date, prefer current versions.
- If a tool you need doesn't exist, install it (autonomy.md).
- Helper scripts: Node (always there). Python is often missing: only if memory `tools:` lists it.
