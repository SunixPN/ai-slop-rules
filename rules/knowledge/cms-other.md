# MODX Revolution and Drupal — install, extend, update safely
applies_to: MODX Revolution 3.x (MiniShop2/MiniShop3 shops), Drupal 10/11; PHP 8.1+, MySQL/MariaDB; shared hosting or VPS
verified: imported 2026-12-09; local Docker notes 2026-12-20 (Drupal and MODX runs)
sources: modx-pro/modx-docs (facts only, no license — it is the official skill for writing docs.modx.pro, not for building sites); docs.modx.com, docs.modx.pro, drupal.org/docs. OpenCart and Joomla have their own files (opencart.md, joomla.md).

## Common rules
- Suggest the CMS the brief or the owner already uses; for a new shop in Russia compare with Bitrix / InSales / WordPress+WooCommerce / OpenCart in the plan (support, ЮKassa, CDEK, 1C exchange modules).
- Never edit core files; updates on a copy first, backup files + DB before.
- Remove installer folders after install (`/setup/` for MODX); strong admin passwords; HTTPS and 301 to one host (seo-technical.md); one-click installers on shared hosting are fine (hosting-ru-shared.md).

## MODX Revolution (custom sites, small shops)
- Install via the setup wizard (`/setup/`, removed after); rename the manager and connectors folders on install when offered; friendly URLs: rename `ht.access` → `.htaccess`, `friendly_urls` on.
- Structure: resources (pages) + templates + chunks (HTML parts) + snippets (PHP) + TVs (extra fields); modern stack — pdoTools with Fenom templates, FormIt for forms, MIGX for repeatable fields.
- Extras from the official repository and modstore.pro through Package Management; Russian ecosystem docs at docs.modx.pro (MiniShop3 storefront, payment gateways such as `msp3YooKassa`, currencies).
- A component package layout: `core/components/<name>/` (PHP, lexicons, model), `assets/components/<name>/` (public files), `_build/` (packaging). Keep site elements as static files so they live in git.
- Docs for any MODX method/snippet: check docs.modx.com (core) and docs.modx.pro (modx-pro extras) — never invent parameters.

## Drupal (complex content, multilingual, enterprise)
- Composer-based: `composer create-project drupal/recommended-project <dir>`; Drush for operations (`drush site:install`, `drush cr`, `drush updb`, `drush cex/cim` — configuration export/import into git).
- Extend with contrib modules (`composer require drupal/<module>`), custom modules in `web/modules/custom`, themes in `web/themes/custom` (Twig, Single Directory Components).
- Config management: develop locally, `drush cex`, commit, deploy, `drush cim` on production — never configure production by hand.
- Security: follow drupal.org security advisories; `composer update drupal/core-* --with-dependencies` + `drush updb` on updates.

## Local on Windows (Docker)
- Drupal: the official `drupal:<major>-apache` image already has PHP with gd, pdo_mysql, opcache, zip and Composer; pick the tag whose PHP meets the core's requirement (`composer check-platform-reqs`). Never compile PHP extensions in your own Dockerfile. MariaDB in a second service.
- Drupal: run Composer inside that image, not in `composer:2` (no gd there). Keep the codebase and `vendor` in the container or a named volume: Composer over a Windows bind mount is slow and hits its 300 s process timeout. Install with `drush site:install standard` (`composer require drush/drush`), the admin and database passwords from `.env`.
- MODX: install from the built release package (modx.com/download); a git clone of modxcms/revolution is a source tree that needs `_build/transport.core.php` first. A `php:<ver>-apache` image with pdo_mysql, gd, zip, plus MariaDB in a second service; the documented CLI install is `php setup/index.php --installmode=new --config=<xml>`, then remove `setup/`.
- Never a database server or PHP installed into Windows for a local site (security.md, confirmations).

## Verify
- Admin and public part over HTTPS; `/setup/` (MODX) gone; a test form/order passes; backups restore.

## Pitfalls
- Nulled (pirated) extras/modules carry malware — official repositories only.
- MODX: elements edited only in the manager are not in git; Drupal: config changed on production is overwritten by the next `cim`.
