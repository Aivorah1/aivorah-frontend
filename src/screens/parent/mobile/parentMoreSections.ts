import type { MoreSection } from '../../../components/mobile/MoreGrid';

/**
 * Parent More shortcuts — the approved mobile grouping (three headings, 12
 * cards, this exact order). Labels are the existing Parent destination names;
 * `screen` is the existing Parent drawer route; `art` picks the illustration.
 */
export const PARENT_MORE_SECTIONS: MoreSection[] = [
  {
    title: 'Learning & Tasks',
    tiles: [
      { label: 'Learning', screen: 'ParentLearning', icon: 'book-open', art: 'ParentLearning' },
      { label: 'Assignments', screen: 'ParentAssignments', icon: 'clipboard', art: 'Assignments' },
      { label: 'Daily Tasks', screen: 'ParentDailyTasks', icon: 'check-square', art: 'DailyTasks' },
      { label: 'Challenges', screen: 'ParentChallenges', icon: 'target', art: 'Challenges' },
    ],
  },
  {
    title: 'School',
    tiles: [
      { label: 'Schedule', screen: 'ParentSchedule', icon: 'calendar', art: 'Schedule' },
      { label: 'Attendance', screen: 'ParentAttendance', icon: 'user-check', art: 'StudentAttendance' },
      { label: 'Timetable', screen: 'Timetable', icon: 'grid', art: 'Timetable' },
      { label: 'Resources', screen: 'Resources', icon: 'folder', art: 'Resources' },
    ],
  },
  {
    title: 'Updates & Account',
    tiles: [
      { label: 'Announcements', screen: 'ParentAnnouncements', icon: 'volume-2', art: 'Announcements' },
      { label: 'AI Progress Report', screen: 'ParentAIReports', icon: 'file-text', art: 'AIProgressReport' },
      { label: 'Parental Controls', screen: 'ParentControls', icon: 'shield', art: 'ParentalControls' },
      { label: 'Plans & Billing', screen: 'ParentSubscription', icon: 'credit-card', art: 'PlansBilling' },
    ],
  },
];
