// The Aivorah tree logo: keeps the image's aspect ratio at any height, and
// sits on a white tile in dark themes so the dark-blue trunk stays visible.
import React from 'react';
import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import BrandLogo, { BRAND_LOGO_ASPECT } from '../BrandLogo';

let mockIsDark = false;
jest.mock('../../../context/ThemeContext', () => ({
  useTheme: () => ({ isDark: mockIsDark }),
}));

beforeEach(() => { mockIsDark = false; });

test('renders the tree logo at the requested height, keeping its aspect ratio', async () => {
  await render(<BrandLogo height={40} />);
  const img = screen.getByTestId('brand-logo-image');
  expect(StyleSheet.flatten(img.props.style)).toEqual({ height: 40, width: Math.round(40 * BRAND_LOGO_ASPECT) });
  expect(img.props.resizeMode).toBe('contain');
  expect(BRAND_LOGO_ASPECT).toBeCloseTo(1.27, 2);
});

test('has no tile in the light theme', async () => {
  await render(<BrandLogo />);
  const style = StyleSheet.flatten(screen.getByTestId('brand-logo').props.style) || {};
  expect(style.backgroundColor).toBeUndefined();
});

test('sits on a white rounded tile in the dark theme', async () => {
  mockIsDark = true;
  await render(<BrandLogo height={30} />);
  const style = StyleSheet.flatten(screen.getByTestId('brand-logo').props.style);
  expect(style.backgroundColor).toBe('#FFFFFF');
  expect(style.borderRadius).toBeGreaterThan(0);
  expect(style.padding).toBeGreaterThan(0);
});

test('is hidden from screen readers (the wordmark names the brand)', async () => {
  await render(<BrandLogo testID="x" />);
  expect(screen.getByTestId('x-image').props.accessible).toBe(false);
});
