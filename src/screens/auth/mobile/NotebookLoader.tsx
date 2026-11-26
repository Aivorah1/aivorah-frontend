import React, { useEffect, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, StyleProp, View, ViewStyle } from 'react-native';
import { P1, useReducedMotion } from './tokens';

const IS_TEST = typeof process !== 'undefined' && !!process.env?.JEST_WORKER_ID;

/**
 * Notebook-rule loader (Board 04): a short navy segment travelling along a thin
 * sand rule. `compact` sits inside busy buttons; `wide` is for startup and
 * link-checking screens. Mount it only while an operation is pending — the
 * parent's busy label / accessibility announcement stays the source of truth.
 * Reduced motion shows a static segment.
 */
export default function NotebookLoader({
  variant = 'wide', color = P1.navy, track = P1.sand, style, accessibilityLabel = 'Loading', testID,
}: {
  variant?: 'compact' | 'wide';
  color?: string;
  track?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}) {
  const reduced = useReducedMotion();
  const [trackW, setTrackW] = useState(variant === 'wide' ? 180 : 44);
  const [x] = useState(() => new Animated.Value(0));
  const thick = variant === 'wide' ? 3 : 2.5;
  const seg = Math.max(12, Math.round(trackW * (variant === 'wide' ? 0.22 : 0.34)));

  useEffect(() => {
    if (reduced || IS_TEST) return;
    x.setValue(0);
    const loop = Animated.loop(Animated.timing(x, {
      toValue: 1, duration: variant === 'wide' ? 1100 : 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true,
    }));
    loop.start();
    return () => loop.stop();
  }, [reduced, variant, x]);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== trackW) setTrackW(w);
  };
  const still = reduced || IS_TEST;

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: true }}
      onLayout={onLayout}
      style={[
        { height: thick, borderRadius: thick, backgroundColor: track, overflow: 'hidden', alignSelf: 'center' },
        variant === 'wide' ? { width: '60%', maxWidth: 240, minWidth: 140 } : { width: 44 },
        style,
      ]}
    >
      <Animated.View
        style={{
          width: seg, height: thick, borderRadius: thick, backgroundColor: color,
          transform: [{
            translateX: still
              ? (trackW - seg) / 2
              : x.interpolate({ inputRange: [0, 1], outputRange: [-seg, trackW] }),
          }],
        }}
      />
    </View>
  );
}
