# Playbook: Common baseline

## Sprint plan
- Turn the brief into an acceptance path and settle the architecture contracts before implementation. Build runnable vertical slices, then verify the demo and prepare the release or handoff.
- Group by stage. Tasks with different owners, disjoint writes and no unmet dependencies can run together.

## Architecture rules
- Record stack versions, boundaries, and owners of shared contracts. Keep one authoritative definition per schema or token set.
- Pin dependencies and commit the lockfile; install from it (`npm ci`, `pnpm install --frozen-lockfile`). A bare `npm i <pkg>` takes the newest major (Hono 5, Phaser 4.3 in December 2026): name the major on purpose. Prefer releases older than a day (pnpm `minimumReleaseAge: 1440`) unless a security patch is the reason to update. Set timeouts on external calls, retry idempotent operations with backoff and deduplicate retried writes.

## Pitfalls
- Check unfamiliar APIs against installed versions or official docs before relying on them.
- Exercise the boundary under test with representative input. Keep fixtures and environment-specific URLs out of production configuration.

## Done Criteria
- [common-clean] From a clean start run the README and project check commands. Include install, build and tests where the stack has them. Keep evidence of success.
- [common-static] Run lint and type checks where supported. No errors or unfinished TODOs in shipped paths.
- [common-fit] The platform's edition, plan and add-ons give every must-have of the brief; the check command proves the needed modules load.
- [common-secrets] Secret scan is clean and the complete `.env.example` contains names only.
- [common-ui-proof] Web: page-check screenshots at 360, 390, 768, 1440 and 1920 px, clean console. Native UI: device or window screenshots. For non-UI, show a real run.
- [common-copy] Every user-facing string is real or user-supplied, never placeholder copy.
- [common-readme] README covers run, configuration, deployment and rollback concisely where applicable.
- [common-qa] After the work and fixes, QA confirms the sprint goal and demo with evidence (ready).
