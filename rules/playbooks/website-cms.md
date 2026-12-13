# Playbook: website on a CMS (WordPress, Bitrix and others)

Use when the user names a CMS, needs to edit content themselves, or needs a shop or blog they will run.

## Sprint plan
- Prove editing in staging, then build templates and verify forms or checkout.

## Architecture rules
- WordPress by default; Bitrix when the user names it or needs 1C integration; another CMS only when named.
- Setup steps come from `knowledge/` (e.g. `wordpress-ops.md`, `bitrix-install.md`). No recipe yet: follow the official docs, verify, write a recipe lesson.
- WordPress: a custom lightweight theme (block theme) instead of heavy page builders; a few well-known plugins only (security, backups, SEO, forms, cache). Shop: WooCommerce.
- Server: the user's VPS or hosting with the access given; PHP and database versions the CMS currently recommends; HTTPS.
- Keep core untouched. Use WooCommerce CRUD for HPOS. See knowledge/payments-ru.md.

## Security and care
- Unique admin login, generated strong password stored in the keychain, admin path protected, XML-RPC off when not needed, file editing in the admin off, auto-updates for minor versions.
- Daily backups (files + database) with rotation; check one restore.

## For the user
- A short guide in Russian: how to log in, edit pages, add products or posts. Lowie hands it over at acceptance.

## Bar by default
- [cms-theme] A theme from the designer's chosen direction (roles/des.md; wordpress-theme-craft.md, bitrix-template-craft.md), not a default theme with a logo; demo content: 3–5 pages, posts or products with photos.
- [cms-shop] Shop by shop-ux.md: categories, cards with one photo ratio, sticky buy on phones, one-page checkout, a test order passes, emails in the shop's style.
- [cms-ui] A tidy admin: unused menus/plugins hidden, the user's role sees only what they edit.

## Pitfalls
- Test upgrades and backups in staging before changing the live CMS.

## Done Criteria
- Fresh install works over HTTPS, pages and forms work, the user's admin account exists, backups run, the guide is written.
- Editors exercise each new content type.

## Assumptions to state (silent mode)
Which CMS and why, plugins installed, where backups go.
