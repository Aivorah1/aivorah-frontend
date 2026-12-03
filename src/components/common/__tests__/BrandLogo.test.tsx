// The Aivorah tree logo: keeps the image's aspect ratio at any height and
// is shown as-is (no white tile) on both light and dark themes.
import React from 'react';
import fs from 'fs';
import path from 'path';
import { Platform, StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import BrandLogo, { NATIVE_BRAND_LOGO_ASPECT, WEB_BRAND_LOGO_ASPECT } from '../BrandLogo';

let mockIsDark = false;
jest.mock('../../../context/ThemeContext', () => ({
  useTheme: () => ({ isDark: mockIsDark }),
}));

beforeEach(() => { mockIsDark = false; });

test('renders the tree logo at the requested height, keeping its aspect ratio', async () => {
  await render(<BrandLogo height={40} />);
  const img = screen.getByTestId('brand-logo-image');
  expect(StyleSheet.flatten(img.props.style)).toEqual({ height: 40, width: Math.round(40 * NATIVE_BRAND_LOGO_ASPECT) });
  expect(img.props.resizeMode).toBe('contain');
});

test('uses the same unaltered PNG as the homepage on web', async () => {
  const platform = jest.replaceProperty(Platform, 'OS', 'web');
  try {
    await render(<BrandLogo height={28} />);
    const img = screen.getByTestId('brand-logo-image');
    expect(img.props.source).toEqual({ uri: '/brand/aivorah-tree-logo.png' });
    expect(StyleSheet.flatten(img.props.style)).toEqual({ height: 28, width: 28 });
    expect(img.props.resizeMode).toBe('contain');
  } finally {
    platform.restore();
  }
});

test.each([false, true])('shows the logo with no background tile (dark theme: %s)', async (dark) => {
  mockIsDark = dark;
  await render(<BrandLogo height={30} />);
  const style = StyleSheet.flatten(screen.getByTestId('brand-logo').props.style) || {};
  expect(style.backgroundColor).toBeUndefined();
  expect(style.padding).toBeUndefined();
});

test('is hidden from screen readers (the wordmark names the brand)', async () => {
  await render(<BrandLogo testID="x" />);
  expect(screen.getByTestId('x-image').props.accessible).toBe(false);
});

test.each([
  ['assets/brand/aivorah-tree-logo.png', NATIVE_BRAND_LOGO_ASPECT],
  ['public/brand/aivorah-tree-logo.png', WEB_BRAND_LOGO_ASPECT],
] as const)('keeps the aspect ratio of %s', (file, aspect) => {
  const root = path.resolve(__dirname, '../../../..');
  const png = fs.readFileSync(path.join(root, file));
  const w = png.readUInt32BE(16);
  const h = png.readUInt32BE(20);
  expect(w / h).toBeCloseTo(aspect, 3);
});
