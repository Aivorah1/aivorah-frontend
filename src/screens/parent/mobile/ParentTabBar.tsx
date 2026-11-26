import React from 'react';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import RoleTabBar, { type RoleTab } from '../../../components/mobile/RoleTabBar';

export type ParentTab = 'overview' | 'kids' | 'progress' | 'messages' | 'more';

/** Which Parent tab a route belongs to. Notifications and More destinations never select a tab they don't own. */
export function parentTabForRoute(name: string, params?: object): ParentTab {
  if ((params as any)?.fromMore) return 'more';
  if (name === 'ParentDashboard' || name === 'ParentProfile' || name === 'ParentSettings' || name === 'ParentHelp') return 'overview';
  if (name === 'ParentMyKids' || name === 'ParentStudentView') return 'kids';
  if (name === 'ParentProgress') return 'progress';
  if (name === 'ParentMessages' || name === 'Channels') return 'messages';
  return 'more';
}

/** Overview · My Kids · Progress · Messages · More (five evenly weighted tabs). */
const TABS: RoleTab[] = [
  { key: 'overview', label: 'Overview', screen: 'ParentDashboard', icon: (c) => <Feather name="home" size={22} color={c} /> },
  { key: 'kids', label: 'My Kids', screen: 'ParentMyKids', icon: (c) => <Feather name="users" size={22} color={c} /> },
  { key: 'progress', label: 'Progress', screen: 'ParentProgress', icon: (c) => <MaterialCommunityIcons name="chart-bar" size={23} color={c} /> },
  { key: 'messages', label: 'Messages', screen: 'ParentMessages', icon: (c) => <Feather name="message-circle" size={22} color={c} /> },
  { key: 'more', label: 'More', screen: 'ParentMore', icon: (c) => <Feather name="more-horizontal" size={22} color={c} /> },
];

export default function ParentTabBar() {
  return <RoleTabBar tabs={TABS} activeFor={parentTabForRoute} testIDPrefix="parent-tab" />;
}
