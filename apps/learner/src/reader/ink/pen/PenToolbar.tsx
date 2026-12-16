import { font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { inkColour } from '../paint';
import { PenGlyph, type GlyphKind } from './PenGlyph';
import { PEN_COLOURS, penHint, type PenAct, type PenColour, type PenMode, type PenTool } from './mode';

interface Props {
  mode: PenMode;
  act: (a: PenAct) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  /** A phone's bar (PenPhone): docked under the note in two rows, saying how it works. Else one row over the column (PenTablet). */
  compact: boolean;
}

const TOOLS: readonly { tool: PenTool; label: string }[] = [
  { tool: 'pen', label: 'Pen' },
  { tool: 'highlighter', label: 'Highlighter' },
  { tool: 'eraser', label: 'Eraser' },
  { tool: 'lasso', label: 'Lasso' },
];
const COLOUR_NAMES: Record<PenColour, string> = { ink: 'Ink', red: 'Red', blue: 'Blue' };

/**
 * The pen's bar (boards PenTablet, PenPortrait, PenPhone, PenStates): pen, highlighter, eraser and lasso; the pen's three
 * colours; Undo and Redo; Done. On a tablet one row over the top of the column; on a phone docked under the note,
 * with how it works ("A pen writes, a finger scrolls"). The pen's side button and eraser end never reach the app, so
 * every tool is here. The lasso (R1-169) circles ink or marks to act on (boards PenLasso*).
 */
export function PenToolbar({ mode, act, canUndo, canRedo, onUndo, onRedo, compact }: Props) {
  const t = useReaderTheme();
  // The tools are one choice of four: a screen reader hears "Pen, selected, 1 of 4" (L7).
  const toolMap = TOOLS.map(({ tool, label }) => {
    const on = mode.tool === tool;
    return (
      <Pressable key={tool} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: on }} onPress={() => act({ kind: 'tool', tool })} style={({ pressed }) => [styles.tool, on ? { backgroundColor: t.onFloat } : pressed ? { backgroundColor: t.floatPressed } : null]}>
        <PenGlyph kind={tool} colour={on ? t.float : t.onFloat} />
      </Pressable>
    );
  });
  const tools = (
    <View accessibilityRole="radiogroup" accessibilityLabel="Tool" style={styles.group}>
      {toolMap}
    </View>
  );
  const colours = PEN_COLOURS.map((c) => {
    // The pen's colour keeps its ring with the highlighter or the eraser in hand (PenStates, L6).
    const on = mode.colour === c;
    return (
      <Pressable key={c} accessibilityRole="button" accessibilityLabel={COLOUR_NAMES[c]} accessibilityState={{ selected: on }} onPress={() => act({ kind: 'colour', colour: c })} style={styles.swatchHit}>
        <View style={[styles.ring, { borderColor: on ? t.onFloat : 'transparent' }]}>
          <View style={[styles.swatch, { backgroundColor: inkColour(t, c), borderColor: t.onFloat }]} />
        </View>
      </Pressable>
    );
  });
  const step = (kind: Extract<GlyphKind, 'undo' | 'redo'>, can: boolean, onPress: () => void) => (
    <Pressable key={kind} accessibilityRole="button" accessibilityLabel={kind === 'undo' ? 'Undo' : 'Redo'} accessibilityState={{ disabled: !can }} disabled={!can} onPress={onPress} style={({ pressed }) => [styles.tool, pressed && { backgroundColor: t.floatPressed }, !can && styles.off]}>
      <PenGlyph kind={kind} colour={t.onFloat} />
    </Pressable>
  );
  const rule = <View style={[styles.rule, { backgroundColor: t.floatLit }]} />;
  const done = (
    <Pressable accessibilityRole="button" accessibilityHint="Puts the pen away" onPress={() => act({ kind: 'done' })} style={({ pressed }) => [styles.done, { backgroundColor: t.onFloat }, pressed && styles.pressed]}>
      <Text style={[styles.doneText, { color: t.float }]}>Done</Text>
    </Pressable>
  );
  const bar = { backgroundColor: t.float, shadowColor: t.floatShadow };
  if (compact)
    return (
      <View accessibilityRole="toolbar" accessibilityLabel="Pen tools" style={[styles.compact, bar]}>
        <View style={styles.row}>
          {tools}
          <View style={styles.grow} />
          {rule}
          {step('undo', canUndo, onUndo)}
          {step('redo', canRedo, onRedo)}
        </View>
        <View style={styles.row}>
          {colours}
          <Text style={[styles.hint, { color: t.onFloat }]}>{penHint(mode)}</Text>
          {done}
        </View>
      </View>
    );
  return (
    <View accessibilityRole="toolbar" accessibilityLabel="Pen tools" accessibilityHint={penHint(mode)} style={[styles.wide, bar]}>
      {tools}
      {rule}
      {colours}
      {rule}
      {step('undo', canUndo, onUndo)}
      {step('redo', canRedo, onRedo)}
      <View style={styles.grow} />
      {done}
    </View>
  );
}

const SWATCH = space.xxl;
const styles = StyleSheet.create({
  wide: { flexDirection: 'row', alignItems: 'center', gap: 2, padding: 6, borderRadius: radius.lg, shadowOpacity: 1, shadowRadius: 20, shadowOffset: { width: 0, height: 6 }, elevation: 10 },
  compact: { paddingHorizontal: space.md, paddingTop: space.sm, paddingBottom: 10, gap: space.xs, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  group: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  grow: { flex: 1 },
  tool: { width: touchTarget, height: touchTarget, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  swatchHit: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  ring: { width: SWATCH + 10, height: SWATCH + 10, borderRadius: radius.pill, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: SWATCH, height: SWATCH, borderRadius: radius.pill, borderWidth: 3 },
  rule: { width: 1, height: space.xxl, marginHorizontal: 6 },
  hint: { flex: 1, opacity: 0.75, marginLeft: space.sm, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  done: { minHeight: touchTarget, paddingHorizontal: 18, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  doneText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  off: { opacity: 0.4 },
  pressed: { opacity: 0.8 },
});
