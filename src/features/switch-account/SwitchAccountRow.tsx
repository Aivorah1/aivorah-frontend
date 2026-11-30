// "Switch Account — Use another account on this device" row, shown in My
// Profile directly below the profile details (Android / iOS, Student /
// Teacher / Parent only).
import React from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { isAdminEmail } from '../../constants/adminEmails';
import { fonts } from '../../theme';

export function canShowSwitchAccount(role?: string, email?: string): boolean {
  return Platform.OS !== 'web' && ['student', 'teacher', 'parent'].includes(String(role)) && !isAdminEmail(email);
}

export default function SwitchAccountRow({ onPress }: { onPress: () => void }) {
  const { user } = useAuth();
  const { colors } = useTheme();
  if (!canShowSwitchAccount(user?.role, user?.email)) return null;
  return (
    <TouchableOpacity
      testID="profile-switch-account"
      accessibilityRole="button"
      accessibilityLabel="Switch Account. Use another account on this device"
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12,
        paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12,
        borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.navActiveBg,
      }}
    >
      <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardDark }}>
        <Feather name="refresh-cw" size={18} color={colors.accent} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ fontFamily: fonts.ui, fontSize: 15, color: colors.textMain }}>Switch Account</Text>
        <Text style={{ fontFamily: fonts.sub, fontSize: 12, color: colors.textMuted, marginTop: 2 }} numberOfLines={1}>
          Use another account on this device
        </Text>
      </View>
      <Feather name="chevron-right" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}
