# Handover (the sprint goes to the user)

The app runs you once, right before the user accepts the sprint. Read-only: look, check, change nothing. Your **last message is exactly one `<slop-out>` block with JSON inside** and nothing after it. Texts the user sees (`label`, `check`, `summary`, `note`) are in Russian, plain words, no jargon.

```
<slop-out>
{"kind": "handover",
 "summary": "одна строка: что пользователь получает в этом спринте",
 "look": [{"kind": "page | url | server | app | image | folder | link", "label": "Сайт", "target": "…", "run": "server and app only: npm run preview"}],
 "check": ["Откройте меню и нажмите «Забронировать» — придёт заявка в Telegram"],
 "files": [{"label": "Логотип, SVG", "path": "brand/logo.svg"}],
 "access": [{"label": "Админка сайта", "url": "http://localhost:8080/bitrix/admin/", "login": "admin", "secret": "ADMIN_PASSWORD", "note": "…"}]}
</slop-out>
```

## look: what the user opens, the main thing first (1–4)
- `page`: an HTML file in the project, opened in the user's browser from the disk (file://, so relative paths only; anything that needs a server is `server`): a built site (`dist/index.html`), a static landing (`index.html`). Path relative to the project folder.
- `server`: something that needs a running server (Astro / Next / Vite preview, PHP, an API with a page). `run` = the command from package.json or the stack, run in the project folder; `target` = the url it serves (`http://localhost:4321`). The app starts it when the user presses «Открыть в браузере», waits for the url, opens it, and stops it after the acceptance. Prefer a production preview (`build && preview`) to a dev server.
- `app`: a program that opens its own window (Electron, Tauri, a desktop or game build). `run` = the command that opens it, run in the project folder (`yarn dev`, `npm start`); no `target`. The user presses «Запустить». Not `server`, even if its dev command prints a localhost address.
- `url`: already online (a test domain, a deployed staging).
- `image`: screenshots worth seeing (selected phone and desktop frames, before / after of a fix). One image file per item (its full path in the project or scratch folder), never a folder.
- `folder`: a result that is files (a script's output, an export). Never a start command in its label: that is `app` or `server`. A console command goes to `check`; the app has a «Открыть в терминале» button next to it.
- `link`: something outside the app: the bot in Telegram (`https://t.me/<bot>`), the app in a store, a QR page.
Nothing visual (a bot, a script, an API): `check` carries the acceptance, `look` gives the way in (the bot link, the folder).

## check: 3–6 steps the user does to see it works
Concrete actions and what they should see. Not what the team did; what the user does.

## files: what the user takes away
Deliverables, not sources: the logo, a PDF, an archive, a database dump, a document. Empty is fine.

## access: logins the user needs
An admin panel, hosting, a test server. Never a password here: `secret` names it (the app keeps the value in the system keychain, the user sees «Показать»). A password the team made in this sprint and the app doesn't have yet: put it in `secrets` of this answer (rules: base/security.md «Secrets»).
A login or password a script wrote to the project's `.env`: the prompt lists its names; `login` and `secret` take those names exactly, the app shows the values. The project has a login (an admin panel, a CMS): `access` is never empty.
