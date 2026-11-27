import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Decorative } from '../authTheme';
import { P1, SLOW_SERVER_COPY, sans, serif, useReducedMotion } from './tokens';

const LETTERS = ['A', 'I', 'V', 'O', 'R', 'A', 'H'];
export const LETTER_STAGGER_MS = 160;   // within the approved 140–180 ms
const LETTER_MS = 320;
/** First letter starts at 0; the full word is assembled at ~1.28 s (< 2 s). */
export const ASSEMBLED_MS = LETTER_STAGGER_MS * (LETTERS.length - 1) + LETTER_MS;
/** Short hold after the pencil, then hand off (well inside 3 s). */
export const HANDOFF_MS = ASSEMBLED_MS + 520;
/** If the session is still restoring after this, show the waking-up message. */
export const SLOW_MS = 2400;

/** Paper colour of the launch artwork, so the watercolour scene blends into the page. */
export const LAUNCH_CANVAS = '#F6EFE2';
const SCENE = require('../../../../assets/launch/school-scene.jpg');
const SCENE_RATIO = 896 / 704;
const PENCIL = require('../../../../assets/launch/pencil.png');
const PENCIL_RATIO = 73 / 386;

// Sparkles drifting in the sky above the school: [x %, y % of the scene's top half, size, delay ms].
const SPARKLES: [number, number, number, number][] = [
  [12, 18, 5, 0], [26, 38, 4, 700], [41, 12, 3, 1300], [57, 30, 5, 400], [70, 52, 4, 1000],
  [83, 22, 3, 1600], [92, 44, 5, 250], [34, 62, 3, 900], [64, 74, 4, 1500], [18, 70, 3, 600],
];

function Sparkle({ x, y, size, delay, reduced }: { x: number; y: number; size: number; delay: number; reduced: boolean }) {
  const [v] = useState(() => new Animated.Value(reduced ? 0.6 : 0));
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0.15, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduced, delay, v]);
  return (
    <Animated.View
      style={{
        position: 'absolute', left: `${x}%`, top: `${y}%`, width: size, height: size, borderRadius: size,
        backgroundColor: '#FFF7D6', opacity: v,
        shadowColor: '#FFE9A8', shadowOpacity: 0.9, shadowRadius: size * 1.6, shadowOffset: { width: 0, height: 0 },
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.25] }) }],
      }}
    />
  );
}

/**
 * Glowing watercolour progress bar (launch board): gold-rimmed track, deep-blue
 * fill that grows while the app starts, and a light sweep travelling across it.
 * Indeterminate — the session restore has no real percentage — so it is exposed
 * as a busy progressbar rather than a fake value.
 */
function GlowBar({ width, reduced }: { width: number; reduced: boolean }) {
  const [fill] = useState(() => new Animated.Value(reduced ? 0.7 : 0.08));
  const [sweep] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return;
    const grow = Animated.timing(fill, { toValue: 0.72, duration: 2600, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    const shine = Animated.loop(Animated.timing(sweep, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }));
    grow.start(); shine.start();
    return () => { grow.stop(); shine.stop(); };
  }, [reduced, fill, sweep]);
  const inner = width - 6;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
      accessibilityState={{ busy: true }}
      style={{
        width, height: 14, borderRadius: 7, padding: 2, backgroundColor: '#EADFC6',
        borderWidth: 1.5, borderColor: '#CDB27A',
        shadowColor: '#5FA8F0', shadowOpacity: 0.55, shadowRadius: 10, shadowOffset: { width: 0, height: 0 }, elevation: 3,
      }}
    >
      <Animated.View style={{ height: '100%', borderRadius: 5, overflow: 'hidden', width: fill.interpolate({ inputRange: [0, 1], outputRange: [0, inner] }) }}>
        <LinearGradient colors={['#1D3F8F', '#2E6FD0', '#7CC4F5']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ flex: 1 }} />
        {!reduced && (
          <Animated.View
            style={{
              position: 'absolute', top: 0, bottom: 0, width: 36,
              transform: [{ translateX: sweep.interpolate({ inputRange: [0, 1], outputRange: [-40, inner] }) }],
            }}
          >
            <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.75)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ flex: 1 }} />
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}

/**
 * Cold-launch sequence: warm-paper canvas over the watercolour school, AIVORAH
 * revealed letter by letter, the pencil gliding in beneath it, a glowing
 * progress bar, and sparkles twinkling in the sky. Session restoration runs
 * underneath; `onDone` fires once the animation has played AND the existing auth
 * flow has resolved, so returning users go straight to their destination with
 * no flash of Welcome. If restoring is slow, the existing waking-up copy shows.
 * Reduced motion: everything appears at once and we leave as soon as the
 * session resolves.
 */
export default function LaunchScreen({ resolved, onDone }: { resolved: boolean; onDone: () => void }) {
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 600;
  const fontSize = isTablet ? Math.min(76, width * 0.085) : Math.max(40, Math.min(52, width * 0.13));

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
    const glide = Animated.timing(pencil, { toValue: 1, duration: 520, delay: ASSEMBLED_MS - 260, easing: Easing.out(Easing.back(1.2)), useNativeDriver: true });
    const sway = Animated.loop(Animated.sequence([
      Animated.timing(drift, { toValue: 1, duration: 3600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(drift, { toValue: 0, duration: 3600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    reveal.start(); glide.start(); sway.start();
    const t = setTimeout(() => setPlayed(true), HANDOFF_MS);
    return () => { clearTimeout(t); reveal.stop(); glide.stop(); sway.stop(); };
  }, [reduced, letters, pencil, drift]);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (played && resolved && !doneRef.current) { doneRef.current = true; onDone(); }
  }, [played, resolved, onDone]);

  const sceneW = isTablet ? Math.min(width, 900) : width;
  const sceneH = sceneW * SCENE_RATIO;
  const pencilW = Math.min(isTablet ? 380 : width * 0.62, 380);
  const barW = Math.min(pencilW * 0.85, 320);
  const sceneShift = drift.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  const sparkles = useMemo(() => SPARKLES, []);

  return (
    <View testID="launch-screen" style={{ flex: 1, backgroundColor: LAUNCH_CANVAS }}>
      <StatusBar style="dark" backgroundColor={LAUNCH_CANVAS} />

      <Decorative style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' }}>
        <Animated.View style={{ width: sceneW, height: sceneH, transform: [{ translateY: reduced ? 0 : sceneShift }] }}>
          <Image source={SCENE} style={{ width: sceneW, height: sceneH }} resizeMode="cover" />
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: sceneH * 0.5 }}>
            {sparkles.map(([x, y, s, d], i) => <Sparkle key={i} x={x} y={y} size={s} delay={d} reduced={reduced} />)}
          </View>
        </Animated.View>
      </Decorative>

      <View style={{ position: 'absolute', left: 0, right: 0, top: height * (isTablet ? 0.18 : 0.17), alignItems: 'center', paddingHorizontal: 24 }}>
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

        <Decorative style={{ marginTop: 6 }}>
          <Animated.Image
            source={PENCIL}
            style={{
              width: pencilW, height: pencilW * PENCIL_RATIO, opacity: pencil,
              transform: [
                { translateX: pencil.interpolate({ inputRange: [0, 1], outputRange: [-pencilW * 0.35, 0] }) },
                { rotate: pencil.interpolate({ inputRange: [0, 1], outputRange: ['-6deg', '0deg'] }) },
              ],
            }}
            resizeMode="contain"
          />
        </Decorative>

        <View style={{ marginTop: 18, alignItems: 'center' }}>
          <GlowBar width={barW} reduced={reduced} />
          {slow && !resolved && (
            <Text accessibilityLiveRegion="polite" style={{ ...sans('400'), marginTop: 16, fontSize: 16, lineHeight: 24, color: P1.ink, textAlign: 'center', maxWidth: 340 }}>
              {SLOW_SERVER_COPY}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}
