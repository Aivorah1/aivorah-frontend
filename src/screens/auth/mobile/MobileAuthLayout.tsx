import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Decorative } from '../authTheme';
import { P1, serif, useInsets, usePhase1Layout } from './tokens';
import { KEYBOARD_BEHAVIOR } from '../../../theme/keyboard';

/**
 * Native header used by sign-in, sign-up, recovery, verification, FAQs and
 * Help: a back chevron at the left and the Aivorah text wordmark centred.
 */
export function Phase1Header({ onBack, backLabel = 'Back' }: { onBack?: () => void; backLabel?: string }) {
  return (
    <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
      {onBack && (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          hitSlop={4}
          style={({ pressed }) => ({
            position: 'absolute', left: -8, width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
            backgroundColor: pressed ? 'rgba(24,77,122,0.08)' : 'transparent',
          })}
        >
          <Feather name="chevron-left" size={26} color={P1.ink} />
        </Pressable>
      )}
      <Text accessibilityRole="header" style={{ ...serif('700'), fontSize: 24, color: P1.ink }} maxFontSizeMultiplier={1.4}>Aivorah</Text>
    </View>
  );
}

/**
 * Phone: one scrollable column (header, small artwork, form) with safe-area
 * spacing; submit actions stay reachable above the keyboard.
 * Tablet / wide split view: a bounded form; on wide layouts the artwork moves
 * to its own panel beside the form. Reading order and fields never change, and
 * switching layouts never remounts the form, so typed input survives rotation.
 */
export default function MobileAuthLayout({
  art, wideArt, onBack, backLabel, children, testID,
}: {
  art?: React.ReactNode;
  /** Larger artwork for the side panel on wide layouts (defaults to `art`). */
  wideArt?: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
  children: React.ReactNode;
  testID?: string;
}) {
  const insets = useInsets();
  const { isTablet, isWide, gutter, formMax } = usePhase1Layout();
  const sidePanel = isWide && !!(wideArt || art);

  return (
    <View testID={testID} style={{ flex: 1, backgroundColor: P1.canvas }}>
      <StatusBar style="dark" backgroundColor={P1.canvas} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1, paddingTop: insets.top, paddingBottom: insets.bottom + 24,
            paddingLeft: insets.left + gutter, paddingRight: insets.right + gutter,
          }}
        >
          <View style={{ width: '100%', maxWidth: sidePanel ? 1040 : formMax + (isTablet ? 80 : 0), alignSelf: 'center' }}>
            <Phase1Header onBack={onBack} backLabel={backLabel} />
          </View>
          <View style={{
            flexGrow: 1, flexDirection: sidePanel ? 'row' : 'column', alignItems: sidePanel ? 'center' : 'stretch',
            justifyContent: 'center', gap: sidePanel ? 48 : 0, width: '100%', maxWidth: sidePanel ? 1040 : formMax, alignSelf: 'center',
          }}>
            {sidePanel && (
              <Decorative style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>{wideArt || art}</Decorative>
            )}
            <View style={{ width: '100%', maxWidth: formMax, flexShrink: 1, alignSelf: 'center' }}>
              {!sidePanel && art && <Decorative style={{ alignItems: 'center', marginTop: 4, marginBottom: 8 }}>{art}</Decorative>}
              {children}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
