# InSales: widgets (4th generation), themes and API
applies_to: InSales stores (Russian SaaS e-commerce); widgets generation 4, Liquid
verified: imported 2026-12-09
sources: insales/insales-coder, VladimirIvanin/insales-coder (facts only, no license file); insales/insales_api (facts); insales.ru/api docs

## The owner's part
- The store and its plan; an admin account or an API key for the team (Apps → «Разработчикам»); the domain.

## Widgets (the main way to build pages)
- A widget package declares `generation: 4`; files: `snippet.liquid` (markup), `snippet.scss` (styles, the platform wraps them in the widget's selector), optional `snippet.js` (inserted without Liquid rendering), `settings_form.json` (two tabs `content` and `design`, settings grouped in `items`), `settings_data.json` (defaults), `info.json` (type, category, libraries used).
- Category (gallery) and placement are different values (e.g. category `headers`, placement `header`).
- The platform gives `$widget` (the widget root) to JS; never rely on global selectors — other widgets of the same type may be on the page.
- Before inventing a new widget, look at existing ones on the page/section with the same role and reuse structure and settings names.
- Libraries the widget uses directly are declared in its own `info.json`; Liquid objects and filters only from the InSales reference.

## Themes and API
- Themes: Liquid templates in the theme editor or via the themes API; keep custom changes minimal and documented, theme updates may overwrite them.
- REST API: `https://<shop>.myinsales.ru/admin/…` with basic auth (API key + password from the app); limit 500 requests per 5 minutes — batch and back off on 429.
- Integrations: webhooks for orders; 1C exchange through CommerceML or the official 1C module (see 1c-enterprise.md); payments through InSales payment settings (ЮKassa is supported).

## Verify
- The widget shows its settings in the editor, renders with defaults and with edited settings, on mobile and desktop; two copies of the widget on one page don't interfere.

## Pitfalls
- JS written for one widget instance breaks when the merchant adds a second.
- Hardcoded texts instead of settings: the merchant cannot change them.
- Hitting the API limit during imports: queue requests.
