import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import SwitchAccountScreen from '../SwitchAccountScreen';

const mockUser = { email: 'demo.student@x.com', name: 'Demo Student', role: 'student', grade: 'Grade 6', onboardingComplete: true, emailVerified: true };
const mockLogout = jest.fn(async () => {});
jest.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ user: mockUser, logout: mockLogout }),
  getPendingReturnRole: () => undefined,
}));
jest.mock('../../../context/ThemeContext', () => ({
  useTheme: () => ({
    isDark: false,
    colors: {
      bgDark: '#F5F3EE', cardDark: '#fff', cardHover: '#eee', borderColor: '#ddd', textMain: '#000', textHeading: '#524738',
      textMuted: '#444', textDim: '#777', primary: '#5E7566', primaryGlow: 'rgba(0,0,0,0.1)', accent: '#9A7B2E',
      accentRed: '#B8595F', navActiveBg: 'rgba(0,0,0,0.05)', onPrimary: '#fff',
    },
  }),
}));
jest.mock('../../../config/firebase', () => ({ auth: { currentUser: { uid: 'u-student', email: 'demo.student@x.com' } } }));

const ACCOUNTS = [
  { uid: 'u-student', email: 'demo.student@x.com', name: 'Demo Student', role: 'student', grade: 'Grade 6', savedAt: 1 },
  { uid: 'u-parent', email: 'demo.parent@x.com', name: 'Demo Parent', role: 'parent', childrenCount: 2, savedAt: 2 },
  { uid: 'u-aarav', email: 'aarav@x.com', name: 'Aarav', role: 'student', grade: 'Grade 4', savedAt: 3 },
];
const mockList = jest.fn(async () => ACCOUNTS);
const mockRemember = jest.fn(async () => {});
const mockSwitch = jest.fn(async (_uid: string) => {});
const mockBeginAdd = jest.fn(async (_o: any) => {});
const mockForget = jest.fn(async (_uid: string) => {});
jest.mock('../accountVault', () => {
  class SessionExpiredError extends Error {
    account: any;
    constructor(account: any) { super('expired'); this.account = account; }
  }
  return {
    SessionExpiredError,
    listSavedAccounts: () => mockList(),
    rememberAccount: (...a: any[]) => (mockRemember as any)(...a),
    switchToAccount: (uid: string) => mockSwitch(uid),
    beginAddAccount: (o: any) => mockBeginAdd(o),
    forgetAccount: (uid: string) => mockForget(uid),
    isSwitchSupported: () => true,
  };
});
const { SessionExpiredError: MockExpired } = jest.requireMock('../accountVault');

const nav = () => ({ goBack: jest.fn(), canGoBack: jest.fn(() => true), navigate: jest.fn(), addListener: jest.fn(() => jest.fn()) });
let alertSpy: jest.SpyInstance;

beforeEach(() => {
  jest.clearAllMocks();
  mockList.mockImplementation(async () => ACCOUNTS);
  alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

/** Press the button with this label in the last Alert shown. */
function pressAlertButton(label: string) {
  const buttons = alertSpy.mock.calls[alertSpy.mock.calls.length - 1][2] as any[];
  return buttons.find((b) => b.text === label).onPress();
}

async function open(n = nav()) {
  await render(<SwitchAccountScreen navigation={n} />);
  await screen.findByTestId('switch-account-option-u-parent', {}, { timeout: 5000 });
  return n;
}

test('lists the saved accounts with role details; the account in use is selected', async () => {
  await open();
  expect(screen.getByText('Switch Account')).toBeTruthy();
  expect(screen.getByText('Choose an account to continue')).toBeTruthy();
  expect(screen.getByText('Student • Grade 6')).toBeTruthy();
  expect(screen.getByText('Parent • 2 Children')).toBeTruthy();
  expect(screen.getByText('Student • Grade 4')).toBeTruthy();
  expect(screen.getByTestId('switch-account-option-u-student').props.accessibilityState.checked).toBe(true);
  expect(screen.getByTestId('switch-account-option-u-parent').props.accessibilityState.checked).toBe(false);
  // The account in use is saved before listing, so it is always on the list.
  expect(mockRemember).toHaveBeenCalled();
  // Nothing to switch to until another account is picked.
  expect(screen.getByTestId('switch-account-submit').props.accessibilityState.disabled).toBe(true);
  expect(screen.getByText('Add Another Account')).toBeTruthy();
  expect(screen.getByText('Remove Account from This Device')).toBeTruthy();
});

test('switches to the picked account', async () => {
  await open();
  await fireEvent.press(screen.getByTestId('switch-account-option-u-parent'));
  expect(screen.getByTestId('switch-account-option-u-parent').props.accessibilityState.checked).toBe(true);
  await fireEvent.press(screen.getByTestId('switch-account-submit'));
  expect(mockSwitch).toHaveBeenCalledWith('u-parent');
});

test('an expired session asks the user to sign in again for that account', async () => {
  mockSwitch.mockRejectedValueOnce(new MockExpired(ACCOUNTS[1]));
  await open();
  await fireEvent.press(screen.getByTestId('switch-account-option-u-parent'));
  await fireEvent.press(screen.getByTestId('switch-account-submit'));
  await waitFor(() => expect(alertSpy).toHaveBeenCalledWith('Session expired', 'Please sign in again to continue as Demo Parent.', expect.any(Array)));
  await pressAlertButton('Sign in');
  expect(mockBeginAdd).toHaveBeenCalledWith({ email: 'demo.parent@x.com', current: mockUser });
});

test('an expired card says so', async () => {
  mockList.mockImplementation(async () => [ACCOUNTS[0], { ...ACCOUNTS[1], needsSignIn: true }] as any);
  await open();
  expect(screen.getByText('Session expired · sign in again')).toBeTruthy();
});

test('a failed switch keeps the current account and explains why', async () => {
  mockSwitch.mockRejectedValueOnce(new Error('Could not reach Aivorah. Check your internet connection and try again.'));
  await open();
  await fireEvent.press(screen.getByTestId('switch-account-option-u-aarav'));
  await fireEvent.press(screen.getByTestId('switch-account-submit'));
  expect(await screen.findByText(/Could not reach Aivorah/)).toBeTruthy();
  expect(mockLogout).not.toHaveBeenCalled();
});

test('Add Another Account keeps the current account saved and opens sign-in', async () => {
  await open();
  await fireEvent.press(screen.getByTestId('switch-account-add'));
  expect(mockBeginAdd).toHaveBeenCalledWith({ current: mockUser });
});

test('removing another account asks first, then removes only that one', async () => {
  await open();
  await fireEvent.press(screen.getByTestId('switch-account-option-u-aarav'));
  await fireEvent.press(screen.getByTestId('switch-account-remove'));
  expect(alertSpy.mock.calls[0][0]).toBe('Remove Aarav?');
  expect(mockForget).not.toHaveBeenCalled();
  mockList.mockImplementation(async () => ACCOUNTS.slice(0, 2) as any);
  await pressAlertButton('Remove');
  expect(mockForget).toHaveBeenCalledWith('u-aarav');
  expect(mockLogout).not.toHaveBeenCalled();
  await waitFor(() => expect(screen.queryByTestId('switch-account-option-u-aarav')).toBeNull());
  expect(screen.getByTestId('switch-account-option-u-student').props.accessibilityState.checked).toBe(true);
});

test('removing the account in use signs it out', async () => {
  await open();
  await fireEvent.press(screen.getByTestId('switch-account-remove'));
  expect(alertSpy.mock.calls[0][1]).toMatch(/signed out/);
  await pressAlertButton('Remove');
  expect(mockLogout).toHaveBeenCalled();
  expect(mockForget).not.toHaveBeenCalled();
});

test('Cancel on the remove prompt changes nothing', async () => {
  await open();
  await fireEvent.press(screen.getByTestId('switch-account-remove'));
  const cancel = (alertSpy.mock.calls[0][2] as any[]).find((b) => b.text === 'Cancel');
  expect(cancel.onPress).toBeUndefined();
  expect(mockForget).not.toHaveBeenCalled();
  expect(mockLogout).not.toHaveBeenCalled();
});

test('Back returns to the previous screen', async () => {
  const n = await open();
  await fireEvent.press(screen.getByTestId('switch-account-back'));
  expect(n.goBack).toHaveBeenCalled();
});

test('Back with no history goes home', async () => {
  const fresh = nav();
  fresh.canGoBack.mockReturnValue(false);
  await open(fresh);
  await fireEvent.press(screen.getByTestId('switch-account-back'));
  expect(fresh.navigate).toHaveBeenCalledWith('Dashboard');
  expect(fresh.goBack).not.toHaveBeenCalled();
});

test('refreshes the list each time the screen is shown again', async () => {
  const n = await open();
  expect(n.addListener).toHaveBeenCalledWith('focus', expect.any(Function));
  const onFocus = (n.addListener.mock.calls[0] as any[])[1];
  mockList.mockClear();
  await onFocus();
  await waitFor(() => expect(mockList).toHaveBeenCalled());
});
