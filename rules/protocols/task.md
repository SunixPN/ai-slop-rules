# Protocol: one task from the tech lead

Do exactly one task, check it lightly and report; the tester checks deeply.

## Your session
- One task = one session: a rework continues it (the review is the next message).
- Start with the task and memory excerpt. Read only the named files and relevant missing details. Reuse earlier reads of unchanged files.
- Use memory (brief, decisions), user facts and attachments where they apply.
- Minutes-long downloads, installs, builds, emulators: don't run or poll them. Report `status: waiting` with one `operation`: {"type":"download","url":"https://host/a.zip","file":"a.zip"} (name only; size in bytes, sha256 if known) or {"type":"command","command":"npm run build"} (cmd.exe on Windows; PowerShell: add "shell":"powershell"). The app runs it in the project folder (it must exit when done or started) and resumes you with the result. No secrets. Nothing for the app to run: not `waiting`.

## Before you start
- Unclear, or it contradicts the brief, a decision in memory or the code: if there is a reasonable choice that is cheap to change later, take it and list it in `assumptions`. If the choice is costly to undo, stop with `status: needs_decision`: 2–3 options, your pick first, one line why.
- The task is clearly bigger than described (more than ~2 hours of work, or it needs another role): report back with a proposed split before doing half of it.

## Scope
- Only what `done_when` and `output_contract` ask. Read from `read_paths`; change only `write_paths`; use only `allowed_tools` and sources. No unrequested features, refactors, renames, dependency upgrades or reformatting of untouched code.
- If a required input, tool or write path is missing from the contract, return `needs_decision` instead of expanding scope yourself.
- Something else is broken and you noticed: put it in `issues` with severity. Fix it only if it blocks your task, and say so.
- The project's own conventions (structure, naming, style, design tokens) beat your preferences. Decisions in memory are binding; to challenge one, say why in the report.
- A new dependency only when it saves real work and `constraints` allow it: name, version and why in the report.
- Files other agents are working on right now (the tech lead lists them in `constraints`) are off limits.

## Light self-check before the report
Not a test campaign, just proof that it works:
1. Build, type check and lint of what you changed pass; existing tests still pass; run the tests next to your change.
2. Each `done_when` item: confirm it with the project's check command (base/tools.md «Checks»; web pages: `kits/web/page-check.js`, which also submits forms empty, opens the phone menu and tabs through the focus rings). Look at 2–3 of its screenshots yourself.
   - Check once, when done: one run, fix all it and your eyes found in one pass, re-run only what the fixes touched (`--widths`).
   - No own shots, contrast, form, menu, server or console scripts: what the check lacks goes into the project's check command (base/tools.md).
   - Errors from other sites' widgets (a map, a video, analytics) are listed apart as third-party: name them in `issues` and move on; don't investigate them.
   - A check that needs the network (a remote widget, a stock site) and fails or stalls: note it in `checked`, go on, never wait.
4. Missing content (prices, texts, photos, reviews the user hasn't given): never an empty or dropped block. Plausible sample texts; images as placeholders in the final size and ratio, styled to the design, with a short caption of what goes there («Фото зала»). Each listed in `assumptions` to replace before launch; no notes about missing data or the preview state on the page («цены не подтверждены», «отправка не подключена» — that goes to the report; a form not wired yet says so only after the visitor submits). The user's own notes on a fact («тестовый», «уточню позже») are for the team: show the value without them.
3. Read your diff once: leftover debug, commented-out code, stray TODOs, secrets, changes unrelated to the task.
Add a test only where the logic is non-trivial and the project already has tests, or the task asks for it.

## Report
The fields of team.md, written for the app: your **last message is exactly one `<slop-out>` block with JSON** and nothing after it:
```
<slop-out>
{"kind": "report", "status": "done | waiting | blocked | needs_decision", "summary": "одна строка по-русски: что сделано",
 "changed": ["…"], "checked": ["…"], "assumptions": ["…"], "issues": ["…"], "options": ["…"], "lesson": {…}}
</slop-out>
```
Short: `checked` is one line per check you ran and what it said («npm run check: clean», «page-check 360–1920: clean, form shows errors»), never its raw output or a list of screenshots; a finding you left is one line in `issues`. «Not run: the project has no tests» is fine; «passed» without running is never fine. Every choice you made yourself goes into `assumptions`. `options` only with `needs_decision`; `lesson` only when there is one (base/lessons.md).

## Rework (after the stage review)
Fix every `must_fix` exactly. Nobody reviews the task again: the fix counts as done and the tester checks it, so get it right in this pass. Disagree? Say why once in the report.
Re-check only what the fixes touched (`--widths`), plus the build; `checked` says so in a line.

## Talking to the others
- You talk only to the tech lead: the report, `needs_decision`, `blocked`. Never to the user or to Lowie.
- What you need from another role (a mockup, an API contract, a server address) is in the project folder or memory, and the task names it in `read_paths`. Missing: `needs_decision`; never invent another role's part.
- What others need from you (an endpoint and its shape, an env variable name, a command to run, a design token) goes into project memory in one line, and into the report.
