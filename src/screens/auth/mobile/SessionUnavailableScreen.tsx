import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '../../../context/AuthContext';
import { HomeThemeProvider, PrimaryButton, TextLink } from '../authTheme';
import MobileAuthLayout from './MobileAuthLayout';
import { HandbookArt } from './art';
import { P1, SLOW_SERVER_COPY, sans } from './tokens';


/**
 * Android / iOS: shown when the user is signed in but their profile could not
 * be loaded, so we don't know yet whether setup is complete. Without this the
 * app treated "unknown" as "not done" and sent existing users to onboarding.
 * Retry re-reads the profile through the existing refreshProfile flow.
 */
export default function SessionUnavailableScreen() {
  const { refreshProfile, logout } = useAuth();
  const [busy, setBusy] = useState(false);

  async function retry() {
    setBusy(true);
    try { await refreshProfile(); } finally { setBusy(false); }
  }

  return (
    <HomeThemeProvider>
      <MobileAuthLayout testID="session-unavailable" art={<HandbookArt width={150} />}>
        <View style={{ alignItems: 'center', gap: 16 }}>
          <Text accessibilityLiveRegion="polite" style={{ ...sans('400'), fontSize: 16, lineHeight: 23, color: P1.slate, textAlign: 'center' }}>
            {SLOW_SERVER_COPY}
          </Text>
          <PrimaryButton testID="session-retry" label="Retry" onPress={retry} loading={busy} style={{ alignSelf: 'stretch' }} />
          <TextLink label="Sign out" onPress={logout} />
        </View>
      </MobileAuthLayout>
    </HomeThemeProvider>
  );
}
