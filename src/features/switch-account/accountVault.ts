// Saved accounts for Switch Account (Android / iOS).
//
// How sessions are kept apart: every saved account has its OWN Firebase app
// instance (named `acct_<uid>`) whose auth persists only that account's
// session. The app's main Firebase auth (config/firebase) still holds exactly
// one signed-in user, as before. Switching copies the saved session onto the
// main auth with Firebase's `updateCurrentUser` (its supported multi-account
// API); the existing onAuthStateChanged resolver in AuthContext then loads that
// account's profile, role and navigator exactly like a fresh sign-in.
//
// No password or token is stored by this file: Firebase persists each saved
// session itself (same storage as the main session). The account list below
// only holds what the picker shows (name, role, grade, children count).
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp, deleteApp } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
// @ts-ignore -- getReactNativePersistence ships in the React Native build only
import { initializeAuth, getAuth, getReactNativePersistence, updateCurrentUser, signOut } from 'firebase/auth';
import type { Auth, User as FirebaseUser } from 'firebase/auth';
import { auth as mainAuth } from '../../config/firebase';
import { signOutNativeGoogle } from '../../services/nativeGoogleSignIn';
import { clearAccountData } from './accountData';
import { clearAddAccountPending, setAddAccountPending } from './addAccountFlow';

export type SavedRole = 'student' | 'teacher' | 'parent';

export interface SavedAccount {
  uid: string;
  email: string;
  name: string;
  role: SavedRole;
  grade?: string;
  childrenCount?: number;
  school?: string;
  photoUrl?: string;
  /** Set when the saved session was found expired; cleared by the next sign-in. */
  needsSignIn?: boolean;
  savedAt: number;
}

/** What rememberAccount needs from AuthContext's User. */
export interface AccountProfile {
  email: string;
  name: string;
  role: string;
  grade?: string;
  school?: string;
  photoUrl?: string;
  children?: unknown[];
}

export const SAVED_ACCOUNTS_KEY = 'aivorah_saved_accounts_v1';
const APP_PREFIX = 'acct_';
const SAVABLE_ROLES: SavedRole[] = ['student', 'teacher', 'parent'];

export class SessionExpiredError extends Error {
  account: SavedAccount;
  constructor(account: SavedAccount) {
    super(`The saved session for ${account.email} has expired. Please sign in again.`);
    this.name = 'SessionExpiredError';
    this.account = account;
  }
}

export class SwitchNetworkError extends Error {
  constructor() {
    super('Could not reach Aivorah. Check your internet connection and try again.');
    this.name = 'SwitchNetworkError';
  }
}

/** Firebase errors meaning "this saved session can no longer be used". */
const EXPIRED_CODES = new Set([
  'auth/user-token-expired',
  'auth/invalid-user-token',
  'auth/user-disabled',
  'auth/user-not-found',
  'auth/invalid-credential',
  'auth/requires-recent-login',
]);

export function isSwitchSupported(): boolean {
  return Platform.OS !== 'web';
}

const norm = (email?: string | null) => String(email || '').trim().toLowerCase();

// ── Account list ────────────────────────────────────────────────────────────

export async function listSavedAccounts(): Promise<SavedAccount[]> {
  try {
    const raw = await AsyncStorage.getItem(SAVED_ACCOUNTS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((a) => a && a.uid && a.email && SAVABLE_ROLES.includes(a.role)) : [];
  } catch {
    return [];
  }
}

async function writeAccounts(list: SavedAccount[]): Promise<void> {
  await AsyncStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(list)).catch(() => {});
}

async function patchAccount(uid: string, fields: Partial<SavedAccount>): Promise<void> {
  const list = await listSavedAccounts();
  await writeAccounts(list.map((a) => (a.uid === uid ? { ...a, ...fields } : a)));
}

// ── Per-account Firebase auth ───────────────────────────────────────────────

const vaults = new Map<string, Auth>();

function vaultAuth(uid: string): Auth {
  const cached = vaults.get(uid);
  if (cached) return cached;
  const name = APP_PREFIX + uid;
  let app: FirebaseApp | undefined = getApps().find((a) => a.name === name);
  let created: Auth;
  if (app) {
    created = getAuth(app);
  } else {
    app = initializeApp(getApp().options, name);
    try {
      created = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
    } catch {
      created = getAuth(app);
    }
  }
  vaults.set(uid, created);
  return created;
}

async function savedUser(uid: string): Promise<FirebaseUser | null> {
  const v = vaultAuth(uid);
  await v.authStateReady?.();
  return v.currentUser && v.currentUser.uid === uid ? v.currentUser : null;
}

// ── Public API ──────────────────────────────────────────────────────────────

const copied = new WeakSet<object>();

/**
 * Save (or refresh) the signed-in account on this device. Only call it for a
 * fully signed-in Student / Teacher / Parent whose Firebase user matches the
 * profile — never for demo, admin or half-registered sessions.
 */
export async function rememberAccount(firebaseUser: FirebaseUser | null | undefined, profile: AccountProfile): Promise<void> {
  if (!isSwitchSupported() || !firebaseUser) return;
  if (norm(firebaseUser.email) !== norm(profile.email)) return; // never pair a session with another account's profile
  if (!SAVABLE_ROLES.includes(profile.role as SavedRole)) return;
  try {
    if (!copied.has(firebaseUser)) {
      await updateCurrentUser(vaultAuth(firebaseUser.uid), firebaseUser);
      copied.add(firebaseUser);
    }
    const entry: SavedAccount = {
      uid: firebaseUser.uid,
      email: norm(profile.email),
      name: profile.name || profile.email.split('@')[0],
      role: profile.role as SavedRole,
      grade: profile.grade || undefined,
      childrenCount: Array.isArray(profile.children) ? profile.children.length : undefined,
      school: profile.school || undefined,
      photoUrl: profile.photoUrl || undefined,
      savedAt: Date.now(),
    };
    const list = await listSavedAccounts();
    const rest = list.filter((a) => a.uid !== entry.uid && a.email !== entry.email);
    const prev = list.find((a) => a.uid === entry.uid);
    await writeAccounts([...rest, { ...entry, savedAt: prev?.savedAt ?? entry.savedAt }].sort((a, b) => a.savedAt - b.savedAt));
  } catch { /* saving is best effort: the current session is unaffected */ }
}

/** Remove an account's saved session and its entry from this device. */
export async function forgetAccount(uid: string | null | undefined): Promise<void> {
  if (!isSwitchSupported() || !uid) return;
  try {
    const list = await listSavedAccounts();
    await writeAccounts(list.filter((a) => a.uid !== uid));
  } catch { /* ignore */ }
  try {
    const v = vaultAuth(uid);
    await v.authStateReady?.();
    await signOut(v);
    vaults.delete(uid);
    const app = getApps().find((a) => a.name === APP_PREFIX + uid);
    if (app) await deleteApp(app);
  } catch { /* already gone */ }
}

// ── Switching ───────────────────────────────────────────────────────────────

type SwitchState = { switchingTo: SavedAccount | null };
let state: SwitchState = { switchingTo: null };
const listeners = new Set<() => void>();
function setState(next: SwitchState) { state = next; listeners.forEach((l) => l()); }
export function subscribeSwitchState(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; }
export function getSwitchState(): SwitchState { return state; }
/** Called by AccountScope once the target account (or no account) is loaded. */
export function finishSwitch() { if (state.switchingTo) setState({ switchingTo: null }); }

/**
 * Make `uid` the signed-in account. Throws SessionExpiredError when its saved
 * session can't be used (the caller sends the user to sign in for it) and
 * SwitchNetworkError when the check could not run. In both cases the current
 * account stays signed in, untouched.
 */
export async function switchToAccount(uid: string): Promise<void> {
  const account = (await listSavedAccounts()).find((a) => a.uid === uid);
  if (!account) throw new Error('This account is no longer saved on this device.');

  const candidate = await savedUser(uid);
  if (!candidate || norm(candidate.email) !== account.email) {
    await patchAccount(uid, { needsSignIn: true });
    throw new SessionExpiredError(account);
  }
  try {
    await candidate.getIdToken(true); // proves the refresh token is still valid server-side
  } catch (e: any) {
    if (e?.code === 'auth/network-request-failed') throw new SwitchNetworkError();
    await patchAccount(uid, { needsSignIn: true });
    if (EXPIRED_CODES.has(e?.code)) await signOut(vaultAuth(uid)).catch(() => {});
    throw new SessionExpiredError(account);
  }

  clearAddAccountPending();
  setState({ switchingTo: account });
  try {
    await clearAccountData();
    await updateCurrentUser(mainAuth, candidate);
  } catch (e) {
    setState({ switchingTo: null });
    throw e;
  }
  // Never continue as someone other than the account that was picked.
  if (mainAuth.currentUser?.uid !== uid || norm(mainAuth.currentUser?.email) !== account.email) {
    await signOut(mainAuth).catch(() => {});
    setState({ switchingTo: null });
    throw new Error('Switching accounts failed. Please sign in again.');
  }
  if (account.needsSignIn) await patchAccount(uid, { needsSignIn: false });
}

// ── Add another account ─────────────────────────────────────────────────────

export { isAddAccountPending, addAccountEmailHint, clearAddAccountPending, cancelAddAccount } from './addAccountFlow';

/**
 * Leave the current account (kept saved on this device) and open sign-in for
 * another one. The current session is saved first so Back can return to it.
 */
export async function beginAddAccount(opts: { email?: string; current?: AccountProfile } = {}): Promise<void> {
  const current = mainAuth.currentUser;
  if (current && opts.current) await rememberAccount(current, opts.current);
  setAddAccountPending({ returnUid: current?.uid ?? null, email: opts.email ? norm(opts.email) : undefined });
  await clearAccountData();
  await signOut(mainAuth).catch(() => {});
  await signOutNativeGoogle().catch(() => {});
}

/** Test helper: forget in-memory state between tests. */
export function __resetForTests() {
  vaults.clear();
  clearAddAccountPending();
  state = { switchingTo: null };
  listeners.clear();
}
