/**
 * Student More shortcut illustrations — original Aivorah vector art (Phase 3).
 * One colourful object per destination in the approved base / highlight
 * colours, on a soft backplate that adapts to Light and Dark. Decorative only:
 * the tile label is the accessible name. No third-party assets.
 */
import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { useTheme } from '../../../context/ThemeContext';

type P = { b: string; h: string };
const W = '#FFFFFF';

// Each motif is drawn in a 48×48 box.
const MOTIFS: Record<string, { colors: [string, string]; draw: (c: P) => React.ReactNode }> = {
  // Open workbook with a marked route
  LearningPaths: { colors: ['#245C99', '#86C9FA'], draw: ({ b, h }) => (<G>
    <Path d="M6 13 Q15 9 24 13 L24 39 Q15 35 6 39Z" fill={h} /><Path d="M24 13 Q33 9 42 13 L42 39 Q33 35 24 39Z" fill={b} />
    <Path d="M10 32 C14 26 18 30 20 22 M28 30 C31 24 34 28 38 19" stroke={W} strokeWidth={2} fill="none" strokeLinecap="round" strokeDasharray="2.5 2.5" />
    <Circle cx={38} cy={18} r={2.6} fill={W} /></G>) },
  // Clipboard, checks and pencil
  Assignments: { colors: ['#A95620', '#FFC277'], draw: ({ b, h }) => (<G>
    <Rect x={9} y={8} width={26} height={33} rx={4} fill={b} /><Rect x={12} y={12} width={20} height={26} rx={2} fill={W} />
    <Rect x={16} y={5} width={12} height={6} rx={2} fill={h} />
    <Path d="M15 19 l2.5 2.5 l4 -4 M15 28 l2.5 2.5 l4 -4" stroke={b} strokeWidth={2} fill="none" strokeLinecap="round" />
    <G transform="rotate(35 37 30)"><Rect x={34} y={16} width={6} height={24} rx={1.5} fill={h} /><Path d="M34 40 L37 45 L40 40Z" fill={b} /></G></G>) },
  // Folder with a visible document
  Resources: { colors: ['#176E70', '#8DD6C9'], draw: ({ b, h }) => (<G>
    <Path d="M5 14 H19 L22 18 H43 V39 H5Z" fill={b} /><Rect x={13} y={9} width={20} height={24} rx={2} fill={W} />
    <Path d="M17 15 H29 M17 20 H29 M17 25 H25" stroke={h} strokeWidth={2} strokeLinecap="round" />
    <Path d="M5 21 H43 V40 H5Z" fill={h} /></G>) },
  // Globe and newspaper
  WorldAndYou: { colors: ['#226B9F', '#8FD4B5'], draw: ({ b, h }) => (<G>
    <Rect x={22} y={20} width={22} height={20} rx={2} fill={W} stroke={b} strokeWidth={1.5} />
    <Path d="M26 25 H40 M26 30 H40 M26 35 H34" stroke={b} strokeWidth={1.6} strokeLinecap="round" />
    <Circle cx={18} cy={20} r={13} fill={b} />
    <Path d="M11 13 C15 12 17 16 14 19 C11 22 16 24 14 29 C9 27 7 22 8 17Z M21 10 C26 11 29 15 28 19 C24 18 22 14 21 10Z" fill={h} /></G>) },
  // Storybook and crescent moon
  BhagavathaStories: { colors: ['#4B4E92', '#C9C6FF'], draw: ({ b, h }) => (<G>
    <Rect x={8} y={14} width={26} height={28} rx={3} fill={b} /><Rect x={30} y={15} width={4} height={26} fill={h} />
    <Path d="M14 22 H27 M14 27 H24" stroke={h} strokeWidth={2} strokeLinecap="round" />
    <Path d="M40 6 A9 9 0 1 0 44 20 A7 7 0 1 1 40 6Z" fill={h} /><Circle cx={27} cy={9} r={1.5} fill={h} /></G>) },
  // School building with a flag
  MyClasses: { colors: ['#42579B', '#A9BDF7'], draw: ({ b, h }) => (<G>
    <Path d="M6 22 L24 12 L42 22Z" fill={b} /><Rect x={9} y={22} width={30} height={18} fill={h} />
    <Rect x={20} y={29} width={8} height={11} rx={1} fill={b} />
    <Rect x={12} y={26} width={5} height={5} fill={W} /><Rect x={31} y={26} width={5} height={5} fill={W} />
    <Path d="M24 12 V3" stroke={b} strokeWidth={1.8} /><Path d="M24 3 L32 5.5 L24 8Z" fill="#E0573A" /></G>) },
  // Weekly period grid with colour blocks
  Timetable: { colors: ['#2467A2', '#9AD7F4'], draw: ({ b, h }) => (<G>
    <Rect x={6} y={8} width={36} height={32} rx={4} fill={b} />
    {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
      <Rect key={`${r}${c}`} x={9 + c * 8.3} y={13 + r * 8.6} width={6.6} height={6.6} rx={1.2}
        fill={(r + c) % 3 === 0 ? '#FFC277' : (r + c) % 3 === 1 ? h : W} />
    )))}</G>) },
  // Ring calendar with clock
  Schedule: { colors: ['#AA4B39', '#FFB697'], draw: ({ b, h }) => (<G>
    <Rect x={5} y={10} width={30} height={28} rx={4} fill={W} stroke={b} strokeWidth={2} /><Rect x={5} y={10} width={30} height={8} rx={4} fill={b} />
    <Rect x={11} y={6} width={3} height={8} rx={1.5} fill={h} /><Rect x={26} y={6} width={3} height={8} rx={1.5} fill={h} />
    <Path d="M10 24 H16 M19 24 H25 M10 30 H16" stroke={h} strokeWidth={2.4} strokeLinecap="round" />
    <Circle cx={34} cy={33} r={10} fill={h} stroke={b} strokeWidth={2} /><Path d="M34 27 V33 L38 35" stroke={b} strokeWidth={2} fill="none" strokeLinecap="round" /></G>) },
  // Roster with check mark
  StudentAttendance: { colors: ['#28704E', '#A1DFB2'], draw: ({ b, h }) => (<G>
    <Rect x={7} y={6} width={28} height={36} rx={3} fill={h} />
    {[14, 22, 30].map((y) => (<G key={y}><Circle cx={13} cy={y} r={2.6} fill={b} /><Path d={`M18 ${y} H30`} stroke={b} strokeWidth={2} strokeLinecap="round" /></G>))}
    <Circle cx={35} cy={34} r={9} fill={b} /><Path d="M30.5 34 l3 3 l5.5 -6" stroke={W} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></G>) },
  // Megaphone
  Announcements: { colors: ['#A44C16', '#FFB45D'], draw: ({ b, h }) => (<G>
    <Path d="M8 20 L28 10 L28 36 L8 28Z" fill={h} /><Rect x={4} y={19} width={7} height={10} rx={2} fill={b} />
    <Path d="M12 28 L15 38 H20 L18 30" fill={b} /><Rect x={27} y={8} width={5} height={30} rx={2.5} fill={b} />
    <Path d="M36 17 Q40 23 36 29 M39 13 Q45 23 39 33" stroke={b} strokeWidth={2} fill="none" strokeLinecap="round" /></G>) },
  // Rising bars
  Progress: { colors: ['#217878', '#8ADACD'], draw: ({ b, h }) => (<G>
    <Rect x={8} y={28} width={7} height={12} rx={1.5} fill={h} /><Rect x={18} y={21} width={7} height={19} rx={1.5} fill={b} />
    <Rect x={28} y={14} width={7} height={26} rx={1.5} fill={h} /><Path d="M6 41 H42" stroke={b} strokeWidth={2} strokeLinecap="round" />
    <Path d="M8 22 L20 14 L28 16 L40 6 M34 6 H40 V12" stroke={b} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></G>) },
  // Sprout with check mark
  DailyHabits: { colors: ['#3B783C', '#B5E58A'], draw: ({ b, h }) => (<G>
    <Path d="M12 32 H32 L29 42 H15Z" fill="#C8834E" /><Path d="M22 32 V20" stroke={b} strokeWidth={2.4} />
    <Path d="M22 22 C20 14 13 12 8 13 C9 19 15 23 22 22Z" fill={h} /><Path d="M22 20 C24 12 31 9 36 10 C35 17 29 21 22 20Z" fill={b} />
    <Circle cx={36} cy={33} r={8} fill={b} /><Path d="M32.5 33 l2.5 2.5 l4.5 -5" stroke={W} strokeWidth={2.2} fill="none" strokeLinecap="round" /></G>) },
  // Target and arrow
  Challenges: { colors: ['#AD463B', '#FFAE8F'], draw: ({ b, h }) => (<G>
    <Circle cx={21} cy={27} r={16} fill={b} /><Circle cx={21} cy={27} r={11} fill={h} /><Circle cx={21} cy={27} r={6} fill={b} /><Circle cx={21} cy={27} r={2.4} fill={W} />
    <Path d="M22 26 L40 8" stroke="#5B3A29" strokeWidth={2.4} strokeLinecap="round" /><Path d="M37 6 L43 5 L42 11 L38 10Z" fill={h} /></G>) },
  // Numbered podium with star
  Leaderboard: { colors: ['#2A5D9C', '#9CCBFF'], draw: ({ b, h }) => (<G>
    <Rect x={17} y={20} width={14} height={21} rx={1.5} fill={b} /><Rect x={4} y={28} width={13} height={13} rx={1.5} fill={h} /><Rect x={31} y={31} width={13} height={10} rx={1.5} fill={h} />
    <Path d="M22.5 26 L24 24.5 V34" stroke={W} strokeWidth={2} strokeLinecap="round" />
    <Path d="M24 4 L26.4 9.2 L32 9.8 L27.8 13.6 L29 19 L24 16.2 L19 19 L20.2 13.6 L16 9.8 L21.6 9.2Z" fill="#F6C931" /></G>) },
  // Ribbon-wrapped gift
  Rewards: { colors: ['#9B601B', '#FFD980'], draw: ({ b, h }) => (<G>
    <Rect x={7} y={20} width={34} height={22} rx={3} fill={h} /><Rect x={5} y={15} width={38} height={8} rx={2} fill={b} />
    <Rect x={21} y={15} width={6} height={27} fill={b} />
    <Path d="M24 15 C18 4 9 8 14 15Z M24 15 C30 4 39 8 34 15Z" fill={b} /></G>) },
};

export const MORE_TILE_ART_IDS = Object.keys(MOTIFS);

/** Shortcut artwork for a More tile (decorative). */
export default function MoreTileArt({ id, size = 46 }: { id: string; size?: number }) {
  const { isDark } = useTheme();
  const m = MOTIFS[id];
  if (!m) return null;
  const [b, h] = m.colors;
  // Light: tinted highlight backplate. Dark: a lighter plate so dark bases stay visible.
  const plate = isDark ? '#F3ECDF' : h + '55';
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Rect x={0} y={0} width={48} height={48} rx={14} fill={plate} />
      <G transform="translate(2 2) scale(0.917)">{m.draw({ b, h })}</G>
    </Svg>
  );
}
