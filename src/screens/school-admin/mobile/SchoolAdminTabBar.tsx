import React from 'react';
import { Feather } from '@expo/vector-icons';
import RoleTabBar, { type RoleTab } from '../../../components/mobile/RoleTabBar';

export type SchoolAdminTab = 'overview' | 'students' | 'classes' | 'announcements' | 'more';

/** Which School Administrator tab a route belongs to. */
export function schoolAdminTabForRoute(name: string, params?: object): SchoolAdminTab {
  if ((params as any)?.fromMore) return 'more';
  if (name === 'SchoolAdminDashboard' || name === 'TeacherHelp' || name === 'TeacherSettings') return 'overview';
  if (name === 'SchoolAdminStudents' || name === 'SchoolAdminAddStudent' || name === 'SchoolAdminArchivedStudents' || name === 'SchoolAdminBulkImport') return 'students';
  if (name === 'SchoolAdminClasses') return 'classes';
  if (name === 'SchoolAdminAnnouncements' || name === 'AnnouncementManager') return 'announcements';
  return 'more';
}

/** Overview · Students · Classes · Announcements · More (outline icons, equal width). */
const TABS: RoleTab[] = [
  { key: 'overview', label: 'Overview', screen: 'SchoolAdminDashboard', icon: (c) => <Feather name="home" size={22} color={c} /> },
  { key: 'students', label: 'Students', screen: 'SchoolAdminStudents', icon: (c) => <Feather name="users" size={22} color={c} /> },
  { key: 'classes', label: 'Classes', screen: 'SchoolAdminClasses', icon: (c) => <Feather name="layers" size={22} color={c} /> },
  { key: 'announcements', label: 'Announcements', screen: 'SchoolAdminAnnouncements', icon: (c) => <Feather name="volume-2" size={22} color={c} /> },
  { key: 'more', label: 'More', screen: 'SchoolAdminMore', icon: (c) => <Feather name="more-horizontal" size={22} color={c} /> },
];

export default function SchoolAdminTabBar() {
  return <RoleTabBar tabs={TABS} activeFor={schoolAdminTabForRoute} testIDPrefix="school-admin-tab" />;
}
