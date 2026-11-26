import React from 'react';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import RoleTabBar, { type RoleTab } from '../../../components/mobile/RoleTabBar';

export type TeacherTab = 'overview' | 'classes' | 'assignments' | 'messages' | 'more';

/** Which Teacher tab a route belongs to (More owns everything else). */
export function teacherTabForRoute(name: string, params?: object): TeacherTab {
  if ((params as any)?.fromMore) return 'more';
  if (name === 'TeacherDashboard' || name === 'TeacherSettings' || name === 'TeacherHelp') return 'overview';
  if (name === 'MyClasses' || name === 'ClassDetail') return 'classes';
  if (name === 'TeacherAssignments' || name === 'TeacherPrepareWorksheet') return 'assignments';
  if (name === 'TeacherMessages' || name === 'Channels') return 'messages';
  return 'more';
}

/** Overview · My Classes · Assignments (centre, same height, clipboard) · Messages · More. */
const TABS: RoleTab[] = [
  { key: 'overview', label: 'Overview', screen: 'TeacherDashboard', icon: (c) => <Feather name="home" size={22} color={c} /> },
  { key: 'classes', label: 'My Classes', screen: 'MyClasses', icon: (c) => <MaterialCommunityIcons name="school-outline" size={23} color={c} /> },
  { key: 'assignments', label: 'Assignments', screen: 'TeacherAssignments', icon: (c) => <MaterialCommunityIcons name="clipboard-check-outline" size={23} color={c} /> },
  { key: 'messages', label: 'Messages', screen: 'TeacherMessages', icon: (c) => <Feather name="message-circle" size={22} color={c} /> },
  { key: 'more', label: 'More', screen: 'TeacherMore', icon: (c) => <Feather name="more-horizontal" size={22} color={c} /> },
];

export default function TeacherTabBar() {
  return <RoleTabBar tabs={TABS} activeFor={teacherTabForRoute} testIDPrefix="teacher-tab" />;
}
