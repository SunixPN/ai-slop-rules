# One check command for Telegram, parsers, APIs and scripts
applies_to: non-web checks, including services behind a UI
verified: imported 2026-12-16
sources: Lampa MYD base/tools.md, roles/be.md, playbooks/bot.md, parser-automation.md, script.md, knowledge/telegram-bots.md

## Wire once
Use the project's test runner from `npm run check` or `scripts/check.*`. Record the command under Tools in project memory.
Start from `kits/check/check.js`: it prints failures and a count, the full output goes to a log file.
Keep sanitized fixtures and expected results in tests/. Put run data in a fresh scratch directory.
Run local assertions first, then the bounded real sample. Use test accounts and timeouts.
Exit nonzero on a mismatch or missing required live evidence. Distinguish blocked access from a product bug.
Never print tokens, raw messages or personal data. Stop only processes this run started.

## Telegram
1. Replay a saved /start update through the real dispatcher with isolated state and a recording transport.
   Assert the destination, reply and keyboard. Replay the button callback and assert the next state.
2. Live: start one receiver for a dedicated test bot. Have a test sender send /start in the test chat.
   Observe the actual bot reply at the sender within 30 s. Match chat, bot, time, text and keyboard.
   With no sender available, request one test through Ailee and leave the check pending until confirmed.
3. Report replay and live separately. getMe or a direct sendMessage cannot prove a round trip.
   QA still walks each promised flow and checks state across restart.

## Parser
1. Parse tests/page.html offline. Compare stable IDs, required fields, Unicode and numeric values to expected.json.
   A malformed fixture must give a diagnostic. Simulate rate limiting and check retry bounds without sleeping.
2. Live: fetch one permitted page with a timeout, no pagination or detail fan-out. Honor Retry-After.
   Parse at most five records, compare a field to the source and flag unexpected emptiness or schema drift.
3. Write the sample twice to a disposable sink. Assert the same keys and zero duplicate inserts.
   Report fetched, parsed, rejected and duplicate counts. Verify scheduling separately if requested.

## API
1. Create a disposable test DB, apply migrations and seed known rows. Start the actual service on a free
   local port against that DB. Verify the target before writes. Wait for readiness with a deadline.
2. Execute a table of request examples in the existing HTTP test runner. Adapt paths and statuses to the contract:
   - POST /items with {"name":"tea"} as owner → 201 and an ID. Read that ID back and verify one DB row.
   - POST /items with {} → validation error, row count unchanged.
   - Protected route without credentials or with another test account → expected denial, no data change.
3. Cover each changed route. Check rollback on the disposable DB where migrations changed.
   Close connections and dispose only the DB created for this run, including on failure.

## Script or automation
1. Copy a real sample to scratch. Keep a separate expected result. Hash the original before and after.
2. Run the documented launcher on the copy. Assert exit status and compare output content, names and counts.
   For destructive operations verify dry-run first: no changed files.
3. Run again on the same working copy without resetting output. Assert the documented repeat behavior
   (unchanged output, no duplicate rows or a clean refusal). Also check empty input and a path with spaces.

## Verify
One short result per scenario with actual vs expected and a scratch evidence path on failure.
Repeat the same command after a fix. Never present fixture-only success as live verification.
