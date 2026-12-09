# Shared hosting in Russia (Beget, Timeweb, REG.RU, Sprinthost): deploying sites
applies_to: shared (virtual) hosting with a control panel and SSH; PHP sites, static sites, simple Node/Python where the plan supports it
verified: imported 2026-12-09
sources: beget.com/ru/kb, timeweb.com/ru/docs, reg.ru/support (official docs, facts)

## The owner's part
- The hosting plan and the domain (purchases); panel access or SSH credentials for the team. Domain DNS: either the hosting's NS servers or an A record to the hosting IP.

## Steps
1. Panel: add the site/domain, choose the PHP version per site (8.2+), create a MySQL database and user; note the host (often `localhost`), DB name and user prefix (Beget and Timeweb prefix names with the account login).
2. SSH: enable it in the panel (Beget: «SSH», Timeweb: «SSH-доступ»), log in, find the site root (Beget: `~/<domain>/public_html`, Timeweb: `~/<domain>/public_html`; check in the panel). WP-CLI and Composer are usually preinstalled (`wp --info`, `composer -V`); git available on most plans.
3. Files: `git clone`/`git pull` on the server or `rsync -avz --delete ./dist/ <user>@<host>:<root>/` for built static sites; never upload `.git`, `.env`, `node_modules` into the web root.
4. HTTPS: free Let's Encrypt certificate in the panel (Beget «SSL-сертификаты», Timeweb «SSL»), then force https (panel switch or `.htaccess`: `RewriteCond %{HTTPS} off` → 301).
5. CMS installs: one-click installers exist (WordPress, Bitrix, Joomla, OpenCart, MODX) — fine for a start; or WP-CLI (wordpress-ops.md), `bitrixsetup.php` (bitrix-install.md).
6. Cron: in the panel («Планировщик cron» / «Cron»), with the full PHP path for the site's version (e.g. `/usr/local/bin/php8.2` — check the hosting docs).
7. Mail: site forms send through the hosting's SMTP or the owner's mail service (Yandex 360, Mail.ru) with SPF/DKIM records — avoid PHP `mail()` landing in spam.
8. Node/Python apps: only where the plan allows (Timeweb and Beget have specific setups; otherwise use a VPS — vps-deploy.md).

## Apache specifics (most shared hosts run nginx in front of Apache)
- `.htaccess` works: rewrites, redirects, caching headers; `php_value` may be disallowed — use the panel's PHP settings or `.user.ini`.

## Verify
- The site over https with a valid certificate; the CMS admin opens; cron jobs run (panel log or a test entry); a form sends to the owner's mailbox.

## Pitfalls
- Wrong PHP version in the panel (old default) breaks modern CMS versions.
- Database names/users carry the account prefix; the CMS config needs the full names.
- Limits: CPU/memory per account, max execution time, process count — heavy imports run in parts or from cron.
- Paid add-ons (more space, dedicated IP) are purchases — the owner's decision.
