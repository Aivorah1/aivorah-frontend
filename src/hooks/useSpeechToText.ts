/**
 * useSpeechToText - the browser's speech recognition (Chrome, Edge, Safari) as
 * a hook: start() listens, the words appear in `transcript` as they are spoken
 * (interim text included), stop() ends it and keeps the text.
 *
 * Long answers: browsers end a recognition session after a pause or about a
 * minute; while the user hasn't pressed stop it is restarted silently, and the
 * text heard so far is kept.
 *
 * Android / iOS: phones have no browser recogniser, so the mic records with
 * expo-av and, on stop, sends the clip to the learning-paths service's
 * /read-aloud/transcribe (Whisper) and puts the returned text in `transcript`.
 * Firefox has neither: `supported` is false, so callers hide the mic (chat) or
 * fall back to typing (practice question).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
// expo-av is loaded only on Android / iOS (web + Jest never load the native module).
const nativeAudio = (): typeof import('expo-av')['Audio'] => require('expo-av').Audio;
import LEARNING_PATHS_SERVER_URL from '../config/learningPathsServerUrl';
import { authHeader } from '../services/authHeader';

export type SpeechError = 'not-allowed' | 'no-microphone' | 'network' | 'unsupported' | 'other';

function recognitionClass(): any {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
}

export function speechToTextSupported(): boolean {
  return Platform.OS !== 'web' || !!recognitionClass();
}

/**
 * Uploads a recorded clip and returns the spoken text ('' when nothing was heard).
 * /read-aloud/* is signed-in only (requireStudentAuth), so the clip carries the
 * student's Firebase token; without it every clip came back 401 and phones never
 * heard the student.
 */
export async function transcribeClip(uri: string): Promise<string> {
  const form = new FormData();
  const ext = uri.split('.').pop()?.toLowerCase() || 'm4a';
  form.append('audio', { uri, name: `speech.${ext}`, type: ext === 'wav' ? 'audio/wav' : 'audio/m4a' } as any);
  // No Content-Type: fetch sets the multipart boundary itself.
  const res = await fetch(`${LEARNING_PATHS_SERVER_URL}/read-aloud/transcribe`, { method: 'POST', headers: await authHeader(), body: form });
  if (!res.ok) throw new Error(`transcribe ${res.status}`);
  const data = await res.json();
  return String(data?.transcript || '').trim();
}

const join = (...parts: string[]) => parts.map((p) => p.trim()).filter(Boolean).join(' ');

export function useSpeechToText({ lang = 'en-IN' }: { lang?: string } = {}) {
  const [supported] = useState(speechToTextSupported);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<SpeechError | null>(null);

  const recRef = useRef<any>(null);
  const nativeRef = useRef<any>(null);
  const aliveRef = useRef(true);
  const wantRef = useRef(false);   // user has not pressed stop yet
  const finalRef = useRef('');     // text confirmed by the recogniser so far

  const startSession = useCallback(() => {
    const Rec = recognitionClass();
    if (!Rec) return;
    const rec = new Rec();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    recRef.current = rec;

    rec.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const text = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) finalRef.current = join(finalRef.current, text);
        else interim = join(interim, text);
      }
      setTranscript(join(finalRef.current, interim));
    };
    rec.onerror = (event: any) => {
      const code = event?.error;
      if (code === 'no-speech' || code === 'aborted') return; // a pause; onend restarts
      wantRef.current = false;
      setError(code === 'not-allowed' || code === 'service-not-allowed' ? 'not-allowed'
        : code === 'audio-capture' ? 'no-microphone'
          : code === 'network' ? 'network' : 'other');
    };
    rec.onend = () => {
      if (recRef.current !== rec) return;
      if (wantRef.current) {
        try { rec.start(); return; } catch { /* fall through: stopped */ }
      }
      recRef.current = null;
      setTranscript(finalRef.current);
      setListening(false);
    };
    try {
      rec.start();
      setListening(true);
    } catch {
      wantRef.current = false;
      recRef.current = null;
      setListening(false);
      setError('other');
    }
  }, [lang]);

  // Begins a NEW recording: the previous text is cleared.
  const start = useCallback(() => {
    if (!supported) { setError('unsupported'); return; }
    if (Platform.OS !== 'web') {
      if (nativeRef.current) return;
      finalRef.current = '';
      setTranscript('');
      setError(null);
      (async () => {
        try {
          const Audio = nativeAudio();
          const perm = await Audio.requestPermissionsAsync();
          if (!perm.granted) { setError('not-allowed'); return; }
          await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
          const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
          if (!aliveRef.current) { recording.stopAndUnloadAsync().catch(() => {}); return; }
          nativeRef.current = recording;
          setListening(true);
        } catch {
          setError('no-microphone');
          setListening(false);
        }
      })();
      return;
    }
    if (recRef.current) return;
    finalRef.current = '';
    setTranscript('');
    setError(null);
    wantRef.current = true;
    startSession();
  }, [supported, startSession]);

  const stop = useCallback(() => {
    if (Platform.OS !== 'web') {
      const rec = nativeRef.current;
      nativeRef.current = null;
      setListening(false);
      if (!rec) return;
      (async () => {
        try {
          await rec.stopAndUnloadAsync();
          await nativeAudio().setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true }).catch(() => {});
          const uri = rec.getURI();
          if (!uri) { setError('other'); return; }
          const text = await transcribeClip(uri);
          if (aliveRef.current) { finalRef.current = text; setTranscript(text); }
        } catch {
          if (aliveRef.current) setError('network');
        }
      })();
      return;
    }
    wantRef.current = false;
    const rec = recRef.current;
    if (rec) { try { rec.stop(); } catch { /* already stopped */ } }
    else setListening(false);
  }, []);

  const reset = useCallback(() => {
    const nat = nativeRef.current;
    nativeRef.current = null;
    if (nat) nat.stopAndUnloadAsync().catch(() => {});
    wantRef.current = false;
    const rec = recRef.current;
    recRef.current = null;
    if (rec) { try { rec.abort(); } catch { /* ignore */ } }
    finalRef.current = '';
    setTranscript('');
    setListening(false);
    setError(null);
  }, []);

  // Never leave the microphone on after the screen goes away.
  useEffect(() => () => {
    aliveRef.current = false;
    const nat = nativeRef.current;
    nativeRef.current = null;
    if (nat) nat.stopAndUnloadAsync().catch(() => {});
    wantRef.current = false;
    const rec = recRef.current;
    recRef.current = null;
    if (rec) { try { rec.abort(); } catch { /* ignore */ } }
  }, []);

  return { supported, listening, transcript, error, start, stop, reset };
}

export function speechErrorMessage(error: SpeechError | null): string {
  switch (error) {
    case 'not-allowed': return Platform.OS === 'web'
      ? 'Microphone access is blocked. Allow the microphone for this site in your browser, then try again.'
      : 'Microphone access is off. Allow Aivorah to use the microphone in your phone settings, then try again.';
    case 'no-microphone': return 'No microphone was found. Connect one and try again.';
    case 'network': return 'Could not turn your voice into text. Check your connection and try again.';
    case 'unsupported': return 'Voice input is not available in this browser. Try Chrome or Edge, or type instead.';
    case 'other': return 'Something went wrong with the microphone. Please try again.';
    default: return '';
  }
}
