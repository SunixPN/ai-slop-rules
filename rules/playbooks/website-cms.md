# Playbook: website on a CMS (WordPress, Bitrix and others)

Use when the user names a CMS, edits content themselves, or runs a shop or blog.

## Sprint plan
- Prove editing in staging, then build templates and verify forms or checkout.

## Architecture rules
- WordPress by default; Bitrix when the user names it or needs 1C integration; another CMS only when named.
- Setup steps come from `knowledge/` (`wordpress-ops.md`, `bitrix-install.md`); no recipe: official docs, verify, write a recipe lesson.
- WordPress: a custom block theme, no heavy page builders; a few well-known plugins (security, backups, SEO, forms, cache). Shop: WooCommerce.
- Server: the user's VPS or hosting; PHP and DB versions the CMS recommends; HTTPS.
- Keep core untouched. Use WooCommerce CRUD for HPOS. See knowledge/payments-ru.md.

## Security and care
- Unique admin login, generated password in the keychain, admin path protected, XML-RPC off unless needed, admin file editing off, minor auto-updates.
- Daily backups (files + database) with rotation; check one restore.

## For the user
- A short guide in Russian: how to log in, edit pages, add products or posts. Lowie hands it over at acceptance.

## Bar by default
- [cms-theme] A theme from the designer's chosen direction (roles/des.md; wordpress-theme-craft.md, bitrix-template-craft.md), not a default theme with a logo; demo content: 3–5 pages, posts or products with photos.
- [cms-shop] Shop by shop-ux.md: categories, cards with one photo ratio, sticky buy on phones, one-page checkout, a test order passes, emails in the shop's style.
- [cms-ui] A tidy admin: unused menus/plugins hidden, the user's role sees only what they edit.
- [cms-first-look] Look deferred: the home page is still a deliberate holding page (name, what comes next, contact), never an empty post list; no sample links or theme credits.

## Pitfalls
- Test upgrades and backups in staging before the live CMS.

## Done Criteria
- Install works over HTTPS, pages and forms work, the user's admin exists, backups run, the guide is written.
- Editors exercise each new content type.

## Assumptions to state (silent mode)
Which CMS and why, plugins installed, where backups go.
