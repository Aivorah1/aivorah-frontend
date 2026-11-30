// Keeps each signed-in account's app tree separate.
//
// - Remounts everything below it (data providers, notification state,
//   navigation) when the signed-in account changes to a DIFFERENT account, so
//   no in-memory data or open screen of the previous account survives.
//   Signing in for the first time, or signing out and back in as the same
//   account, does not remount (unchanged behaviour).
// - While a switch is loading the new account, shows a full-screen loader so
//   the previous account's screens are gone before the new session is used.
// - Saves the signed-in Student / Teacher / Parent account on this device
//   (Android / iOS) so it can be picked again from Switch Account.
import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Text, View } from 'react-native';
import ActivityIndicator from '../../components/common/AivorahLoader';
import { useAuth, getPendingReturnRole } from '../../context/AuthContext';
import type { User } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { auth } from '../../config/firebase';
import { isAdminEmail } from '../../constants/adminEmails';
import { fonts } from '../../theme';
import {
  clearAddAccountPending, finishSwitch, getSwitchState, isSwitchSupported, rememberAccount, subscribeSwitchState,
} from './accountVault';

const norm = (e?: string | null) => String(e || '').trim().toLowerCase();

/** A fully set-up Student / Teacher / Parent session that can be offered for switching. */
export function isSavableUser(user: User | null | undefined): user is User {
  if (!user?.email) return false;
  if (!['student', 'teacher', 'parent'].includes(user.role)) return false;
  if (isAdminEmail(user.email)) return false;
  return user.onboardingComplete === true && user.emailVerified !== false &&
    !user.mustChangePassword && !user.profileUnavailable;
}

/** Changes only when the signed-in account becomes a different account. */
export function useAccountScopeKey(email: string | null): number {
  const [scope, setScope] = useState<{ email: string | null; n: number }>({ email, n: 0 });
  if (email && email !== scope.email) {
    // Adjusting state while rendering (React's documented pattern for derived state).
    setScope({ email, n: scope.email ? scope.n + 1 : scope.n });
  }
  return scope.n;
}

export default function AccountScope({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { colors } = useTheme();
  const { switchingTo } = useSyncExternalStore(subscribeSwitchState, getSwitchState, getSwitchState);
  const email = user?.email ? norm(user.email) : null;
  const scopeKey = useAccountScopeKey(email);

  // Switch finished: the picked account is loaded, or nobody is signed in
  // (e.g. that account was deleted server-side and AuthContext signed it out).
  useEffect(() => {
    if (!switchingTo || loading) return;
    if (!user || email === switchingTo.email) finishSwitch();
  }, [switchingTo, user, email, loading]);

  // A new account signed in from "Add Another Account": that flow is over.
  useEffect(() => { if (email) clearAddAccountPending(); }, [email]);

  // Save the signed-in account (and refresh what the picker shows for it).
  const childrenCount = user?.children?.length;
  useEffect(() => {
    if (!isSwitchSupported() || !isSavableUser(user) || getPendingReturnRole()) return;
    rememberAccount(auth?.currentUser, user);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the fields the picker shows
  }, [email, user?.name, user?.role, user?.grade, user?.school, user?.photoUrl, childrenCount,
      user?.onboardingComplete, user?.emailVerified, user?.mustChangePassword, user?.profileUnavailable]);

  if (switchingTo) {
    return (
      <View testID="switching-account" accessibilityLiveRegion="polite"
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, backgroundColor: colors.bgDark }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ fontFamily: fonts.ui, fontSize: 16, color: colors.textMain, textAlign: 'center' }}>
          Switching to {switchingTo.name}…
        </Text>
      </View>
    );
  }
  return <React.Fragment key={scopeKey}>{children}</React.Fragment>;
}
