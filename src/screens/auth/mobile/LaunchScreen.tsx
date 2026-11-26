import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Decorative } from '../authTheme';
import { CourtyardBackLayer, CourtyardFrontLayer, PencilMark } from './art';
import NotebookLoader from './NotebookLoader';
import { P1, SLOW_SERVER_COPY, sans, serif, useReducedMotion } from './tokens';

const LETTERS = ['A', 'I', 'V', 'O', 'R', 'A', 'H'];
export const LETTER_STAGGER_MS = 160;   // within the approved 140–180 ms
const LETTER_MS = 320;
/** First letter starts at 0; the full word is assembled at ~1.28 s (< 2 s). */
export const ASSEMBLED_MS = LETTER_STAGGER_MS * (LETTERS.length - 1) + LETTER_MS;
/** Short hold after the pencil line, then hand off (well inside 3 s). */
export const HANDOFF_MS = ASSEMBLED_MS + 520;
/** If the session is still restoring after this, show the startup loader. */
export const SLOW_MS = 2400;

/**
 * Cold-launch sequence (Board 01): warm-paper canvas, layered school courtyard
 * drifting gently, AIVORAH revealed letter by letter, a short pencil line, then
 * hand-off. Session restoration runs underneath; `onDone` fires once the
 * animation has played AND the existing auth flow has resolved, so returning
 * users go straight to their destination with no flash of Welcome.
 * Reduced motion: the full wordmark shows at once and we leave as soon as the
 * session resolves.
 */
export default function LaunchScreen({ resolved, onDone }: { resolved: boolean; onDone: () => void }) {
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 600;
  const fontSize = isTablet ? Math.min(76, width * 0.085) : Math.max(40, Math.min(48, width * 0.12));

  const [letters] = useState(() => LETTERS.map(() => new Animated.Value(0)));
  const [drift] = useState(() => new Animated.Value(0));
  const [pencil] = useState(() => new Animated.Value(0));
  const [timePlayed, setPlayed] = useState(false);
  const played = reduced || timePlayed;
  const [slow, setSlow] = useState(false);
  const doneRef = useRef(false);

  useEffect(() => {
    if (reduced) {
      letters.forEach((v) => v.setValue(1));
      pencil.setValue(1);
      return;
    }
    const reveal = Animated.stagger(LETTER_STAGGER_MS, letters.map((v) =>
      Animated.timing(v, { toValue: 1, duration: LETTER_MS, easing: Easing.out(Easing.cubic), useNativeDriver: true })));
    const line = Animated.timing(pencil, { toValue: 1, duration: 420, delay: ASSEMBLED_MS - 200, easing: Easing.inOut(Easing.quad), useNativeDriver: false });
    const sway = Animated.timing(drift, { toValue: 1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    reveal.start(); line.start(); sway.start();
    const t = setTimeout(() => setPlayed(true), HANDOFF_MS);
    return () => { clearTimeout(t); reveal.stop(); line.stop(); sway.stop(); };
  }, [reduced, letters, pencil, drift]);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (played && resolved && !doneRef.current) { doneRef.current = true; onDone(); }
  }, [played, resolved, onDone]);

  const artW = Math.max(width, 360);
  const backShift = drift.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });
  const frontShift = drift.interpolate({ inputRange: [0, 1], outputRange: [0, -4] });
  const lineW = pencil.interpolate({ inputRange: [0, 1], outputRange: [0, fontSize * 3.2] });

  return (
    <View testID="launch-screen" style={{ flex: 1, backgroundColor: P1.canvas }}>
      <StatusBar style="dark" backgroundColor={P1.canvas} />
      <Decorative style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' }}>
        <Animated.View style={{ transform: [{ translateY: reduced ? 0 : backShift }] }}>
          <CourtyardBackLayer width={artW} />
        </Animated.View>
        <Animated.View style={{ position: 'absolute', bottom: 0, transform: [{ translateY: reduced ? 0 : frontShift }] }}>
          <CourtyardFrontLayer width={Math.min(artW, isTablet ? 760 : artW)} />
        </Animated.View>
      </Decorative>

      <View style={{ position: 'absolute', left: 0, right: 0, top: height * (isTablet ? 0.22 : 0.2), alignItems: 'center' }}>
        {/* The whole word is laid out from the start (letters fade in place), so it stays centred. */}
        <View accessible accessibilityRole="header" accessibilityLabel="Aivorah" style={{ flexDirection: 'row' }}>
          {LETTERS.map((ch, i) => (
            <Animated.Text
              key={i}
              importantForAccessibility="no"
              allowFontScaling={false}
              style={{
                ...serif('700'), fontSize, color: P1.ink, letterSpacing: fontSize * 0.04,
                opacity: letters[i],
                transform: [{ translateY: letters[i].interpolate({ inputRange: [0, 1], outputRange: [fontSize * 0.18, 0] }) }],
              }}
            >
              {ch}
            </Animated.Text>
          ))}
        </View>
        <View style={{ height: 14, marginTop: 4, flexDirection: 'row', alignItems: 'center' }}>
          <Animated.View style={{ width: lineW, height: 2.5, borderRadius: 2, backgroundColor: P1.orange }} />
          {!reduced && <Decorative style={{ marginLeft: -2, marginTop: -4 }}><PencilMark width={34} /></Decorative>}
        </View>
        {slow && !resolved && (
          <View style={{ marginTop: 28, width: 280, alignItems: 'center' }}>
            <NotebookLoader variant="wide" accessibilityLabel="Loading" />
            <Text accessibilityLiveRegion="polite" style={{ ...sans('400'), marginTop: 14, fontSize: 15, lineHeight: 22, color: P1.slate, textAlign: 'center' }}>
              {SLOW_SERVER_COPY}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
