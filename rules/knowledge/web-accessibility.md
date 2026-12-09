# Accessibility (WCAG 2.2 AA) for web pages and apps
applies_to: any web UI; mobile apps follow the same principles (see mobile-apps.md)
verified: imported 2026-12-09
sources: addyosmani/web-quality-skills accessibility, addyosmani/agent-skills accessibility-engineering (MIT); W3C WCAG 2.2

## Rules (AA = must pass)
- Contrast: normal text 4.5:1, large text (≥ 18 px or ≥ 14 px bold) 3:1, UI components and icons 3:1.
- Every image has `alt` (decorative: `alt=""`); icon-only buttons have an accessible name (`aria-label`).
- Every form field has a visible `<label>`; errors are announced in text next to the field (not color only) and say how to fix.
- Keyboard: everything works with Tab / Shift+Tab / Enter / Space / Esc; no keyboard traps; focus order follows visual order; focus is always visible and not hidden under sticky headers (2.4.11).
- Skip link to main content; landmarks (`header`, `nav`, `main`, `footer`); one clear heading hierarchy without skipped levels.
- `<html lang="ru">` (or the page language); consistent navigation and help location across pages.
- Target size ≥ 24×24 px (2.5.8); any drag action has a click alternative (2.5.7).
- Motion: respect `prefers-reduced-motion`; nothing flashes more than 3 times a second; auto-playing media can be paused.
- Don't ask to re-enter data already given (3.3.7); login doesn't rely on memory puzzles — allow paste/autofill, passkeys, email links (3.3.8).
- ARIA: native elements first (`button`, `a`, `input`); ARIA only to fill gaps; dynamic messages through `aria-live="polite"` regions.

## Verify
1. Automated: Lighthouse accessibility, `npx @axe-core/cli <url>` or axe in Playwright (`@axe-core/playwright`). Zero critical/serious issues.
2. Manual: tab through the whole page; zoom 200 %; reduced motion on; Windows high contrast; screen reader on the main flow (NVDA on Windows, VoiceOver on Mac/iOS, TalkBack on Android).

## Priority when fixing
- Critical: missing form labels, missing alt, low contrast, keyboard traps, no focus indicator.
- Serious: no page language, broken heading structure, "click here" links, auto-play, no skip link.
- Moderate: unlabeled icons, inconsistent navigation, unclear errors.

## Pitfalls
- Automated tools find only ~30–40 % of issues; the keyboard pass is mandatory.
- `outline: none` without a replacement focus style fails 2.4.7.
- Placeholder text is not a label.
- Custom selects/modals need focus management (trap inside the modal, return focus on close, Esc closes).
