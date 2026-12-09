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

## Bar by default
- A style and one concept from the client's hints or the business (web-visual-styles.md); mobile first.
- Imagery on every big section: the user's photos, else free-licensed photos (web-images.md), else drawn art or captioned placeholders; never text-only.
- Motion (web-motion.md): reveal on scroll, hover and press, one hero moment; off under reduced motion.
- A rhythm of sections: alternating backgrounds or layouts, one strong accent block, a closing call to action before the footer.
- A real map (Yandex Maps constructor embed, no key), never a drawn scheme; booking by day buttons and time slots.
- A 404 page in the same style.

## Done when
- Lighthouse on mobile ≥ 90 for performance, accessibility, best practices, SEO.
- The form delivers a real test lead.
- Checked at 360, 768 and 1440 px; no horizontal scroll.

## Assumptions to state (silent mode)
Style chosen, texts written by us, images used and their source, where leads go, where it is hosted.
