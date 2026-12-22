# 1C-Bitrix: install, environment, updates, moving the site
applies_to: «1С-Битрикс: Управление сайтом» locally in Docker, on a VPS (BitrixVM / «Веб-окружение») or hosting with Bitrix support (Beget, Timeweb, REG.RU and others)
verified: imported 2026-12-09
sources: docs.1c-bitrix.ru (install, site_checker, BitrixVM); bxmaximum/bitrix-framework-skills settings, performance, project-structure (MIT)

## The owner's part
- Buying a license is the owner's decision; a free 30-day trial of any edition is not a purchase. Pick the edition before install: a shop (cart, orders, payment, sizes as SKUs) needs the catalog and sale modules, «Малый бизнес» or «Бизнес»; «Старт» and «Стандарт» lack them. Name it in the plan and the install task; the check command confirms the modules load (`CModule::IncludeModule`).

## Install
1. Environment: BitrixVM or hosting with a Bitrix preset. PHP 8.1+ (8.2 recommended), MySQL 8 / MariaDB, UTF-8, `mbstring.func_overload = 0`, OPcache on, `memory_limit` ≥ 256M, `max_input_vars` ≥ 10000. Local «Старт» 26.150 requires short_open_tag=On.
2. Put `bitrixsetup.php` (from 1c-bitrix.ru, «Установка») into the empty site root and open `https://<domain>/bitrixsetup.php`, or unpack the distribution archive; choose the edition and the UTF-8 option.
3. Installation wizard: license key (or trial), database (created beforehand; user with rights on it only), admin account (not «admin», strong password to the owner), then the solution («Пустой сайт» for custom design, or a Marketplace solution if the brief says so).
4. Right after: `/bitrix/admin/site_checker.php` → «Начать тестирование» — every error fixed (cron, mail, sockets, file permissions, session, time zone); agents on cron, not on hits (`BX_CRONTAB_SUPPORT` + system cron `php -f /bitrix/modules/main/tools/cron_events.php` every minute).
5. Settings: «Настройки продукта» → «Безопасность» level high, «Проактивная защита» on, «Автокеширование» on, composite site if the pages allow; HTTPS everywhere with 301 from http.

## Local, on the user's PC (Docker)
1. Read https://www.1c-bitrix.ru/download/cms.php as an HTML catalog only. Resolve the edition's direct ZIP link and SHA-256 there. Use app download with that URL, .zip filename and checksum into scratch. Verify signature and re-use a matching download. Consult kits/bitrix/README.md once. Prefer local.js for supported demos (services demo; a shop: BX_SOLUTION=eshop). Confirm the owner's license consent before proceeding.
2. Docker Desktop with WSL2: check docker info, start with docker desktop start if stopped. Get official env-docker in scratch. Copy only compose and configs. Keep DB outside git.
3. On Windows unpack inside Docker into an empty named volume shared by PHP and nginx (slow copying on NTFS binds). Set ownership for the PHP worker. Document the volume and backup. Use a fresh DB with its own user. Run the headless Playwright wizard as one app operation: trial, DB, admin, bundled solution, finish. Inspect visible fields at each step (create_admin uses __wiz_admin_password, not __wiz_password).
4. Verify public content, then in a fresh session sign in with the keychain password, reopen /bitrix/admin/, verify dashboard and site_checker, sign out. HTTP 200 alone proves nothing.
- Check visible errors before every wizard wait. «Срок работы пробной версии продукта истек» inside create_modules is terminal even at HTTP 200. Exit nonzero. Log only step, percent and error class.
- Check clocks, trial mode and archive. Preserve partial work and inspect the wizard first. Resume safely where possible. Only if recovery is impossible and authorized, try once in a separate clean webroot and empty DB. Never change clocks, patch licensing or cycle DBs against stale files. If still blocked, report evidence and vendor support. A fresh demo needs no paid key.
- Secrets: the app makes them, operation `{"type":"secret","keys":[{"key":"DB_PASSWORD",…},{"key":"DB_ROOT_PASSWORD",…},{"key":"ADMIN_PASSWORD",…}]}`; then a script writes the env files the compose needs (`.env_mysql` and the like) from `SLOP_*` without printing them. They live outside git; the README says how to remake them. Vendor sample keys and certificates never go into git.
- Verify format, size and checksum before extracting. Use local.js unpack in the Linux container for ZIP. Check timezone alignment, the distribution’s DB requirements and worker permissions before starting the wizard.
- After `docker compose up`, `docker compose ps` must show ports only on 127.0.0.1. Remove services the setup doesn't need (an ACME client on port 80).

- A second, clean stack: kits/bitrix README «Second, clean stack».

## Updates
- `/bitrix/admin/update_system.php`: platform and modules; first on a copy, after a backup («Резервное копирование» or a server snapshot). Updates need an active license.

## Move / copy the site
- Built-in backup (`/bitrix/admin/dump.php`) → upload `restore.php` and the archive to the new server → `https://<new>/restore.php`. Then check `/bitrix/.settings.php` and `/bitrix/php_interface/dbconn.php` (DB access), domain in «Настройки сайтов», cache cleared (`/bitrix/admin/cache.php`).
- Dev ↔ prod structure changes as code: Sprint.Migration (see bitrix-d7.md), not by hand on prod.

## Verify
- site_checker without errors; the public part and `/bitrix/admin/` open over HTTPS; cron agents run (`/bitrix/admin/agent_list.php` — «Последний запуск» updates).

## Pitfalls
- `mbstring.func_overload` ≠ 0 or a non-UTF-8 database breaks modern modules.
- Agents running «on hits» slow down visitors' page loads; move them to cron.
- Never leave `bitrixsetup.php` / `restore.php` on the server after use.
