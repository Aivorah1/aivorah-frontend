import React from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions, PixelRatio } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ScreenLayout from '../../../components/common/ScreenLayout';
import Header from '../../../components/common/Header';
import { useTheme } from '../../../context/ThemeContext';
import { sans, serif } from '../../auth/mobile/tokens';
import { MORE_SECTIONS, type MoreTile } from './moreSections';
import MoreTileArt from './MoreTileArt';

/**
 * Student More (mobile): exactly three sections and 15 shortcuts in the
 * approved order. Each whole tile opens the existing authenticated Student
 * screen; the tile label is its accessible name.
 */
export default function StudentMoreScreen() {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const fontScale = PixelRatio.getFontScale();
  const gutter = width >= 600 ? 28 : 16;
  const usable = width - gutter * 2;
  // 3 columns on phones, 2 when narrow or with large text, up to 5 on wide tablets.
  const cols = usable >= 860 ? 5 : usable >= 640 ? 4 : usable < 300 || fontScale > 1.3 ? 2 : 3;
  const gap = 12;
  const tileW = Math.floor((usable - gap * (cols - 1)) / cols);

  return (
    <ScreenLayout>
      <Header title="More" />
      <ScrollView testID="student-more" contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: 32 }}>
        {MORE_SECTIONS.map((section) => (
          <View key={section.title} style={{ marginTop: 20 }}>
            <Text accessibilityRole="header" style={{ ...serif('700'), fontSize: 21, lineHeight: 27, color: colors.textHeading, marginBottom: 12 }}>{section.title}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
              {section.tiles.map((tile: MoreTile) => (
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
                    <MoreTileArt id={tile.screen} size={46} />
                  </View>
                  <Text style={{ ...sans('600'), fontSize: 13.5, lineHeight: 17, textAlign: 'center', color: colors.textMain }}>{tile.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </ScreenLayout>
  );
}
