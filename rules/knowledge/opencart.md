# OpenCart shops: install, extensions, events, OCMOD, payments
applies_to: OpenCart 4.x (3.x noted), PHP 8.1+, MySQL 8 / MariaDB 10.4+; shared hosting or VPS
verified: imported 2026-12-09
sources: biggora/e-commerce-plugin-skills opencart (MIT); docs.opencart.com

## Install
1. PHP 8.1+ with gd, curl, openssl, mbstring, zip, zlib; Apache mod_rewrite or nginx rewrites; database + user.
2. Upload the release from opencart.com / GitHub releases, open `/install/`, then delete `install/`; move `storage/` outside the web root (the admin dashboard offers it); enable SEO URLs (rename `.htaccess.txt`, settings → SEO URL).
3. Russian store basics: currency RUB, Russian language pack (extension), tax classes, ЮKassa module (official, payments-ru.md), delivery modules (CDEK, Почта России — usually paid, the owner decides), 1C exchange via a CommerceML module.

## Extension types and structure
- Types: module (blocks/widgets), payment, shipping, order total, feed, theme, report, captcha.
- MVC with routes: `admin/` and `catalog/` each have `controller/`, `model/`, `view/template/*.twig`, `language/<code>/`; in OC4 extensions live in `extension/<vendor>/{admin,catalog}/…` with namespaces `Opencart\Admin\Controller\Extension\<Vendor>\…`.
- All strings in language files; settings stored via `model_setting_setting->editSetting('<code>', …)`; permissions for the admin route added on install.
- Package: `.ocmod.zip` mirroring the installation layout (OC4: `install.json` metadata), installed in Extensions → Installer, then Extensions → Extensions → (type) → Install.

## Changing core behavior: events first, OCMOD second
- Events (3.x+): register in the extension's `install()` with `model_setting_event->addEvent(code, description, trigger, action, status, sort)`, e.g. `catalog/controller/checkout/confirm/before`, `catalog/model/catalog/product/getProduct/after`, `admin/view/sale/order_info/before`; remove them in `uninstall()`. Events survive updates and coexist with other extensions.
- OCMOD: XML search/replace patches over core files (`install.xml`), applied into `system/storage/modification/` after Extensions → Modifications → Refresh. Fragile across versions; only when no event fits.
- Never edit core files.

## Payment extension
- `index()` renders the checkout form/button; `confirm()` creates the payment at the gateway and redirects; `callback()` verifies the gateway notification (signature + re-check via API), then `model_checkout_order->addHistory(order_id, status_id)` (OC4; `addOrderHistory` in 3.x). Idempotent on repeats.

## Debugging
- Log: `$this->log->write(...)` → `system/storage/logs/`; clear Twig cache (dashboard gear) after template edits and refresh modifications after OCMOD edits; test on a clean install without other extensions.

## Pitfalls
- SQL: OpenCart has no parameterized queries by default — every value through `$this->db->escape()` or `(int)` casts.
- OC3 and OC4 extensions are not compatible; check the version before buying/installing.
- Nulled extensions carry malware; only the official marketplace or vendor sites.
