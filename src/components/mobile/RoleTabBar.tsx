import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { STUDENT_APP_TOKENS } from '../../theme';
import { sans, useInsets } from '../../screens/auth/mobile/tokens';

export type RoleTab = { key: string; label: string; screen: string; icon: (color: string) => React.ReactNode };

/**
 * Android / iOS bottom bar for the Teacher, Parent and School Administrator
 * portals: five evenly weighted tabs, ~68 units plus the bottom safe area,
 * the same visuals as the Student bar. `activeKey` comes from the role's own
 * route → tab mapping, so child screens keep their parent tab selected.
 */
export default function RoleTabBar({ tabs, activeFor, testIDPrefix }: {
  tabs: RoleTab[];
  activeFor: (routeName: string, params?: object) => string;
  testIDPrefix: string;
}) {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { colors, isDark } = useTheme();
  const tk = STUDENT_APP_TOKENS[isDark ? 'dark' : 'light'];
  const insets = useInsets();
  const active = activeFor(route.name, route.params as any);

  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row', backgroundColor: colors.cardDark, borderTopWidth: 1, borderTopColor: tk.divider,
        paddingBottom: insets.bottom, paddingHorizontal: 4, minHeight: 68 + insets.bottom,
      }}
    >
      {tabs.map((t) => {
        const selected = t.key === active;
        const color = selected ? colors.accent : colors.textMuted;
        // fromMore: false resets the More context when a tab opens the same screen.
        const go = () => { if (route.name !== t.screen || (route.params as any)?.fromMore) navigation.navigate(t.screen, { fromMore: false }); };
        return (
          <Pressable key={t.key} testID={`${testIDPrefix}-${t.key}`} onPress={go} accessibilityRole="tab" accessibilityLabel={t.label}
            accessibilityState={{ selected }}
            style={({ pressed }) => ({ flex: 1, alignItems: 'center', paddingTop: 9, paddingBottom: 6, minHeight: 68, opacity: pressed ? 0.75 : 1 })}>
            {/* Selected: accent colour plus a short bar, so it is not colour alone. */}
            <View style={{ position: 'absolute', top: 0, width: 28, height: 3, borderRadius: 2, backgroundColor: selected ? colors.accent : 'transparent' }} />
            {t.icon(color)}
            <Text numberOfLines={2} style={{ ...sans(selected ? '600' : '500'), fontSize: 12, lineHeight: 15, marginTop: 4, textAlign: 'center', color }}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
