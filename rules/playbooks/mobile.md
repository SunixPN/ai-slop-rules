# Playbook: mobile application

## Sprint plan
- Prove one flow in an installable build, then exercise offline and permission states.

## Architecture rules
- React Native with Expo, TypeScript, Expo Router. Flutter only when the user asks for it or the project already uses it.
- Keep production Expo apps on a stable SDK until Expo confirms SDK 59 is stable. Upgrade to React Native 0.89 through the supported Expo SDK pairing. Creating experiments with the `next` tag requires a separate decision.
- Android first: an APK for acceptance. iOS builds need an Apple developer account (money: a confirmation).
- Backend only if the brief needs sync or accounts: see webapp.md for the server part.
- Use app-specific permission strings and request access at use time. Define offline conflicts and use idempotent replay for queued writes.

## What it contains
- Native-feeling navigation, safe areas, light and dark themes, large touch targets, keyboard-aware forms.
- App icon, splash screen, app name.
- Offline behavior defined: what works without network and what the user sees.

## Bar by default
- [mobile-polish] Style, touch, motion and states by mobile-ui-craft.md. Own icon and splash, a short onboarding (2–3 screens) when the app is not obvious, designed empty states with illustrations.
- [mobile-interaction] Transitions between screens, haptic feedback on key actions, pull to refresh where lists update; respects reduced motion.
- [mobile-demo] Demo data in the preview build so every screen looks alive.

## Pitfalls
- Test native configuration on a device and rebuild after native changes.

## Done Criteria
- The APK installs on an emulator or device; every flow from the brief checked with screenshots.
- Check permission denial and offline recovery on installed target builds. Verify queued writes sync once when applicable.
- Acceptance: Ailee gives the user the APK.

## Assumptions to state (silent mode)
Platforms, whether there are accounts, offline behavior.
