// Global test setup — mocks native modules that every screen touches
// indirectly (via AuthContext/config imports) but that have no real
// implementation available in the Jest environment.

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Device text-to-speech (lesson voice on Android/iOS). Jest has no TTS engine:
// a line "finishes" at once, which matches what the narration tests expect.
jest.mock('expo-speech', () => ({
  speak: jest.fn((_text, opts) => { opts?.onStart?.(); opts?.onDone?.(); }),
  stop: jest.fn(),
  isSpeakingAsync: jest.fn(() => Promise.resolve(false)),
}));

// expo-av's native module (ExponentAV) does not exist under Jest. Clips and
// recordings fail cleanly, so callers take their fallback / error paths.
jest.mock('expo-av', () => ({
  Video: (props) => require('react').createElement('Video', props),
  ResizeMode: { CONTAIN: 'contain', COVER: 'cover', STRETCH: 'stretch' },
  Audio: {
    setAudioModeAsync: jest.fn(() => Promise.resolve()),
    requestPermissionsAsync: jest.fn(() => Promise.resolve({ granted: false })),
    Sound: { createAsync: jest.fn(() => Promise.reject(new Error('no audio in tests'))) },
    Recording: { createAsync: jest.fn(() => Promise.reject(new Error('no microphone in tests'))) },
    RecordingOptionsPresets: { HIGH_QUALITY: {} },
  },
}));
