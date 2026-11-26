import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../../context/ThemeContext';
import { STUDENT_APP_TOKENS } from '../../../theme';
import { sans, useInsets } from '../../auth/mobile/tokens';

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

const TABS: { key: TeacherTab; label: string; screen: string }[] = [
  { key: 'overview', label: 'Overview', screen: 'TeacherDashboard' },
  { key: 'classes', label: 'My Classes', screen: 'MyClasses' },
  { key: 'assignments', label: 'Assignments', screen: 'TeacherAssignments' },
  { key: 'messages', label: 'Messages', screen: 'TeacherMessages' },
  { key: 'more', label: 'More', screen: 'TeacherMore' },
];

function TabIcon({ tab, color }: { tab: TeacherTab; color: string }) {
  if (tab === 'overview') return <Feather name="home" size={22} color={color} />;
  if (tab === 'classes') return <MaterialCommunityIcons name="school-outline" size={23} color={color} />;
  if (tab === 'assignments') return <MaterialCommunityIcons name="clipboard-check-outline" size={23} color={color} />;
  if (tab === 'messages') return <Feather name="message-circle" size={22} color={color} />;
  return <Feather name="more-horizontal" size={22} color={color} />;
}

/**
 * Android / iOS Teacher bottom bar (Teacher Phase 1): five evenly weighted
 * tabs — Overview, My Classes, Assignments (centre, same height), Messages,
 * More — ~68 units plus the bottom safe area, same visuals as the Student bar.
 */
export default function TeacherTabBar() {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { colors, isDark } = useTheme();
  const tk = STUDENT_APP_TOKENS[isDark ? 'dark' : 'light'];
  const insets = useInsets();
  const active = teacherTabForRoute(route.name, route.params as any);

  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row', backgroundColor: colors.cardDark, borderTopWidth: 1, borderTopColor: tk.divider,
        paddingBottom: insets.bottom, paddingHorizontal: 4, minHeight: 68 + insets.bottom,
      }}
    >
      {TABS.map((t) => {
        const selected = t.key === active;
        const color = selected ? colors.accent : colors.textMuted;
        const go = () => { if (route.name !== t.screen || (route.params as any)?.fromMore) navigation.navigate(t.screen, { fromMore: false }); };
        return (
          <Pressable key={t.key} testID={`teacher-tab-${t.key}`} onPress={go} accessibilityRole="tab" accessibilityLabel={t.label}
            accessibilityState={{ selected }}
            style={({ pressed }) => ({ flex: 1, alignItems: 'center', paddingTop: 9, paddingBottom: 6, minHeight: 68, opacity: pressed ? 0.75 : 1 })}>
            {/* Selected: accent colour plus a short bar, so it is not colour alone. */}
            <View style={{ position: 'absolute', top: 0, width: 28, height: 3, borderRadius: 2, backgroundColor: selected ? colors.accent : 'transparent' }} />
            <TabIcon tab={t.key} color={color} />
            <Text numberOfLines={2} style={{ ...sans(selected ? '600' : '500'), fontSize: 12, lineHeight: 15, marginTop: 4, textAlign: 'center', color }}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
