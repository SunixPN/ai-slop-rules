# Playbook: Migration or upgrade

## Sprint plan
- Agree downtime, scope and owners. Inventory URLs, jobs, queues, uploads, credentials and third-party integrations. Write a parity checklist.
- Rehearse transfer and rollback on a copy. Follow official guides for each major upgrade step. Measure rehearsal duration before planning cutover.

## Architecture rules
- Preserve behavior and URLs or provide a tested redirect map. Compare data counts and representative records and media.
- For applicable cutovers, coordinate the write freeze, final sync, routing and callback changes. Keep the prior environment recoverable for the agreed rollback window.

## Pitfalls
- Verify background jobs, mail, payment callbacks, encodings and SEO independently of homepage availability.

## Bar by default
- [migration-parity] Show the sprint's promised parity checks on the target environment and identify the rollback artifact for the changes made.

## Done Criteria
- Record parity, redirects, data integrity, integration smoke tests and rollback rehearsal. Confirm owners and rollback triggers before cutover.
