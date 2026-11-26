import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Animated, AppState, Modal, PanResponder, Pressable, ScrollView, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Decorative } from '../authTheme';
import { BooksStackArt, ChalkboardArt, WorkbookArt } from './art';
import { P1, sans, serif, useInsets, usePhase1Layout, useReducedMotion } from './tokens';

/**
 * Welcome copy comes from the approved Aivorah homepage (public/landing.html):
 * the hero heading, then one Student, Teacher and Parent message each.
 */
export const WELCOME_HEADING = 'AI-Powered Learning, for everyone.';
export const WELCOME_SLIDES = [
  {
    key: 'student', Art: BooksStackArt,
    title: 'Every child gets a patient AI coach.',
    body: 'No child should leave a lesson feeling defeated. Aivorah meets your child exactly where they are, explaining, re-explaining, and rebuilding confidence one small step at a time.',
  },
  {
    key: 'teacher', Art: ChalkboardArt,
    title: 'Teach smarter, not harder.',
    body: 'Give your classroom hours back. Upload a worksheet, get an adaptive quiz. Watch mastery rise in real-time, and know exactly which student needs you next.',
  },
  {
    key: 'parent', Art: WorkbookArt,
    title: 'Never wonder how your child is doing.',
    body: "A calm, honest window into your child's learning week. No guesswork, no jargon. Just real progress, written like a thoughtful teacher would.",
  },
];
export const SLIDE_MS = 5000;
const FADE_MS = 220;

export default function WelcomeScreen({ onGetStarted, onSignIn, onFaqs, onHelp }: {
  onGetStarted: () => void; onSignIn: () => void; onFaqs: () => void; onHelp: () => void;
}) {
  const insets = useInsets();
  const { isTablet, isWide, gutter } = usePhase1Layout();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(AppState.currentState !== 'background' && AppState.currentState !== 'inactive');
  const [fade] = useState(() => new Animated.Value(1));

  // Pause while the app is backgrounded.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s !== 'background' && s !== 'inactive'));
    return () => sub.remove();
  }, []);

  const goTo = useCallback((next: number) => {
    const n = (next + WELCOME_SLIDES.length) % WELCOME_SLIDES.length;
    if (reduced) { setIndex(n); return; }
    Animated.timing(fade, { toValue: 0, duration: FADE_MS / 2, useNativeDriver: true }).start(() => {
      setIndex(n);
      Animated.timing(fade, { toValue: 1, duration: FADE_MS / 2, useNativeDriver: true }).start();
    });
  }, [fade, reduced]);

  // Auto-advance every 5 s, counted from when the current slide became visible.
  // Paused while the menu is open, the app is in the background, or reduced motion is on.
  const paused = menuOpen || !active || reduced;
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => goTo(index + 1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [index, paused, goTo]);

  // Manual navigation: swipe left / right on the carousel.
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderRelease: (_, g) => { if (g.dx < -40) goTo(index + 1); else if (g.dx > 40) goTo(index - 1); },
  }), [goTo, index]);

  const slide = WELCOME_SLIDES[index];
  const artW = isWide ? 340 : isTablet ? 300 : 220;

  const carousel = (
    <View {...pan.panHandlers} style={{ flexDirection: isWide ? 'row' : 'column', alignItems: 'center', gap: isWide ? 40 : 8 }}>
      <Animated.View style={{ opacity: fade }}>
        <Decorative style={{ alignItems: 'center', minHeight: Math.round(artW * 0.7) }}><slide.Art width={artW} /></Decorative>
      </Animated.View>
      <Animated.View
        style={{ opacity: fade, flex: isWide ? 1 : undefined, maxWidth: 520 }}
        accessibilityLiveRegion="polite"
      >
        <Text style={{ ...serif('600'), fontSize: isTablet ? 30 : 26, lineHeight: isTablet ? 36 : 32, color: P1.ink, textAlign: isWide ? 'left' : 'center' }}>
          {slide.title}
        </Text>
        <Text style={{ ...sans('400'), fontSize: 16, lineHeight: 23, color: P1.slate, marginTop: 8, textAlign: isWide ? 'left' : 'center' }}>
          {slide.body}
        </Text>
      </Animated.View>
    </View>
  );

  return (
    <View testID="welcome-screen" style={{ flex: 1, backgroundColor: P1.canvas }}>
      <StatusBar style="dark" backgroundColor={P1.canvas} />
      {/* Header: wordmark left; Sign in + overflow right. Stationary. */}
      <View style={{
        paddingTop: insets.top, paddingLeft: insets.left + gutter, paddingRight: insets.right + gutter - 8,
        height: 56 + insets.top, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Text accessibilityRole="header" style={{ ...serif('700'), fontSize: 24, color: P1.ink }} maxFontSizeMultiplier={1.4}>Aivorah</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Pressable testID="welcome-header-signin" onPress={onSignIn} accessibilityRole="button"
            style={({ pressed }) => ({ minHeight: 48, paddingHorizontal: 10, justifyContent: 'center', borderRadius: 12, backgroundColor: pressed ? 'rgba(24,77,122,0.08)' : 'transparent' })}>
            <Text style={{ ...sans('600'), fontSize: 15, color: P1.navy }}>Sign in</Text>
          </Pressable>
          <Pressable testID="welcome-menu" onPress={() => setMenuOpen(true)} accessibilityRole="button" accessibilityLabel="More options"
            accessibilityState={{ expanded: menuOpen }}
            style={({ pressed }) => ({ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: pressed ? 'rgba(24,77,122,0.08)' : 'transparent' })}>
            <Feather name="more-horizontal" size={22} color={P1.ink} />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{
        flexGrow: 1, justifyContent: 'center', paddingLeft: insets.left + gutter, paddingRight: insets.right + gutter, paddingBottom: insets.bottom + 24,
      }}>
        <View style={{ width: '100%', maxWidth: isWide ? 980 : 560, alignSelf: 'center' }}>
          <Text style={{ ...sans('600'), fontSize: 13, letterSpacing: 0.4, color: P1.slate, textAlign: 'center', marginBottom: 12 }}>{WELCOME_HEADING}</Text>
          {carousel}

          {/* Page indicators — also manual navigation */}
          <View accessibilityRole="tablist" style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 16, marginBottom: 20 }}>
            {WELCOME_SLIDES.map((s, i) => (
              <Pressable key={s.key} onPress={() => i !== index && goTo(i)} accessibilityRole="tab"
                accessibilityLabel={`Message ${i + 1} of ${WELCOME_SLIDES.length}`} accessibilityState={{ selected: i === index }}
                style={{ width: 32, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 9, height: 9, borderRadius: 5, borderWidth: 1.5, borderColor: i === index ? P1.navy : P1.fieldLine, backgroundColor: i === index ? P1.navy : 'transparent' }} />
              </Pressable>
            ))}
          </View>

          <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center', gap: 12 }}>
            <Pressable testID="welcome-get-started" onPress={onGetStarted} accessibilityRole="button"
              style={({ pressed }) => ({ minHeight: 50, borderRadius: 12, backgroundColor: P1.orange, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.88 : 1 })}>
              <Text style={{ ...sans('600'), fontSize: 16, color: P1.white }}>Get started</Text>
            </Pressable>
            <Pressable testID="welcome-signin" onPress={onSignIn} accessibilityRole="button"
              style={({ pressed }) => ({ minHeight: 50, borderRadius: 12, borderWidth: 1.2, borderColor: P1.navy + '80', backgroundColor: pressed ? 'rgba(24,77,122,0.06)' : P1.surface, alignItems: 'center', justifyContent: 'center' })}>
              <Text style={{ ...sans('600'), fontSize: 16, color: P1.navy }}>Sign in</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Compact overflow menu: FAQs and Help */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)} statusBarTranslucent>
        <Pressable style={{ flex: 1 }} onPress={() => setMenuOpen(false)} accessibilityLabel="Close menu">
          <View style={{
            position: 'absolute', top: insets.top + 50, right: insets.right + gutter - 4, minWidth: 190,
            backgroundColor: P1.surface, borderRadius: 16, borderWidth: 1, borderColor: P1.sand, paddingVertical: 6,
            shadowColor: '#3C3014', shadowOpacity: 0.14, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6,
          }}>
            {[
              { label: 'FAQs', icon: 'help-circle', onPress: onFaqs },
              { label: 'Help', icon: 'headphones', onPress: onHelp },
            ].map((item) => (
              <Pressable key={item.label} testID={`welcome-menu-${item.label.toLowerCase()}`} accessibilityRole="menuitem"
                onPress={() => { setMenuOpen(false); item.onPress(); }}
                style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, backgroundColor: pressed ? 'rgba(24,77,122,0.06)' : 'transparent' })}>
                <Feather name={item.icon as any} size={19} color={P1.ink} />
                <Text style={{ ...sans('600'), fontSize: 16, color: P1.ink, flex: 1 }}>{item.label}</Text>
                <Feather name="chevron-right" size={18} color={P1.slate} />
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
