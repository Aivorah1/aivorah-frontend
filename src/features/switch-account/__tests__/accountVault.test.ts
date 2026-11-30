// Saved-account sessions for Switch Account. Firebase is replaced by a small
// in-memory model: one auth per Firebase app, `updateCurrentUser` copies a
// user onto an auth, `signOut` clears it.
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  SAVED_ACCOUNTS_KEY, SessionExpiredError, SwitchNetworkError,
  __resetForTests, addAccountEmailHint, beginAddAccount, cancelAddAccount, clearAddAccountPending, forgetAccount,
  getSwitchState, isAddAccountPending, listSavedAccounts, rememberAccount, switchToAccount,
} from '../accountVault';

const mockApps: any[] = [];
const mockAuths = new Map<string, any>();
function mockMakeAuth(name: string) {
  return { name, currentUser: null as any, authStateReady: jest.fn(async () => {}) };
}
const mockMainAuth = mockMakeAuth('[DEFAULT]');

jest.mock('firebase/app', () => ({
  getApp: () => ({ name: '[DEFAULT]', options: { apiKey: 'key' } }),
  getApps: () => mockApps,
  initializeApp: jest.fn((options: any, name: string) => { const a = { name, options }; mockApps.push(a); return a; }),
  deleteApp: jest.fn(async (a: any) => { mockApps.splice(mockApps.indexOf(a), 1); mockAuths.delete(a.name); }),
}));
const mockUpdateCurrentUser = jest.fn(async (auth: any, user: any) => { auth.currentUser = user ? { ...user } : null; });
const mockSignOut = jest.fn(async (auth: any) => { auth.currentUser = null; });
jest.mock('firebase/auth', () => ({
  initializeAuth: jest.fn((app: any) => { const a = mockMakeAuth(app.name); mockAuths.set(app.name, a); return a; }),
  getAuth: jest.fn((app: any) => mockAuths.get(app.name)),
  getReactNativePersistence: jest.fn(() => ({})),
  updateCurrentUser: (a: any, u: any) => mockUpdateCurrentUser(a, u),
  signOut: (a: any) => mockSignOut(a),
}));
jest.mock('../../../config/firebase', () => ({ get auth() { return mockMainAuth; } }));
const mockSignOutGoogle = jest.fn(async () => {});
jest.mock('../../../services/nativeGoogleSignIn', () => ({ signOutNativeGoogle: () => mockSignOutGoogle() }));
const mockClearAccountData = jest.fn(async () => {});
jest.mock('../accountData', () => ({ clearAccountData: () => mockClearAccountData() }));

const fbUser = (uid: string, email: string, getIdToken = jest.fn(async () => 'token')) => ({ uid, email, getIdToken });
const student = { email: 'demo.student@x.com', name: 'Demo Student', role: 'student', grade: 'Grade 6' };
const parent = { email: 'demo.parent@x.com', name: 'Demo Parent', role: 'parent', children: [{}, {}] };
const vault = (uid: string) => mockAuths.get(`acct_${uid}`);

beforeEach(async () => {
  jest.clearAllMocks();
  __resetForTests();
  mockApps.length = 0;
  mockAuths.clear();
  mockMainAuth.currentUser = null;
  await AsyncStorage.clear();
});

async function saveBoth() {
  const s = fbUser('u-student', student.email);
  const p = fbUser('u-parent', parent.email);
  await rememberAccount(s as any, student);
  await rememberAccount(p as any, parent);
  return { s, p };
}

describe('rememberAccount', () => {
  test('saves the picker details and a copy of the session in its own Firebase app', async () => {
    await saveBoth();
    const list = await listSavedAccounts();
    expect(list.map((a) => [a.uid, a.name, a.role, a.grade, a.childrenCount])).toEqual([
      ['u-student', 'Demo Student', 'student', 'Grade 6', undefined],
      ['u-parent', 'Demo Parent', 'parent', undefined, 2],
    ]);
    expect(vault('u-student').currentUser.uid).toBe('u-student');
    expect(vault('u-parent').currentUser.uid).toBe('u-parent');
    // Nothing secret is written by this module: only picker details.
    expect(await AsyncStorage.getItem(SAVED_ACCOUNTS_KEY)).not.toMatch(/token/i);
  });

  test('updates an account in place instead of adding it twice', async () => {
    const s = fbUser('u-student', student.email);
    await rememberAccount(s as any, student);
    await rememberAccount(s as any, { ...student, name: 'Renamed', grade: 'Grade 7' });
    const list = await listSavedAccounts();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ name: 'Renamed', grade: 'Grade 7' });
  });

  test('never pairs a session with another account\'s profile', async () => {
    await rememberAccount(fbUser('u-x', 'other@x.com') as any, student);
    expect(await listSavedAccounts()).toEqual([]);
    expect(mockUpdateCurrentUser).not.toHaveBeenCalled();
  });

  test('does not save School Admin / Super Admin sessions', async () => {
    await rememberAccount(fbUser('u-a', 'admin@x.com') as any, { email: 'admin@x.com', name: 'A', role: 'school_admin' });
    expect(await listSavedAccounts()).toEqual([]);
  });
});

describe('switchToAccount', () => {
  test('makes the picked account the signed-in one after clearing the previous account\'s data', async () => {
    const { s } = await saveBoth();
    mockMainAuth.currentUser = { ...s };
    await switchToAccount('u-parent');
    expect(mockMainAuth.currentUser.uid).toBe('u-parent');
    expect(mockClearAccountData).toHaveBeenCalledTimes(1);
    expect(mockClearAccountData.mock.invocationCallOrder[0])
      .toBeLessThan(mockUpdateCurrentUser.mock.invocationCallOrder[mockUpdateCurrentUser.mock.calls.length - 1]);
    expect(getSwitchState().switchingTo?.email).toBe(parent.email);
  });

  test('an expired session is reported, the current account stays signed in and the card is marked', async () => {
    const { s } = await saveBoth();
    vault('u-parent').currentUser.getIdToken = jest.fn(async () => { throw Object.assign(new Error('x'), { code: 'auth/user-token-expired' }); });
    mockMainAuth.currentUser = { ...s };
    await expect(switchToAccount('u-parent')).rejects.toBeInstanceOf(SessionExpiredError);
    expect(mockMainAuth.currentUser.uid).toBe('u-student');
    expect(mockClearAccountData).not.toHaveBeenCalled();
    expect(vault('u-parent').currentUser).toBeNull();
    expect((await listSavedAccounts()).find((a) => a.uid === 'u-parent')?.needsSignIn).toBe(true);
    expect(getSwitchState().switchingTo).toBeNull();
  });

  test('a saved account with no session left must sign in again', async () => {
    const { s } = await saveBoth();
    vault('u-parent').currentUser = null;
    mockMainAuth.currentUser = { ...s };
    await expect(switchToAccount('u-parent')).rejects.toBeInstanceOf(SessionExpiredError);
    expect(mockMainAuth.currentUser.uid).toBe('u-student');
  });

  test('no connection: nothing changes and the session is not marked expired', async () => {
    const { s } = await saveBoth();
    vault('u-parent').currentUser.getIdToken = jest.fn(async () => { throw Object.assign(new Error('x'), { code: 'auth/network-request-failed' }); });
    mockMainAuth.currentUser = { ...s };
    await expect(switchToAccount('u-parent')).rejects.toBeInstanceOf(SwitchNetworkError);
    expect(mockMainAuth.currentUser.uid).toBe('u-student');
    expect((await listSavedAccounts()).find((a) => a.uid === 'u-parent')?.needsSignIn).toBeUndefined();
  });

  test('never continues as a different account than the one picked', async () => {
    await saveBoth();
    mockUpdateCurrentUser.mockImplementationOnce(async (auth: any) => { auth.currentUser = { uid: 'someone-else', email: 'x@x.com' }; });
    await expect(switchToAccount('u-parent')).rejects.toThrow(/sign in again/);
    expect(mockMainAuth.currentUser).toBeNull();
    expect(getSwitchState().switchingTo).toBeNull();
  });

  test('an account that is no longer saved cannot be used', async () => {
    await expect(switchToAccount('u-missing')).rejects.toThrow(/no longer saved/);
  });
});

describe('forgetAccount', () => {
  test('removes the account and signs its saved session out', async () => {
    await saveBoth();
    const parentVault = vault('u-parent');
    await forgetAccount('u-parent');
    expect((await listSavedAccounts()).map((a) => a.uid)).toEqual(['u-student']);
    expect(parentVault.currentUser).toBeNull();
    expect(mockApps.find((a) => a.name === 'acct_u-parent')).toBeUndefined();
  });
});

describe('Add Another Account', () => {
  test('saves the current account, signs it out and remembers where Back returns to', async () => {
    const s = fbUser('u-student', student.email);
    mockMainAuth.currentUser = s;
    await beginAddAccount({ current: student });
    expect((await listSavedAccounts()).map((a) => a.uid)).toEqual(['u-student']);
    expect(mockMainAuth.currentUser).toBeNull();
    expect(mockClearAccountData).toHaveBeenCalled();
    expect(mockSignOutGoogle).toHaveBeenCalled();
    expect(isAddAccountPending()).toBe(true);
    expect(addAccountEmailHint()).toBe('');

    // Back: returns to the student without a password.
    await expect(cancelAddAccount()).resolves.toBe(true);
    expect(mockMainAuth.currentUser.uid).toBe('u-student');
    expect(isAddAccountPending()).toBe(false);
  });

  test('re-signing in to an expired account prefills its email; a finished sign-in ends the flow', async () => {
    mockMainAuth.currentUser = fbUser('u-student', student.email);
    await beginAddAccount({ email: 'Demo.Parent@x.com', current: student });
    expect(addAccountEmailHint()).toBe('demo.parent@x.com');
    clearAddAccountPending();
    expect(isAddAccountPending()).toBe(false);
  });

  test('Back when the previous session cannot be restored stays signed out', async () => {
    mockMainAuth.currentUser = fbUser('u-student', student.email);
    await beginAddAccount({ current: student });
    vault('u-student').currentUser = null;
    await expect(cancelAddAccount()).resolves.toBe(false);
    expect(mockMainAuth.currentUser).toBeNull();
    expect(isAddAccountPending()).toBe(false);
  });
});
