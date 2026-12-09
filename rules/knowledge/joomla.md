# Joomla 5/6 sites and extensions (components, modules, plugins, templates)
applies_to: Joomla 5.x–6.x (code that also runs without the «Backward Compatibility 6» plugin), PHP 8.1+
verified: imported 2026-12-09
sources: joomla-bible-study/joomla-skills joomla, joomla-deprecations, audit-* (GPL-2.0, audits MIT — facts restated); manual.joomla.org, github.com/joomla/joomla-cms

## Sites
- Install via the web installer, remove `installation/`; extensions from the JED (extensions.joomla.org) or vendors; System → Global Configuration: SEF URLs + URL rewriting (rename `htaccess.txt`), HTTPS forced, Multi-factor Authentication for admins.
- Look: template overrides (`templates/<tpl>/html/<extension>/…`) and child templates — never edit extension or core files. Updates: System → Update, check extension compatibility first, backup (Akeeba Backup is the common tool).
- CLI: `php cli/joomla.php` (cache, update, extension, scheduler commands).

## Choosing the extension type
- Component: full app with admin CRUD and front views, own tables (bookings, catalog). Module: a display block fed by data. Plugin: event-driven hooks (content, system, task = scheduled jobs, webservices = REST routes, console). Library: shared PSR-4 code. Template: site shell + overrides.

## Modern code (works on 5 and 6)
- PSR-4 everything in `src/`: `Vendor\Component\Name\Administrator\` → `admin/src/`, `…\Site\` → `site/src/`; a service provider (`services/provider.php`) registers the MVC factory, dispatcher, router.
- Use: `$this->getDatabase()` / injected `DatabaseInterface`, `$db->createQuery()`, `$this->getCurrentUser()` (models) / `getIdentity()`, `\Joomla\Input\Input`, MVCFactory `createModel()`, exceptions for errors, WebAssetManager (`joomla.asset.json`, `useStyle`/`useScript`), PHP native or Symfony Filesystem.
- Avoid (removed or compat-only in 6): `getDbo()`, `Factory::getUser()`, `\Joomla\CMS\Input`, `\Joomla\CMS\Filesystem`, `CMSObject` `get()/set()` on items (they are `stdClass`), `getError()/setError()` on models, `new Model()`.
- CRUD through `AdminModel` + `Table` (checkout/checkin, events, state); list → edit links use `task=<name>.edit`, not `view=`; `Table::check()` throws with language keys; install SQL / update SQL per version, `#__` prefix; DML changes in the install script, not in schema updates.
- Language: every string in `.ini` files with the extension prefix; JS strings registered with `Text::script()` before the template renders.
- Packaging: manifest XML (`<extension>`, `<files>`, `<media>`, `<languages>`, `<scriptfile>`, `<updateservers>`), zip; update server XML with `<targetplatform>` and SHA hashes.

## Security review (the audits' checklist)
- Every state-changing task: `$this->checkToken()` (CSRF) + `authorise('core.edit', '<asset>')` on the specific record (IDOR), backend-only tasks not reachable from site/api.
- SQL: `$db->quoteName()` for identifiers, bound parameters (`->bind()`) or `quote()`/`(int)` for values; list filters allowlisted (`ordering`, `direction`).
- Output escaped (`$this->escape()`, `htmlspecialchars`); uploads checked by type/size, stored outside executable paths; no `eval`, `unserialize` on input; secrets not in config committed to git; redirects only to internal URLs (`Uri::isInternal`).
- Every PHP file starts with `\defined('_JEXEC') or die;`.

## Pitfalls
- Code written against the J3/J4 wiki (docs.joomla.org) often uses removed APIs; cross-check with manual.joomla.org.
- Plugins also load under the console application and the API app — don't assume a web request/document.
