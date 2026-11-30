// "Add Another Account" state, read by the sign-in page. Kept free of
// Firebase imports so the sign-in page doesn't load the account vault until
// Back is actually pressed.

export type PendingAdd = { returnUid: string | null; email?: string };
let pendingAdd: PendingAdd | null = null;

/** True while the sign-in page was opened from "Add Another Account". */
export function isAddAccountPending(): boolean { return !!pendingAdd; }
/** Email to prefill on that sign-in page (an expired account being re-entered). */
export function addAccountEmailHint(): string { return pendingAdd?.email ?? ''; }
/** Start the flow (accountVault.beginAddAccount). */
export function setAddAccountPending(next: PendingAdd) { pendingAdd = next; }
/** A new account signed in, or a switch happened: the add flow is over. */
export function clearAddAccountPending() { pendingAdd = null; }

/** Back out of "Add Another Account": return to the account that started it. */
export async function cancelAddAccount(): Promise<boolean> {
  const returnUid = pendingAdd?.returnUid;
  pendingAdd = null;
  if (!returnUid) return false;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- loads Firebase only when needed
    const { switchToAccount } = require('./accountVault') as typeof import('./accountVault');
    await switchToAccount(returnUid);
    return true;
  } catch {
    return false; // stays on sign-in; that account must sign in again
  }
}
