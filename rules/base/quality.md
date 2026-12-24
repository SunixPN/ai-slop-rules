# Quality bar

The result is always good-looking and correct, unless the user explicitly asked for something rough. Economy modes save on process, never on the result.

## Default bar
Aim for portfolio quality plus the playbook's «Bar by default». Show extras as proposals in the brief and plan. The lead verifies the result in the last stage review of the sprint.

## UI pre-delivery checklist
Design applies them, frontend verifies, QA records evidence, the lead checks them in the last stage review.

- [ui-brand] Logo-swap test. If a competitor's logo fits equally well, revise. State a reason from the brief for each choice of palette, type and layout.
- [ui-hierarchy] Use one focal point per screen, varied section weights and a memorable visual anchor.
- [ui-calm] Every element earns its place and its purpose is clear at a glance. Repeated items show only what helps to choose; the rest waits in the opened item. One icon set. Bold in one idea, quiet around it.
- [ui-controls] Web: fields are designed closed and open (list, calendar, time, file, checkbox); no part is left to the browser's default look.
- [ui-copy-imagery] Give each headline a specific audience or outcome. Cut generic hype and formulaic triplets. Use real or honestly illustrative images.
- [ui-motion] Each animation or prominent effect explains a state, action or hierarchy. Keep the reduced-motion version complete under `prefers-reduced-motion`.
- [ui-proof] Use verified proof; invented testimonials, ratings, names, phones and prices only as samples in `assumptions` (task.md 4). Remove unauthorized logos, unsupported numbers, lorem ipsum, example.com, placeholder links, dead links and template names, including in social previews.
- [ui-accessibility] Match the agreed preview and states. Verify contrast, labels, alt text, keyboard navigation and visible focus.
- [ui-responsive-performance] Check 360–1920px, using the page-check matrix for web. Prevent overflow, overlap and layout shifts. Keep heavy assets off the first-paint path and use spacing, radius and shadow tokens consistently.

## Looks
- Russian text uses «quotes», em dashes and non-breaking spaces where needed.

## Content
- Use specific copy. Optimize every image for size, format and loading. Record stock sources in memory.
- Favicon, page titles, meta description and social preview are part of "done".

## Correctness
- It runs from a clean clone with the documented commands.
- The project check passes. Run build, lint, type checks and tests where the stack provides them.
- After any re-run, update every count or output quoted in docs and reports to the latest run; mark a command you could not run «not verified» with the reason.
- Forms validate, errors are shown in human language and fit their field at phone width, empty and loading states exist.

## See it before you hand it over
- For UI changes, open the result in its real browser or target app. Inspect phone and desktop frames where applicable and walk the main path.
- Bots: send real messages. Scripts: run on real input. Installers: install.
