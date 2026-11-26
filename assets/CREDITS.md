# Mobile app asset credits

## Fonts (bundled in the Android / iOS app only)

| Font | Files | Author | Source | Licence |
|---|---|---|---|---|
| Fraunces (SemiBold, Bold) | `fonts/Fraunces_600SemiBold.ttf`, `fonts/Fraunces_700Bold.ttf` | The Fraunces Project Authors (Undercase Type) | https://fonts.google.com/specimen/Fraunces, packaged by `@expo-google-fonts/fraunces` 0.4.1 | SIL Open Font License 1.1 — `fonts/OFL-Fraunces.txt` |
| DM Sans (Regular, Medium, SemiBold, Bold) | `fonts/DMSans_*.ttf` | The DM Sans Project Authors | https://fonts.google.com/specimen/DM+Sans, packaged by `@expo-google-fonts/dm-sans` 0.4.2 | SIL Open Font License 1.1 — `fonts/OFL-DMSans.txt` |

The website loads the same families from Google Fonts and does not ship these files.

## Icons

Utility icons on the Phase 1 screens use Feather (rounded outline) through the existing
`@expo/vector-icons` dependency (MIT). The Google "G" mark on Google sign-in is Google's own
artwork, kept unchanged.

## Illustrations

The Phase 1 artwork (launch courtyard layers, Welcome books / chalkboard / workbook,
sign-in notebook, sign-up subject folders, envelope, padlock and bookmark, key, ruler and
set square, globe, chalkboard, home desk, FAQ index cards, Help handbook) is original
Aivorah artwork drawn as vector code in `src/screens/auth/mobile/art.tsx`. No third-party
illustration assets are used, so no attribution is required.

## Design references consulted (Phase 1)

- Apple Human Interface Guidelines — launching and onboarding: https://developer.apple.com/design/human-interface-guidelines/launching
- Android adaptive layouts / window size classes: https://developer.android.com/develop/ui/compose/layouts/adaptive
- Android touch target size: https://support.google.com/accessibility/android/answer/7101858
