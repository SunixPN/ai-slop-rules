# Telegram bots: aiogram 3 (Python) or grammY (TypeScript), webhooks, payments, hosting
applies_to: Bot API (check the current version), aiogram 3.x, grammY 1.x; VPS or any host with HTTPS
verified: imported 2026-12-09, updated 2026-12-13
sources: nyxandro/telegram-bot-development-skill (MIT); Aztech-1729/telegram-skills aiogram, javascript, payments-stars (facts only, no license); core.telegram.org/bots/api

## The owner's part
- Creates the bot in @BotFather and gives the token through the app's secrets (never in chat or code); BotFather settings the team lists for them: name, description, about, commands menu, privacy mode (groups), inline mode, Mini App URL, payments provider.

## Rules
- Check the current Bot API version and the installed library's support before using a method (changelog: core.telegram.org/bots/api-changelog); use documented names and limits, not remembered ones.
- Token only on the server, in env; never in logs, client code or file URLs.
- Delivery is at least once: handlers idempotent on `update_id`; side effects safe to repeat.
- One consumer per token: polling OR webhook. Webhook: HTTPS, `secret_token` checked from the `X-Telegram-Bot-Api-Secret-Token` header, answer 200 fast, do the work after. The secret is 1–256 characters of `A-Z a-z 0-9 _ -` only.
- Bot API 10.5 (2026-11-22): `getMe` returns `BotFullInfo` and some fields left `User`; 10.4 renamed `StoryAreaPosition` to `AreaPosition`. Confirm the pinned aiogram / grammY version supports what you call.
- Set `allowed_updates` to what you handle (callback_query, my_chat_member… are opt-in for some setups).
- Answer every callback query (`answerCallbackQuery`) and every message, errors included — silence looks broken.
- Buttons over typed commands; edit the message in place for menus; confirm destructive actions; long texts split under 4096 chars; escape user text for the parse mode (or send without parse mode).
- All input is untrusted: callback data (≤ 64 bytes, validate and check permissions server-side), deep-link payloads, Mini App `initData` (verify its hash with the bot token on the server).
- 429: wait exactly `retry_after`; broadcasts are paced (~30 msg/s overall, 1 msg/s per chat) and resumable.

## aiogram 3
- `Dispatcher` + `Router`s; handler order = first match; explicit filters (`F.text`, states); `DefaultBotProperties(parse_mode=…)`.
- FSM: `MemoryStorage` only for dev — Redis storage in production (state survives restarts).
- Middlewares for DB sessions/i18n/throttling; services injected, no global mutable state.
- Webhook via aiohttp (`SimpleRequestHandler`, `setup_application`) or polling `dp.start_polling(bot)` for simple bots.

## grammY
- `new Bot(token)`, `bot.command`, `bot.callbackQuery`, `bot.on('message:text')`; sessions plugin with a persistent adapter; conversations plugin for multi-step flows; `@grammyjs/runner` for concurrent polling; `webhookCallback(bot, 'express'|'hono'…)` for webhooks; auto-retry plugin for 429.

## Payments
- Digital goods inside Telegram: Telegram Stars only (currency `XTR`, empty provider token); deliver on `successful_payment`, never on `pre_checkout_query`; answer pre-checkout within 10 s; support `/paysupport`; refunds via `refundStarPayment`.
- Physical goods/services in Russia: a payment provider from BotFather (ЮKassa and others) with `sendInvoice`, or a payment link to the site (payments-ru.md); fiscal receipts (54-FZ) are the provider's/owner's setup.

## Hosting
- Small bot: polling under systemd/PM2/Docker on a VPS (vps-deploy.md). Webhooks need a domain with HTTPS on 443/80/88/8443.
- Store data in SQLite/PostgreSQL, not in memory; log errors without tokens or personal data.
- Hono under a webhook (Workers or Node): Hono 5 (2026-12-08) is ESM only, needs Node ≥ 22.12, moves runtime adapters to `@hono/*` and invalidates v4 signed cookies. Pin `hono@~4.13` in an existing project until its migration guide is done; a new project starts on 5. In v5 a thrown non-Error becomes a 500 and Telegram resends the update: catch inside the handler and still answer 200.
- WebSocket servers on `ws` (bot panels, live admin): `ws` ≥ 8.23.0 (CVE-2026-140009, memory DoS through Ping floods); check the lockfile, not only package.json.

## Verify
- A dedicated test bot (token from the owner) for live checks; every command and button answers; restart keeps FSM state; webhook `getWebhookInfo` shows no errors.

## Pitfalls
- Running polling and a webhook (or two instances) on one token: updates are lost or conflict.
- Privacy mode on: the bot sees only commands in groups.
- Personal data of users: privacy policy (BotFather has a field), minimal collection, deletion on request.
