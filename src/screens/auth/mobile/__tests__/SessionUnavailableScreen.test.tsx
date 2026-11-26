import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

const mockRefresh = jest.fn(() => Promise.resolve());
const mockLogout = jest.fn();
jest.mock('../../../../context/AuthContext', () => ({
  useAuth: () => ({ refreshProfile: mockRefresh, logout: mockLogout }),
}));

// eslint-disable-next-line import/first
import SessionUnavailableScreen from '../SessionUnavailableScreen';
// eslint-disable-next-line import/first
import { SLOW_SERVER_COPY } from '../tokens';

describe('SessionUnavailableScreen (profile service unreachable)', () => {
  beforeEach(() => { mockRefresh.mockClear(); mockLogout.mockClear(); });

  it('shows the existing slow-server message instead of onboarding', async () => {
    await render(<SessionUnavailableScreen />);
    expect(screen.getByText(SLOW_SERVER_COPY)).toBeTruthy();
  });

  it('Retry re-reads the profile through the existing flow', async () => {
    await render(<SessionUnavailableScreen />);
    await fireEvent.press(screen.getByTestId('session-retry'));
    await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1));
  });

  it('Sign out uses the existing logout', async () => {
    await render(<SessionUnavailableScreen />);
    await fireEvent.press(screen.getByText('Sign out'));
    expect(mockLogout).toHaveBeenCalled();
  });
});
