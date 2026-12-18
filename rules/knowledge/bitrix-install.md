# 1C-Bitrix: install, environment, updates, moving the site
applies_to: «1С-Битрикс: Управление сайтом» locally in Docker, on a VPS (BitrixVM / «Веб-окружение») or hosting with Bitrix support (Beget, Timeweb, REG.RU and others)
verified: imported 2026-12-09
sources: docs.1c-bitrix.ru (install, site_checker, BitrixVM); bxmaximum/bitrix-framework-skills settings, performance, project-structure (MIT)

## The owner's part
- The license (edition: «Старт», «Стандарт», «Малый бизнес», «Бизнес») is a purchase — the owner's decision; a trial runs 30 days. Note it in the plan with the edition the brief needs (shop → «Малый бизнес» or higher).

## Install
1. Environment: VPS with BitrixVM / «1С-Битрикс: Веб-окружение — Linux» (official script, sets nginx + Apache/PHP-FPM, MySQL/Percona, memcached, push server) or hosting with a Bitrix preset. Requirements: PHP 8.1+ (8.2 recommended), MySQL 8 / MariaDB, UTF-8, `mbstring.func_overload = 0`, OPcache on, `memory_limit` ≥ 256M, `max_input_vars` ≥ 10000, `short_open_tag` off.
2. Put `bitrixsetup.php` (from 1c-bitrix.ru, «Установка») into the empty site root and open `https://<domain>/bitrixsetup.php`, or unpack the distribution archive; choose the edition and the UTF-8 option.
3. Installation wizard: license key (or trial), database (created beforehand; user with rights on it only), admin account (not «admin», strong password to the owner), then the solution («Пустой сайт» for custom design, or a Marketplace solution if the brief says so).
4. Right after: `/bitrix/admin/site_checker.php` → «Начать тестирование» — every error fixed (cron, mail, sockets, file permissions, session, time zone); agents on cron, not on hits (`BX_CRONTAB_SUPPORT` + system cron `php -f /bitrix/modules/main/tools/cron_events.php` every minute).
5. Settings: «Настройки продукта» → «Безопасность» level high, «Проактивная защита» on, «Автокеширование» on, composite site («Композитный сайт») for speed if the pages allow; HTTPS everywhere with 301 from http.

## Local, on the user's PC (Docker)
Seen in a run on 2026-12-16: 50 minutes and no site. The distribution downloaded late and slowly, and the wizard was tried through screen control.
1. First, in the background: the distribution archive into scratch, `curl -C -` (resumable). For «Старт» the URL is `https://www.1c-bitrix.ru/download/files/start_encode.tar.gz`, ~300 MB. Other editions: the archive name is inside `bitrixsetup.php`. 1c-bitrix.ru served ~150 KB/s, about half an hour. Set up the environment meanwhile.
2. Environment: Docker Desktop with WSL2 (`docker info`; stopped → start it yourself: `docker desktop start` or `Start-Process` "Docker Desktop.exe", wait for `docker info`; never ask the user), the official Bitrix Docker setup (`env-docker`). Shallow clone or archive goes to scratch; copy only its compose and configs into the project. Ports on 127.0.0.1, the DB folder outside git.
3. Unpack the archive into the site root (`www/`). Open the wizard on `http://127.0.0.1:<port>/` with a headless Playwright script, not by hand or screen control: license (trial), DB (the container host, the password from the keychain), admin. `bitrixsetup.php` in a browser is the slow path: it downloads in steps while its page stays open.
4. Verify with the check command: home page 200, site_checker, and a real admin login. The Playwright script signs in with the password from the keychain, sees the admin panel and signs out. A login form that only opens proves nothing.
- Secrets (2026-12-18: a run stopped six times on «where do the passwords come from»): the app makes them, operation `{"type":"secret","keys":[{"key":"DB_PASSWORD",…},{"key":"DB_ROOT_PASSWORD",…},{"key":"ADMIN_PASSWORD",…}]}`; then a script writes the env files the compose needs (`.env_mysql` and the like) from `SLOP_*` without printing them. They live outside git; the README says how to remake them. Vendor sample keys and certificates never go into git.
- One download file in scratch, resumed with `curl -C -`; check the size and `tar -tzf` before unpacking. Never cut or restart it to keep `git status` clean: scratch is outside the project.
- After `docker compose up`, `docker compose ps` must show ports only on 127.0.0.1. Remove services the setup doesn't need (an ACME client on port 80).

## Updates
- `/bitrix/admin/update_system.php`: platform and modules; first on a copy, after a backup («Резервное копирование» or a server snapshot). Updates need an active license.

## Move / copy the site
- Built-in backup (`/bitrix/admin/dump.php`) → upload `restore.php` and the archive to the new server → `https://<new>/restore.php`. Then check `/bitrix/.settings.php` and `/bitrix/php_interface/dbconn.php` (DB access), domain in «Настройки сайтов», cache cleared (`/bitrix/admin/cache.php`).
- Dev ↔ prod structure changes as code: Sprint.Migration (see bitrix-d7.md), not by hand on prod.

## Verify
- site_checker without errors; the public part and `/bitrix/admin/` open over HTTPS; cron agents run (`/bitrix/admin/agent_list.php` — «Последний запуск» updates).
- Lighthouse on the main pages (web-performance.md).

## Pitfalls
- `mbstring.func_overload` ≠ 0 or a non-UTF-8 database breaks modern modules.
- Agents running «on hits» slow down visitors' page loads; move them to cron.
- Restoring a backup on a server with a different PHP version: check site_checker again.
- Never leave `bitrixsetup.php` / `restore.php` on the server after use.
