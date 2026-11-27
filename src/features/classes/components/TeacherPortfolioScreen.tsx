/**
 * Teacher > More / sidebar > Portfolio.
 *
 * This page used to be an empty shell (just the "Portfolio" heading), so on
 * phones the More tile opened a blank screen. It now shows the existing Class
 * Portfolio feed (the same PortfolioFeed a class's detail page uses) for the
 * teacher's own classes: pick a class from the chips, see and post its work.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Header from '../../../components/common/Header';
import ScreenLayout from '../../../components/common/ScreenLayout';
import ActivityIndicator from '../../../components/common/AivorahLoader';
import { useTheme } from '../../../context/ThemeContext';
import type { AppColors } from '../../../theme';
import { fetchMyClasses, type MyClass } from '../api/classesApi';
import PortfolioFeed from '../../class-portfolio/components/PortfolioFeed';

export default function TeacherPortfolioScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [classes, setClasses] = useState<MyClass[] | null>(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(0);

  const load = useCallback(async () => {
    setError('');
    setClasses(null);
    try {
      setClasses(await fetchMyClasses());
    } catch (e: any) {
      setError(e?.message || 'Could not load your classes.');
      setClasses([]);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const cls = classes && classes.length ? classes[Math.min(selected, classes.length - 1)] : null;

  return (
    <ScreenLayout>
      <View style={styles.screen} testID="teacher-portfolio">
        <Header title="Portfolio" subtitle="Work and moments from your classes" onMenuPress={() => navigation?.openDrawer?.()} />

        {classes === null ? (
          <View style={styles.center}><ActivityIndicator color={colors.accentYellow} /></View>
        ) : error ? (
          <View style={styles.center}>
            <Feather name="alert-circle" size={28} color={colors.accentRed} />
            <Text style={styles.emptyTitle}>Couldn't load your classes</Text>
            <Text style={styles.emptyText}>{error}</Text>
            <TouchableOpacity onPress={load} style={[styles.retry, { borderColor: colors.primary }]} accessibilityRole="button">
              <Text style={[styles.retryText, { color: colors.primary }]}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : !cls ? (
          <View style={styles.center}>
            <Feather name="image" size={30} color={colors.textDim} />
            <Text style={styles.emptyTitle}>No classes yet</Text>
            <Text style={styles.emptyText}>When you're added to a class, its portfolio of student work appears here.</Text>
          </View>
        ) : (
          <>
            {classes.length > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsBar} contentContainerStyle={styles.chips}>
                {classes.map((c, i) => {
                  const on = c === cls;
                  return (
                    <TouchableOpacity
                      key={`${c.grade}-${c.section}`}
                      onPress={() => setSelected(i)}
                      style={[styles.chip, { borderColor: on ? colors.primary : colors.borderColor, backgroundColor: on ? colors.primary : colors.cardDark }]}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: on }}
                    >
                      <Text style={[styles.chipText, { color: on ? colors.onPrimary : colors.textMain }]}>{c.label || `${c.grade} ${c.section}`}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
            <View style={{ flex: 1 }}>
              <PortfolioFeed key={`${cls.grade}-${cls.section}`} grade={cls.grade} section={cls.section} classTeacherEmail={cls.classTeacherEmail} />
            </View>
          </>
        )}
      </View>
    </ScreenLayout>
  );
}

function makeStyles(c: AppColors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.bgDark },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
    emptyTitle: { fontSize: 17, fontWeight: '700', color: c.textHeading, textAlign: 'center' },
    emptyText: { fontSize: 14, lineHeight: 20, color: c.textMuted, textAlign: 'center', maxWidth: 360 },
    retry: { marginTop: 6, minHeight: 44, paddingHorizontal: 20, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
    retryText: { fontSize: 15, fontWeight: '700' },
    chipsBar: { flexGrow: 0 },
    chips: { gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
    chip: { minHeight: 40, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
    chipText: { fontSize: 14, fontWeight: '700' },
  });
}
