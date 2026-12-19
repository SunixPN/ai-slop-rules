# Playbook: web application

## Sprint plan
- Define contracts, build one end-to-end slice, then add the remaining flows.

## Architecture rules
- Next.js (App Router, TypeScript) on the newest 16.5.x patch (security release 2026-12-15), PostgreSQL with Drizzle ORM; SQLite for tiny apps.
- Auth only when the app needs accounts: email + password with sessions, or login via Telegram/Google if the audience fits.
- Styling: own design tokens + CSS modules or Tailwind; accessible headless components when needed.
- Use a server-only data layer with minimal DTOs. Validate server inputs, and check authentication and ownership in every protected action. Version DB migrations.
- Deploy: Docker Compose on the user's server (app + database + reverse proxy with HTTPS) if access was given; otherwise run locally with a one-command start and offer hosting options through Ailee.

## What it contains
- The core user flows from the brief, end to end, with empty, loading and error states.
- Admin or settings screens only if the brief needs them.
- Database migrations, seed data for the preview, `.env.example`, README with start commands.

## Bar by default
- [webapp-foundation] Built on the kits (the design's tokens + kits/webapp ui.css) by webapp-ui-craft.md; seed data that makes every screen look alive; empty, loading and error states designed, not default.
- [webapp-motion] Small motion on state changes (lists, dialogs, toasts), off under `prefers-reduced-motion`; keyboard shortcuts for the main actions.
- [webapp-onboarding] A first-run hint or an onboarding screen when the app is not obvious.

## Pitfalls
- Keep preview seeds isolated from production and test authorization at the server.

## Done Criteria
- Core flows pass in the browser at phone and desktop widths.
- Type check, lint, build pass; automated tests for the core logic in max mode.
- A clean start from README works.
- Rehearse migrations from empty and prior DBs. Where accounts exist, verify cross-account requests are denied.

## Assumptions to state (silent mode)
Whether there are accounts, which roles exist, where data is stored, where it runs.
