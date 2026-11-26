import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PARENT_MORE_SECTIONS } from '../../../screens/parent/mobile/parentMoreSections';
import { SCHOOL_ADMIN_MORE_SECTIONS } from '../../../screens/school-admin/mobile/schoolAdminMoreSections';
import { MORE_TILE_ART_IDS } from '../../../screens/student/mobile/MoreTileArt';

const mockNavigate = jest.fn();
let mockRouteName = 'ParentDashboard';
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate }),
  useRoute: () => ({ name: mockRouteName, params: undefined }),
}));

/* eslint-disable import/first */
import ParentTabBar, { parentTabForRoute } from '../../../screens/parent/mobile/ParentTabBar';
import SchoolAdminTabBar, { schoolAdminTabForRoute } from '../../../screens/school-admin/mobile/SchoolAdminTabBar';
/* eslint-enable import/first */

const labels = () => screen.getAllByRole('tab').map((t) => t.props.accessibilityLabel);
const tiles = (sections: typeof PARENT_MORE_SECTIONS) => sections.flatMap((s) => s.tiles);

describe('Parent shell', () => {
  beforeEach(() => { mockNavigate.mockClear(); mockRouteName = 'ParentDashboard'; });

  it('has Overview, My Kids, Progress, Messages, More', async () => {
    await render(<ParentTabBar />);
    expect(labels()).toEqual(['Overview', 'My Kids', 'Progress', 'Messages', 'More']);
    await fireEvent.press(screen.getByTestId('parent-tab-kids'));
    await fireEvent.press(screen.getByTestId('parent-tab-more'));
    expect(mockNavigate.mock.calls.map((c) => c[0])).toEqual(['ParentMyKids', 'ParentMore']);
  });

  it('maps child screens to their tab and keeps More for More destinations', () => {
    expect(parentTabForRoute('ParentStudentView')).toBe('kids');
    expect(parentTabForRoute('ParentAIReports')).toBe('more');
    expect(parentTabForRoute('ParentProgress')).toBe('progress');
  });

  it('More has exactly 12 cards under three headings in the approved order', () => {
    expect(PARENT_MORE_SECTIONS.map((s) => s.title)).toEqual(['Learning & Tasks', 'School', 'Updates & Account']);
    expect(tiles(PARENT_MORE_SECTIONS).map((t) => t.label)).toEqual([
      'Learning', 'Assignments', 'Daily Tasks', 'Challenges',
      'Schedule', 'Attendance', 'Timetable', 'Resources',
      'Announcements', 'AI Progress Report', 'Parental Controls', 'Plans & Billing',
    ]);
    expect(tiles(PARENT_MORE_SECTIONS).every((t) => MORE_TILE_ART_IDS.includes(t.art ?? t.screen))).toBe(true);
  });
});

describe('School Administrator shell', () => {
  beforeEach(() => { mockNavigate.mockClear(); mockRouteName = 'SchoolAdminDashboard'; });

  it('has Overview, Students, Classes, Announcements, More', async () => {
    await render(<SchoolAdminTabBar />);
    expect(labels()).toEqual(['Overview', 'Students', 'Classes', 'Announcements', 'More']);
    await fireEvent.press(screen.getByTestId('school-admin-tab-classes'));
    expect(mockNavigate).toHaveBeenCalledWith('SchoolAdminClasses', { fromMore: false });
  });

  it('maps child screens to their tab', () => {
    expect(schoolAdminTabForRoute('SchoolAdminAddStudent')).toBe('students');
    expect(schoolAdminTabForRoute('AnnouncementManager')).toBe('announcements');
    expect(schoolAdminTabForRoute('SchoolAdminImportHistory')).toBe('more');
  });

  it('More has exactly eight cards in School, People, Operations order', () => {
    expect(SCHOOL_ADMIN_MORE_SECTIONS.map((s) => s.title)).toEqual(['School', 'People', 'Operations']);
    expect(tiles(SCHOOL_ADMIN_MORE_SECTIONS).map((t) => t.label)).toEqual([
      'Grades & Sections', 'Timetable', 'Teachers', 'Parents',
      'Messages', 'Resources', 'Import History', 'Workspace Settings',
    ]);
    expect(tiles(SCHOOL_ADMIN_MORE_SECTIONS).every((t) => MORE_TILE_ART_IDS.includes(t.art ?? t.screen))).toBe(true);
  });
});
