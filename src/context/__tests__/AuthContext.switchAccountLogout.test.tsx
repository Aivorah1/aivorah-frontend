// Logout with Switch Account (Android): the signed-out account's saved session
// is removed from the device (it can't be switched back to without signing
// in) and the previous account's unscoped cached data is wiped.
import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../AuthContext';

jest.mock('react-native/Libraries/Utilities/Platform', () => ({
  __esModule: true,
  default: { OS: 'android', select: (obj: any) => obj.android ?? obj.native ?? obj.default },
  OS: 'android',
  select: (obj: any) => obj.android ?? obj.native ?? obj.default,
}));
jest.mock('firebase/app', () => ({ initializeApp: jest.fn(), deleteApp: jest.fn() }));
const mockSignOut = jest.fn().mockResolvedValue(undefined);
jest.mock('firebase/auth', () => ({
  onAuthStateChanged: jest.fn(() => jest.fn()),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signOut: (...a: any[]) => mockSignOut(...a),
  updateProfile: jest.fn(),
  GoogleAuthProvider: jest.fn(),
}));
jest.mock('../../config/firebase', () => ({ auth: { currentUser: { uid: 'u-parent', email: 'demo.parent@x.com' } } }));
jest.mock('../ThemeContext', () => ({ useTheme: () => ({ setThemeMode: jest.fn() }) }));
jest.mock('../../utils/curriculumPrefetch', () => ({ prefetchStudentDashboard: jest.fn() }));
jest.mock('../../services/nativeGoogleSignIn', () => ({
  getNativeGoogleIdToken: jest.fn(), nativeGoogleErrorMessage: jest.fn(), signOutNativeGoogle: jest.fn(async () => {}),
}));
const mockForget = jest.fn(async (_uid?: string) => {});
jest.mock('../../features/switch-account/accountVault', () => ({ forgetAccount: (uid?: string) => mockForget(uid) }));
const mockClear = jest.fn(async () => {});
jest.mock('../../features/switch-account/accountData', () => ({ clearAccountData: () => mockClear() }));

function Consumer() {
  const { logout } = useAuth();
  return <TouchableOpacity testID="logout" onPress={() => logout()}><Text>logout</Text></TouchableOpacity>;
}

test('logout forgets only the signed-out account and clears its cached data before signing out', async () => {
  const u = userEvent.setup();
  await render(<AuthProvider><Consumer /></AuthProvider>);
  await u.press(screen.getByTestId('logout'));
  await waitFor(() => expect(mockSignOut).toHaveBeenCalled());
  expect(mockForget).toHaveBeenCalledTimes(1);
  expect(mockForget).toHaveBeenCalledWith('u-parent');
  expect(mockClear).toHaveBeenCalled();
  expect(mockForget.mock.invocationCallOrder[0]).toBeLessThan(mockSignOut.mock.invocationCallOrder[0]);
});
