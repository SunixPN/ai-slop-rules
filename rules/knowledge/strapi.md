# Strapi (headless CMS) for a site or app backend
applies_to: Strapi 5 (Document Service API), Node 20/22 LTS, SQLite for dev, PostgreSQL for production
verified: imported 2026-12-09
sources: strapi/skills strapi-docs-mcp, strapi-version-upgrade, strapi-mcp-capabilities (facts only, no license file); agents-inc/skills api-cms-strapi (facts only); docs.strapi.io

## Steps
1. `npx create-strapi@latest <name>` (TypeScript), `npm run develop` → admin at `http://localhost:1337/admin`; the first admin user goes to the owner.
2. Content types: build in the admin (dev mode) or as code in `src/api/<name>/content-types/<name>/schema.json`; shared parts as components (`src/components/`), page builders as dynamic zones. Commit the schema files.
3. Reading/writing in code: Document Service API — `strapi.documents('api::article.article').findMany({ filters, populate, locale, status: 'published' })`; `documentId` is the stable id (not the numeric `id`); drafts and published versions are separate (`publish()`).
4. Public API: Settings → Users & Permissions → Roles → Public: enable only `find`/`findOne` the site needs; for the site's server use an API token (read-only) kept in env, never in the browser bundle.
5. Custom logic: controllers/services/routes in `src/api/<name>/`; policies and middlewares for checks; lifecycle hooks sparingly.
6. Media: local upload in dev; production → S3-compatible storage (Yandex Object Storage, Selectel) via the upload provider plugin.
7. Production: PostgreSQL, `NODE_ENV=production npm run build && npm run start` under PM2 or Docker behind nginx (see vps-deploy.md); env: `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `JWT_SECRET`, `TRANSFER_TOKEN_SALT`, DB settings — generated, kept in env.
8. Content-type changes in production happen through deploys, not the production admin (Content-Type Builder is dev-only).

## Upgrades
- Read the breaking changes first (docs: `/cms/migration/…`), then `npx @strapi/upgrade minor|major|latest` (codemods); never edit versions in package.json by hand; check the Node version the target supports; backup the DB before.
- Docs as Markdown: append `.md` to any `docs.strapi.io` page URL.

## Verify
- Public endpoint `GET /api/<plural>?populate=*` returns only what the site needs; unauthenticated writes return 403; admin opens over HTTPS.

## Pitfalls
- Enabling `create/update/delete` for the Public role by accident.
- Using numeric `id` from v4 habits in v5 code.
- `populate=*` everywhere: heavy responses; populate only needed relations.
