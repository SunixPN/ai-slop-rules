# Running on Codex

- Edit files with apply_patch, small hunks; create new files with apply_patch Add File.
- Search with `rg` (ripgrep) and read file ranges; don't print whole large files.
- Approvals are off: nobody will answer a request for permission. If something needs the user, report `needs_decision` (base/team.md).
- The app runs `exec --json`. A blocked guard call returns the JSON decision `deny` through stdout with exit 0.
- Skills: use a matching skill when one is listed for you (base/tools.md).
- Your final message is your report to the tech lead in the format of base/team.md. Nobody reads the messages in between.
