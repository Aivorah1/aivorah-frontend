import type { MoreSection } from '../../../components/mobile/MoreGrid';

/**
 * School Administrator More shortcuts — the approved mobile grouping (eight
 * cards: School, People, Operations). Labels are the existing School Admin
 * destination names; `screen` is the existing route; `art` picks the illustration.
 */
export const SCHOOL_ADMIN_MORE_SECTIONS: MoreSection[] = [
  {
    title: 'School',
    tiles: [
      { label: 'Grades & Sections', screen: 'SchoolAdminGradesSections', icon: 'list', art: 'GradesSections' },
      { label: 'Timetable', screen: 'Timetable', icon: 'grid', art: 'Timetable' },
    ],
  },
  {
    title: 'People',
    tiles: [
      { label: 'Teachers', screen: 'SchoolAdminTeachers', icon: 'user', art: 'Teachers' },
      { label: 'Parents', screen: 'SchoolAdminParents', icon: 'heart', art: 'Parents' },
    ],
  },
  {
    title: 'Operations',
    tiles: [
      { label: 'Messages', screen: 'Messages', icon: 'message-circle', art: 'Messages' },
      { label: 'Resources', screen: 'Resources', icon: 'folder', art: 'Resources' },
      { label: 'Import History', screen: 'SchoolAdminImportHistory', icon: 'clock', art: 'ImportHistory' },
      { label: 'Workspace Settings', screen: 'SchoolAdminSettings', icon: 'settings', art: 'WorkspaceSettings' },
    ],
  },
];
