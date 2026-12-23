# Project check command (any stack) — one quiet `npm run check`: failures and a count, the full log in a file

Copy `check.js` to the project's `scripts/check.js`, keep the runner, replace the example steps. `package.json`: `"check": "node scripts/check.js"` (no package.json: run it with node). No dependencies.

- A step is a command (its exit code decides) or a function `ok => …`: call `ok(condition, 'what is checked', 'expected and actual')` for each thing. Several files: `require('./checks/catalog.js')`, each exporting such a function.
- `stop: true`: without it the rest makes no sense (the stack did not start). Every other step runs, so one run shows all failures.
- `parallel: true`: neighbouring steps marked so run together, up to 3 at once; the order of the output stays. Only for steps that share nothing they change: no common database rows, settings, files, ports or mailbox. A step that writes to the site or counts its rows stays unmarked. In a function step use `await sh('command')` from this file, never `spawnSync`: it stops the others.
- What it prints: failed lines, the last lines of a failed command and `N passed, M failed`. Passed lines and full output go to the log it names: open it only to investigate. `--verbose` prints everything, `--only=name,name` runs the steps whose names contain it (while you work; the whole check once at the end). Over 60 s it adds a line with the slowest steps.
- Checked steps add no success output of their own: 140 «OK» lines are read again by every later request of the run.
- An address, a port or a database comes from the environment first, then `.env`: `SITE_URL` lets the same check test a copy (kits/bitrix «Second, clean stack»).
- Never print a password or a token in a detail. Pages: a step runs `kits/web/page-check.js`.
