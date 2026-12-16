# Playbook: Scheduled parsing and integrations

## Sprint plan
- Define source, sink, schema, volume, schedule and alert owner. Prefer official API, then export/feed, then permitted public HTML.
- Build fetch, parse and write independently. Verify fixtures and a live dry run before scheduling.

## Architecture rules
- Respect access rules and rate limits. Honor Retry-After. Bound retries, timeouts and any retained response data.
- Validate rows, quarantine invalid records and upsert on a stable key. Log run ID, counts, duration and failures.

## Pitfalls
- Treat unexpected zero rows and changed markup as detectable failures. Keep selectors centralized and credentials out of fixtures.

## Bar by default
- [parser-run] Show a representative run with readable counts, actionable failure messages and a repeat run without duplicate output.

## Done Criteria
- Use knowledge/project-checks.md (Parser).
- Show fixture, rate-limit and malformed-input checks. Confirm reruns create zero duplicates and one scheduled run logs counts. Document configuration and key rotation.
