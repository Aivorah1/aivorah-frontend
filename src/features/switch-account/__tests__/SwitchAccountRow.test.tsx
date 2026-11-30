// My Profile → "Switch Account" row: Android / iOS, Student / Teacher / Parent,
// directly below the profile details, and it opens the Switch Account screen.
import React from 'react';
import { Platform } from 'react-native';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import Header from '../../../components/common/Header';
import { canShowSwitchAccount } from '../SwitchAccountRow';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn(), openDrawer: jest.fn(), canGoBack: () => true }),
}));
jest.mock('../../../context/ThemeContext', () => ({
  useTheme: () => ({ colors: {
    bgDark: '#000', accentYellow: '#fa0', accentGreen: '#0a0', accentRed: '#f00', textMain: '#fff', accent: '#fa0',
    textMuted: '#888', textDim: '#666', borderColor: '#333', cardDark: '#111', cardHover: '#222', navActiveBg: '#221',
  }, themeMode: 'dark', setThemeMode: jest.fn(), isDark: true }),
}));
let mockUser: any;
jest.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ user: mockUser, updateUser: jest.fn(), logout: jest.fn() }),
}));
jest.mock('../../../context/NotificationContext', () => ({
  useNotification: () => ({
    unreadCount: 0, unreadAssignments: 0, unreadChallenges: 0, unreadEvents: 0, unreadJoinRequests: 0, latestNotif: null,
    notificationItems: [], loadMore: jest.fn(), markNotificationRead: jest.fn(), markAllRead: jest.fn(),
    clearUnread: jest.fn(), clearUnreadAssignments: jest.fn(), clearUnreadChallenges: jest.fn(), clearUnreadEvents: jest.fn(), triggerPoll: jest.fn(),
  }),
}));

const originalOS = Platform.OS;
afterEach(() => { (Platform as any).OS = originalOS; });
beforeEach(() => {
  jest.clearAllMocks();
  mockUser = { email: 'demo.student@x.com', name: 'Demo Student', role: 'student', grade: 'Grade 6' };
});

async function openProfile() {
  await render(<Header title="Home" />);
  await fireEvent.press(screen.getByTestId('header-profile-button'));
}

test.each(['student', 'teacher', 'parent'])('%s: My Profile shows Switch Account and it opens the account picker', async (role) => {
  (Platform as any).OS = 'android';
  mockUser = { ...mockUser, role };
  await openProfile();
  const row = screen.getByTestId('profile-switch-account');
  expect(within(row).getByText('Switch Account')).toBeTruthy();
  expect(within(row).getByText('Use another account on this device')).toBeTruthy();
  await fireEvent.press(row);
  expect(mockNavigate).toHaveBeenCalledWith('SwitchAccount');
});

test('the row sits directly below the profile details', async () => {
  (Platform as any).OS = 'ios';
  await openProfile();
  const json = JSON.stringify(screen.toJSON());
  const details = json.indexOf('demo.student@x.com');
  const row = json.indexOf('Use another account on this device');
  const logout = json.indexOf('Log Out');
  expect(details).toBeGreaterThan(-1);
  expect(row).toBeGreaterThan(details);
  expect(logout).toBeGreaterThan(row);
});

test('not shown for School Admin or on the website', async () => {
  (Platform as any).OS = 'android';
  mockUser = { ...mockUser, role: 'school_admin' };
  await openProfile();
  expect(screen.queryByTestId('profile-switch-account')).toBeNull();
  screen.unmount();

  (Platform as any).OS = 'web';
  mockUser = { ...mockUser, role: 'student' };
  await openProfile();
  expect(screen.queryByTestId('profile-switch-account')).toBeNull();
});

test('adds no new icon to the app header', async () => {
  (Platform as any).OS = 'android';
  await render(<Header title="Home" />);
  expect(screen.queryByTestId('profile-switch-account')).toBeNull();
  expect(screen.queryByLabelText(/Switch Account/)).toBeNull();
});

test('rule: only Student / Teacher / Parent on Android or iOS, never the Aivorah Admin account', () => {
  (Platform as any).OS = 'ios';
  expect(canShowSwitchAccount('student', 'a@x.com')).toBe(true);
  expect(canShowSwitchAccount('teacher', 'a@x.com')).toBe(true);
  expect(canShowSwitchAccount('parent', 'a@x.com')).toBe(true);
  expect(canShowSwitchAccount('student', 'admin@aivorah.ai')).toBe(false);
  expect(canShowSwitchAccount('super_admin', 'a@x.com')).toBe(false);
  (Platform as any).OS = 'web';
  expect(canShowSwitchAccount('student', 'a@x.com')).toBe(false);
});
