// AI Teacher on Android / iOS: voice is always available (record + transcribe),
// the microphone permission decides whether a session can start, and speech
// goes through the shared lesson voice.
import { nativeDrivers } from '../voice/nativeDrivers';

const Audio = require('expo-av').Audio;
const Speech = require('expo-speech');

beforeEach(() => jest.clearAllMocks());

test('voice is supported on phones', () => {
  expect(nativeDrivers.supported()).toBe(true);
});

test('a refused microphone permission is reported as denied', async () => {
  Audio.requestPermissionsAsync.mockResolvedValueOnce({ granted: false });
  await expect(nativeDrivers.requestMic()).resolves.toEqual({ granted: false, reason: 'denied' });
});

test('a granted microphone permission lets the session start', async () => {
  Audio.requestPermissionsAsync.mockResolvedValueOnce({ granted: true });
  await expect(nativeDrivers.requestMic()).resolves.toEqual({ granted: true });
});

test('speaks through the device voice and reports start and end', () => {
  const h = { onStart: jest.fn(), onBoundary: jest.fn(), onEnd: jest.fn() };
  nativeDrivers.speak('Hello there', 'en', h);
  expect(Speech.speak).toHaveBeenCalledWith('Hello there', expect.any(Object));
  expect(h.onStart).toHaveBeenCalled();
  expect(h.onEnd).toHaveBeenCalled();
});

test('a microphone that cannot record reports audio-capture', async () => {
  const rec = nativeDrivers.createRecognizer('en');
  const onerror = jest.fn();
  rec.onerror = onerror;
  rec.start();
  await new Promise((r) => setTimeout(r, 0));
  await new Promise((r) => setTimeout(r, 0));
  expect(onerror).toHaveBeenCalledWith('audio-capture');
});
