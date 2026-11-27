import React from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';

/**
 * Wide multi-column tables (School Admin Parents, Teachers, Classes, Students…)
 * squeezed into a phone's width cut columns off and overlapped their text.
 * Below `minWidth` the table keeps its full readable width and slides
 * sideways instead, with a visible scrollbar. Wider screens are unchanged.
 */
export default function HScrollTable({ minWidth = 720, children, testID }: { minWidth?: number; children: React.ReactNode; testID?: string }) {
  const { width } = useWindowDimensions();
  if (width >= minWidth + 64) return <>{children}</>;
  return (
    <ScrollView
      horizontal
      testID={testID}
      nestedScrollEnabled
      persistentScrollbar
      showsHorizontalScrollIndicator
      contentContainerStyle={{ paddingBottom: 6 }}
    >
      <View style={{ width: minWidth }}>{children}</View>
    </ScrollView>
  );
}
