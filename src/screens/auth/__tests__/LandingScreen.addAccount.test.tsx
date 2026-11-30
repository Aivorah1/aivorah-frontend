// Switch Account → "Add Another Account" (Android / iOS): sign-in opens
// directly, and Back returns to the account that started the flow.
import React from 'react';
import { BackHandler } from 'react-native';
import { act, render, screen, userEvent, waitFor } from '@testing-library/react-native';
import LandingScreen from '../LandingScreen';

jest.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({
    signInWithEmail: jest.fn(), signUpWithEmail: jest.fn(), signInWithGoogle: jest.fn(), demoLogin: jest.fn(),
    addParentRoleToTeacher: jest.fn(), addParentRoleToTeacherSSO: jest.fn(),
    authError: null, clearAuthError: jest.fn(), logout: jest.fn(),
  }),
}));
jest.mock('../../../context/ThemeContext', () => ({ useTheme: () => ({ colors: {}, isDark: true }) }));
jest.mock('../../../services/faceLogin', () => ({
  faceLoginAvailable: async () => false, signInWithFace: async () => {}, rememberFaceLoginOffer: () => {},
  faceLoginErrorMessage: () => '',
}));

let mockPending = true;
let mockHint = '';
const mockCancel = jest.fn(async () => true);
jest.mock('../../../features/switch-account/addAccountFlow', () => ({
  isAddAccountPending: () => mockPending,
  addAccountEmailHint: () => mockHint,
  cancelAddAccount: () => mockCancel(),
}));

let backHandlers: (() => boolean)[] = [];
beforeEach(() => {
  jest.clearAllMocks();
  mockPending = true;
  mockHint = '';
  mockCancel.mockImplementation(async () => true);
  backHandlers = [];
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_e: any, h: any) => {
    backHandlers.push(h);
    return { remove: () => { backHandlers = backHandlers.filter((x) => x !== h); } } as any;
  });
});

test('opens Sign In directly, not the Welcome page', async () => {
  await render(<LandingScreen />);
  expect(await screen.findByPlaceholderText('you@example.com')).toBeTruthy();
  expect(screen.queryByTestId('welcome-signin')).toBeNull();
});

test('signing in again to an expired account has its email filled in', async () => {
  mockHint = 'demo.parent@x.com';
  await render(<LandingScreen />);
  expect((await screen.findByPlaceholderText('you@example.com')).props.value).toBe('demo.parent@x.com');
});

test('Back on Sign In returns to the previous account', async () => {
  const user = userEvent.setup();
  await render(<LandingScreen />);
  await user.press(await screen.findByLabelText('Back to Welcome'));
  expect(mockCancel).toHaveBeenCalledTimes(1);
});

test('when the previous account cannot be restored, Back shows the Welcome page', async () => {
  mockCancel.mockImplementation(async () => false);
  const user = userEvent.setup();
  await render(<LandingScreen />);
  await user.press(await screen.findByLabelText('Back to Welcome'));
  expect(await screen.findByTestId('welcome-signin')).toBeTruthy();
});

test('Back from Sign Up goes to Sign In, not out of the flow', async () => {
  const user = userEvent.setup();
  await render(<LandingScreen />);
  await user.press(await screen.findByText('Sign up free'));
  await user.press(await screen.findByLabelText('Back to Welcome'));
  expect(await screen.findByPlaceholderText('you@example.com')).toBeTruthy();
  expect(mockCancel).not.toHaveBeenCalled();
});

test('Android hardware Back on Sign In also returns to the previous account', async () => {
  await render(<LandingScreen />);
  await screen.findByPlaceholderText('you@example.com');
  await act(async () => { backHandlers[backHandlers.length - 1](); });
  await waitFor(() => expect(mockCancel).toHaveBeenCalledTimes(1));
});

test('without Add Another Account, the Welcome page shows as before', async () => {
  mockPending = false;
  await render(<LandingScreen />);
  expect(await screen.findByTestId('welcome-signin')).toBeTruthy();
});
