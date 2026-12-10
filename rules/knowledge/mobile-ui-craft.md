# Mobile app UI that feels native and finished: style, navigation, touch, motion, states, store look
applies_to: React Native / Expo (and Flutter) apps for Android and iOS; the designer and the mobile developer
verified: imported 2026-12-09
sources: Material Design 3 and Apple Human Interface Guidelines (public guidance, restated); Expo docs (haptics, splash, icons, reanimated); own design system discipline (web-craft.md)

## Style
- The look comes from the designer's chosen direction (roles/des.md: three directions, the user picks), translated to native: tokens in one `theme.ts` (colors light + dark, type scale, spacing 4/8, radius, elevation, motion durations); components read only the theme.
- Type: system font (SF / Roboto) for the body is fine and fast; one display face with Cyrillic for titles and numbers when the style needs character (loaded with `expo-font`). Body 16–17, secondary 14–15, titles 22–34; Dynamic Type / font scale respected (layouts survive 130 %).
- Color: a calm base, the accent for the main action and the current tab; dark theme designed, not inverted (surfaces lighten with elevation).

## Navigation and layout
- Bottom tabs for 3–5 top destinations (icon + word), a stack inside each; the main action as a full-width button at the bottom or a FAB, within thumb reach. Never a hamburger as the main navigation.
- Safe areas everywhere (notch, home indicator); large titles that collapse on scroll for list screens; back gestures work.
- Lists: 56–72 px rows, swipe actions for the common ones (delete, done) with undo, pull to refresh, sections with sticky headers.

## Touch and feedback
- Targets ≥ 44×44 pt (48 dp); pressed states on everything tappable (opacity or scale .97, 100–150 ms); haptics (`expo-haptics`): light on toggles and selections, success on completion, warning on destructive confirm.
- Keyboard: forms scroll above it, the right keyboard type per field (phone, email, numeric), «Далее» moves to the next field, submit on the last.

## Motion
- Screen transitions native (stack slide, modal sheet); shared element or a small scale-in for the detail screen when the style allows; list items enter with a short stagger once, not on every render.
- Reanimated for anything continuous (drag, sheets); 200–300 ms, spring for sheets; everything shorter or off with «Reduce motion» (`AccessibilityInfo.isReduceMotionEnabled`).

## States and content
- First run: 2–3 onboarding screens only when the value is not obvious, each with an illustration and one sentence; permissions asked at the moment they are needed, with a reason screen first.
- Every list: skeleton while loading, an illustrated empty state with the first action, offline banner with what still works, error with retry.
- Demo data in preview builds: realistic Russian names, amounts and dates, photos per web-images.md.

## Store look (acceptance and publishing)
- App icon: one simple shape on the brand color, readable at 48 px, adaptive icon layers for Android; splash = the icon on the background color (no text, no slogans).
- Store screenshots: 4–6 frames of the real app with a short Russian caption each, in the style's colors (app-store-publishing.md for sizes).

## Verify
- On a small (360×640) and a large phone, light and dark, font scale 130 %, «Reduce motion» on: nothing clipped, everything reachable with one thumb, every list state seen.
- Screenshots of each screen go to the report; the APK installs and opens to a non-empty screen.

## Pitfalls
- A website in an app (hover effects, tiny links, top navigation menus); custom back buttons that break the system gesture.
- Spinners on blank screens; layout jumps when data arrives (reserve sizes, skeleton rows of the real height).
