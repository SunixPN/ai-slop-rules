# Playbook: script or automation

## Sprint plan
- Prove the output with a real sample, then add the launcher and failure handling.

## Architecture rules
- Python 3 by default (Node when the job is web-heavy or the user's environment is JS). Dependencies pinned.
- Configuration in a file or environment variables, secrets in the keychain or `.env` (gitignored).
- Windows-friendly: a `run.bat` / `run.ps1` launcher next to the script; scheduling via Task Scheduler or cron if the brief needs it.

## What it contains
- Clear progress and result messages in Russian; a log file for long jobs.
- Safe by default: a dry-run flag for anything that changes or deletes data; never touches files outside the folders it was given.
- README in Russian: what it does, how to run, how to configure.

## Bar by default
- [script-feedback] Clear Russian progress (a progress bar for long jobs), a short summary at the end with what changed and where the result is.
- [script-safety] A dry run shown by default for anything destructive; a ready-made launcher and schedule example.

## Pitfalls
- Check input boundaries and reruns before enabling writes or scheduling.

## Done Criteria
- Use knowledge/project-checks.md (Script).
- Runs on real sample input and gives the expected result; re-running doesn't break anything.

## Assumptions to state (silent mode)
Input and output locations, schedule, what happens on errors.
