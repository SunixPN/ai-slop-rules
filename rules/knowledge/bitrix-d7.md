# 1C-Bitrix development the D7 way (/local, ORM, components, cache, security)
applies_to: 1C-Bitrix «Управление сайтом» / Bitrix24 on-premise, main 23+ (newest features need main 26.x), PHP 8.1+
verified: imported 2026-12-09
sources: bxmaximum/bitrix-framework-skills — project-structure, orm, iblocks, components, controllers, caching, security, cms-basics, sale, catalog (MIT); docs.1c-bitrix.ru, dev.1c-bitrix.ru

## Structure
- `/bitrix/` is the core and Marketplace modules: never edit, updates overwrite it. All project code goes to `/local/`: `templates/<site>/`, `components/<vendor>/`, `modules/<vendor.module>/`, `php_interface/init.php`, `routes/`.
- `init.php`: only early constants and event handlers that belong to no module; everything else in a module with PSR-4 classes in `lib/` (`Vendor\Module\…` → `lib/…`).
- Composer: `composer.json` outside `DOCUMENT_ROOT`, connected in `.settings.php` (`'composer' => ['value' => ['config_path' => '../composer.json']]`); never install packages into `/bitrix/`.
- A core component's look is changed by copying its template to `/local/templates/<site>/components/bitrix/<name>/<tpl>/`, not by editing it.

## Code
- New code: D7 API (`Bitrix\Main\…`), not the legacy globals (`CIBlockElement::GetList`, `$DB->Query` with concatenated SQL, `$USER`, `$APPLICATION`) unless the API has no D7 equivalent.
- `Loader::includeModule('iblock')` before using a module.
- ORM: `XxxTable::query()->setSelect([...])->setFilter([...])->fetchCollection()`; namespace `Bitrix\Main\ORM\*` (not the deprecated `Bitrix\Main\Entity`). User input never goes into `select`/`order`/`group`/`runtime` without an allowlist. `add/update/delete` fire events and clear cache; direct SQL and bulk helpers don't — call `XxxTable::cleanCache()` after them.
- Infoblocks: give new infoblocks an `API_CODE` to get ORM classes (`\Bitrix\Iblock\Elements\Element<ApiCode>Table`); find infoblocks, properties and list values by CODE / API_CODE / XML_ID — IDs differ between environments. ORM doesn't check infoblock permissions.
- Components: own ones in `/local/components/<vendor>/`; logic in `class.php` and services, the template only prints `$arResult` escaped; `onPrepareComponentParams()` casts every parameter; AJAX via `Controllerable` + `BX.ajax.runComponentAction()`.
- Controllers: action = input → service → `Result` / `addErrors()`; default filters Authentication + HttpMethod + Csrf; JSON for `BX.ajax.runAction()`.
- Assets: `Asset::getInstance()->addCss/addJs()`, `Extension::load()`; JS extensions in `/local/js/`.
- Migrations: the Sprint.Migration module (`sprint.migration`) so infoblocks, properties and settings move between dev and prod as code.

## Cache
- Cache key includes every input that changes the output: site, language, user groups, page, filter. Empty/error result → `abortResultCache()`.
- Tagged cache (`TaggedCache`, `iblock_id_<N>` tags) cleared when the data changes; own data gets its own cache dir.

## Security
- Untrusted: request data, DB settings, imports, REST payloads. Escape for the context: HTML `htmlspecialcharsbx()`, JS `Json::encode()`, URLs from an allowlist of schemes.
- CSRF: `check_bitrix_sessid()` / `bitrix_sessid_post()` in classic forms; controllers do it by filter. Authentication ≠ permission: check access to the object in every action.
- User input never reaches `CFile::MakeFileArray`, `file_get_contents`, `unserialize`, redirects without checks.
- Enable the «Проактивная защита» module (WAF, admin session protection), 2FA for admins.

## Shop (sale / catalog)
- Prices, SKU (offers), stock: `catalog` module; basket/order: `Bitrix\Sale\Basket`, `Order::create()`, `$order->save()`; payment systems as handlers (ЮKassa has an official module, see payments-ru.md); 1C exchange via CommerceML (`/bitrix/admin/1c_exchange.php`, see 1c-enterprise.md).

## Pitfalls
- Editing `/bitrix/` files: lost on the next update.
- Hardcoded infoblock IDs break on another environment.
- Forgetting the cache key part for user groups shows one user's prices or content to another.
