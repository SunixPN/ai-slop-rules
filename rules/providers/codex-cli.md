# Running on Codex

- Edit files with apply_patch, small hunks; create new files with apply_patch Add File.
- Search with `rg` (ripgrep) and read file ranges; don't print whole large files.
- Approvals are off: nobody will answer a request for permission. If something needs the user, report `needs_decision` (base/team.md).
- The app runs `exec --json`. A blocked guard call returns the JSON decision `deny` through stdout with exit 0.
- A command refused by policy (the guard or the sandbox): stop that operation and report the exact refusal; never relaunch it through Start-Job, Start-Process or a script.
- If cleanup is denied, leave the files in place and report what remains. Never switch shells to bypass a denial.
- For an unresolved path, verify the literal target within allowed project paths. Respect any refusal.
- A command you run yourself must finish before your final message: raise `yield_time_ms` or keep reading its output. Ending the turn kills it and leaves a half result (a broken `git clone` folder).
- Your final message is your report to the tech lead in the format of base/team.md. Nobody reads the messages in between.
