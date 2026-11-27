// Bedtime Stories narration was silent on the website: the web player marked
// the clip as playing but never started the <audio> element.
import { Platform } from 'react-native';

class FakeAudio {
  static last: FakeAudio;
  listeners: Record<string, () => void> = {};
  play = jest.fn(() => Promise.resolve());
  pause = jest.fn();
  currentTime = 0;
  duration = 3;
  constructor(public src: string) { FakeAudio.last = this; }
  addEventListener(name: string, cb: () => void) { this.listeners[name] = cb; }
}

beforeAll(() => {
  (Platform as any).OS = 'web';
  (global as any).window = global;
  (global as any).Audio = FakeAudio;
});

test('play() actually starts the browser audio and reports playing once loaded', async () => {
  const { createPlatformAudio } = require('../platformAudio');
  const audio = createPlatformAudio();
  const statuses: string[] = [];
  audio.onStatusChange((s: string) => statuses.push(s));
  await audio.load('https://cdn/story.mp3');
  await audio.play();
  expect(FakeAudio.last.play).toHaveBeenCalledTimes(1);
  expect(statuses).not.toContain('playing'); // still loading
  FakeAudio.last.listeners.loadeddata();
  expect(statuses).toContain('playing');
});

test('a blocked or failed play() is reported as an error', async () => {
  const { createPlatformAudio } = require('../platformAudio');
  const audio = createPlatformAudio();
  const onError = jest.fn();
  audio.onError(onError);
  await audio.load('https://cdn/story.mp3');
  FakeAudio.last.play.mockReturnValueOnce(Promise.reject(new Error('NotAllowedError')));
  await audio.play();
  await Promise.resolve();
  expect(onError).toHaveBeenCalled();
});
