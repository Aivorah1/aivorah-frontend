import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';

/**
 * The Parent dashboard's existing "No children linked yet" state, shared by the
 * child-specific Parent pages (Mobile Phases 6–7) so they never render
 * placeholder names or zero metrics as if they described a real child.
 */
export default function NoChildLinked({ onAddChild, testID }: { onAddChild: () => void; testID?: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingTop: 48, paddingHorizontal: 16, gap: 10 }} testID={testID}>
      <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textHeading, textAlign: 'center' }}>No children linked yet</Text>
      <Text style={{ fontSize: 14.5, lineHeight: 21, color: colors.textMuted, textAlign: 'center', maxWidth: 420 }}>
        Add a child to track learning, tasks, attendance and progress.
      </Text>
      <TouchableOpacity
        onPress={onAddChild}
        activeOpacity={0.8}
        accessibilityRole="button"
        style={{ marginTop: 8, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 22, borderRadius: 12, backgroundColor: colors.primary }}
      >
        <Feather name="plus" size={18} color={colors.onPrimary} />
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.onPrimary }}>Add Child</Text>
      </TouchableOpacity>
    </View>
  );
}
