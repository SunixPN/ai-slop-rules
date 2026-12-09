# A Telegram bot people enjoy using: voice, conversation design, keyboards, formatting, admin side
applies_to: Telegram bots (aiogram 3, grammY); booking, shop, support, info bots; the designer writes the texts, the developer the flows
verified: imported 2026-12-09
sources: Telegram Bot API and Bot Features docs (keyboards, commands, menu button, Mini Apps, formatting); own conversation design practice

## Voice (the bot's «visual style»)
- Pick the tone from the client's words or the business, as for a site (web-visual-styles.md): тёплый and simple for a café, бодрый and short for a gym, вежливый and precise for a clinic. Write 5 sample replies first and keep every text in that voice.
- Short: one idea per message, 1–3 lines; emoji at most one per message and only if the tone allows; «вы» unless the brand is explicitly informal.

## Conversation design
- /start: who the bot is and what it can do in one sentence + the main menu as buttons (2–6). The same menu is always one tap away (reply keyboard or the menu button), and `/menu`, `/help` exist; commands registered with BotFather (`setMyCommands`) with Russian descriptions.
- Every step ends with the next step as buttons; free text only where it is the natural answer (name, address, a question). Validate it kindly and say how to fix («Похоже, в номере не хватает цифр — пример: +7 900 123-45-67»).
- Inline keyboards edit the same message (`editMessageText` / `editMessageReplyMarkup`) when the user moves inside one flow; no pile of stale menus. Buttons say what happens («Записаться на 18:00», not «Далее»); «Назад» and «Отмена» in every flow.
- Choices from lists: up to 8 as buttons (2 per row), more → pages or search; dates and times as a grid of buttons (no free-typed dates).
- Slow steps show `sendChatAction(typing)`; anything over 2 s gets a short «Проверяю расписание…» that is then edited into the result.
- Unknown input never meets silence: a short hint and the menu.

## Formatting and media
- HTML parse mode (escape user text); bold for the key fact, no walls of formatting; prices and times on their own lines.
- Items with a photo and a caption (`sendPhoto`, caption ≤ 1024 chars) or a media group for galleries; the bot's avatar, description and short description set (BotFather) in the same voice.
- A Mini App only when the task needs a real UI (catalog with filters, a seat map); then it uses the web kit and the bot's colors.

## Admin side
- New orders or bookings go to an admin chat or group with buttons («Подтвердить», «Позвонить», «Отменить») that update the user; `/stats` for the owner; admin commands restricted by user id.
- Broadcasts only to users who opted in, with a test send to the admin first.

## Verify
- Walk every flow with real messages on a phone: /start → main tasks → cancel midway → unknown text → restart the bot (state kept). Screenshots of the key screens go to the report.
- Texts read aloud in one voice; no message without a next step.

## Pitfalls
- Long messages with instructions instead of buttons; dead ends after a result; asking the same data twice (remember it).
- Editing a message older than 48 h fails — send a new one; callback data ≤ 64 bytes (store ids, not payloads).
