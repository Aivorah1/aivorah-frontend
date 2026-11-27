// Teacher > Portfolio shows the Class Portfolio feed for the teacher's own
// classes (it used to be a blank page), stays on its own page, and has real
// empty / error states.
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import TeacherPortfolioScreen from '../TeacherPortfolioScreen';

jest.mock('../../../../context/ThemeContext', () => ({
  useTheme: () => ({ colors: { bgDark: '#fafafa', textDim: '#999', textMuted: '#777', textHeading: '#111', textMain: '#111', borderColor: '#ddd', cardDark: '#fff', primary: '#184D7A', onPrimary: '#fff', accentYellow: '#c90', accentRed: '#c00' } }),
}));
jest.mock('../../../../components/common/Header', () => {
  const { Text } = require('react-native');
  return { __esModule: true, default: ({ title }: any) => <Text>{title}</Text> };
});
jest.mock('../../../../components/common/ScreenLayout', () => ({ __esModule: true, default: ({ children }: any) => children }));
jest.mock('../../../class-portfolio/components/PortfolioFeed', () => {
  const { Text } = require('react-native');
  return { __esModule: true, default: ({ grade, section }: any) => <Text>{`feed ${grade} ${section}`}</Text> };
});
const mockFetch = jest.fn();
jest.mock('../../api/classesApi', () => ({ fetchMyClasses: () => mockFetch() }));

const CLASS = (grade: string, section: string) => ({ grade, section, label: `${grade} ${section}`, code: 'x', classTeacherEmail: null, classTeacherName: null, studentCount: 3 });

test('shows the first class portfolio and stays on the page', async () => {
  mockFetch.mockResolvedValue([CLASS('Grade 8', 'A'), CLASS('Grade 9', 'B')]);
  const navigation = { navigate: jest.fn(), openDrawer: jest.fn() };
  await render(<TeacherPortfolioScreen navigation={navigation} />);
  expect(screen.getByText('Portfolio')).toBeTruthy();
  expect(await screen.findByText('feed Grade 8 A')).toBeTruthy();
  await fireEvent.press(screen.getByText('Grade 9 B'));
  expect(await screen.findByText('feed Grade 9 B')).toBeTruthy();
  expect(navigation.navigate).not.toHaveBeenCalled();
});

test('explains when the teacher has no classes yet', async () => {
  mockFetch.mockResolvedValue([]);
  await render(<TeacherPortfolioScreen navigation={{}} />);
  expect(await screen.findByText('No classes yet')).toBeTruthy();
});

test('offers a retry when classes cannot be loaded', async () => {
  mockFetch.mockRejectedValue(new Error('offline'));
  await render(<TeacherPortfolioScreen navigation={{}} />);
  expect(await screen.findByText("Couldn't load your classes")).toBeTruthy();
  expect(screen.getByText('Try again')).toBeTruthy();
});
