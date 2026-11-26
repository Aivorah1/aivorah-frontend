// Fonts bundled with the Android / iOS app (SIL OFL 1.1, see assets/fonts/OFL-*.txt).
// The website loads the same families from Google Fonts, so web gets an empty map
// (mobileFonts.ts) and never ships these files.
export const MOBILE_FONTS = {
  'Fraunces-SemiBold': require('../../assets/fonts/Fraunces_600SemiBold.ttf'),
  'Fraunces-Bold': require('../../assets/fonts/Fraunces_700Bold.ttf'),
  'DMSans-Regular': require('../../assets/fonts/DMSans_400Regular.ttf'),
  'DMSans-Medium': require('../../assets/fonts/DMSans_500Medium.ttf'),
  'DMSans-SemiBold': require('../../assets/fonts/DMSans_600SemiBold.ttf'),
  'DMSans-Bold': require('../../assets/fonts/DMSans_700Bold.ttf'),
};
