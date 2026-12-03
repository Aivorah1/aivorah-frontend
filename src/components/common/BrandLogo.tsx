import React from 'react';
import { Image, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

// The website uses the supplied PNG as-is, including its original transparent canvas.
const WEB_LOGO = { uri: '/brand/aivorah-tree-logo.png' };
const NATIVE_LOGO = require('../../../assets/brand/aivorah-tree-logo.png');

export const WEB_BRAND_LOGO_ASPECT = 1;
export const NATIVE_BRAND_LOGO_ASPECT = 240 / 230;

interface Props {
  /** Rendered image height in px; width follows the logo's aspect ratio. */
  height?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export default function BrandLogo({ height, style, testID = 'brand-logo' }: Props) {
  const { width: viewport } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const aspect = isWeb ? WEB_BRAND_LOGO_ASPECT : NATIVE_BRAND_LOGO_ASPECT;
  const responsiveHeight = viewport < 768 ? 28 : viewport < 1024 ? 34 : viewport < 1920 ? 38 : 44;
  const size = height ?? (isWeb ? responsiveHeight : 32);
  return (
    <View testID={testID} style={[styles.logo, style]}>
      <Image
        testID={`${testID}-image`}
        source={isWeb ? WEB_LOGO : NATIVE_LOGO}
        style={{ width: Math.round(size * aspect), height: size }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
        // Decorative: the "Aivorah" text next to it (or the parent button's
        // label) already names the brand for screen readers.
        accessible={false}
      />
    </View>
  );
}

export function BrandLockup({ children, height, style }: Pick<Props, 'height' | 'style'> & { children: React.ReactNode }) {
  return <View style={[styles.lockup, style]}><BrandLogo height={height} />{children}</View>;
}

const styles = StyleSheet.create({
  logo: { flexShrink: 0 },
  lockup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
