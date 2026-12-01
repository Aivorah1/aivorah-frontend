import React from 'react';
import { View, Text, Linking, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { AppColors } from '../../../../../theme';
import { spacing, radius, fonts } from '../../../../../theme';

// Renders a Previous Year Paper topic: shows the paper title and a button
// to open the PDF. On web this opens the PDF in a new tab; on mobile it
// opens the system browser / PDF viewer.
export default function PaperViewer({
  paperTitle,
  pdfUrl,
  colors,
  styles,
}: {
  paperTitle: string;
  pdfUrl: string;
  colors: AppColors;
  styles: ReturnType<typeof makeStyles>;
}) {
  const openPdf = () => {
    Linking.openURL(pdfUrl).catch(() => {});
  };

  return (
    <View style={styles.dualPane}>
      <View style={[styles.content, { alignItems: 'center', justifyContent: 'center', flexGrow: 1, gap: 16 }]}>
        <View style={[styles.paperIconWrap, { backgroundColor: colors.primary + '1a' }]}>
          <Feather name="file-text" size={36} color={colors.primary} />
        </View>
        <Text style={[styles.paperTitle, { color: colors.textMain }]}>
          {paperTitle}
        </Text>
        <Text style={{ fontSize: 13, color: colors.textMuted, textAlign: 'center', maxWidth: 380 }}>
          Previous Year Paper — tap below to open the PDF.
        </Text>
        <TouchableOpacity
          style={[styles.paperButton, { backgroundColor: colors.primary }]}
          onPress={openPdf}
          activeOpacity={0.85}
        >
          <Feather name="download" size={18} color={colors.onPrimary} />
          <Text style={[styles.paperButtonText, { color: colors.onPrimary }]}>Open PDF</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 11, color: colors.textDim, textAlign: 'center', maxWidth: 320 }}>
          {pdfUrl}
        </Text>
      </View>
    </View>
  );
}

const makeStyles = (c: AppColors) =>
  StyleSheet.create({
    dualPane: { flex: 1, flexDirection: 'row' },
    content: { flex: 1, padding: spacing.xl, gap: spacing.md },
    paperIconWrap: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    paperTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
    paperButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: radius.lg,
      marginTop: 4,
    },
    paperButtonText: { fontSize: 15, fontWeight: '700' },
  });
