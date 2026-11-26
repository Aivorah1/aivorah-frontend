/**
 * Phase 1 (opening, sign-in, sign-up, verification, recovery, onboarding)
 * visual system for the Android / iOS app. Light only: these screens stay
 * light even when the device uses Dark, and the user's saved theme takes over
 * again once they reach their signed-in portal.
 *
 * The website keeps its own tokens (authTheme HOME_TOKENS); everything here is
 * applied only when Platform.OS !== 'web'.
 */
import { useContext, useEffect, useState } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { AccessibilityInfo, Platform, TextStyle, useWindowDimensions } from 'react-native';

export const IS_NATIVE = Platform.OS !== 'web';

export const P1 = {
  canvas: '#F7F3E9',      // warm paper — page canvas
  surface: '#FFFCF6',     // soft cream — forms and cards
  ink: '#192129',         // charcoal ink — headings and main text
  slate: '#505963',       // warm slate — secondary text
  sand: '#D8CFC0',        // subtle card border, loader track
  fieldLine: '#80796F',   // interactive field outline
  orange: '#B84312',      // Welcome primary action
  navy: '#184D7A',        // auth primary / secondary / links
  focus: '#245A91',       // keyboard and accessibility focus
  sage: '#A4AB75',        // decorative accents
  apricot: '#F2D3AC',
  dustyBlue: '#88A8BC',
  white: '#FFFFFF',
  danger: '#A52C2C',
  success: '#286145',
};

/** Native font family names registered in App.tsx (see theme/mobileFonts.native.ts). */
const NATIVE_FAMILY = {
  serif: { '600': 'Fraunces-SemiBold', '700': 'Fraunces-Bold' },
  sans: { '400': 'DMSans-Regular', '500': 'DMSans-Medium', '600': 'DMSans-SemiBold', '700': 'DMSans-Bold' },
} as const;

type Weight = '300' | '400' | '500' | '600' | '700' | '800' | '900';
const pickSerif = (w: Weight) => (Number(w) >= 700 ? NATIVE_FAMILY.serif['700'] : NATIVE_FAMILY.serif['600']);
const pickSans = (w: Weight) => {
  const n = Number(w);
  return NATIVE_FAMILY.sans[n >= 700 ? '700' : n >= 600 ? '600' : n >= 500 ? '500' : '400'];
};

/**
 * Font style for the current platform. Native uses one bundled file per weight
 * (no fontWeight, so Android never fakes a bold face); web keeps the CSS stack
 * plus fontWeight exactly as before.
 */
export function serif(weight: Weight = '600', webFamily?: string): TextStyle {
  if (IS_NATIVE) return { fontFamily: pickSerif(weight) };
  return { fontFamily: webFamily, fontWeight: weight };
}
export function sans(weight?: Weight, webFamily?: string): TextStyle {
  if (IS_NATIVE) return { fontFamily: pickSans(weight ?? '400') };
  return weight ? { fontFamily: webFamily, fontWeight: weight } : { fontFamily: webFamily };
}

/** Honors the OS "reduce motion" setting (Android remove animations / iOS Reduce Motion). */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled?.().then((v) => { if (alive) setReduced(!!v); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v: boolean) => setReduced(!!v));
    return () => { alive = false; sub?.remove?.(); };
  }, []);
  return reduced;
}

/** Phone / tablet breakpoints for Phase 1 (window width, so split view counts). */
export function usePhase1Layout() {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 600;
  const isWide = width >= 900 && width > height * 0.9; // landscape tablet / wide split
  return { width, height, isTablet, isWide, gutter: isTablet ? 32 : 20, formMax: 480 };
}

/** Safe-area insets, or zeros when rendered outside a SafeAreaProvider (tests). */
export function useInsets() {
  return useContext(SafeAreaInsetsContext) ?? { top: 0, bottom: 0, left: 0, right: 0 };
}

/** Existing product copy for a slow / sleeping backend (same as the useSlowLoadMessage screens). */
export const SLOW_SERVER_COPY = 'Still waking up the server — this can take up to a minute on the first load.';
