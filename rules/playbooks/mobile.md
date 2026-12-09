# Playbook: mobile application

## Stack
- React Native with Expo, TypeScript, Expo Router. Flutter only when the user asks for it or the project already uses it.
- Android first: an APK for acceptance. iOS builds need an Apple developer account (money: a confirmation).
- Backend only if the brief needs sync or accounts: see webapp.md for the server part.

## What it contains
- Native-feeling navigation, safe areas, light and dark themes, large touch targets, keyboard-aware forms.
- App icon, splash screen, app name.
- Offline behavior defined: what works without network and what the user sees.

## Bar by default
- Style, touch, motion and states by mobile-ui-craft.md. Own icon and splash, a short onboarding (2–3 screens) when the app is not obvious, designed empty states with illustrations.
- Transitions between screens, haptic feedback on key actions, pull to refresh where lists update; respects reduced motion.
- Demo data in the preview build so every screen looks alive.

## Done when
- The APK installs on an emulator or device; every flow from the brief checked with screenshots.
- Acceptance: Lowie gives the user the APK.

## Assumptions to state (silent mode)
Platforms, whether there are accounts, offline behavior.
