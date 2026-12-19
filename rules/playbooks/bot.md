# Playbook: Telegram bot

## Sprint plan
- Prove one conversation with real messages, then add remaining flows and admin operations.

## Architecture rules
- Python 3 with aiogram 3; SQLite for state (PostgreSQL if the brief has many users or an admin panel).
- Long polling by default; webhook when there is a server with HTTPS.
- Runs as a systemd service or Docker container on the user's server; locally with one command for the preview.
- The bot token is a secret: asked when the bot is first started (critical question), kept in the keychain.
- Follow knowledge/telegram-bots.md for webhook authentication and retries, Mini App initData validation, and Stars.
- Deduplicate updates and verify that long work can resume safely.

## What it contains
- /start with a friendly greeting and the main menu as buttons; /help.
- Every flow from the brief with inline or reply keyboards; cancel and back everywhere.
- Human error messages; the bot never goes silent on unexpected input.
- Admin notifications or commands if the brief needs them.
- Bot name, description, about text, commands list and avatar set through BotFather settings (texts written by us).

## Bar by default
- [bot-conversation] Voice and conversation design by telegram-bot-craft.md. Greeting with what the bot can do and the main menu as buttons; an avatar and description set; every reply short, friendly, with the next step as a button.
- [bot-rich] Rich where it helps: photos or cards for items, inline keyboards that edit the message instead of piling new ones, a «typing» status on slow steps.
- [bot-admin] Admin side when there is anything to manage (new orders, stats), even if the brief only hinted at it — as a proposal.

## Pitfalls
- Exercise restart and unexpected input, including back and cancel.

## Done Criteria
- Use knowledge/project-checks.md (Telegram).
- Each flow checked by real messages to the bot; restart keeps state.
- For payments verify duplicate delivery and refund in the test environment.
- Acceptance: Ailee gives the user the bot link.

## Assumptions to state (silent mode)
Menu structure, texts, where data is stored, where the bot runs.
