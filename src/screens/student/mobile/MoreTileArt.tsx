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
  // ── Teacher-only shortcuts ──────────────────────────────────────────────
  // People and roster
  TeacherStudents: { colors: ['#245C99', '#86C9FA'], draw: ({ b, h }) => (<G>
    <Rect x={22} y={10} width={22} height={30} rx={3} fill={W} stroke={b} strokeWidth={1.5} />
    <Path d="M27 18 H39 M27 24 H39 M27 30 H35" stroke={h} strokeWidth={2} strokeLinecap="round" />
    <Circle cx={13} cy={17} r={5} fill={b} /><Path d="M4 33 C5 25 21 25 22 33 V36 H4Z" fill={b} />
    <Circle cx={19} cy={23} r={4} fill={h} /><Path d="M12 39 C13 32 25 32 26 39Z" fill={h} /></G>) },
  // Document with upload arrow
  CurriculumUpload: { colors: ['#176E70', '#8DD6C9'], draw: ({ b, h }) => (<G>
    <Path d="M10 5 H29 L38 14 V43 H10Z" fill={W} stroke={b} strokeWidth={2} /><Path d="M29 5 V14 H38" fill={h} stroke={b} strokeWidth={2} />
    <Circle cx={24} cy={30} r={9} fill={b} /><Path d="M24 35 V25 M20 29 L24 25 L28 29" stroke={W} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></G>) },
  // Graduation cap and book
  ProfessionalDevelopment: { colors: ['#42579B', '#A9BDF7'], draw: ({ b, h }) => (<G>
    <Rect x={8} y={30} width={32} height={10} rx={2} fill={h} /><Rect x={10} y={32} width={28} height={2} fill={W} />
    <Path d="M4 17 L24 8 L44 17 L24 26Z" fill={b} /><Path d="M13 21 V27 Q24 33 35 27 V21 L24 26Z" fill={b} />
    <Path d="M40 18 V27" stroke={h} strokeWidth={2} /><Circle cx={40} cy={28} r={2} fill={h} /></G>) },
  // Paper plane with message
  SendAnnouncement: { colors: ['#226B9F', '#9AD7F4'], draw: ({ b, h }) => (<G>
    <Rect x={4} y={26} width={20} height={14} rx={3} fill={h} /><Path d="M8 31 H20 M8 35 H16" stroke={b} strokeWidth={1.8} strokeLinecap="round" />
    <Path d="M44 6 L14 19 L25 23 L44 6Z" fill={b} /><Path d="M44 6 L25 23 L28 36Z" fill={h} /><Path d="M25 23 L28 36 L31 27Z" fill={b} /></G>) },
  // Document with shield
  SchoolPolicies: { colors: ['#245C99', '#86C9FA'], draw: ({ b, h }) => (<G>
    <Rect x={7} y={5} width={26} height={34} rx={3} fill={W} stroke={b} strokeWidth={2} />
    <Path d="M12 13 H28 M12 19 H28 M12 25 H21" stroke={h} strokeWidth={2} strokeLinecap="round" />
    <Path d="M34 22 L43 25 V32 C43 38 38 41 34 43 C30 41 25 38 25 32 V25Z" fill={b} />
    <Path d="M30.5 32 l2.5 2.5 l4.5 -5" stroke={W} strokeWidth={2} fill="none" strokeLinecap="round" /></G>) },
  // Report sheet with chart
  StudentReport: { colors: ['#217878', '#8ADACD'], draw: ({ b, h }) => (<G>
    <Rect x={8} y={5} width={32} height={38} rx={3} fill={W} stroke={b} strokeWidth={2} />
    <Path d="M13 12 H35" stroke={b} strokeWidth={2.4} strokeLinecap="round" />
    <Rect x={14} y={27} width={5} height={10} rx={1} fill={h} /><Rect x={21.5} y={22} width={5} height={15} rx={1} fill={b} /><Rect x={29} y={18} width={5} height={19} rx={1} fill={h} /></G>) },
  // Folder with work samples
  Portfolio: { colors: ['#9B601B', '#FFD980'], draw: ({ b, h }) => (<G>
    <Path d="M5 15 H18 L21 19 H43 V40 H5Z" fill={b} />
    <G transform="rotate(-8 18 20)"><Rect x={10} y={9} width={14} height={18} rx={1.5} fill={W} /><Circle cx={17} cy={15} r={3} fill="#E0573A" /></G>
    <G transform="rotate(7 30 18)"><Rect x={23} y={8} width={14} height={18} rx={1.5} fill={W} /><Path d="M25 22 L29 16 L32 20 L35 17" stroke={b} strokeWidth={1.6} fill="none" /></G>
    <Path d="M5 22 H43 V40 H5Z" fill={h} /></G>) },
  // ── Parent shortcuts ────────────────────────────────────────────────────
  // Open book and bookmark
  ParentLearning: { colors: ['#245C99', '#86C9FA'], draw: ({ b, h }) => (<G>
    <Path d="M5 12 Q14 8 24 12 L24 40 Q14 36 5 40Z" fill={h} /><Path d="M24 12 Q34 8 43 12 L43 40 Q34 36 24 40Z" fill={b} />
    <Path d="M9 19 H20 M9 24 H20 M28 19 H39 M28 24 H36" stroke={W} strokeWidth={1.8} strokeLinecap="round" />
    <Path d="M33 8 V22 L36 19 L39 22 V8Z" fill="#E0573A" /></G>) },
  // Checklist and sprout
  DailyTasks: { colors: ['#3B783C', '#B5E58A'], draw: ({ b, h }) => (<G>
    <Rect x={6} y={6} width={26} height={34} rx={3} fill={W} stroke={b} strokeWidth={2} />
    {[14, 22, 30].map((y) => (<G key={y}><Path d={`M10 ${y} l2 2 l3.5 -4`} stroke={b} strokeWidth={2} fill="none" strokeLinecap="round" /><Path d={`M18 ${y} H28`} stroke={h} strokeWidth={2} strokeLinecap="round" /></G>))}
    <Path d="M32 42 H44 L42 36 H34Z" fill="#C8834E" /><Path d="M38 36 V28" stroke={b} strokeWidth={2} />
    <Path d="M38 30 C36 24 32 23 29 24 C30 28 34 30 38 30Z M38 29 C40 23 44 22 46 23 C45 27 42 29 38 29Z" fill={h} /></G>) },
  // Report, chart and sparkle
  AIProgressReport: { colors: ['#21659D', '#9CCBFF'], draw: ({ b, h }) => (<G>
    <Rect x={6} y={8} width={28} height={34} rx={3} fill={W} stroke={b} strokeWidth={2} />
    <Path d="M11 15 H29" stroke={b} strokeWidth={2.2} strokeLinecap="round" />
    <Rect x={11} y={28} width={4.5} height={9} rx={1} fill={h} /><Rect x={18} y={23} width={4.5} height={14} rx={1} fill={b} /><Rect x={25} y={20} width={4.5} height={17} rx={1} fill={h} />
    <Path d="M39 4 L41 10 L47 12 L41 14 L39 20 L37 14 L31 12 L37 10Z" fill="#F6C931" /></G>) },
  // Indigo shield with sliders
  ParentalControls: { colors: ['#42579B', '#A9BDF7'], draw: ({ b, h }) => (<G>
    <Path d="M24 4 L41 10 V22 C41 33 33 40 24 44 C15 40 7 33 7 22 V10Z" fill={b} />
    {[16, 24, 32].map((y, i) => (<G key={y}><Path d={`M14 ${y} H34`} stroke={h} strokeWidth={2.2} strokeLinecap="round" /><Circle cx={[20, 29, 23][i]} cy={y} r={3} fill={W} /></G>))}</G>) },
  // Wallet with receipt
  PlansBilling: { colors: ['#9B601B', '#FFD980'], draw: ({ b, h }) => (<G>
    <Path d="M14 4 H32 V22 L29 20 L26 22 L23 20 L20 22 L17 20 L14 22Z" fill={W} stroke={b} strokeWidth={1.5} />
    <Path d="M18 9 H28 M18 14 H25" stroke={h} strokeWidth={2} strokeLinecap="round" />
    <Rect x={5} y={17} width={38} height={25} rx={5} fill={b} /><Rect x={29} y={25} width={14} height={10} rx={3} fill={h} /><Circle cx={34} cy={30} r={2} fill={b} /></G>) },
  // ── School Administrator shortcuts ──────────────────────────────────────
  // Stacked school books with tabs
  GradesSections: { colors: ['#245C99', '#86C9FA'], draw: ({ b, h }) => (<G>
    <Rect x={6} y={30} width={34} height={9} rx={2} fill={b} /><Rect x={9} y={20} width={32} height={9} rx={2} fill={h} /><Rect x={7} y={10} width={30} height={9} rx={2} fill={b} />
    <Rect x={38} y={11} width={5} height={5} rx={1} fill="#F6C931" /><Rect x={41} y={22} width={5} height={5} rx={1} fill="#E0573A" /><Rect x={40} y={32} width={5} height={5} rx={1} fill="#7BC47F" />
    <Path d="M11 14.5 H30 M13 24.5 H33 M10 34.5 H32" stroke={W} strokeWidth={1.6} strokeLinecap="round" /></G>) },
  // Educator and classroom board
  Teachers: { colors: ['#42579B', '#A9BDF7'], draw: ({ b, h }) => (<G>
    <Rect x={16} y={6} width={28} height={20} rx={2} fill={b} /><Path d="M21 13 H33 M21 18 H38" stroke={h} strokeWidth={2} strokeLinecap="round" />
    <Circle cx={12} cy={20} r={6} fill={h} /><Path d="M2 42 C3 31 21 31 22 42Z" fill={b} /><Path d="M18 31 L26 24" stroke="#C8834E" strokeWidth={2} strokeLinecap="round" /></G>) },
  // Parent and guardian figures
  Parents: { colors: ['#A95620', '#FFC277'], draw: ({ b, h }) => (<G>
    <Circle cx={16} cy={13} r={6.5} fill={b} /><Path d="M4 42 C5 27 27 27 28 42Z" fill={b} />
    <Circle cx={33} cy={17} r={5.5} fill={h} /><Path d="M22 42 C23 30 43 30 44 42Z" fill={h} />
    <Path d="M24 26 C24 23 28 23 28 26 C28 23 32 23 32 26 C32 29 28 31 28 31 C28 31 24 29 24 26Z" fill="#E0573A" /></G>) },
  // Two overlapping chat bubbles
  Messages: { colors: ['#226B9F', '#9AD7F4'], draw: ({ b, h }) => (<G>
    <Path d="M4 8 H30 V28 H14 L7 34 V28 H4Z" fill={b} /><Path d="M9 15 H25 M9 21 H20" stroke={W} strokeWidth={2} strokeLinecap="round" />
    <Path d="M18 22 H44 V38 H41 V44 L34 38 H18Z" fill={h} /><Circle cx={26} cy={30} r={2} fill={b} /><Circle cx={31} cy={30} r={2} fill={b} /><Circle cx={36} cy={30} r={2} fill={b} /></G>) },
  // Import tray with history marker
  ImportHistory: { colors: ['#28704E', '#A1DFB2'], draw: ({ b, h }) => (<G>
    <Path d="M4 28 H14 L17 33 H31 L34 28 H44 V42 H4Z" fill={b} /><Path d="M24 6 V24 M18 18 L24 24 L30 18" stroke={b} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <Circle cx={38} cy={12} r={8} fill={h} /><Path d="M38 8 V12 L41 14" stroke={b} strokeWidth={2} fill="none" strokeLinecap="round" /></G>) },
  // Gear with school-building motif
  WorkspaceSettings: { colors: ['#2A5D9C', '#9CCBFF'], draw: ({ b, h }) => (<G>
    {[0, 45, 90, 135].map((a) => <Rect key={a} x={21} y={3} width={6} height={42} rx={2} fill={b} transform={`rotate(${a} 24 24)`} />)}
    <Circle cx={24} cy={24} r={15} fill={b} /><Circle cx={24} cy={24} r={11} fill={h} />
    <Path d="M16 24 L24 18 L32 24Z" fill={b} /><Rect x={18} y={24} width={12} height={8} fill={W} /><Rect x={22.5} y={27} width={3} height={5} fill={b} /></G>) },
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
