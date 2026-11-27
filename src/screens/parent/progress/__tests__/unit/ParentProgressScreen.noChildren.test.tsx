// Mobile Phase 6 (3.3): with no linked child, Progress & Reports must not show a
// made-up "Student" card with zero metrics — it shows the dashboard's existing
// no-children state and Add Child action instead.
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import ParentProgressScreen from '../../ParentProgressScreen';

jest.mock('../../../../../config/firebase', () => ({
  auth: { authStateReady: jest.fn().mockResolvedValue(undefined), currentUser: { getIdToken: jest.fn().mockResolvedValue('tok') } },
}));
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
  useRoute: () => ({ key: 'ParentProgress', name: 'ParentProgress' }),
  useFocusEffect: jest.fn(),
}));
jest.mock('../../../../../context/AuthContext', () => ({
  useAuth: () => ({ user: { email: 'parent@aivorah.test', name: 'Parent', role: 'parent' } }),
}));
jest.mock('../../../../../context/ThemeContext', () => ({
  useTheme: () => ({
    colors: {
      bgDark: '#000', cardDark: '#111', borderColor: '#222', textMain: '#fff', textMuted: '#ccc',
      textDim: '#999', textHeading: '#fff', accentYellow: '#FFD700', accentGreen: '#0f0', accentRed: '#f00',
      primary: '#184D7A', onPrimary: '#fff',
    },
    isDark: true,
  }),
}));
jest.mock('../../../../../context/NotificationContext', () => ({
  useNotification: () => ({
    unreadCount: 0, unreadAssignments: 0, unreadChallenges: 0, unreadEvents: 0, latestNotif: null, notificationItems: [],
    clearUnread: jest.fn(), clearUnreadAssignments: jest.fn(), clearUnreadChallenges: jest.fn(),
  }),
}));
jest.mock('../../hooks/useParentProgress', () => ({
  useParentProgress: () => ({
    children: [], selectedIdx: 0, setSelectedIdx: jest.fn(), stats: null, weekly: [0, 0, 0, 0, 0, 0, 0],
    loading: false, refreshing: false, setRefreshing: jest.fn(), practiceInsights: null,
    insightsGenerating: false, insightAnims: [], child: undefined, fetchData: jest.fn(),
  }),
}));

test('shows the no-children state instead of a placeholder "Student" report', async () => {
  const navigation = { navigate: jest.fn(), openDrawer: jest.fn(), addListener: jest.fn(() => jest.fn()), setParams: jest.fn() };
  await render(<ParentProgressScreen navigation={navigation} route={{ params: {} }} />);

  expect(screen.getByText('No children linked yet')).toBeTruthy();
  expect(screen.queryByText('Student')).toBeNull();
  expect(screen.queryByText('DAY STREAK')).toBeNull();

  await fireEvent.press(screen.getByText('Add Child'));
  expect(navigation.navigate).toHaveBeenCalledWith('ParentMyKids');
});
