import React from 'react';
import { Image, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

// The Aivorah tree logo (hand-print canopy, open book, two children). It has
// a transparent background and is shown as-is on both light and dark themes.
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
  const width = Math.round(height * BRAND_LOGO_ASPECT);
  return (
    <View testID={testID} style={style}>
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
