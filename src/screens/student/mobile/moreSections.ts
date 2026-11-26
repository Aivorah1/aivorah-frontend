/**
 * Student More shortcuts — the approved mobile grouping (three sections, 15
 * tiles, this exact order). Labels are the existing Student destination names;
 * `screen` is the existing drawer route each tile opens.
 */
import type { MoreSection, MoreTile } from '../../../components/mobile/MoreGrid';

export type { MoreTile };
export const MORE_SECTIONS: MoreSection[] = [
  {
    title: 'Learning',
    tiles: [
      { label: 'My Learning Paths', screen: 'LearningPaths', icon: 'book-open' },
      { label: 'Assignments', screen: 'Assignments', icon: 'clipboard' },
      { label: 'Resources', screen: 'Resources', icon: 'folder' },
      { label: 'The World & You', screen: 'WorldAndYou', icon: 'globe' },
      { label: 'Bedtime Stories', screen: 'BhagavathaStories', icon: 'moon' },
    ],
  },
  {
    title: 'School',
    tiles: [
      { label: 'My Classes', screen: 'MyClasses', icon: 'layers' },
      { label: 'Timetable', screen: 'Timetable', icon: 'grid' },
      { label: 'Schedule', screen: 'Schedule', icon: 'calendar' },
      { label: 'Attendance', screen: 'StudentAttendance', icon: 'user-check' },
      { label: 'Announcements', screen: 'Announcements', icon: 'volume-2' },
    ],
  },
  {
    title: 'Progress & Rewards',
    tiles: [
      { label: 'Progress', screen: 'Progress', icon: 'bar-chart-2' },
      { label: 'Daily Habits', screen: 'DailyHabits', icon: 'check-circle' },
      { label: 'Challenges', screen: 'Challenges', icon: 'target' },
      { label: 'Leaderboard', screen: 'Leaderboard', icon: 'award' },
      { label: 'Rewards', screen: 'Rewards', icon: 'gift' },
    ],
  },
];
