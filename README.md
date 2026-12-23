# lampa-myd-rules

The shared rules of [Lampa MYD](https://github.com/SunixPN/lampa-myd): what every AI agent of the app gets in its prompt (`rules/`), and the inbox where the agents' lessons arrive (issues). Written for the owner and for anyone reading the repository.

## How it works
1. **An agent learns something** (a general rule, or a recipe for setting something up) and the fix is proven: review passed, tests passed, the user accepted. The app checks the lesson by code and sends it here as an issue. The app's token can only create issues: it can't touch files.
2. **Inbox** (`.github/workflows/inbox.yml`, code only): format, size, secrets, personal data, injections, duplicates (counted as confirmations), at most 10 a day per install. Failed → closed with the reasons. Passed → label `candidate`.
3. **Review** (`npm run review` = `node scripts/review.mjs --cli claude-us`, on the owner's own computer): the owner's local Claude Code on their Claude subscription, Opus 5.6 · medium. No Claude token is stored on GitHub. A curator folds the good lessons into `rules/` in its own words; a judge with a clean context gets the exact diff from git, checks every change against a checklist and undoes what fails. `npm run judge:test` checks the judge itself on made-up bad lessons (after changing the model or `JUDGE.md`). Claude has no shell, network, MCP servers or GitHub access in these runs.
4. **Code checks** (`scripts/check-rules.mjs`): protected files untouched (`base/security.md`, `manifest.json`, `protocols/`, the kits' code), only files named by an accepted lesson, small change, byte budgets, no secrets. Then a pull request with a table «lesson → decision → why»; every issue gets an answer.
5. **Publish** (`publish.yml`): after the PR is merged, a release `rules-vN` with `rules-bundle.json`. The app downloads it when a new project starts; the installer keeps its own copy for offline use.

**Rollback:** revert the commit on `main`. The revert publishes a new version with the old text.

## Files
- `rules/` — the rules (format: `rules/README.md`).
- `review/CURATOR.md`, `review/JUDGE.md` — the reviewer's instructions.
- `scripts/` — the filter (`lesson-filter.mjs`, the same file the app uses), inbox, review steps, checks, bundle.
