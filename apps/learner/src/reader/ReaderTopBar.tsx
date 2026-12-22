import { font, touchTarget, type } from '@skillrx/tokens';
import { READER_BAR, useFontScale, useReaderContents, useReaderLayout, useReaderMoved, type ReaderContentsValue } from '@skillrx/ui';
import { useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BackChevron } from '../library/book/BackChevron';
import { PenGlyph } from './ink/pen/PenGlyph';
import { HeadphonesIcon } from './listen/HeadphonesIcon';
import { useReaderTheme } from './theme';

const WEB = Platform.OS === 'web';
const STACK_PAD = { left: 2, right: 6 } as const;
/** The widest a character of the second line runs, on average (Inter at 13). */
const SUB_CHAR = 6.4;
/** How wide the pen's tools are in the bar (`PenToolbar`): nine buttons of 44, two rules of 17, and Done. */
const PEN_TOOLS = 504;

interface Props {
  /** Where she is (`barWords`): the note's name as it opens, the section's once she reads. */
  title: string;
  /** Under it (beside it on tablet and web): "7 min left", "2 min here, 6 in the note". */
  sub: string;
  /** Said instead on a phone with no room for all of `sub`: "6 min left". */
  short: string;
  /** At the limit (rule 9, D-89): "Back at 4 am" takes the minutes' place. Null: not at it. */
  backAt?: string | null;
  onClose: () => void;
  onTheme: () => void;
  /**
   * Listen (boards Listen*, D-50): lit while listening, when the second line reads "Listening" ("Paused" while Ask Rx, a
   * call or a check holds the voice). Absent: no button.
   */
  listen?: { on: boolean; paused: boolean; onPress: () => void };
  /** A tablet's pen (board ReaderSide): its button, or while it is out its tools, in the place of every button but back. Absent: no button. */
  pen?: { open: () => void; tools: ReactNode };
}

/**
 * What the Contents button says of itself: where it opens the drawer or the sheet, that it opens one and whether it is
 * open; where it shows and hides the list beside the note, whether the list is showing (it is lit then).
 */
function contentsState(c: ReaderContentsValue) {
  if (c.kind === 'drawer') return { 'aria-expanded': c.expanded, ...(WEB ? { 'aria-haspopup': 'dialog' as const } : null) };
  return WEB ? { 'aria-pressed': c.expanded } : { accessibilityState: { selected: c.expanded } };
}

/**
 * The reader's top bar (boards ReaderPhoneBar, ReaderPhoneUp, ReaderUprightBar, ReaderWeb; ADR-0035 §4), one bar on every
 * size: back, where she is and the minutes ahead, then Listen, Contents and Aa. On a phone the minutes stand under the
 * name; on tablet and web both are on one line that starts at the reading column (from the layout seam). `ReaderScreen`
 * takes it away as she reads down and draws the section line at its foot. Listen starts from the block in view; while
 * listening it is lit and the second line reads "Listening" (or "Paused"). On a tablet the pen's button comes first, and
 * its tools take the buttons' place while it is out (board ReaderSidePen).
 */
export function ReaderTopBar({ title, sub, short, backAt, onClose, onTheme, listen, pen }: Props) {
  const t = useReaderTheme();
  const { layoutClass, barLeft, barWidth } = useReaderLayout();
  const phone = layoutClass === 'phone';
  const contents = useReaderContents();
  // The words follow the note's column, and move with it when a panel opens or closes (the reader's one movement).
  const left = useReaderMoved(barLeft);
  const width = useReaderMoved(barWidth);
  const voice = listen?.on ? (listen.paused ? 'Paused' : 'Listening') : null;
  // Cut short, the longer words would lose the note's own number: the last thing in them.
  const [room, setRoom] = useState(0);
  const scale = useFontScale();
  const tight = phone && room > 0 && sub.length * SUB_CHAR * scale > room;
  const line = voice ?? backAt ?? (tight ? short : sub);
  const tools = pen?.tools;
  // With the tools in the bar the name has what is left of it: they never run into each other.
  const column = phone ? styles.stack : [styles.column, tools ? { left, right: PEN_TOOLS + READER_BAR.pad } : { left, width }];
  const buttons = (
    <>
      {pen ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Pen" accessibilityHint="Write on the note" onPress={pen.open} style={styles.icon}>
          <PenGlyph kind="pen" colour={t.ink} />
        </Pressable>
      ) : null}
      {listen ? (
        <Pressable accessibilityRole="button" accessibilityLabel={listen.on ? 'Stop listening' : 'Listen from this section'} {...(WEB ? { 'aria-pressed': listen.on } : { accessibilityState: { selected: listen.on } })} onPress={listen.onPress} style={styles.icon}>
          <View style={[styles.lit, listen.on ? { backgroundColor: t.tealTint } : null]}>
            <HeadphonesIcon color={listen.on ? t.tealText : t.ink} />
          </View>
        </Pressable>
      ) : null}
      {contents ? (
        <Pressable ref={contents.anchor} accessibilityRole="button" accessibilityLabel="Contents" {...contentsState(contents)} onPress={contents.open} style={styles.icon}>
          <View style={[styles.lit, contents.kind === 'toggle' && contents.expanded ? { backgroundColor: t.tealTint } : null]}>
            <View style={styles.list}>
              {[17, 17, 11].map((w, i) => (
                <View key={i} style={[styles.listBar, { width: w, backgroundColor: contents.kind === 'toggle' && contents.expanded ? t.tealText : t.ink }]} />
              ))}
            </View>
          </View>
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel="Text and theme" onPress={onTheme} style={styles.icon}>
        <Text style={[styles.aa, { color: t.ink }]}>Aa</Text>
      </Pressable>
    </>
  );
  return (
    <View style={[styles.bar, phone ? styles.barPhone : styles.barWide]} accessibilityLabel={`${title}, ${line}`}>
      <BackChevron onPress={onClose} label="Back" tint={t.ink} />
      <Animated.View style={column} onLayout={phone ? (e) => setRoom(e.nativeEvent.layout.width - STACK_PAD.left - STACK_PAD.right) : undefined}>
        <Text numberOfLines={1} style={[styles.title, { color: t.ink }]}>{title}</Text>
        {tools ? null : <Text numberOfLines={1} style={[phone ? styles.sub : styles.beside, { color: voice ? t.tealText : t.muted }, voice ? styles.lively : null]}>{line}</Text>}
      </Animated.View>
      {phone ? null : <View style={styles.flex} />}
      {tools ?? buttons}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  barPhone: { paddingBottom: 4, paddingHorizontal: 8 },
  barWide: { paddingHorizontal: READER_BAR.pad, gap: READER_BAR.gap },
  icon: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  aa: { fontFamily: font.heading, fontSize: type.lead.size },
  stack: { flex: 1, minWidth: 0, paddingLeft: STACK_PAD.left, paddingRight: STACK_PAD.right },
  column: { position: 'absolute', top: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 14, paddingRight: 8 },
  title: { flexShrink: 1, minWidth: 0, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line - 1 },
  // The minutes keep their width and the name gives way: a long section title never pushes them under the buttons.
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, fontVariant: ['tabular-nums'] },
  beside: { flexShrink: 0, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, fontVariant: ['tabular-nums'] },
  lively: { fontFamily: font.uiSemibold },
  flex: { flex: 1 },
  // Lit while the list is showing beside the note, or the voice is on: a 36 disc inside the 44 target.
  lit: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  list: { gap: 4, alignItems: 'flex-start' },
  listBar: { height: 2, borderRadius: 1 },
});
