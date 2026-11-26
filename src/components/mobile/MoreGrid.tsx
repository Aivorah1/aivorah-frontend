import React from 'react';
import { PixelRatio, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { sans, serif } from '../../screens/auth/mobile/tokens';
import MoreTileArt from '../../screens/student/mobile/MoreTileArt';

export type MoreTile = { label: string; screen: string; icon: string; art?: string };
export type MoreSection = { title: string; tiles: MoreTile[] };

/**
 * Illustrated More grid shared by the mobile portals: whole-tile targets,
 * label below the art (the label is the accessible name), 3 columns on phones,
 * 2 when narrow or with large text, up to 5 on wide tablets.
 */
export default function MoreGrid({ sections, testID, maxCols = 5, phoneCols = 3 }: {
  sections: MoreSection[]; testID?: string;
  /** Most columns on wide tablets. */ maxCols?: number;
  /** Columns on an ordinary phone (Parent and School Admin use 2). */ phoneCols?: number;
}) {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const fontScale = PixelRatio.getFontScale();
  const gutter = width >= 600 ? 28 : 16;
  const usable = width - gutter * 2;
  // Very narrow or very large text drops to one column when the phone layout is already two.
  const small = usable < 300 || fontScale > 1.3;
  const auto = usable >= 860 ? 5 : usable >= 640 ? 4 : small ? Math.max(1, phoneCols - 1) : phoneCols;
  const cols = Math.min(auto, maxCols);
  const gap = 12;
  const tileW = Math.floor((usable - gap * (cols - 1)) / cols);

  return (
    <ScrollView testID={testID} contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: 32 }}>
      {sections.map((section) => (
        <View key={section.title} style={{ marginTop: 20 }}>
          <Text accessibilityRole="header" style={{ ...serif('700'), fontSize: 21, lineHeight: 27, color: colors.textHeading, marginBottom: 12 }}>{section.title}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
            {section.tiles.map((tile) => (
              <Pressable
                key={tile.label}
                testID={`more-tile-${tile.screen}`}
                onPress={() => navigation.navigate(tile.screen, { fromMore: true })}
                accessibilityRole="button"
                accessibilityLabel={tile.label}
                style={({ pressed }) => ({
                  width: tileW, minHeight: 104, borderRadius: 16, borderWidth: 1, borderColor: colors.borderColor,
                  backgroundColor: pressed ? colors.cardHover : colors.cardDark, alignItems: 'center', justifyContent: 'center',
                  paddingVertical: 14, paddingHorizontal: 8, gap: 8, transform: [{ scale: pressed ? 0.98 : 1 }],
                })}
              >
                <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                  <MoreTileArt id={tile.art ?? tile.screen} size={46} />
                </View>
                <Text style={{ ...sans('600'), fontSize: 13.5, lineHeight: 17, textAlign: 'center', color: colors.textMain }}>{tile.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
