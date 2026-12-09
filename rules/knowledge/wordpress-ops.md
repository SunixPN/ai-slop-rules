# WordPress: install, migrate, update, secure, speed up (WP-CLI)
applies_to: WordPress 6.x, PHP 8.1+, MySQL 8 / MariaDB 10.6+; VPS or shared hosting with SSH (Beget, Timeweb, REG.RU)
verified: imported 2026-12-09
sources: WordPress/agent-skills wp-wpcli-and-ops, wp-performance (GPL — facts restated); elvismdev/claude-wordpress-skills (MIT); developer.wordpress.org, wp-cli.org

## Install
1. Hosting panel: create the database + user, PHP 8.1+; or a VPS (see vps-deploy.md: nginx + PHP-FPM + MariaDB).
2. `wp core download --locale=ru_RU`
3. `wp config create --dbname=<db> --dbuser=<user> --dbpass=<pass> --dbhost=localhost --locale=ru_RU` (password from the owner/hosting, never committed)
4. `wp core install --url=https://<domain> --title="<title>" --admin_user=<not admin> --admin_email=<email>` (the generated password goes to the owner, not to logs)
5. `wp rewrite structure '/%postname%/'`, `wp option update timezone_string Europe/Moscow`, delete demo content and unused default plugins/themes.

## Daily ops
- Target the right site: `--path=<dir>`, `--url=<url>` (multisite); confirm dev/staging/prod before writes.
- Backup before anything risky: `wp db export backup-<date>.sql` + copy `wp-content/uploads`.
- Domain/protocol move: `wp db export` → `wp search-replace 'http://old' 'https://new' --all-tables --dry-run` → same without `--dry-run` (serialized data safe; never raw SQL REPLACE) → `wp cache flush` → `wp rewrite flush`.
- Plugins/themes: `wp plugin install <slug> --activate`, `wp plugin update --all` (staging first), `wp core update` + `wp core update-db`, `wp language core install ru_RU`.
- Cron: `wp cron event list`, `wp cron event run --due-now`; on busy sites set `define('DISABLE_WP_CRON', true)` and a real system cron calling `wp cron event run --due-now` every 5 min.

## Security
- Unique admin login, strong passwords, 2FA plugin; limit login attempts; `define('DISALLOW_FILE_EDIT', true)`; fresh salts (`wp config shuffle-salts`).
- Files 644, directories 755, `wp-config.php` 600/640; no PHP execution in `uploads/` (nginx `location ~* /uploads/.*\.php$ { deny all; }`).
- Updates on; few, maintained plugins only; no nulled themes/plugins ever.
- `xmlrpc.php` blocked unless needed; REST user enumeration closed if the site has no public authors.

## Speed
- Measure: `wp doctor check --all` (package `wp-cli/doctor-command`), `wp profile stage` / `wp profile hook` (`wp-cli/profile-command`), Query Monitor.
- Big autoloaded options (> ~800 KB total) → stop autoloading the large ones; persistent object cache (Redis + plugin) on VPS; page cache (hosting cache / WP Super Cache / nginx fastcgi_cache); image optimization (WebP/AVIF) and lazy loading; PHP OPcache on.
- Code smells: `query_posts()`, `posts_per_page => -1`, queries inside loops, `meta_query` value scans, `LIKE '%x%'`, `session_start()` (kills page cache), remote HTTP on every request, admin-ajax polling.

## Verify
- `wp core verify-checksums`, `wp plugin verify-checksums --all` (detects tampered files); site and `/wp-admin` open over HTTPS; Lighthouse (web-performance.md).

## Pitfalls
- `search-replace` without `--dry-run` and backup; editing the DB with SQL breaks serialized strings.
- Updating plugins on production first.
- A staging site left indexable: "Discourage search engines" on staging only.
