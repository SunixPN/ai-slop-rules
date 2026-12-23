# Playbook: landing page

Defaults; the user's wishes and an existing project's choices win.

## Sprint plan
- 1–2 sprints. First: three directions alongside photo search. The user picks in the app's question (lead in silent mode), not at acceptance: never a sprint of their own. Then the designer builds the site. Frontend wires the form, map, SEO files, 404 and hosting in place.

## Architecture rules
- Static HTML, CSS and minimal JS, no build step: the designer's page is the product. Astro only for several pages sharing parts. Own CSS with design tokens, no UI kit.
- Hosting: the user's server (nginx, Let's Encrypt) if given; else GitHub Pages or Cloudflare Pages.
- Lead form: Telegram by default (bot token asked when the form is built), email as an alternative; honeypot + rate limit.

## What it contains
The user's list of blocks is a minimum: propose the rest that fits the business in the brief and plan. A landing is full: usually 8–12 blocks of substance, each with its own job. Shorter only when the user asks. Repeats and padding are not length.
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
- Take patterns from references, never their assets or copy. The LCP image has explicit dimensions and loads first.

## Done Criteria
- Lighthouse on mobile ≥ 90 for performance, accessibility, best practices, SEO.
- The form delivers a real test lead.
- Clean page-check at 360, 390, 768, 1440 and 1920 px.

## Assumptions to state (silent mode)
Style chosen, texts written by us, images used and their source, where leads go, where it is hosted.
