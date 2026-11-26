import type { MoreSection } from '../../../components/mobile/MoreGrid';

/**
 * Teacher More shortcuts — the approved mobile grouping (three sections, 13
 * tiles, this exact order). Labels are the existing Teacher destination names;
 * `screen` is the existing Teacher drawer route; `art` picks the illustration.
 */
export const TEACHER_MORE_SECTIONS: MoreSection[] = [
  {
    title: 'Classroom',
    tiles: [
      { label: 'Students', screen: 'TeacherStudents', icon: 'users', art: 'TeacherStudents' },
      { label: 'Attendance', screen: 'TeacherAttendance', icon: 'user-check', art: 'StudentAttendance' },
      { label: 'Timetable', screen: 'Timetable', icon: 'grid', art: 'Timetable' },
      { label: 'Schedule', screen: 'TeacherSchedule', icon: 'calendar', art: 'Schedule' },
    ],
  },
  {
    title: 'Teaching',
    tiles: [
      { label: 'Learning Paths', screen: 'TeacherClassLearningPaths', icon: 'map', art: 'LearningPaths' },
      { label: 'Curriculum Upload', screen: 'TeacherCurriculumLearningPath', icon: 'upload-cloud', art: 'CurriculumUpload' },
      { label: 'Challenges', screen: 'TeacherChallenges', icon: 'target', art: 'Challenges' },
      { label: 'Professional Development', screen: 'TeacherLearningPaths', icon: 'briefcase', art: 'ProfessionalDevelopment' },
    ],
  },
  {
    title: 'School & Resources',
    tiles: [
      { label: 'Announcements', screen: 'TeacherAnnouncements', icon: 'volume-2', art: 'Announcements' },
      { label: 'Send Announcement', screen: 'AnnouncementManager', icon: 'send', art: 'SendAnnouncement' },
      { label: 'School Policies', screen: 'Resources', icon: 'shield', art: 'SchoolPolicies' },
      { label: 'Student Report', screen: 'TeacherStudentReport', icon: 'file-text', art: 'StudentReport' },
      { label: 'Portfolio', screen: 'TeacherPortfolio', icon: 'image', art: 'Portfolio' },
    ],
  },
];
