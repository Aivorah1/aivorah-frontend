import React from 'react';
import { AccessibilityInfo } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import LaunchScreen, { ASSEMBLED_MS, HANDOFF_MS, LETTER_STAGGER_MS } from '../LaunchScreen';
import WelcomeScreen, { SLIDE_MS, WELCOME_SLIDES } from '../WelcomeScreen';
import { FaqsScreen } from '../InfoScreens';

const flush = () => act(async () => { await Promise.resolve(); });

describe('Phase 1 launch timing', () => {
  it('reveals letters 140–180 ms apart, assembles before 2 s and hands off within 3 s', () => {
    expect(LETTER_STAGGER_MS).toBeGreaterThanOrEqual(140);
    expect(LETTER_STAGGER_MS).toBeLessThanOrEqual(180);
    expect(ASSEMBLED_MS).toBeLessThan(2000);
    expect(HANDOFF_MS).toBeLessThan(3000);
  });
});

describe('LaunchScreen', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('waits for the animation, then hands off once the session has resolved', async () => {
    const onDone = jest.fn();
    await render(<LaunchScreen resolved onDone={onDone} />);
    expect(screen.getByLabelText('Aivorah')).toBeTruthy();
    await act(async () => { jest.advanceTimersByTime(HANDOFF_MS - 50); });
    expect(onDone).not.toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(100); });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('never routes while the session is still restoring, and shows the loader when slow', async () => {
    const onDone = jest.fn();
    const { rerender } = await render(<LaunchScreen resolved={false} onDone={onDone} />);
    await act(async () => { jest.advanceTimersByTime(2600); });
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByRole('progressbar')).toBeTruthy();
    await rerender(<LaunchScreen resolved onDone={onDone} />);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('with reduced motion shows the full word and leaves as soon as startup resolves', async () => {
    const spy = jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    try {
      const onDone = jest.fn();
      await render(<LaunchScreen resolved onDone={onDone} />);
      await flush();
      expect(onDone).toHaveBeenCalledTimes(1);
    } finally {
      spy.mockResolvedValue(false);
    }
  });
});

describe('WelcomeScreen', () => {
  const handlers = () => ({ onGetStarted: jest.fn(), onSignIn: jest.fn(), onFaqs: jest.fn(), onHelp: jest.fn() });
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('rotates the Student, Teacher and Parent messages every 5 seconds', async () => {
    await render(<WelcomeScreen {...handlers()} />);
    expect(screen.getByText(WELCOME_SLIDES[0].title)).toBeTruthy();
    await flush();
    await act(async () => { jest.advanceTimersByTime(SLIDE_MS); });
    await act(async () => { jest.advanceTimersByTime(300); });
    expect(screen.getByText(WELCOME_SLIDES[1].title)).toBeTruthy();
  });

  it('pauses rotation while the menu is open and opens FAQs and Help from it', async () => {
    const h = handlers();
    await render(<WelcomeScreen {...h} />);
    await fireEvent.press(screen.getByTestId('welcome-menu'));
    await act(async () => { jest.advanceTimersByTime(SLIDE_MS * 2); });
    expect(screen.getByText(WELCOME_SLIDES[0].title)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('welcome-menu-faqs'));
    expect(h.onFaqs).toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId('welcome-menu'));
    await fireEvent.press(screen.getByTestId('welcome-menu-help'));
    expect(h.onHelp).toHaveBeenCalled();
  });

  it('Get started opens registration and both Sign in actions open sign-in', async () => {
    const h = handlers();
    await render(<WelcomeScreen {...h} />);
    await fireEvent.press(screen.getByTestId('welcome-get-started'));
    await fireEvent.press(screen.getByTestId('welcome-signin'));
    await fireEvent.press(screen.getByTestId('welcome-header-signin'));
    expect(h.onGetStarted).toHaveBeenCalledTimes(1);
    expect(h.onSignIn).toHaveBeenCalledTimes(2);
  });

  it('page indicators allow manual navigation', async () => {
    await render(<WelcomeScreen {...handlers()} />);
    await fireEvent.press(screen.getByLabelText('Message 3 of 3'));
    await act(async () => { jest.advanceTimersByTime(300); });
    expect(screen.getByText(WELCOME_SLIDES[2].title)).toBeTruthy();
  });
});

describe('Pre-login FAQs', () => {
  it('shows the existing FAQ content per role and expands answers', async () => {
    await render(<FaqsScreen onBack={jest.fn()} />);
    await fireEvent.press(screen.getByText('Parent'));
    const q = screen.getByText('How do I switch between my children?');
    await fireEvent.press(q);
    expect(screen.getByText(/child selector/)).toBeTruthy();
  });
});
