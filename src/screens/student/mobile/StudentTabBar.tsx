import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../../context/ThemeContext';
import { STUDENT_APP_TOKENS } from '../../../theme';
import { useInsets } from '../../auth/mobile/tokens';
import { sans } from '../../auth/mobile/tokens';

export type StudentTab = 'overview' | 'habits' | 'ai' | 'stories' | 'more';

/**
 * Which tab a Student route belongs to (More owns everything else). Daily
 * Habits and Bedtime Stories opened from a More tile keep More highlighted.
 */
export function tabForRoute(name: string, params?: { fromMore?: boolean } | object): StudentTab {
  if ((params as any)?.fromMore) return 'more';
  if (name === 'Dashboard' || name === 'Profile' || name === 'Settings' || name === 'HelpCenter') return 'overview';
  if (name === 'DailyHabits') return 'habits';
  if (name === 'AITeacher') return 'ai';
  if (name === 'BhagavathaStories' || name === 'StoryReader') return 'stories';
  return 'more';
}

const TABS: { key: StudentTab; label: string; screen: string }[] = [
  { key: 'overview', label: 'Overview', screen: 'Dashboard' },
  { key: 'habits', label: 'Daily Habits', screen: 'DailyHabits' },
  { key: 'ai', label: 'AI Teacher', screen: 'AITeacher' },
  { key: 'stories', label: 'Bedtime Stories', screen: 'BhagavathaStories' },
  { key: 'more', label: 'More', screen: 'StudentMore' },
];

function TabIcon({ tab, color }: { tab: StudentTab; color: string }) {
  if (tab === 'overview') return <Feather name="home" size={22} color={color} />;
  if (tab === 'habits') return <MaterialCommunityIcons name="calendar-check-outline" size={23} color={color} />;
  if (tab === 'stories') return <Feather name="book-open" size={22} color={color} />;
  return <Feather name="more-horizontal" size={22} color={color} />;
}

/**
 * Android / iOS Student bottom bar (Phase 2): Overview, Daily Habits, a raised
 * circular AI Teacher microphone, Bedtime Stories, More. ~68 units plus the
 * bottom safe area; long labels wrap to two lines.
 */
export default function StudentTabBar() {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { colors, isDark } = useTheme();
  const tk = STUDENT_APP_TOKENS[isDark ? 'dark' : 'light'];
  const insets = useInsets();
  const active = tabForRoute(route.name, route.params as any);

  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row', alignItems: 'flex-end', backgroundColor: colors.cardDark,
        borderTopWidth: 1, borderTopColor: tk.divider, paddingBottom: insets.bottom, paddingHorizontal: 4,
        minHeight: 68 + insets.bottom,
      }}
    >
      {TABS.map((t) => {
        const selected = t.key === active;
        const color = selected ? colors.accent : colors.textMuted;
        // fromMore: false resets the More context when a tab opens the same screen.
        const go = () => { if (route.name !== t.screen || (route.params as any)?.fromMore) navigation.navigate(t.screen, { fromMore: false }); };
        if (t.key === 'ai') {
          return (
            <Pressable key={t.key} testID="student-tab-ai" onPress={go} accessibilityRole="tab" accessibilityLabel={t.label}
              accessibilityState={{ selected }} style={{ flex: 1, alignItems: 'center', paddingBottom: 6, minHeight: 68 }}>
              <View style={{
                width: 56, height: 56, borderRadius: 28, marginTop: -16, backgroundColor: tk.micCircle,
                borderWidth: 3, borderColor: tk.micBorder, alignItems: 'center', justifyContent: 'center',
                shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6,
              }}>
                <Feather name="mic" size={24} color={tk.micIcon} />
              </View>
              <Text numberOfLines={2} style={{ ...sans(selected ? '600' : '500'), fontSize: 12, lineHeight: 15, marginTop: 3, textAlign: 'center', color }}>{t.label}</Text>
            </Pressable>
          );
        }
        return (
          <Pressable key={t.key} testID={`student-tab-${t.key}`} onPress={go} accessibilityRole="tab" accessibilityLabel={t.label}
            accessibilityState={{ selected }}
            style={({ pressed }) => ({ flex: 1, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 9, paddingBottom: 6, minHeight: 68, opacity: pressed ? 0.75 : 1 })}>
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
