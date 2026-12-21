import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useReducedMotion } from '@skillrx/ui';
import { memo, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { KeptTab } from '../rx/KeptTab';
import { useReaderTheme } from '../theme';
import { InkRowPreview } from './InkRowPreview';
import { bodyLine, LIT_FADE, spokenRow, type MarkRow } from './markRows';

const WEB = Platform.OS === 'web';
type Focusable = { focus?: () => void; matches?: (selector: string) => boolean } | null;

interface Props {
  row: MarkRow;
  /** The tab in the note opened My marks at this row, it is a note just sent, or its Remove was undone: it lights teal and fades. `keys`: the keyboard is put on it (the web). */
  lit?: { keys: boolean } | null;
  /** Opens the row's place in the note (the same function for every row, so a row redraws only when it changes: review M4). */
  onOpen: (row: MarkRow) => void;
  /** `byKeys`: pressed from the keyboard (the web). */
  onRemove: (row: MarkRow, byKeys: boolean) => void;
  /** The row is near the list's view: an ink row paints its ink and loads its picture (R1-178). */
  near?: boolean;
}

/**
 * One row of My marks (boards PenMarksPhone and KeepLook, rules 10 to 12): where the mark came from and its section,
 * then the mark itself. Words stand on the highlight's yellow; a whole thing is named by what it is, after the yellow
 * tab it wears in the note, with Rx's line for it under the name. A highlight the note no longer has is a dashed row
 * that says so; a typed note is "Your note · <section>" over her words (R1-158); her ink is "Your ink · <section>" over
 * a crop of the page, the words with her ink on them, read out by those words (R1-170, R1-178), with no Remove. The row opens its place in the note, unless the place is gone; "Remove" is its own control, apart from
 * the row's. Memoized: the list redraws as rows come near its view, and only the rows whose props changed draw again.
 */
export const MarkRowView = memo(function MarkRowView({ row, lit, onOpen, onRemove, near = true }: Props) {
  const t = useReaderTheme();
  const { body } = row;
  // A typed note is her words in the ink colour (the last branch below); one from an earlier version is dashed, as a changed mark.
  const gone = body.kind === 'note' ? !body.fits : body.kind === 'ink' ? body.changed : body.kind !== 'words' && body.kind !== 'thing';
  // Her ink is taken away on the note, with the eraser or the lasso, not here (R1-170): its row has no Remove.
  const removable = body.kind !== 'ink';
  // An ink row is read out by the words her ink is on, once they are laid out (R1-178); until then by its heading.
  const [said, setSaid] = useState<string | null>(null);
  const ink = body.kind === 'ink';
  useEffect(() => {
    if (!ink) setSaid(null);
  }, [ink]);
  const spoken = (ink ? said : null) ?? spokenRow(row);
  const openRef = useRef<ComponentRef<typeof View>>(null);
  const removeRef = useRef<ComponentRef<typeof View>>(null);
  const keys = !!lit?.keys;
  // A lit row wears teal (tealLine edge over tealTint) and fades back to a plain row; amber is only for traps and misses
  // (design pass T1). The light sits behind the row's words, so nothing moves while it fades.
  // With reduced motion the light holds, then goes at once, with no fade (as LitBlock; review M5).
  const glow = useRef(new Animated.Value(0)).current;
  const still = useReducedMotion();
  const on = !!lit;
  useEffect(() => {
    glow.setValue(on ? 1 : 0);
    if (!on) return;
    const fade = still ? null : Animated.sequence([Animated.delay(LIT_FADE.holdMs), Animated.timing(glow, { toValue: 0, duration: LIT_FADE.fadeMs, useNativeDriver: !WEB })]);
    fade?.start();
    const off = still ? setTimeout(() => glow.setValue(0), LIT_FADE.holdMs + LIT_FADE.fadeMs) : null;
    return () => {
      fade?.stop();
      if (off) clearTimeout(off);
    };
  }, [on, lit, still, glow]);
  useEffect(() => {
    if (keys) ((row.opens ? openRef.current : removeRef.current) as Focusable)?.focus?.();
  }, [keys, row.opens]);
  const inside = (
    <>
      <Text style={[styles.heading, { color: t.muted }]}>{row.heading}</Text>
      {body.kind === 'words' ? (
        <Text style={[styles.line, { color: t.ink }]}>
          <Text style={{ backgroundColor: t.keptWash }}>{body.text}</Text>
        </Text>
      ) : body.kind === 'thing' ? (
        <View style={styles.thing}>
          <View style={styles.tab}>
            <KeptTab rx={row.rx} decor />
          </View>
          <Text style={[styles.line, styles.name, { color: t.ink }]}>
            <Text style={styles.what}>{body.what}</Text> · {body.name}
          </Text>
        </View>
      ) : body.kind === 'ink' ? (
        <InkRowPreview block={body.block} changed={body.changed} margin={body.margin} heading={row.heading} draw={near} onSaid={setSaid} />
      ) : (
        <Text style={[styles.line, { color: t.ink }]}>{bodyLine(body)}</Text>
      )}
      {row.rxLine ? <Text style={[styles.rx, { color: t.secondary }]}>Rx: {row.rxLine}</Text> : null}
    </>
  );
  return (
    <View style={[styles.card, { backgroundColor: t.sheet, borderColor: t.sheetBorder }, gone && styles.dashed]}>
      <Animated.View pointerEvents="none" style={[styles.lit, { backgroundColor: t.tealTint, borderColor: t.tealLine, opacity: glow }]} />
      {row.opens ? (
        <Pressable ref={openRef} accessibilityRole="button" accessibilityLabel={`${spoken}. Opens in the note`} onPress={() => onOpen(row)} style={({ pressed }) => [styles.open, pressed && styles.pressed]}>
          {inside}
        </Pressable>
      ) : (
        <View accessible accessibilityLabel={spoken} style={styles.open}>
          {inside}
        </View>
      )}
      {removable ? (
        <Pressable
          ref={removeRef}
          accessibilityRole="button"
          accessibilityLabel={`Remove: ${bodyLine(body)}`}
          onPress={() => onRemove(row, WEB && !!(removeRef.current as Focusable)?.matches?.(':focus-visible'))}
          style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
        >
          <Text style={[styles.removeText, { color: t.tealText }]}>Remove</Text>
        </Pressable>
      ) : null}
    </View>
  );
});

/** The card's padding, 12 above and below and 14 at the sides; "Remove" is a 44 px target whose word ends at the side's. */
const PAD = 14;
const PAD_TOP = 12;

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.lg },
  dashed: { borderStyle: 'dashed' },
  // The light covers the card's own 1 px edge with a 2 px teal one, behind the words.
  lit: { position: 'absolute', left: -1, right: -1, top: -1, bottom: -1, borderWidth: 2, borderRadius: radius.lg },
  open: { paddingVertical: PAD_TOP, paddingHorizontal: PAD, gap: 6, borderRadius: radius.lg - 1 },
  // The heading's line ends clear of "Remove".
  heading: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, paddingRight: 72 },
  line: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  thing: { flexDirection: 'row', gap: 8 },
  // The tab stands on the name's first line.
  tab: { height: type.label.line, justifyContent: 'center' },
  name: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
  what: { fontFamily: font.uiSemibold },
  rx: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  remove: { position: 'absolute', top: PAD_TOP + type.small.line / 2 - touchTarget / 2, right: 0, height: touchTarget, minWidth: touchTarget, paddingHorizontal: PAD, alignItems: 'center', justifyContent: 'center' },
  removeText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  pressed: { opacity: 0.6 },
});
