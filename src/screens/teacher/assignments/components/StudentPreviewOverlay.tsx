import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, Modal, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppColors } from '../../../../theme';
import { useTheme } from '../../../../context/ThemeContext';
import { themeWorksheetHtml } from '../utils/worksheetTheme';

// Shared "what the student sees" overlay for a rendered interactive-quiz
// HTML — opened from the Detail modal and the Generate-quiz preview alike.
//
// Mobile Phase 5 (4.3): the worksheet used to render in its fixed dark
// template with a hardcoded dark header, whatever the app theme, and on
// Android/iOS it showed "Preview available on web only". It now runs the HTML
// through themeWorksheetHtml (the same palette swap the Generate preview uses,
// which leaves worksheet pictures in their original colours), follows the
// active Light / Dark theme in both the header and the document, and renders
// on phones in a WebView.
export function StudentPreviewOverlay({ html, colors, onClose }: { html: string; colors: AppColors; onClose: () => void }) {
  const { isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const themed = useMemo(() => themeWorksheetHtml(html, isDark ? 'dark' : 'light'), [html, isDark]);

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.bgDark, paddingTop: Platform.OS === 'web' ? 0 : insets.top }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.borderColor, backgroundColor: colors.cardDark }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: colors.textMain }}>Student Preview</Text>
          <TouchableOpacity
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close preview"
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.bgDark, alignItems: 'center', justifyContent: 'center' }}
            activeOpacity={0.8}
          >
            <Feather name="x" size={18} color={colors.textMain} />
          </TouchableOpacity>
        </View>
        {Platform.OS === 'web' ? (
          <iframe
            srcDoc={themed}
            title="Student Preview"
            style={{ flex: 1, border: 'none', width: '100%', height: '100%', background: colors.bgDark } as any}
          />
        ) : (
          <WebView
            source={{ html: themed }}
            originWhitelist={['*']}
            style={{ flex: 1, backgroundColor: colors.bgDark }}
            javaScriptEnabled
            setSupportMultipleWindows={false}
          />
        )}
      </View>
    </Modal>
  );
}
