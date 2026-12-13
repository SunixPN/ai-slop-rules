# Playbook: landing page

Defaults when the user didn't say otherwise. The user's wishes and an existing project's choices always win.

## Sprint plan
- Agree on the offer and conversion, then design, build and test lead delivery.

## Architecture rules
- Astro, static output, own CSS with design tokens (no heavy UI kit). Minimal JS: only for interactive parts.
- Hosting: the user's server (nginx, HTTPS via Let's Encrypt) if access was given; otherwise a free static host (GitHub Pages or Cloudflare Pages) and the domain later.
- Lead form: sends to Telegram by default (bot token asked when the form is built), email as an alternative; spam protection (honeypot + rate limit).

## What it contains
The user's list of blocks is a minimum: the rest of what fits the business is proposed in the brief and the plan, never silently left out.
- First screen: who you are, what you offer, one main action, a real visual.
- Then what this business's visitors need, picked for it: what's offered with prices, proof (works, reviews, team), answers to their doubts, contacts with map, a closing call to action. This is content, not a section template: its form comes from the concept (prices as a receipt, reviews as a wall of notes).
- Footer with contacts, legal details if given, privacy policy page when there is a form.
- Favicon, title, description, social preview image, `robots.txt`, `sitemap.xml`, analytics only if the user wants it.

## Bar by default
- [landing-direction] A look chosen from three directions (roles/des.md), with one signature move only this site has; mobile first.
- [landing-imagery] Real imagery where the page needs it: the user's photos, else free-licensed photos (web-images.md); captioned placeholders only if photos can't be downloaded (say why).
- [landing-motion] Motion that serves the idea; hover and press states; off under reduced motion.
- [landing-map] A real map (Yandex Maps constructor embed, no key), never a drawn scheme; booking by day buttons and time slots.
- [landing-404] A 404 page in the same style.

## Pitfalls
- Extract patterns from references and use original or licensed assets and copy.
- Derive layout and interaction notes from the reference. Give the LCP image explicit dimensions and prioritize its load.

## Done Criteria
- Lighthouse on mobile ≥ 90 for performance, accessibility, best practices, SEO.
- The form delivers a real test lead.
- `kits/web/layout-check.js` clean at 360–1920 px.

## Assumptions to state (silent mode)
Style chosen, texts written by us, images used and their source, where leads go, where it is hosted.
