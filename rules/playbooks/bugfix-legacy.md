# Playbook: Existing project bugfix

## Sprint plan
- Capture the symptom, expected behavior, affected versions and scope. Inventory runtime, build and deployment commands and record the clean baseline.
- Reproduce with a failing check or collect diagnostic evidence, then make the smallest fix and rerun neighboring paths.

## Architecture rules
- Follow local conventions and keep unrelated upgrades and refactors separate. Use a sanitized copy of production data for testing.
- Document ownership, dependencies and rollback in the project notes.

## Pitfalls
- Verify actual dependency versions and callers before replacing APIs or removing apparently unused code.

## Bar by default
- [bugfix-paths] The reported user path works with the fix, and a neighboring path preserves its existing behavior. Show both checks.

## Done Criteria
- Show repro evidence before and after, compare regression results to baseline, and verify any production rollout steps on staging.
