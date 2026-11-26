import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { TEACHER_MORE_SECTIONS } from '../teacherMoreSections';
import { MORE_TILE_ART_IDS } from '../../../student/mobile/MoreTileArt';

const mockNavigate = jest.fn();
let mockRouteName = 'TeacherDashboard';
let mockParams: any;
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate }),
  useRoute: () => ({ name: mockRouteName, params: mockParams }),
}));

// eslint-disable-next-line import/first
import TeacherTabBar, { teacherTabForRoute } from '../TeacherTabBar';

describe('Teacher bottom bar', () => {
  beforeEach(() => { mockNavigate.mockClear(); mockRouteName = 'TeacherDashboard'; mockParams = undefined; });

  it('shows exactly five tabs in the approved order', async () => {
    await render(<TeacherTabBar />);
    expect(screen.getAllByRole('tab').map((t) => t.props.accessibilityLabel))
      .toEqual(['Overview', 'My Classes', 'Assignments', 'Messages', 'More']);
  });

  it('opens the existing Teacher screens', async () => {
    await render(<TeacherTabBar />);
    await fireEvent.press(screen.getByTestId('teacher-tab-classes'));
    await fireEvent.press(screen.getByTestId('teacher-tab-assignments'));
    await fireEvent.press(screen.getByTestId('teacher-tab-messages'));
    await fireEvent.press(screen.getByTestId('teacher-tab-more'));
    expect(mockNavigate.mock.calls.map((c) => c[0])).toEqual(['MyClasses', 'TeacherAssignments', 'TeacherMessages', 'TeacherMore']);
  });

  it('keeps the right tab selected for child screens', () => {
    expect(teacherTabForRoute('ClassDetail')).toBe('classes');
    expect(teacherTabForRoute('TeacherPrepareWorksheet')).toBe('assignments');
    expect(teacherTabForRoute('TeacherAttendance')).toBe('more');
    expect(teacherTabForRoute('MyClasses', { fromMore: true })).toBe('more');
  });
});

describe('Teacher More', () => {
  it('has exactly three sections and 13 shortcuts in the approved order', () => {
    expect(TEACHER_MORE_SECTIONS.map((s) => s.title)).toEqual(['Classroom', 'Teaching', 'School & Resources']);
    expect(TEACHER_MORE_SECTIONS.flatMap((s) => s.tiles.map((t) => t.label))).toEqual([
      'Students', 'Attendance', 'Timetable', 'Schedule',
      'Learning Paths', 'Curriculum Upload', 'Challenges', 'Professional Development',
      'Announcements', 'Send Announcement', 'School Policies', 'Student Report', 'Portfolio',
    ]);
  });

  it('has artwork for every shortcut and leaves tabbed destinations out', () => {
    const tiles = TEACHER_MORE_SECTIONS.flatMap((s) => s.tiles);
    expect(tiles.every((t) => MORE_TILE_ART_IDS.includes(t.art ?? t.screen))).toBe(true);
    const screens = tiles.map((t) => t.screen);
    expect(screens).not.toContain('MyClasses');
    expect(screens).not.toContain('TeacherAssignments');
    expect(screens).not.toContain('TeacherMessages');
  });
});
