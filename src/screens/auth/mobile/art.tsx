/**
 * Phase 1 illustrations — original Aivorah artwork drawn with react-native-svg
 * (no third-party assets, so no licence or attribution is needed). Each piece is
 * a separate component in a soft watercolour style that matches the approved
 * boards. All art is decorative: wrap it in <Decorative> (authTheme) so screen
 * readers skip it. Colours are fixed (not themed): Phase 1 is Light only and
 * artwork keeps its own colours.
 */
import React from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

type ArtProps = { width?: number };
const h = (w: number, vw: number, vh: number) => Math.round((w * vh) / vw);

/** Three short orange "spark" strokes used beside objects on the boards. */
function Sparks({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G stroke="#D8572A" strokeWidth={2.2 * s} strokeLinecap="round">
      <Path d={`M${x} ${y + 8 * s} L${x + 6 * s} ${y + 4 * s}`} />
      <Path d={`M${x + 2 * s} ${y - 2 * s} L${x + 5 * s} ${y - 9 * s}`} />
      <Path d={`M${x + 9 * s} ${y + 12 * s} L${x + 15 * s} ${y + 11 * s}`} />
    </G>
  );
}

function Leaves({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  const k = flip ? -1 : 1;
  return (
    <G transform={`translate(${x} ${y}) scale(${k * s} ${s})`}>
      <Path d="M0 0 C2 -18 6 -34 14 -46" stroke="#7E8F55" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Path d="M3 -14 C-8 -18 -12 -26 -10 -32 C-2 -28 2 -22 3 -14Z" fill="#A4AB75" />
      <Path d="M6 -26 C16 -30 20 -38 18 -44 C10 -40 6 -34 6 -26Z" fill="#8E9A5E" />
      <Path d="M9 -36 C0 -42 -2 -50 0 -55 C7 -50 10 -44 9 -36Z" fill="#B7BD8A" />
    </G>
  );
}

// ── Launch: school courtyard (background and foreground layers) ─────────────
export function CourtyardBackLayer({ width = 360 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 360, 300)} viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice">
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F7F3E9" />
          <Stop offset="1" stopColor="#F3E6CC" />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={360} height={300} fill="url(#sky)" />
      <Ellipse cx={70} cy={70} rx={50} ry={16} fill="#FFFFFF" opacity={0.7} />
      <Ellipse cx={270} cy={52} rx={58} ry={18} fill="#FFFFFF" opacity={0.6} />
      <Path d="M0 210 C60 170 120 190 180 175 C240 160 300 185 360 170 L360 300 L0 300Z" fill="#C9D3A2" opacity={0.75} />
      <Path d="M0 232 C70 205 150 222 220 210 C280 200 330 214 360 206 L360 300 L0 300Z" fill="#B4C285" opacity={0.8} />
      {[30, 70, 300, 335].map((x, i) => (
        <G key={x} opacity={0.85}>
          <Rect x={x - 2} y={180 + (i % 2) * 8} width={4} height={34} fill="#8C7656" />
          <Circle cx={x} cy={172 + (i % 2) * 8} r={20} fill="#9DB16C" />
          <Circle cx={x - 10} cy={182 + (i % 2) * 8} r={13} fill="#AFC07F" />
        </G>
      ))}
    </Svg>
  );
}

export function CourtyardFrontLayer({ width = 360 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 360, 200)} viewBox="0 0 360 200" preserveAspectRatio="xMidYMax slice">
      {/* school building */}
      <G>
        <Rect x={95} y={70} width={170} height={78} fill="#F2D3AC" />
        <Path d="M85 72 L180 34 L275 72Z" fill="#D9824A" />
        <Rect x={150} y={52} width={60} height={96} fill="#F6DEBB" />
        <Path d="M146 56 L180 36 L214 56Z" fill="#C8693A" />
        <Circle cx={180} cy={42} r={9} fill="#E0904F" />
        <Path d="M180 33 L180 14" stroke="#7A5638" strokeWidth={2} />
        <Path d="M180 14 L194 18 L180 23Z" fill="#D8572A" />
        {[108, 128, 228, 248].map((x) => <Path key={x} d={`M${x} 140 L${x} 108 A8 8 0 0 1 ${x + 14} 108 L${x + 14} 140Z`} fill="#C8693A" opacity={0.85} />)}
        {[160, 180].map((x) => <Path key={x} d={`M${x} 148 L${x} 110 A10 10 0 0 1 ${x + 20} 110 L${x + 20} 148Z`} fill="#B5562E" />)}
        <Rect x={90} y={146} width={180} height={6} fill="#E8C9A0" />
      </G>
      {/* path and foreground shrubs */}
      <Path d="M150 200 C160 175 170 160 180 152 C190 160 200 175 210 200Z" fill="#EBDDC0" />
      <Path d="M0 170 C30 150 60 160 80 150 C100 162 120 158 140 170 L140 200 L0 200Z" fill="#8FA65E" />
      <Path d="M220 170 C245 156 275 162 300 150 C325 160 345 152 360 160 L360 200 L220 200Z" fill="#8FA65E" />
      <G opacity={0.95}>
        <Circle cx={30} cy={170} r={24} fill="#7E9A52" />
        <Circle cx={62} cy={178} r={18} fill="#97AE68" />
        <Circle cx={330} cy={168} r={26} fill="#7E9A52" />
        <Circle cx={298} cy={180} r={17} fill="#97AE68" />
        <Circle cx={112} cy={186} r={14} fill="#A6B979" />
        <Circle cx={250} cy={186} r={14} fill="#A6B979" />
      </G>
    </Svg>
  );
}

/** Pencil that draws a short line under the wordmark (launch storyboard). */
export function PencilMark({ width = 44 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 44, 12)} viewBox="0 0 44 12">
      <Path d="M2 8 L34 2 L40 4 L34 8 L4 11Z" fill="#E8A13A" />
      <Path d="M34 2 L40 4 L34 8Z" fill="#F2D3AC" />
      <Path d="M38.5 3.6 L41.5 4.4 L38.6 5.4Z" fill="#192129" />
      <Path d="M2 8 L6 7.2 L6.6 10.6 L4 11Z" fill="#D98BA0" />
    </Svg>
  );
}

// ── Welcome carousel ─────────────────────────────────────────────────────────
export function BooksStackArt({ width = 200 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 200, 140)} viewBox="0 0 200 140">
      <Leaves x={34} y={118} s={1.3} />
      <Rect x={50} y={98} width={120} height={26} rx={5} fill="#8E9A5E" />
      <Rect x={56} y={103} width={110} height={4} fill="#F7F3E9" opacity={0.9} />
      <Rect x={60} y={72} width={112} height={26} rx={5} fill="#88A8BC" />
      <Rect x={64} y={77} width={104} height={4} fill="#F7F3E9" opacity={0.9} />
      <Rect x={52} y={46} width={112} height={26} rx={5} fill="#D8693A" />
      <Rect x={56} y={51} width={104} height={4} fill="#F7F3E9" opacity={0.9} />
      <Rect x={70} y={56} width={30} height={3} fill="#F2D3AC" />
      <Rect x={80} y={82} width={30} height={3} fill="#E5EEF3" />
      <Rect x={74} y={108} width={30} height={3} fill="#E3E6CF" />
    </Svg>
  );
}

export function ChalkboardArt({ width = 200 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 200, 140)} viewBox="0 0 200 140">
      <Sparks x={30} y={20} s={1.2} />
      <Rect x={36} y={30} width={130} height={86} rx={4} fill="#B97A45" />
      <Rect x={42} y={36} width={118} height={74} rx={2} fill="#3F6150" />
      <Path d="M101 92 C88 86 82 72 86 58 C96 62 101 74 101 92Z" fill="none" stroke="#EAF0E6" strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M101 92 C114 86 120 72 116 58 C106 62 101 74 101 92Z" fill="none" stroke="#EAF0E6" strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M101 92 L101 100" stroke="#EAF0E6" strokeWidth={2.4} strokeLinecap="round" />
      <Rect x={30} y={116} width={142} height={7} rx={3} fill="#9C6337" />
      <Rect x={122} y={110} width={22} height={6} rx={2} fill="#F7F3E9" />
    </Svg>
  );
}

export function WorkbookArt({ width = 200 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 200, 140)} viewBox="0 0 200 140">
      <Sparks x={26} y={16} s={1.1} />
      <Path d="M30 40 L100 34 L100 118 L32 122Z" fill="#FFF8EA" stroke="#D8CFC0" strokeWidth={1.5} />
      <Path d="M100 34 L170 40 L168 122 L100 118Z" fill="#FFFCF6" stroke="#D8CFC0" strokeWidth={1.5} />
      <Path d="M28 122 L100 120 L172 122 L172 126 L100 124 L28 126Z" fill="#88A8BC" />
      {[52, 64, 76, 88, 100].map((y) => <Path key={y} d={`M40 ${y} L92 ${y - 2}`} stroke="#D8CFC0" strokeWidth={1.4} />)}
      {[54, 70, 86].map((y) => (
        <G key={y}>
          <Rect x={110} y={y - 6} width={9} height={9} rx={1.5} fill="none" stroke="#7E8F55" strokeWidth={1.4} />
          <Path d={`M112 ${y - 2} L114.5 ${y + 1} L119 ${y - 5}`} stroke="#4E7A3E" strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <Path d={`M124 ${y - 1} L158 ${y - 1}`} stroke="#D8CFC0" strokeWidth={1.4} />
        </G>
      ))}
      {[{ x: 46, hh: 10 }, { x: 56, hh: 18 }, { x: 66, hh: 26 }].map((b) => <Rect key={b.x} x={b.x} y={110 - b.hh} width={7} height={b.hh} fill="#A4AB75" />)}
      <G transform="rotate(-38 150 70)">
        <Rect x={142} y={20} width={10} height={64} rx={2} fill="#E8A13A" />
        <Path d="M142 84 L147 96 L152 84Z" fill="#F2D3AC" />
        <Path d="M145.6 92 L147 96 L148.4 92Z" fill="#192129" />
      </G>
    </Svg>
  );
}

// ── Sign in / Sign up ────────────────────────────────────────────────────────
export function NotebookPencilArt({ width = 150 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 150, 110)} viewBox="0 0 150 110">
      <Ellipse cx={70} cy={60} rx={56} ry={40} fill="#F2D3AC" opacity={0.45} />
      <G transform="rotate(-10 70 56)">
        <Rect x={36} y={14} width={70} height={86} rx={4} fill="#FFFCF6" stroke="#D8CFC0" strokeWidth={1.5} />
        {[30, 42, 54, 66, 78].map((y) => <Path key={y} d={`M46 ${y} L98 ${y}`} stroke="#B9CAD6" strokeWidth={1.2} />)}
        <Path d="M52 18 L52 96" stroke="#E8A0A0" strokeWidth={1.2} />
        {[22, 34, 46, 58, 70, 82].map((y) => <Circle key={y} cx={36} cy={y} r={3.2} fill="none" stroke="#505963" strokeWidth={1.6} />)}
      </G>
      <G transform="rotate(38 110 50)">
        <Rect x={104} y={4} width={10} height={64} rx={2} fill="#E8A13A" />
        <Rect x={104} y={4} width={10} height={8} fill="#D98BA0" />
        <Path d="M104 68 L109 80 L114 68Z" fill="#F2D3AC" />
        <Path d="M107.6 76 L109 80 L110.4 76Z" fill="#192129" />
      </G>
    </Svg>
  );
}

const FOLDER_COLORS = { orange: ['#D8693A', '#E98A55'], blue: ['#4F86B0', '#6E9FC4'], green: ['#7E9A52', '#9AB46C'] } as const;
type FolderColor = keyof typeof FOLDER_COLORS;
type FolderGlyph = 'book' | 'flask' | 'sprout' | 'family' | 'setsquare';

function Glyph({ kind }: { kind: FolderGlyph }) {
  const s = { stroke: '#FFFCF6', strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (kind) {
    case 'book': return <G {...s}><Path d="M-12 -6 C-6 -9 -2 -8 0 -5 C2 -8 6 -9 12 -6 L12 8 C6 5 2 6 0 9 C-2 6 -6 5 -12 8Z" /><Path d="M0 -5 L0 9" /></G>;
    case 'flask': return <G {...s}><Path d="M-4 -10 L4 -10 M-2 -10 L-2 -2 L-9 9 L9 9 L2 -2 L2 -10" /><Path d="M-6 4 L6 4" /></G>;
    case 'sprout': return <G {...s}><Path d="M0 10 L0 -2" /><Path d="M0 0 C-2 -8 -8 -10 -12 -9 C-11 -3 -6 0 0 0Z" /><Path d="M0 -2 C2 -9 8 -11 12 -10 C11 -4 6 -2 0 -2Z" /></G>;
    case 'family': return <G {...s}><Circle cx={-7} cy={-5} r={3.5} /><Circle cx={7} cy={-5} r={3.5} /><Circle cx={0} cy={0} r={2.6} /><Path d="M-13 9 C-12 3 -2 3 -1 9 M1 9 C2 3 12 3 13 9" /></G>;
    case 'setsquare': return <G {...s}><Path d="M-10 9 L-10 -10 L10 9Z" /><Path d="M-5 5 L-5 -2 L2 5Z" /></G>;
  }
}

function Folder({ x, y, color, glyph, rot }: { x: number; y: number; color: FolderColor; glyph: FolderGlyph; rot: number }) {
  const [base, hi] = FOLDER_COLORS[color];
  return (
    <G transform={`translate(${x} ${y}) rotate(${rot})`}>
      <Path d="M-26 -22 L-8 -22 L-3 -16 L26 -16 L26 24 L-26 24Z" fill={base} />
      <Rect x={-26} y={-12} width={52} height={36} rx={3} fill={hi} />
      <G transform="translate(0 6)"><Glyph kind={glyph} /></G>
    </G>
  );
}

/** Subject folders with a distinct treatment per sign-up role. */
export function SubjectFoldersArt({ role, width = 180 }: ArtProps & { role: 'student' | 'teacher' | 'parent' }) {
  const sets: Record<string, [FolderColor, FolderGlyph][]> = {
    student: [['orange', 'book'], ['blue', 'flask'], ['green', 'sprout']],
    teacher: [['blue', 'book'], ['green', 'sprout'], ['orange', 'setsquare']],
    parent: [['orange', 'family'], ['blue', 'book'], ['green', 'sprout']],
  };
  const f = sets[role];
  return (
    <Svg width={width} height={h(width, 180, 80)} viewBox="0 0 180 80">
      <Folder x={40} y={42} color={f[0][0]} glyph={f[0][1]} rot={-8} />
      <Folder x={90} y={38} color={f[1][0]} glyph={f[1][1]} rot={0} />
      <Folder x={140} y={42} color={f[2][0]} glyph={f[2][1]} rot={8} />
    </Svg>
  );
}

// ── Verification and recovery ────────────────────────────────────────────────
export function EnvelopeLetterArt({ width = 150 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 150, 104)} viewBox="0 0 150 104">
      <Sparks x={112} y={14} s={1} />
      <Path d="M22 46 L75 14 L128 46 L128 96 L22 96Z" fill="#E9B872" />
      <G transform="rotate(-6 75 44)">
        <Rect x={40} y={16} width={70} height={56} rx={3} fill="#FFFCF6" stroke="#D8CFC0" />
        {[30, 40, 50].map((y) => <Path key={y} d={`M50 ${y} L100 ${y}`} stroke="#9FB3C2" strokeWidth={1.6} strokeLinecap="round" />)}
      </G>
      <Path d="M22 46 L75 78 L128 46 L128 96 L22 96Z" fill="#F2C98A" />
      <Path d="M22 96 L66 66 M128 96 L84 66" stroke="#D9A35E" strokeWidth={1.4} />
    </Svg>
  );
}

export function PadlockBookmarkArt({ width = 150 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 150, 104)} viewBox="0 0 150 104">
      <Sparks x={18} y={22} s={1} />
      <Path d="M46 44 L46 32 A18 18 0 0 1 82 32 L82 44" fill="none" stroke="#8C7656" strokeWidth={7} />
      <Rect x={34} y={42} width={60} height={50} rx={8} fill="#E8A13A" />
      <Rect x={38} y={46} width={52} height={10} rx={4} fill="#F2C06A" opacity={0.8} />
      <Circle cx={64} cy={64} r={6} fill="#7A5638" />
      <Rect x={61.5} y={66} width={5} height={12} rx={2} fill="#7A5638" />
      <G transform="rotate(12 116 54)">
        <Path d="M102 18 L130 18 L130 96 L116 84 L102 96Z" fill="#E8744A" />
        <Path d="M106 26 L126 26" stroke="#F7C2A8" strokeWidth={1.4} />
      </G>
    </Svg>
  );
}

export function KeyArt({ width = 150 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 150, 70)} viewBox="0 0 150 70">
      <Sparks x={120} y={8} s={1} />
      <G transform="rotate(-10 75 38)">
        <Circle cx={108} cy={34} r={18} fill="#E0A53E" />
        <Circle cx={108} cy={34} r={8} fill="#F7F3E9" />
        <Rect x={22} y={30} width={72} height={9} rx={3} fill="#E0A53E" />
        <Rect x={30} y={38} width={7} height={13} rx={1.5} fill="#E0A53E" />
        <Rect x={44} y={38} width={7} height={9} rx={1.5} fill="#E0A53E" />
        <Rect x={24} y={31} width={66} height={3} rx={1.5} fill="#F4CE7A" />
      </G>
    </Svg>
  );
}

// ── Profile setup ────────────────────────────────────────────────────────────
export function RulerSetSquareArt({ width = 96 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 96, 70)} viewBox="0 0 96 70">
      <Sparks x={74} y={6} s={0.8} />
      <G transform="rotate(-24 44 34)">
        <Rect x={6} y={26} width={76} height={16} rx={2} fill="#E8B25A" />
        {[12, 20, 28, 36, 44, 52, 60, 68, 76].map((x, i) => <Path key={x} d={`M${x} 26 L${x} ${i % 2 ? 32 : 35}`} stroke="#8C6A3A" strokeWidth={1.2} />)}
      </G>
      <Path d="M54 64 L88 64 L88 26Z" fill="#88A8BC" opacity={0.9} />
      <Path d="M66 58 L82 58 L82 42Z" fill="#F7F3E9" />
    </Svg>
  );
}

export function GlobeArt({ width = 80 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 80, 90)} viewBox="0 0 80 90">
      <Path d="M18 16 A30 30 0 0 0 66 62" fill="none" stroke="#B5562E" strokeWidth={3} />
      <Circle cx={40} cy={40} r={24} fill="#6E9FC4" />
      <Path d="M28 26 C34 22 40 28 36 34 C32 40 40 44 36 52 C30 50 24 44 24 36Z" fill="#9AB46C" />
      <Path d="M46 22 C54 24 60 32 58 40 C52 38 48 32 46 22Z M48 50 C54 48 58 52 56 58 C50 60 46 56 48 50Z" fill="#9AB46C" />
      <Rect x={37} y={66} width={6} height={12} fill="#B5562E" />
      <Ellipse cx={40} cy={82} rx={16} ry={5} fill="#D9824A" />
    </Svg>
  );
}

export function HomeDeskArt({ width = 110 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 110, 76)} viewBox="0 0 110 76">
      <Rect x={10} y={40} width={90} height={8} rx={2} fill="#C8834E" />
      <Rect x={16} y={48} width={6} height={26} fill="#A9693C" />
      <Rect x={88} y={48} width={6} height={26} fill="#A9693C" />
      <Rect x={20} y={28} width={30} height={6} rx={1} fill="#88A8BC" />
      <Rect x={22} y={22} width={26} height={6} rx={1} fill="#D8693A" />
      <Rect x={24} y={34} width={30} height={6} rx={1} fill="#A4AB75" />
      <Rect x={58} y={26} width={10} height={14} rx={2} fill="#E8A13A" />
      <Path d="M60 26 L58 12 M63 26 L64 10 M66 26 L69 14" stroke="#505963" strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M80 40 L76 30 L90 30 L86 40Z" fill="#C8693A" />
      <Path d="M83 30 C80 20 86 14 84 6 M83 30 C88 22 94 20 96 16" stroke="#7E9A52" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Circle cx={84} cy={10} r={4} fill="#9AB46C" /><Circle cx={95} cy={17} r={4} fill="#9AB46C" />
    </Svg>
  );
}

// ── FAQs and Help ────────────────────────────────────────────────────────────
export function IndexCardsArt({ width = 140 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 140, 96)} viewBox="0 0 140 96">
      <Sparks x={110} y={10} s={1} />
      <G transform="rotate(14 74 56)"><Rect x={34} y={26} width={84} height={54} rx={5} fill="#E8A0A0" /></G>
      <G transform="rotate(8 74 56)"><Rect x={32} y={24} width={84} height={54} rx={5} fill="#A9C8DA" /></G>
      <G transform="rotate(-6 70 52)">
        <Rect x={28} y={22} width={84} height={54} rx={5} fill="#FFF3DA" stroke="#E2C99B" />
        <Path d="M34 36 L106 36" stroke="#E8A0A0" strokeWidth={1.2} />
        {[48, 58, 68].map((y) => <Path key={y} d={`M36 ${y} L102 ${y}`} stroke="#C9D7E2" strokeWidth={1.2} />)}
      </G>
      <Circle cx={30} cy={26} r={8} fill="none" stroke="#C8934E" strokeWidth={3} />
    </Svg>
  );
}

export function HandbookArt({ width = 160 }: ArtProps) {
  return (
    <Svg width={width} height={h(width, 160, 100)} viewBox="0 0 160 100">
      <Sparks x={130} y={8} s={1} />
      <Path d="M14 30 L80 22 L146 30 L146 88 L80 82 L14 88Z" fill="#D8693A" />
      <Path d="M20 26 C40 20 64 20 80 26 L80 80 C64 74 40 74 20 80Z" fill="#FFF8EA" stroke="#E2C99B" />
      <Path d="M80 26 C96 20 120 20 140 26 L140 80 C120 74 96 74 80 80Z" fill="#FFFCF6" stroke="#E2C99B" />
      {[36, 46, 56, 66].map((y) => (
        <G key={y}>
          <Path d={`M30 ${y} C44 ${y - 3} 60 ${y - 3} 72 ${y}`} stroke="#C9D7E2" strokeWidth={1.3} fill="none" />
          <Path d={`M88 ${y} C100 ${y - 3} 116 ${y - 3} 130 ${y}`} stroke="#C9D7E2" strokeWidth={1.3} fill="none" />
        </G>
      ))}
      <Path d="M112 80 L112 98 L118 92 L124 98 L124 80Z" fill="#E8744A" />
    </Svg>
  );
}
