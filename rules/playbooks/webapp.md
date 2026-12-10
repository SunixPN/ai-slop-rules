# Playbook: web application

## Stack
- Next.js (App Router, TypeScript), PostgreSQL with Drizzle ORM; SQLite for single-user or tiny apps.
- Auth only when the app needs accounts: email + password with sessions, or login via Telegram/Google if the audience fits.
- Styling: own design tokens + CSS modules or Tailwind; accessible headless components when needed.
- Deploy: Docker Compose on the user's server (app + database + reverse proxy with HTTPS) if access was given; otherwise run locally with a one-command start and offer hosting options through Lowie.

## What it contains
- The core user flows from the brief, end to end, with empty, loading and error states.
- Admin or settings screens only if the brief needs them.
- Database migrations, seed data for the preview, `.env.example`, README with start commands.

## Bar by default
- Built on the kits (the design's tokens + kits/webapp ui.css) by webapp-ui-craft.md; seed data that makes every screen look alive; empty, loading and error states designed, not default.
- Small motion on state changes (lists, dialogs, toasts), off under `prefers-reduced-motion`; keyboard shortcuts for the main actions.
- A first-run hint or an onboarding screen when the app is not obvious.

## Done when
- Core flows pass in the browser at phone and desktop widths.
- Type check, lint, build pass; automated tests for the core logic in max mode.
- A clean start from README works.

## Assumptions to state (silent mode)
Whether there are accounts, which roles exist, where data is stored, where it runs.
