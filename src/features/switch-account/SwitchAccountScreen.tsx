// Switch Account (Android / iOS): pick one of the accounts saved on this
// device, add another one, or remove one. Opened from My Profile.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import ActivityIndicator from '../../components/common/AivorahLoader';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { auth } from '../../config/firebase';
import { fonts, radius, spacing } from '../../theme';
import type { AppColors } from '../../theme';
import { useInsets } from '../../screens/auth/mobile/tokens';
import {
  SessionExpiredError, beginAddAccount, forgetAccount, listSavedAccounts, rememberAccount, switchToAccount,
} from './accountVault';
import type { SavedAccount } from './accountVault';
import { ROLE_ICON, accountSubtitle } from './accountLabels';
import { isSavableUser } from './AccountScope';

const norm = (e?: string | null) => String(e || '').trim().toLowerCase();

export default function SwitchAccountScreen({ navigation }: any) {
  const { user, logout } = useAuth();
  const { colors, isDark } = useTheme();
  const insets = useInsets();
  const { width } = useWindowDimensions();
  const isPhone = width < 600;
  const s = useMemo(() => makeStyles(colors, isDark, isPhone), [colors, isDark, isPhone]);

  const currentEmail = norm(user?.email);
  const [accounts, setAccounts] = useState<SavedAccount[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState<'switch' | 'add' | 'remove' | null>(null);
  const [error, setError] = useState('');
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);

  const load = useCallback(async () => {
    // Make sure the account in use is on the list before showing it.
    if (isSavableUser(user)) await rememberAccount(auth?.currentUser, user);
    const list = await listSavedAccounts();
    if (!mounted.current) return;
    const current = list.filter((a) => a.email === currentEmail);
    const others = list.filter((a) => a.email !== currentEmail);
    setAccounts([...current, ...others]);
    setSelected((prev) => (prev && list.some((a) => a.uid === prev) ? prev : current[0]?.uid ?? others[0]?.uid ?? null));
    setLoaded(true);
  }, [user, currentEmail]);

  useEffect(() => {
    load();
    // Drawer screens stay mounted: refresh whenever the screen is shown again.
    const unsub = navigation?.addListener?.('focus', () => { setError(''); load(); });
    return typeof unsub === 'function' ? unsub : undefined;
  }, [load, navigation]);

  const selectedAccount = accounts.find((a) => a.uid === selected) ?? null;
  const selectedIsCurrent = !!selectedAccount && selectedAccount.email === currentEmail;

  function goBack() {
    if (navigation?.canGoBack?.()) navigation.goBack();
    else navigation?.navigate?.(user?.role === 'teacher' ? 'TeacherDashboard' : user?.role === 'parent' ? 'ParentDashboard' : 'Dashboard');
  }

  function signInAgain(account: SavedAccount) {
    setBusy('add');
    beginAddAccount({ email: account.email, current: user ?? undefined }).catch(() => {}).finally(() => { if (mounted.current) setBusy(null); });
  }

  async function onSwitch() {
    if (!selectedAccount || selectedIsCurrent || busy) return;
    setError('');
    setBusy('switch');
    try {
      await switchToAccount(selectedAccount.uid);
    } catch (e: any) {
      if (!mounted.current) return;
      if (e instanceof SessionExpiredError) {
        load();
        Alert.alert(
          'Session expired',
          `Please sign in again to continue as ${selectedAccount.name}.`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Sign in', onPress: () => signInAgain(selectedAccount) },
          ],
        );
      } else {
        setError(e?.message || 'Could not switch accounts. Please try again.');
      }
    } finally {
      if (mounted.current) setBusy(null);
    }
  }

  function onAdd() {
    if (busy) return;
    setBusy('add');
    beginAddAccount({ current: user ?? undefined }).catch(() => {}).finally(() => { if (mounted.current) setBusy(null); });
  }

  function onRemove() {
    if (!selectedAccount || busy) return;
    const account = selectedAccount;
    Alert.alert(
      `Remove ${account.name}?`,
      selectedIsCurrent
        ? 'You will be signed out of this account and it will be removed from this device.'
        : 'This account will be removed from this device. You can add it again by signing in.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove', style: 'destructive',
          onPress: async () => {
            setBusy('remove');
            try {
              if (selectedIsCurrent) {
                await logout(); // signs out and removes this account's saved session
              } else {
                await forgetAccount(account.uid);
                await load();
              }
            } finally {
              if (mounted.current) setBusy(null);
            }
          },
        },
      ],
    );
  }

  return (
    <View style={[s.screen, { paddingTop: insets.top }]} testID="switch-account-screen">
      <View style={s.topBar}>
        <TouchableOpacity onPress={goBack} style={s.backBtn} accessibilityRole="button" accessibilityLabel="Go back" testID="switch-account-back">
          <Feather name="arrow-left" size={22} color={colors.textHeading} />
        </TouchableOpacity>
        <Text style={s.title} accessibilityRole="header">Switch Account</Text>
        <View style={s.backBtn} />
      </View>

      <ScrollView contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
        <View style={s.column}>
          <SwitchIllustration colors={colors} />
          <Text style={s.lead}>Choose an account to continue</Text>

          {!loaded ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <View style={s.list} accessibilityRole="radiogroup" accessibilityLabel="Saved accounts">
              {accounts.map((a) => {
                const sel = a.uid === selected;
                const isCurrent = a.email === currentEmail;
                return (
                  <TouchableOpacity
                    key={a.uid}
                    testID={`switch-account-option-${a.uid}`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: sel, checked: sel }}
                    accessibilityLabel={`${a.name}, ${accountSubtitle(a)}${isCurrent ? ', current account' : ''}`}
                    onPress={() => { setError(''); setSelected(a.uid); }}
                    activeOpacity={0.8}
                    style={[s.card, sel && s.cardSelected]}
                  >
                    <View style={[s.roleIcon, a.role === 'student' ? s.roleIconStudent : s.roleIconOther]}>
                      <MaterialCommunityIcons name={ROLE_ICON[a.role] as any} size={24} color={a.role === 'student' ? colors.accent : colors.primary} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={s.name} numberOfLines={1}>{a.name}</Text>
                      <Text style={s.sub} numberOfLines={1}>{accountSubtitle(a)}</Text>
                      {a.needsSignIn && !isCurrent && <Text style={s.expired}>Session expired · sign in again</Text>}
                    </View>
                    <View style={[s.radio, sel && s.radioOn]}>{sel && <View style={s.radioDot} />}</View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {!!error && <Text style={s.error} accessibilityLiveRegion="polite">{error}</Text>}

          <TouchableOpacity
            testID="switch-account-submit"
            accessibilityRole="button"
            accessibilityState={{ disabled: !selectedAccount || selectedIsCurrent || !!busy }}
            disabled={!selectedAccount || selectedIsCurrent || !!busy}
            onPress={onSwitch}
            activeOpacity={0.85}
            style={[s.primaryBtn, (!selectedAccount || selectedIsCurrent) && s.btnDisabled]}
          >
            {busy === 'switch'
              ? <ActivityIndicator size="small" color={colors.onPrimary} />
              : <Text style={s.primaryText}>Switch to Selected Account</Text>}
          </TouchableOpacity>

          <TouchableOpacity testID="switch-account-add" accessibilityRole="button" disabled={!!busy} onPress={onAdd} activeOpacity={0.85} style={s.outlineBtn}>
            <Feather name="plus" size={18} color={colors.textMain} />
            <Text style={s.outlineText}>Add Another Account</Text>
          </TouchableOpacity>

          <TouchableOpacity testID="switch-account-remove" accessibilityRole="button" disabled={!selectedAccount || !!busy} onPress={onRemove} activeOpacity={0.85}
            style={[s.removeBtn, !selectedAccount && s.btnDisabled]}>
            <Feather name="trash-2" size={18} color={colors.accentRed} />
            <Text style={s.removeText}>Remove Account from This Device</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

/** Two people with switching arrows (drawn from theme colours, no image asset). */
function SwitchIllustration({ colors }: { colors: AppColors }) {
  const person = (style: object) => (
    <View style={[{ position: 'absolute', width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.navActiveBg, borderWidth: 1, borderColor: colors.borderColor }, style]}>
      <Feather name="user" size={28} color={colors.accent} />
    </View>
  );
  return (
    <View style={{ width: 170, height: 130, alignSelf: 'center' }} accessible={false} importantForAccessibility="no-hide-descendants">
      <View style={{ position: 'absolute', left: 25, top: 5 }}>
        <Feather name="refresh-cw" size={120} color={colors.primaryGlow} />
      </View>
      {person({ left: 12, bottom: 6 })}
      {person({ right: 12, top: 6 })}
      <Feather name="star" size={10} color={colors.accent} style={{ position: 'absolute', left: 6, top: 30 }} />
      <Feather name="star" size={8} color={colors.accent} style={{ position: 'absolute', right: 4, bottom: 30 }} />
    </View>
  );
}

const makeStyles = (c: AppColors, isDark: boolean, isPhone: boolean) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.bgDark },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: isPhone ? spacing.md : spacing.xl, paddingVertical: spacing.sm },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.title, fontSize: 20, color: c.textHeading },
  content: { paddingHorizontal: isPhone ? 20 : 32, paddingTop: spacing.lg },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: spacing.lg },
  lead: { fontFamily: fonts.sub, fontSize: 16, color: c.textMain, textAlign: 'center' },
  list: { gap: spacing.md },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    padding: spacing.lg, minHeight: 76,
    backgroundColor: c.cardDark, borderRadius: radius.lg, borderWidth: 1.5, borderColor: c.borderColor,
  },
  cardSelected: { borderColor: c.accent, backgroundColor: isDark ? c.cardHover : c.cardDark },
  roleIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  roleIconStudent: { backgroundColor: c.navActiveBg },
  roleIconOther: { backgroundColor: c.primaryGlow },
  name: { fontFamily: fonts.ui, fontSize: 16, color: c.textMain },
  sub: { fontFamily: fonts.sub, fontSize: 13, color: c.textMuted, marginTop: 2 },
  expired: { fontFamily: fonts.sub, fontSize: 12, color: c.accentRed, marginTop: 2 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: c.textDim, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: c.accent },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: c.accent },
  error: { fontFamily: fonts.sub, fontSize: 13, color: c.accentRed, textAlign: 'center' },
  primaryBtn: {
    minHeight: 52, borderRadius: radius.lg, backgroundColor: c.accent,
    alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm, paddingHorizontal: spacing.lg,
  },
  primaryText: { fontFamily: fonts.ui, fontSize: 16, color: c.onPrimary },
  btnDisabled: { opacity: 0.5 },
  outlineBtn: {
    minHeight: 52, borderRadius: radius.lg, borderWidth: 1.5, borderColor: c.borderColor, backgroundColor: c.cardDark,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg,
  },
  outlineText: { fontFamily: fonts.ui, fontSize: 16, color: c.textMain },
  removeBtn: {
    minHeight: 52, borderRadius: radius.lg, borderWidth: 1, borderColor: c.borderColor, backgroundColor: c.cardDark,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg,
  },
  removeText: { fontFamily: fonts.ui, fontSize: 15, color: c.textMain },
});
