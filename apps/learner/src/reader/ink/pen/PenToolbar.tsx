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
  /** A phone's bar (PenPhone): docked under the note in two rows, saying how it works. Else a tablet's: one row in the reader's own bar (ReaderSidePen). */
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
 * The pen's bar (boards ReaderSidePen, PenPhone, PenStates; ADR-0035 §5): pen, highlighter, eraser and lasso; the pen's
 * three colours; Undo and Redo; Done. On a tablet they stand in the reader's own bar, on the page, in the place of its
 * buttons, so nothing floats over the note; on a phone they are docked under it,
 * with how it works ("A pen writes, a finger scrolls"). The pen's side button and eraser end never reach the app, so
 * every tool is here. The lasso (R1-169) circles ink or marks to act on (boards PenLasso*).
 */
export function PenToolbar({ mode, act, canUndo, canRedo, onUndo, onRedo, compact }: Props) {
  const t = useReaderTheme();
  // On the page (a tablet's bar) or on the phone's dark dock.
  const c = compact ? { on: t.onFloat, onGlyph: t.float, glyph: t.onFloat, pressed: t.floatPressed, rule: t.floatLit } : { on: t.tealTint, onGlyph: t.tealText, glyph: t.ink, pressed: t.panel, rule: t.border };
  const shape = compact ? null : styles.round;
  // The tools are one choice of four: a screen reader hears "Pen, selected, 1 of 4" (L7).
  const toolMap = TOOLS.map(({ tool, label }) => {
    const on = mode.tool === tool;
    return (
      <Pressable key={tool} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: on }} onPress={() => act({ kind: 'tool', tool })} style={({ pressed }) => [styles.tool, shape, on ? { backgroundColor: c.on } : pressed ? { backgroundColor: c.pressed } : null]}>
        <PenGlyph kind={tool} colour={on ? c.onGlyph : c.glyph} />
      </Pressable>
    );
  });
  const tools = (
    <View accessibilityRole="radiogroup" accessibilityLabel="Tool" style={styles.group}>
      {toolMap}
    </View>
  );
  const colours = PEN_COLOURS.map((ink) => {
    // The pen's colour keeps its ring with the highlighter or the eraser in hand (PenStates, L6).
    const on = mode.colour === ink;
    return (
      <Pressable key={ink} accessibilityRole="button" accessibilityLabel={COLOUR_NAMES[ink]} accessibilityState={{ selected: on }} onPress={() => act({ kind: 'colour', colour: ink })} style={[styles.swatchHit, compact || !on ? null : [styles.round, { backgroundColor: c.on }]]}>
        {compact ? (
          <View style={[styles.ring, { borderColor: on ? t.onFloat : 'transparent' }]}>
            <View style={[styles.swatch, { backgroundColor: inkColour(t, ink), borderColor: t.onFloat }]} />
          </View>
        ) : (
          <View style={[styles.dot, { backgroundColor: inkColour(t, ink) }]} />
        )}
      </Pressable>
    );
  });
  const step = (kind: Extract<GlyphKind, 'undo' | 'redo'>, can: boolean, onPress: () => void) => (
    <Pressable key={kind} accessibilityRole="button" accessibilityLabel={kind === 'undo' ? 'Undo' : 'Redo'} accessibilityState={{ disabled: !can }} disabled={!can} onPress={onPress} style={({ pressed }) => [styles.tool, shape, pressed && { backgroundColor: c.pressed }, !can && styles.off]}>
      <PenGlyph kind={kind} colour={c.glyph} />
    </Pressable>
  );
  const rule = <View style={[styles.rule, { backgroundColor: c.rule }]} />;
  const done = (
    <Pressable accessibilityRole="button" accessibilityHint="Puts the pen away" onPress={() => act({ kind: 'done' })} style={({ pressed }) => [compact ? [styles.done, { backgroundColor: t.onFloat }] : styles.donePlain, pressed && styles.pressed]}>
      <Text style={[styles.doneText, compact ? { color: t.float } : [styles.donePlainText, { color: t.tealText }]]}>Done</Text>
    </Pressable>
  );
  if (compact)
    return (
      <View accessibilityRole="toolbar" accessibilityLabel="Pen tools" style={[styles.compact, { backgroundColor: t.float }]}>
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
    <View accessibilityRole="toolbar" accessibilityLabel="Pen tools" accessibilityHint={penHint(mode)} style={styles.wide}>
      {tools}
      {rule}
      {colours}
      {rule}
      {step('undo', canUndo, onUndo)}
      {step('redo', canRedo, onRedo)}
      {done}
    </View>
  );
}

const SWATCH = space.xxl;
const styles = StyleSheet.create({
  wide: { flexDirection: 'row', alignItems: 'center' },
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
  round: { borderRadius: radius.pill },
  dot: { width: 20, height: 20, borderRadius: radius.pill },
  donePlain: { minHeight: touchTarget, marginLeft: space.sm, paddingHorizontal: space.sm, justifyContent: 'center' },
  donePlainText: { fontSize: type.body.size, lineHeight: type.body.line },
  off: { opacity: 0.4 },
  pressed: { opacity: 0.8 },
});
