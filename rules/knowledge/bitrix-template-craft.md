# A Bitrix site template from the web kit: tokens, component templates, demo catalog, a tidy admin
applies_to: 1C-Bitrix «Управление сайтом» 23+ (Старт/Стандарт/Малый бизнес/Бизнес), D7; shops on the catalog and sale modules
verified: imported 2026-12-09
sources: dev.1c-bitrix.ru (site templates, components, Asset API, catalog import); own web kit (kits/web); bitrix-d7.md, bitrix-install.md

## Steps
1. Template folder `/local/templates/<name>/` (never edit `/bitrix/`): `header.php` (doctype, `$APPLICATION->ShowHead()`, `$APPLICATION->ShowTitle()`, the header markup), `footer.php`, `template_styles.css` (loaded on the site automatically), `styles.css` (styles for the visual editor), `description.php`, `fonts/`, `js/`, `images/`. Assign it in Настройки → Сайты → Шаблон.
2. Tokens: the design's tokens file (from the chosen direction, roles/des.md) + kit `base.css` go into `template_styles.css` (CSS variables on `:root`); fonts self-hosted in `fonts/` with `@font-face` (Cyrillic subsets).
3. Motion and scripts: `use Bitrix\Main\Page\Asset; Asset::getInstance()->addJs(SITE_TEMPLATE_PATH . '/js/motion.js'); Asset::getInstance()->addCss(SITE_TEMPLATE_PATH . '/css/motion.css');` in `header.php` before `ShowHead()`; the `.js` class guard as in the kit.
4. Component look: copy the system template of each used component into `/local/templates/<name>/components/bitrix/<component>/<template>/` (catalog, catalog.section, catalog.element, sale.basket.basket, sale.order.ajax, menu, breadcrumb, news.list) and restyle it with the tokens; keep `result_modifier.php` for data shaping and `template.php` for markup only. Never patch `/bitrix/components/`.
5. Page areas the client edits: include areas (`$APPLICATION->IncludeComponent('bitrix:main.include', …)`) for phone, address, hero texts; news.list / iblocks for repeating blocks (services, reviews, team) so content is edited in the admin, not in PHP.
6. Shop pages per shop-ux.md: catalog grid with one image ratio, smart filter (`catalog.smart.filter`) in a bottom sheet on phones, product page with sticky buy, `sale.order.ajax` restyled to one page; ЮKassa module for payments, delivery services (CDEK module) configured.
7. Demo catalog: the shop wizard's demo data only when it fits; otherwise import a CSV (Магазин → Каталог → Импорт CSV) or create elements via D7 (`\Bitrix\Iblock\Elements\…`, `CIBlockElement::Add` with `CFile::MakeFileArray` for photos), 12–24 products with photos (web-images.md), prices in the catalog's base price type, some offers (SKU) and stock.
8. Admin for the client: a user group «Контент-менеджер» with rights only to the content iblocks, catalog and orders; the main admin stays with us; Настройки → Производительность → composite cache on; a short Russian guide.

## Verify
- The public part matches the design preview at 360, 390, 768, 1440 and 1920 px; the visual editor shows the brand styles (styles.css).
- Monitoring of quality («Монитор качества») and «Проверка системы» without errors; a test order passes through ЮKassa test mode; the composite cache serves pages.

## Pitfalls
- Editing `/bitrix/templates/` or system components: lost on the next update; everything custom lives in `/local/`.
- Ready-made marketplace templates (Аспро and the like) are paid and heavy: the client decides; then restyle within their settings, not their core files.
- Uncached component calls on every hit: set `CACHE_TYPE` `A` and sensible `CACHE_TIME`.
