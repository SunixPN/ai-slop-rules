# 1C-Bitrix: install, environment, updates, moving the site
applies_to: «1С-Битрикс: Управление сайтом» on a VPS (BitrixVM / «Веб-окружение») or hosting with Bitrix support (Beget, Timeweb, REG.RU and others)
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
