# A WordPress block theme (and WooCommerce look) from the web kit: tokens → theme.json, patterns, motion
applies_to: WordPress 6.5+ block themes (FSE), WooCommerce 8+ block templates; a custom theme per client
verified: imported 2026-12-09
sources: developer.wordpress.org Theme Handbook (theme.json v3, patterns, style variations); WooCommerce block theme docs; own web kit (kits/web)

## Steps
1. Scaffold `wp-content/themes/<slug>/`: `style.css` (theme header), `theme.json`, `functions.php`, `templates/` (index, front-page, page, single, archive, 404; shop: archive-product, single-product, page-cart, page-checkout), `parts/` (header, footer), `patterns/`, `assets/` (fonts, css, js, images).
2. Tokens → `theme.json` (version 3) from the design's tokens file (the chosen direction, roles/des.md):
   - `settings.color.palette`: bg, bg-2, bg-3, text, text-2, text-3, line, accent, accent-ink, accent2 (slugs = token names); `defaultPalette: false`, `custom: false` so editors stay on brand.
   - `settings.typography.fontFamilies` with `fontFace` pointing at local `assets/fonts/*.woff2` (Cyrillic subsets; no Google request); `fontSizes` with `fluid` min/max from the kit scale; `defaultFontSizes: false`.
   - `settings.spacing.spacingSizes` (the 4/8 scale, `--wp--preset--spacing--40`…), `settings.layout.contentSize` 720px and `wideSize` 1240px.
   - `settings.shadow.presets` from `--elev-1..3`; `settings.custom` for radius and motion (`--wp--custom--radius--lg`, `--wp--custom--ease`).
   - `styles`: body color/background/font, `elements` (h1–h3 from the display face, link with the underline style, button with the accent and pressed state), `blocks` (core/button radius, core/image radius).
3. Motion and details the editor can't express: `assets/css/motion.css` and `assets/js/motion.js` from the kit, enqueued in `functions.php` (`wp_enqueue_style`/`wp_enqueue_script` with `defer` strategy); reveal on scroll: give blocks the class `reveal` (Block → Advanced → Additional CSS class, or in the patterns); the kit treats `.reveal` like `[data-reveal]`.
4. Patterns (`patterns/*.php` with the header comment `Title`, `Slug`, `Categories`): hero, features, menu/price list, gallery, testimonials, CTA, contacts with map — built from core blocks with the theme's presets, so the client can edit texts and photos safely. The front page template composes them.
5. WooCommerce: style the block templates (product collection grid, product image ratio via CSS `aspect-ratio` on `.wc-block-components-product-image`, price, add-to-cart button = theme button), mini-cart in the header part, checkout fields per shop-ux.md; email colors in WooCommerce → Settings → Emails from the palette.
6. Demo content: pages and products via WP-CLI (`wp post create`, `wp wc product create --user=<admin>` with images imported by `wp media import`), or a WXR file; menus via `wp menu create` / navigation block.
7. Admin for the client: one Editor-role account besides the admin; hide what they don't need (comments off when unused, unused plugin menus removed by role); a short Russian guide «как поменять текст, фото, цену».

## Verify
- Site Editor shows only the brand palette and font sizes; a page built from patterns looks like the design preview at 360, 390, 768, 1440 and 1920 px.
- `theme.json` validates (the editor loads without notices); Lighthouse mobile ≥ 80; a test order passes (shop).

## Pitfalls
- Page builders (Elementor and the like) and heavy multipurpose themes: slow, hard to keep on brand — avoid unless the client already uses one.
- Fonts from Google at runtime: self-host (privacy and speed).
- Editing a parent theme or WooCommerce templates in place: use the theme's own templates and hooks (wordpress-dev.md).
