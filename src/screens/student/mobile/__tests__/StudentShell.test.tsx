import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { MORE_SECTIONS } from '../moreSections';

const mockNavigate = jest.fn();
let mockRouteName = 'Dashboard';
let mockParams: any;
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate }),
  useRoute: () => ({ name: mockRouteName, params: mockParams }),
}));

// eslint-disable-next-line import/first
import StudentTabBar, { tabForRoute } from '../StudentTabBar';

describe('Student bottom bar', () => {
  beforeEach(() => { mockNavigate.mockClear(); mockRouteName = 'Dashboard'; mockParams = undefined; });

  it('shows exactly five tabs in the approved order', async () => {
    await render(<StudentTabBar />);
    const labels = screen.getAllByRole('tab').map((t) => t.props.accessibilityLabel);
    expect(labels).toEqual(['Overview', 'Daily Habits', 'AI Teacher', 'Bedtime Stories', 'More']);
  });

  it('marks the current tab selected and opens the existing screens', async () => {
    mockRouteName = 'DailyHabits';
    await render(<StudentTabBar />);
    expect(screen.getByTestId('student-tab-habits').props.accessibilityState.selected).toBe(true);
    await fireEvent.press(screen.getByTestId('student-tab-ai'));
    await fireEvent.press(screen.getByTestId('student-tab-stories'));
    await fireEvent.press(screen.getByTestId('student-tab-more'));
    expect(mockNavigate.mock.calls.map((c) => c[0])).toEqual(['AITeacher', 'BhagavathaStories', 'StudentMore']);
    expect(mockNavigate.mock.calls[0][1]).toEqual({ fromMore: false });
  });

  it('does not re-push the screen that is already open', async () => {
    await render(<StudentTabBar />);
    await fireEvent.press(screen.getByTestId('student-tab-overview'));
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('keeps More highlighted for destinations opened from More', () => {
    expect(tabForRoute('Challenges')).toBe('more');
    expect(tabForRoute('StoryReader')).toBe('stories');
    expect(tabForRoute('AITeacher')).toBe('ai');
    expect(tabForRoute('DailyHabits', { fromMore: true })).toBe('more');
    expect(tabForRoute('DailyHabits', { fromMore: false })).toBe('habits');
  });

  it('opening Daily Habits from the tab after More switches back to the tab context', async () => {
    mockRouteName = 'DailyHabits'; mockParams = { fromMore: true };
    await render(<StudentTabBar />);
    expect(screen.getByTestId('student-tab-more').props.accessibilityState.selected).toBe(true);
    await fireEvent.press(screen.getByTestId('student-tab-habits'));
    expect(mockNavigate).toHaveBeenCalledWith('DailyHabits', { fromMore: false });
  });
});

describe('Student More', () => {
  it('has original artwork for every shortcut', () => {
    const { MORE_TILE_ART_IDS } = require('../MoreTileArt');
    expect(MORE_SECTIONS.flatMap((s) => s.tiles.map((t) => t.screen)).every((id) => MORE_TILE_ART_IDS.includes(id))).toBe(true);
  });

  it('has exactly three sections and 15 shortcuts in the approved order', () => {
    expect(MORE_SECTIONS.map((s) => s.title)).toEqual(['Learning', 'School', 'Progress & Rewards']);
    expect(MORE_SECTIONS.flatMap((s) => s.tiles.map((t) => t.label))).toEqual([
      'My Learning Paths', 'Assignments', 'Resources', 'The World & You', 'Bedtime Stories',
      'My Classes', 'Timetable', 'Schedule', 'Attendance', 'Announcements',
      'Progress', 'Daily Habits', 'Challenges', 'Leaderboard', 'Rewards',
    ]);
  });

  it('reuses the same Daily Habits and Bedtime Stories routes as the bottom tabs', () => {
    const screens = MORE_SECTIONS.flatMap((s) => s.tiles.map((t) => t.screen));
    expect(screens).toContain('DailyHabits');
    expect(screens).toContain('BhagavathaStories');
  });
});
