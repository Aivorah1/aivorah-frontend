import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearAccountData } from '../accountData';
import { getPrimedStudentId, primeStudentId } from '../../../services/studentIdCache';
import { readScreenCache, writeScreenCache } from '../../../utils/screenCache';

const mockDismiss = jest.fn(async () => {});
const mockBadge = jest.fn(async (_n: number) => {});
jest.mock('expo-notifications', () => ({
  dismissAllNotificationsAsync: () => mockDismiss(),
  setBadgeCountAsync: (n: number) => mockBadge(n),
}));

beforeEach(async () => { jest.clearAllMocks(); await AsyncStorage.clear(); });

test('wipes data that belongs to the previous account but is not keyed by it', async () => {
  await AsyncStorage.multiSet([
    ['ai_mentor_user_profile', '{"email":"a@x.com"}'],
    ['story_done_ambarisha', '[1,2]'],
    ['lb_prev_ranks:week::Grade 4', '{}'],
    // Keyed per account / not personal: kept.
    ['notifPrefs_a@x.com', '{}'],
    ['@stats_student-1', '{}'],
    ['@ai_mentor_theme', 'dark'],
  ]);
  primeStudentId('a@x.com', 'student-1');
  writeScreenCache('timetable:student-1', { rows: [1] });

  await clearAccountData();

  expect([...(await AsyncStorage.getAllKeys())].sort()).toEqual(['@ai_mentor_theme', '@stats_student-1', 'notifPrefs_a@x.com']);
  expect(getPrimedStudentId('a@x.com')).toBeNull();
  expect(readScreenCache('timetable:student-1')).toBeNull();
  // The previous account's delivered notifications leave the tray and badge.
  expect(mockDismiss).toHaveBeenCalled();
  expect(mockBadge).toHaveBeenCalledWith(0);
});
