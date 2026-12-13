# Running on Claude Code

- Search with Grep and Glob, read with Read using offsets; don't cat whole files through Bash.
- Edit with Edit (small, exact replacements); Write only for new files or full rewrites.
- On Windows both Bash (Git Bash) and PowerShell may be available: use one style per command, don't mix syntax.
- The app uses print mode with stream-json. A blocking guard decision exits 2 and reports the reason on stderr.
- Don't spawn subagents or background tasks unless your task says so: the office already splits the work between roles.
- Skills: the ones listed in your context are available; load a matching one before the work it covers (base/tools.md).
- Your last message is your report to the tech lead in the format of base/team.md. Nobody reads the messages in between.
