import React from 'react';
import { Image, View, StyleSheet } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

// The Aivorah tree logo (hand-print canopy, open book, two children). It is drawn
// for a white page, so on dark themes it sits on a soft white tile — the
// dark-blue trunk and children would otherwise disappear.
const LOGO = require('../../../assets/brand/aivorah-tree-logo.png');

/** Width ÷ height of assets/brand/aivorah-tree-logo.png. */
export const BRAND_LOGO_ASPECT = 240 / 230;

interface Props {
  /** Rendered image height in px; width follows the logo's aspect ratio. */
  height?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export default function BrandLogo({ height = 32, style, testID = 'brand-logo' }: Props) {
  const { isDark } = useTheme();
  const width = Math.round(height * BRAND_LOGO_ASPECT);
  const pad = isDark ? Math.max(2, Math.round(height * 0.08)) : 0;
  return (
    <View
      testID={testID}
      style={[isDark && [styles.tile, { padding: pad, borderRadius: Math.round(height * 0.22) }], style]}
    >
      <Image
        testID={`${testID}-image`}
        source={LOGO}
        style={{ width, height }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
        // Decorative: the "Aivorah" text next to it (or the parent button's
        // label) already names the brand for screen readers.
        accessible={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { backgroundColor: '#FFFFFF' },
});
