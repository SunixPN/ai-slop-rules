# Building a mobile app: Expo / React Native or Flutter
applies_to: iOS + Android apps; Expo SDK (current), React Native New Architecture, Flutter 3 / Dart 3
verified: imported 2026-12-09
sources: nedcodes-ok/cursorrules-collection expo, react-native, flutter (MIT); PatrickJS/awesome-cursorrules (CC0); docs.expo.dev, docs.flutter.dev

## Choose
- One codebase, web skills in the team, fast iteration, OTA fixes → Expo (React Native). Default.
- Heavy custom UI/animation, one design on both platforms, Dart OK → Flutter.
- Native (Swift/Kotlin) only when the brief needs deep platform APIs Expo/Flutter lack.

## Expo / React Native rules
- `npx create-expo-app@latest`; Expo Router (file routes in `app/`, `_layout.tsx`, `(tabs)/`, `[id].tsx`); typed params via `useLocalSearchParams`.
- Expo SDK modules first (expo-camera, -location, -notifications, -image, -secure-store); config plugins instead of ejecting; native code only through a dev build.
- Every visible string inside `<Text>`; `Pressable` not Touchable*; `StyleSheet.create`; `SafeAreaView` from react-native-safe-area-context; `KeyboardAvoidingView` (behavior `padding` on iOS, `height` on Android) on forms.
- Lists: `FlatList`/`FlashList` with stable `keyExtractor`, memoized rows — never `ScrollView` + `map` for dynamic data.
- Server state: TanStack Query; client state: Zustand; storage: AsyncStorage/MMKV for plain data, `expo-secure-store` for tokens.
- Permissions asked when the feature is used, denied state handled in UI; offline state (NetInfo) handled; error boundary at the root.
- Builds: EAS (`eas build -p android|ios`, `eas submit`); env through `app.config.ts` + `EXPO_PUBLIC_*` (public!) — secrets stay on the server. OTA: `expo-updates` for JS-only fixes.

## Flutter rules
- `flutter create`; state with Riverpod (or Bloc); layers: UI widgets / controllers / repositories; `go_router` with deep links from the start.
- `const` constructors, small widgets, sealed classes for states (loading/data/error), `freezed` for data classes; no `!` on nullable values without a check.
- `ListView.builder` for long lists; heavy sync work in `compute()`; `flutter_secure_storage` for tokens.
- Builds: `flutter build appbundle` (Play), `flutter build ipa` (App Store; needs macOS or a cloud Mac such as Codemagic).

## Both
- Test on a real Android device or emulator and an iOS simulator/device; small (360 dp) and large screens; dark mode; font scale 200 %; screen reader (TalkBack/VoiceOver) labels on icon buttons; touch targets ≥ 44×44 pt (iOS) / 48×48 dp (Android).
- App icon and splash from one source (Expo: `icon`, `splash` in app config; Flutter: flutter_launcher_icons, flutter_native_splash).
- Version and build number bump on every store upload.
- Publishing: see app-store-publishing.md.

## Verify
- `npx expo-doctor` clean (Expo); `flutter analyze` and `flutter test` green (Flutter).
- Release build installs and runs offline-start without crashes; deep link opens the right screen.

## Pitfalls
- Bare strings outside `<Text>` crash Android only.
- Anything in `EXPO_PUBLIC_*` or the app bundle is readable by anyone: no secret keys in the app.
- iOS builds need an Apple Developer account ($99/year) — the owner's account and decision; note it in the plan.
- Package name / bundle ID can never change after the first store release.
