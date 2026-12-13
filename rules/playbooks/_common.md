# Playbook: Common baseline

## Sprint plan
- Turn the brief into an acceptance path and settle the architecture contracts before implementation. Build runnable vertical slices, then verify the demo and prepare the release or handoff.
- Plan independent tasks by file ownership. The executor runs tasks sequentially.

## Architecture rules
- Record stack versions, boundaries, and owners of shared contracts. Keep one authoritative definition per schema or token set.
- Pin dependencies and commit the lockfile; install from it (`npm ci`, `pnpm install --frozen-lockfile`). A bare `npm i <pkg>` takes the newest major (Hono 5, Phaser 4.3 in December 2026): name the major on purpose. Prefer releases older than a day (pnpm `minimumReleaseAge: 1440`) unless a security patch is the reason to update. Set timeouts on external calls, retry idempotent operations with backoff and deduplicate retried writes.

## Pitfalls
- Check unfamiliar APIs against installed versions or official docs before relying on them.
- Exercise the boundary under test with representative input. Keep fixtures and environment-specific URLs out of production configuration.

## Done Criteria
- [common-clean] README clean install, build and test commands exit 0 with captured output.
- [common-static] Lint and typecheck have no errors; shipped paths contain no unfinished TODO.
- [common-secrets] Secret scan is clean and the complete `.env.example` contains names only.
- [common-ui-proof] UI work has 375/768/1440 screenshots and a clean browser console; non-UI work proves no UI surface applies.
- [common-copy] Every user-facing string is real or user-supplied, never placeholder copy.
- [common-readme] README covers run, configuration, deployment and rollback concisely where applicable.
- [common-qa] QA gives a PASS verdict with evidence against the sprint goal and demo.
