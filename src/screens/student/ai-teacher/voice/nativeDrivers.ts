// Android / iOS speech for AI Teacher. Phones have no Web Speech recognition,
// so each listening turn records the microphone (expo-av, with level metering),
// ends the recording once the student has spoken and then paused, sends the
// clip to the learning-paths service's Whisper transcription, and reports the
// text as one final result. Speaking uses the shared lesson voice
// (expo-speech on phones, via lesson-screen/utils/audio.ts).
import { speakWithBoundary, stopSpeaking } from '../../learning-paths/lesson-screen/utils/audio';
import { transcribeClip } from '../../../../hooks/useSpeechToText';
import type { Recognizer, VoiceDrivers } from './VoiceSession';

// Loaded only on Android / iOS, so the web bundle and Jest never load the native module.
const Av = (): typeof import('expo-av')['Audio'] => require('expo-av').Audio;

/** Louder than this (dBFS) counts as the student talking. */
export const SPEECH_DB = -42;
/** Quiet this long after speech ends the student's turn. */
export const PAUSE_MS = 1300;
/** No speech at all for this long: restart listening (keeps the session responsive). */
export const IDLE_MS = 15000;
/** Never record a single turn longer than this. */
export const MAX_TURN_MS = 45000;

function nativeRecognizer(): Recognizer {
  let rec: any = null;
  let stopped = false;
  let heard = false;
  let lastLoud = 0;
  let startedAt = 0;
  let finishing = false;

  const wrapper: Recognizer = {
    onresult: null, onend: null, onerror: null,
    start: () => { begin(); },
    abort: () => {
      stopped = true;
      const r = rec; rec = null;
      if (r) { try { r.setOnRecordingStatusUpdate(null); } catch { /* gone */ } r.stopAndUnloadAsync().catch(() => {}); }
    },
  };

  async function end(transcribe: boolean) {
    if (finishing || stopped) return;
    finishing = true;
    const r = rec; rec = null;
    if (!r) return;
    try { r.setOnRecordingStatusUpdate(null); } catch { /* gone */ }
    try { await r.stopAndUnloadAsync(); } catch { /* already stopped */ }
    await Av().setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true }).catch(() => {});
    if (stopped) return;
    if (transcribe) {
      try {
        const uri = r.getURI();
        const text = uri ? await transcribeClip(uri) : '';
        if (stopped) return;
        if (text) wrapper.onresult?.(text, true);
      } catch {
        if (!stopped) wrapper.onerror?.('network');
      }
    }
    if (!stopped) wrapper.onend?.();
  }

  async function begin() {
    try {
      const Audio = Av();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(
        { ...Audio.RecordingOptionsPresets.HIGH_QUALITY, isMeteringEnabled: true },
        (st: any) => {
          if (stopped || finishing || !st?.isRecording) return;
          const now = Date.now();
          if (typeof st.metering === 'number' && st.metering > SPEECH_DB) { heard = true; lastLoud = now; }
          if (heard && now - lastLoud > PAUSE_MS) end(true);
          else if (!heard && now - startedAt > IDLE_MS) end(false);
          else if (now - startedAt > MAX_TURN_MS) end(heard);
        },
        200,
      );
      if (stopped) { recording.stopAndUnloadAsync().catch(() => {}); return; }
      rec = recording;
      startedAt = Date.now();
    } catch {
      if (!stopped) wrapper.onerror?.('audio-capture');
    }
  }

  return wrapper;
}

export const nativeDrivers: VoiceDrivers = {
  supported: () => true,
  async requestMic() {
    try {
      const perm = await Av().requestPermissionsAsync();
      return perm.granted ? { granted: true } : { granted: false, reason: 'denied' };
    } catch {
      return { granted: false, reason: 'no-microphone' };
    }
  },
  createRecognizer: () => nativeRecognizer(),
  speak(text, lang, h) {
    speakWithBoundary(text, (charIndex) => h.onBoundary(charIndex), () => h.onEnd(), 0.95, lang === 'hi' ? { lang: 'hi' } : undefined, () => h.onStart());
  },
  cancelSpeech() {
    try { stopSpeaking(); } catch { /* not available */ }
  },
  setTimer: (fn, ms) => setTimeout(fn, ms),
  clearTimer: (id) => clearTimeout(id),
};
