// Data that belongs to whoever is signed in but is NOT keyed by their id or
// email. It is wiped whenever the signed-in account changes on this device
// (switch, add another account, sign out) so the next account never sees it.
// Data that is already keyed per account (`notifPrefs_<email>`,
// `@stats_<studentId>`, …) stays: it cannot reach another account.
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearScreenCache } from '../../utils/screenCache';
import { clearPrimedStudentIds } from '../../services/studentIdCache';

/** AuthContext's PROFILE_KEY: the last signed-in user's cached profile. */
const PROFILE_CACHE_KEY = 'ai_mentor_user_profile';

/** AsyncStorage key prefixes holding one account's data without its id in the key. */
export const UNSCOPED_PREFIXES = [
  'story_done_',     // bedtime story pages read (useStoryReader)
  'lb_prev_ranks:',  // teacher leaderboard "previous ranks" (useTeacherLeaderboard)
];

export async function clearAccountData(): Promise<void> {
  clearScreenCache();
  clearPrimedStudentIds();
  try {
    const keys = await AsyncStorage.getAllKeys();
    const doomed = keys.filter((k) => k === PROFILE_CACHE_KEY || UNSCOPED_PREFIXES.some((p) => k.startsWith(p)));
    if (doomed.length) await AsyncStorage.multiRemove(doomed);
  } catch { /* storage unavailable: nothing cached to leak */ }
  if (Platform.OS !== 'web') {
    // The previous account's delivered notifications (tray previews + badge).
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- native-only module, loaded lazily
      const Notifications = require('expo-notifications');
      await Notifications.dismissAllNotificationsAsync?.();
      await Notifications.setBadgeCountAsync?.(0);
    } catch { /* no notification module (tests / simulator) */ }
  }
}
