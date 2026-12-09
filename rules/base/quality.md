# Quality bar

The result is always good-looking and correct, unless the user explicitly asked for something rough. Economy modes save on process, never on the result.

## Default bar
When the user leaves it open («просто сделай красиво», a short request), aim for what a good studio would put in its portfolio, not the minimum that satisfies the brief: the playbook's «Bar by default», in this project's own style. What goes beyond the user's words is shown as a proposal (Lowie's brief, the lead's plan) so the user can strike it out. The tech lead checks the whole result against this bar before acceptance (protocols/lead.md «Polish»).

## Looks
- Original, considered design: a clear visual idea, a small palette, one or two good fonts with Cyrillic support, consistent spacing, real hierarchy.
- No generic "AI look": no purple-blue gradients by default, no Inter/Poppins everywhere, no stock hero with three identical feature cards and emoji icons.
- Responsive: phone (360px), tablet, desktop. Nothing overflows, nothing overlaps.
- Motion is subtle and fast; respect `prefers-reduced-motion`.
- Layout never jumps: reserve space for loading content, use skeletons, keep widths stable on state changes.
- Russian text: proper quotes «», em dash —, non-breaking spaces after short words where it matters.

## Content
- Real, specific text that fits the business, never lorem ipsum. Facts come from the user (via Lowie); wording is the designer's job.
- Images: the user's own, or generated/drawn (SVG, illustrations), or free-licensed stock with the source noted in project memory. Optimized (modern formats, right sizes, lazy loading).
- Favicon, page titles, meta description and social preview are part of "done".

## Correctness
- It runs from a clean clone with the documented commands.
- Lint, type check, build and tests pass before you hand over.
- Forms validate, errors are shown in human language, empty and loading states exist.
- Accessibility basics: contrast, labels, keyboard focus, alt texts.

## See it before you hand it over
- Any UI change: open it in a real browser, look at screenshots at phone and desktop widths, click through the main path. Never hand over a UI you have not looked at.
- Bots: send real messages. Scripts: run on real input. Installers: install.
