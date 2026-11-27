import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { fonts } from '../../../../theme';
import type { AppColors } from '../../../../theme';

interface DashboardStatsBarProps {
  students: number;
  teachers: number;
  parents: number;
  activeAnnouncements: number;
  colors: AppColors;
  isMobile?: boolean;
}

export default function DashboardStatsBar({
  students,
  teachers,
  parents,
  activeAnnouncements,
  colors,
  isMobile,
}: DashboardStatsBarProps) {
  return (
    // Theme surface (white in light mode, near-black in dark), same as the Manage
    // card below - a hard-coded black bar left the theme's dark-brown numbers
    // unreadable in light mode.
    <View
      testID="dashboard-stats-bar"
      style={[styles.statBar, { backgroundColor: colors.cardDark, borderColor: colors.borderColor }, isMobile && styles.statBarMobile]}
    >
      {isMobile ? (
        // Phones: a 2x2 grid. Stacked in one column with the vertical
        // dividers, the four numbers made a tall card with stray lines.
        <View style={styles.grid}>
          {([[students, 'Students'], [teachers, 'Teachers'], [parents, 'Parents'], [activeAnnouncements, 'Active announcements']] as [number, string][]).map(([v, l]) => (
            <View key={l} style={styles.cell}>
              <StatItem value={v} label={l} colors={colors} />
            </View>
          ))}
        </View>
      ) : (
        <>
          <StatItem value={students} label="Students" colors={colors} />
          <View style={[styles.statDivider, { backgroundColor: colors.borderColor }]} />
          <StatItem value={teachers} label="Teachers" colors={colors} />
          <View style={[styles.statDivider, { backgroundColor: colors.borderColor }]} />
          <StatItem value={parents} label="Parents" colors={colors} />
          <View style={[styles.statDivider, { backgroundColor: colors.borderColor }]} />
          <StatItem value={activeAnnouncements} label="Active announcements" colors={colors} />
        </>
      )}
    </View>
  );
}

function StatItem({ value, label, colors }: { value: number; label: string; colors: AppColors }) {
  return (
    <View style={{ alignItems: 'flex-start' }}>
      <Text style={{ fontFamily: fonts.serif, fontSize: 20, fontWeight: '800', color: colors.textHeading }}>
        {value}
      </Text>
      <Text style={{ fontFamily: fonts.serif, fontSize: 11.5, color: colors.textMuted, marginTop: 1 }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 24,
  },
  statBarMobile: {
    flexDirection: 'column',
    alignItems: 'stretch',
    padding: 8,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '50%', paddingVertical: 14, paddingHorizontal: 14 },
  statDivider: {
    width: 1,
    height: 32,
  },
});
