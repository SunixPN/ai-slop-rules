# WordPress development: themes, blocks, plugins, REST
applies_to: WordPress 6.5+ (block themes, theme.json v3), PHP 8.1+, Node 20+ for block builds
verified: imported 2026-12-09
sources: WordPress/agent-skills wp-plugin-development, wp-block-development, wp-block-themes, wp-rest-api, wp-env, wp-playground (GPL — facts restated); guramzhgamadze/WordPress-Elementor-Skill (facts only); developer.wordpress.org

## Choose
- Simple marketing site the owner edits → block theme (Full Site Editing) + patterns; no page builder unless the owner already uses one (Elementor).
- Custom behavior → a small plugin (never logic in the theme's functions.php if it must survive a theme switch).
- Local environment: `npx @wordpress/env start` (Docker) or WordPress Playground (`npx @wp-playground/cli server`) for quick, disposable sites.

## Block theme
- Files: `style.css` (header), `theme.json` (settings: palette, fonts, spacing scale, layout `contentSize`/`wideSize`; styles), `templates/*.html`, `parts/header.html`, `parts/footer.html`, `patterns/*.php`.
- Design tokens live in theme.json (presets → CSS variables `--wp--preset--color--<slug>`); fonts via `fontFamilies` + `fontFace` (local files, not Google CDN, for speed and privacy).
- Patterns for owner-editable sections; lock what must not break (`templateLock`).

## Custom blocks
- `npx @wordpress/create-block@latest <name>`; `block.json` is the source of truth (apiVersion 3, attributes, supports, `render` for dynamic blocks); build with `@wordpress/scripts` (`npm run build`).
- Static blocks: changing `save()` markup needs a `deprecated` entry or old content breaks ("This block contains unexpected content"). Prefer dynamic (PHP `render.php`) for anything that may change.
- Front-end interactivity: Interactivity API (`viewScriptModule`, `data-wp-*` directives) instead of custom jQuery.

## Plugin
- One main file with the plugin header; a namespace or prefix for everything; hooks registered in one place; admin code behind admin hooks; nothing heavy at file load.
- Lifecycle: activation/deactivation hooks at top level; flush rewrite rules only after registering post types; explicit `uninstall.php`.
- Settings API (`register_setting` with `sanitize_callback`), options for small config, custom tables only when needed (via `dbDelta`).
- Security on every handler: nonce (`wp_verify_nonce`/`check_admin_referer`) + capability (`current_user_can`); sanitize input early (`sanitize_text_field`, `absint`, `wp_unslash`), escape output late (`esc_html`, `esc_attr`, `esc_url`, `wp_kses_post`); `$wpdb->prepare()` for SQL.
- i18n: `__()` / `esc_html__()` with a text domain.

## REST API
- `register_rest_route('<ns>/v1', '/<route>', ['methods' => 'GET', 'callback' => …, 'permission_callback' => …, 'args' => [validation]])` — `permission_callback` is mandatory (`__return_true` only for truly public data).
- Auth for external clients: Application Passwords over HTTPS; from the site's own JS: cookie + `X-WP-Nonce` (`wp_create_nonce('wp_rest')`).
- Custom post types: `show_in_rest => true` to get the block editor and endpoints.

## Verify
- `define('WP_DEBUG', true)` + `WP_DEBUG_LOG` on dev: no notices; PHPStan with WordPress stubs (`szepeviktor/phpstan-wordpress`); PHPCS with WordPress Coding Standards; Plugin Check plugin before release.

## Pitfalls
- Enqueue assets with `wp_enqueue_script/style` + version; never hardcode `<script>` in templates.
- Never edit core or a third-party theme directly — child theme or plugin.
- wp.org directory rules (if publishing): GPL-compatible, no external calls without consent, no obfuscated code.
