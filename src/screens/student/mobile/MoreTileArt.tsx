import React from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { MORE_SECTIONS } from './moreSections';

// Base / highlight colours per shortcut (approved More art table).
const COLORS: Record<string, [string, string]> = {
  LearningPaths: ['#245C99', '#86C9FA'], Assignments: ['#A95620', '#FFC277'], Resources: ['#176E70', '#8DD6C9'],
  WorldAndYou: ['#226B9F', '#8FD4B5'], BhagavathaStories: ['#4B4E92', '#C9C6FF'], MyClasses: ['#42579B', '#A9BDF7'],
  Timetable: ['#2467A2', '#9AD7F4'], Schedule: ['#AA4B39', '#FFB697'], StudentAttendance: ['#28704E', '#A1DFB2'],
  Announcements: ['#A44C16', '#FFB45D'], Progress: ['#217878', '#8ADACD'], DailyHabits: ['#3B783C', '#B5E58A'],
  Challenges: ['#AD463B', '#FFAE8F'], Leaderboard: ['#2A5D9C', '#9CCBFF'], Rewards: ['#9B601B', '#FFD980'],
};
const ICONS = Object.fromEntries(MORE_SECTIONS.flatMap((s) => s.tiles.map((t) => [t.screen, t.icon])));

/** Shortcut artwork for a More tile (decorative; the tile label is the accessible name). */
export default function MoreTileArt({ id, size = 44 }: { id: string; size?: number }) {
  const [base, hi] = COLORS[id] ?? ['#245C99', '#86C9FA'];
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.3, backgroundColor: hi, alignItems: 'center', justifyContent: 'center' }}>
      <Feather name={(ICONS[id] ?? 'circle') as any} size={size * 0.5} color={base} />
    </View>
  );
}
