// AccountScope keeps each account's app tree apart: everything below it is
// remounted when a DIFFERENT account signs in, and a switch shows a loader
// until the new account has loaded.
import React, { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import AccountScope from '../AccountScope';

let mockUser: any = null;
let mockLoading = false;
jest.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ user: mockUser, loading: mockLoading }),
  getPendingReturnRole: () => undefined,
}));
jest.mock('../../../context/ThemeContext', () => ({
  useTheme: () => ({ colors: { bgDark: '#fff', primary: '#0a0', textMain: '#000' } }),
}));
jest.mock('../../../config/firebase', () => ({ auth: { currentUser: { uid: 'fb-user' } } }));

let mockState: any = { switchingTo: null };
const mockListeners = new Set<() => void>();
const mockRemember = jest.fn(async () => {});
const mockClearPending = jest.fn();
jest.mock('../accountVault', () => ({
  subscribeSwitchState: (l: () => void) => { mockListeners.add(l); return () => { mockListeners.delete(l); }; },
  getSwitchState: () => mockState,
  finishSwitch: () => { mockState = { switchingTo: null }; mockListeners.forEach((l) => l()); },
  rememberAccount: (...a: any[]) => (mockRemember as any)(...a),
  isSwitchSupported: () => true,
  clearAddAccountPending: () => mockClearPending(),
}));

const account = (email: string, extra: any = {}) => ({
  email, name: email.split('@')[0], role: 'student', onboardingComplete: true, emailVerified: true, ...extra,
});

let mounts = 0;
function Probe() {
  const [n, setN] = useState(0);
  React.useEffect(() => { mounts += 1; }, []);
  return (
    <TouchableOpacity testID="bump" onPress={() => setN(n + 1)}>
      <Text testID="count">{n}</Text>
    </TouchableOpacity>
  );
}
const tree = () => <AccountScope><Probe /></AccountScope>;

beforeEach(() => {
  jest.clearAllMocks();
  mounts = 0;
  mockUser = null;
  mockLoading = false;
  mockState = { switchingTo: null };
});

test('a different account gets a fresh tree; the same account keeps its state', async () => {
  mockUser = account('a@x.com');
  const r = await render(tree());
  await fireEvent.press(screen.getByTestId('bump'));
  expect(screen.getByTestId('count').props.children).toBe(1);

  // Same account re-rendered (e.g. profile refresh): state kept.
  mockUser = { ...account('a@x.com'), name: 'A renamed' };
  await r.rerender(tree());
  expect(screen.getByTestId('count').props.children).toBe(1);
  expect(mounts).toBe(1);

  // Another account: nothing of the previous one survives.
  mockUser = account('b@x.com');
  await r.rerender(tree());
  expect(screen.getByTestId('count').props.children).toBe(0);
  expect(mounts).toBe(2);
});

test('signing out and back in as the same account does not remount; as another account it does', async () => {
  mockUser = account('a@x.com');
  const r = await render(tree());
  mockUser = null;
  await r.rerender(tree());
  mockUser = account('a@x.com');
  await r.rerender(tree());
  expect(mounts).toBe(1);

  mockUser = null;
  await r.rerender(tree());
  mockUser = account('b@x.com');
  await r.rerender(tree());
  expect(mounts).toBe(2);
});

test('while switching, the previous account\'s screens are gone until the new account loads', async () => {
  mockUser = account('a@x.com');
  const r = await render(tree());
  await act(async () => {
    mockState = { switchingTo: { email: 'b@x.com', name: 'Demo Parent' } };
    mockListeners.forEach((l) => l());
  });
  expect(screen.getByText('Switching to Demo Parent…')).toBeTruthy();
  expect(screen.queryByTestId('count')).toBeNull();

  // AuthContext has loaded the new account.
  mockUser = account('b@x.com', { role: 'parent' });
  await r.rerender(tree());
  expect(screen.queryByTestId('switching-account')).toBeNull();
  expect(screen.getByTestId('count').props.children).toBe(0);
});

test('saves fully signed-in Student / Teacher / Parent accounts only', async () => {
  mockUser = account('a@x.com');
  const r = await render(tree());
  expect(mockRemember).toHaveBeenCalledWith({ uid: 'fb-user' }, mockUser);
  expect(mockClearPending).toHaveBeenCalled();

  mockRemember.mockClear();
  for (const u of [
    account('admin@x.com', { role: 'school_admin' }),
    account('new@x.com', { onboardingComplete: false }),
    account('unverified@x.com', { emailVerified: false }),
    account('setpw@x.com', { mustChangePassword: true }),
  ]) {
    mockUser = u;
    await r.rerender(tree());
  }
  expect(mockRemember).not.toHaveBeenCalled();
});
