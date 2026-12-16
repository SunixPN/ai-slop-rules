# Visual direction for a web page or app that doesn't look generated
applies_to: any web UI (landing, site, web app) when the brief leaves the look open
verified: imported 2026-12-09
sources: anthropics/skills frontend-design (Apache-2.0); Owl-Listener/inclusive-design-skills (MIT)

## Rules
1. Ground the look in the subject: its industry, materials, vernacular, audience and the page's one job. A café for students and a dashboard for analysts must not share a style.
2. Plan before code, as a compact token system: 4–6 named hex colors, 1–2 typefaces with roles and a type scale, a layout concept (one sentence + ASCII wireframe, alignment), 2–3 principles. Then review the plan against the brief: anything you would produce for any similar page gets replaced; say what and why.
3. The hero shows the most characteristic thing of the subject's world (headline, image, live demo, interaction). "Big number + small label + gradient accent" only when it is truly best.
4. Typography carries personality: deliberate faces (not the defaults you'd use anywhere), clear scale, lines under ~80 characters, serif body gets a bit more line-height.
5. Structure encodes information: numbering only for real sequences, borders/eyebrows/labels only when they say something.
6. Motion: one orchestrated moment beats scattered effects; motion that answers a user action (open, expand, confirm) is welcome. Always respect prefers-reduced-motion.
7. Spend boldness in one place; keep the rest quiet. Remove one accessory before shipping.
8. Copy is design: user's words not system words ("notifications", not "webhook config"); buttons say what happens ("Save changes"); the same action keeps its name through the flow (Publish → "Published"); errors say what happened and how to fix it, never apologize or stay vague; sentence case; real content, not lorem ipsum.

## Generated-look tells (avoid unless the brief asks for them)
- cream background + serif display + terracotta accent; near-black + one acid-green/vermilion accent; text left + photo in an arch right;
- identical rounded cards with the same soft grey shadow, one radius everywhere, gradient washes;
- ALL-CAPS tracked eyebrow above every heading, "A · B · C" meta strings, "→" on every link, one italic/colored word in a headline;
- fade-and-slide-up on every section, hover lift on every card; purple "AI" gradients.

## Quality floor (without announcing it)
- responsive to 360 px; visible keyboard focus; contrast AA (see web-accessibility.md);
- no layout shift when content loads (reserve sizes; see web-performance.md);
- check CSS specificity: section/element selectors that cancel each other's margins are a common bug.

## Verify
- Screenshots at 360, 390, 768, 1440 and 1920 px; compare with the plan; one memorable element, nothing templated from the list above.

## Pitfalls
- The brief's own words always win, even when they ask for a "generic" look.
- Placeholder copy makes a good layout read as a template: write real, specific text from the brief.
