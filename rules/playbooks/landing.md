# Playbook: landing page

Defaults when the user didn't say otherwise. The user's wishes and an existing project's choices always win.

## Stack
- Astro, static output, own CSS with design tokens (no heavy UI kit). Minimal JS: only for interactive parts.
- Hosting: the user's server (nginx, HTTPS via Let's Encrypt) if access was given; otherwise a free static host (GitHub Pages or Cloudflare Pages) and the domain later.
- Lead form: sends to Telegram by default (bot token asked when the form is built), email as an alternative; spam protection (honeypot + rate limit).

## What it contains
The user's list of blocks is a minimum: the rest of what fits the business is proposed in the brief and the plan, never silently left out.
- First screen: who you are, what you offer, one main action, a real visual.
- Then, picked for the business: benefits, services or products with prices, how it works, works or cases, reviews, team, FAQ, contacts with map, final call to action.
- Footer with contacts, legal details if given, privacy policy page when there is a form.
- Favicon, title, description, social preview image, `robots.txt`, `sitemap.xml`, analytics only if the user wants it.

## Look
- One strong visual idea per site (typography-led, photo-led, illustration-led) matching the business mood.
- Mobile first: most visitors come from phones.

## Done when
- Lighthouse on mobile ≥ 90 for performance, accessibility, best practices, SEO.
- The form delivers a real test lead.
- Checked at 360, 768 and 1440 px; no horizontal scroll.

## Assumptions to state (silent mode)
Style chosen, texts written by us, images used and their source, where leads go, where it is hosted.
