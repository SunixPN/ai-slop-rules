# Publishing an app to Google Play and the App Store
applies_to: Expo/React Native, Flutter or native apps; Google Play Console, App Store Connect
verified: imported 2026-12-09
sources: dalisys/app-store-publishing (MIT); AhmedAshour/agent-skills store skills (facts only); Google Play Console Help, App Store Review Guidelines

## The owner's part (never do or tick it for them)
- Developer accounts: Google Play (one-time fee, identity check; new personal accounts must run a closed test with testers for 14 days before production), Apple Developer Program (yearly). Legal declarations, export compliance, payments profile, tax forms — the owner's statements.
- One-way doors, flag them: package name / bundle ID, free → paid, the developer name shown in the store.

## Steps
1. Collect facts from the code once: app name, package / bundle ID, version + build number, UI languages, money (free, in-app purchases, subscriptions), ads SDKs, sign-in methods and account deletion, what data leaves the device and to whom (API, analytics, crash reports), permissions (Android manifest, iOS `NS…UsageDescription`), encryption (HTTPS only → standard exemption), user content (chat, uploads → report/block needed).
2. Write the answers to every store form in `docs/store/google-play.md` and `docs/store/app-store-connect.md`: field name as in the console, the answer, the evidence (file), and "owner decision" where code can't tell. Data safety (Play) and App Privacy (Apple) must match each other and the privacy policy.
3. Required pages on the web: privacy policy URL, support URL/email; account deletion URL if the app has accounts (both stores require in-app deletion or a web path).
4. Listing: name (≤ 30 chars), short description (Play, ≤ 80), full description (describes the app only — no links, emails or prices in the text), keywords (Apple, ≤ 100 chars), category, content rating questionnaire (IARC on Play, age rating on Apple).
5. Graphics from real app screens with demo content: Play — icon 512×512, feature graphic 1024×500, 2–8 phone screenshots (e.g. 1080×1920); Apple — screenshots for the required iPhone sizes (6.9"/6.5"), iPad if supported. Caption each screen with its benefit.
6. Build and upload: Expo `eas build` + `eas submit`; Flutter `flutter build appbundle` / `flutter build ipa`; Play takes an `.aab` signed with an upload key (Play App Signing on), Apple takes the build through Xcode/Transporter/EAS. Bump version/build each time.
7. Release tracks: Play internal → closed → production with staged rollout; Apple TestFlight → submit for review with review notes and a demo account if login is required.

## Verify
- Pre-launch report (Play) and TestFlight run without crashes; all listing fields filled; the policy URL opens.

## Pitfalls
- Most rejections: missing demo account for review, crash on launch, broken links, permissions asked without a visible reason, account creation without deletion, placeholder content, mentions of other platforms.
- Listing languages are the app's UI languages, not countries.
- Never put API keys or account IDs from env files into store docs.
- Russia: Apple payments and some Google Play billing are restricted for Russian accounts — the owner checks what applies; RuStore is a local alternative (own console, APK/AAB).
