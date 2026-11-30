// AI Teacher on Android / iOS: voice is always available (record + transcribe),
// the microphone permission decides whether a session can start, and speech
// goes through the shared lesson voice.
import { nativeDrivers, PAUSE_MS } from '../voice/nativeDrivers';

jest.mock('../../../../services/authHeader', () => ({
  authHeader: jest.fn(async () => ({ Authorization: 'Bearer phone-token' })),
}));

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

describe('a spoken turn on a phone', () => {
  const fetchMock = jest.fn();
  let now = 1_000_000;
  beforeEach(() => {
    fetchMock.mockReset();
    (global as any).fetch = fetchMock;
    now = 1_000_000;
    jest.spyOn(Date, 'now').mockImplementation(() => now);
  });
  afterEach(() => (Date.now as jest.Mock).mockRestore());

  /** Starts recording and returns the expo-av status callback plus the fake recording. */
  async function record() {
    let onStatus: (st: any) => void = () => {};
    const recording = { stopAndUnloadAsync: jest.fn(async () => {}), setOnRecordingStatusUpdate: jest.fn(), getURI: () => 'file:///cache/turn.m4a' };
    Audio.Recording.createAsync.mockImplementationOnce(async (_opts: any, cb: any) => { onStatus = cb; return { recording }; });
    const rec = nativeDrivers.createRecognizer('en');
    const events = { onresult: jest.fn(), onend: jest.fn(), onerror: jest.fn() };
    Object.assign(rec, events);
    rec.start();
    for (let i = 0; i < 5; i += 1) await Promise.resolve();
    return { onStatus: (st: any) => onStatus(st), events, recording };
  }
  const settle = async () => { for (let i = 0; i < 20; i += 1) await new Promise((r) => setTimeout(r, 0)); };

  test('speech then a pause uploads the clip signed in and reports the words', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({ transcript: 'what is a fraction' }) });
    const { onStatus, events, recording } = await record();
    onStatus({ isRecording: true, metering: -20 }); // talking
    now += PAUSE_MS + 100;
    onStatus({ isRecording: true, metering: -60 }); // paused: end of turn
    await settle();
    expect(recording.stopAndUnloadAsync).toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1].headers).toEqual({ Authorization: 'Bearer phone-token' });
    expect(events.onresult).toHaveBeenCalledWith('what is a fraction', true);
    expect(events.onend).toHaveBeenCalled();
    expect(events.onerror).not.toHaveBeenCalled();
  });

  test('a failed upload reports a network error, then ends the round', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({}) });
    const { onStatus, events } = await record();
    onStatus({ isRecording: true, metering: -20 });
    now += PAUSE_MS + 100;
    onStatus({ isRecording: true, metering: -60 });
    await settle();
    expect(events.onresult).not.toHaveBeenCalled();
    expect(events.onerror).toHaveBeenCalledWith('network');
    expect(events.onend).toHaveBeenCalled();
  });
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
