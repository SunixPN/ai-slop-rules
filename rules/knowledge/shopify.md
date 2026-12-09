# Shopify: themes (Liquid, Online Store 2.0) and apps
applies_to: Shopify stores; Shopify CLI 3.x, Node 20+; theme architecture of Dawn / Horizon
verified: imported 2026-12-09
sources: Shopify/agent-skills shopify-liquid, shopify-admin, shopify-functions, shopify-dev (facts only, no license file); dragnoir/Shopify-agent-skills, kgelster/awesome-ecom-skills (facts only); shopify.dev

## The owner's part
- The store and its plan, a staff/collaborator account for the team, payment provider and domain. Shopify does not serve stores registered in Russia; flag it in the plan if the brief is for a Russian business.

## Theme
- Start from the store's theme or Dawn/Horizon: `shopify theme init`, `shopify theme dev --store <store>` (live preview), `shopify theme push --unpublished` (never overwrite the live theme without the owner), `shopify theme check` (linter).
- Folders: `layout/theme.liquid` (must output `{{ content_for_header }}` and `{{ content_for_layout }}`), `templates/*.json` (which sections a page has — merchants edit them), `sections/` (customizable modules with `{% schema %}` settings and blocks), `blocks/` (theme blocks, nestable), `snippets/` (reused fragments via `{% render %}`, with a `{% doc %}` header), `config/settings_schema.json`, `locales/*.json` (`{{ 'key' | t }}`), `assets/`.
- Everything the merchant should change goes into section/block settings, not hardcoded text. Per-component CSS/JS with `{% stylesheet %}` / `{% javascript %}` inside sections, blocks, snippets; only critical CSS in assets.
- Images: `image_url` + `image_tag` with widths/`sizes`; lazy below the fold.
- Custom data: metafields and metaobjects (define them in admin or via API) instead of hacks in descriptions.

## Apps and API
- Apps: `shopify app init` (Remix template), Admin GraphQL API (REST is legacy), webhooks with HMAC verification, Polaris UI for admin pages, checkout/customer-account UI extensions.
- Shopify Functions (discounts, delivery and payment customization) in Rust or JS with input queries; no network calls inside.
- Headless storefront: Hydrogen + Storefront API.
- Rate limits: GraphQL cost-based throttling — read `extensions.cost`, back off.

## Verify
- `shopify theme check` clean; theme editor shows the new sections with settings; Lighthouse on home/product/collection (web-performance.md); test checkout in test mode (Bogus Gateway).

## Pitfalls
- Editing the live theme directly; always an unpublished copy and the owner publishes.
- Apps installed for one feature add scripts to every page — check their speed cost.
- Bulk product changes through CSV/Matrixify: blank cells can erase data; export first, change only needed columns.
