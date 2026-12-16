import type { Block } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { Button, Sheet } from '@skillrx/ui';
import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { InkLine } from './engine';
import { InkPreview } from './InkPreview';
import { blockWords, MARGIN_NOTE_TITLE } from './margin';
import { asWritten } from './preview';
import { pressedByKeys } from './focus';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../theme';

/** The tallest the ink stands in the sheet; taller is shrunk to fit. */
const INK_MAX = 220;

interface Props {
  /** The note's lines; empty: the sheet is closed. */
  lines: readonly InkLine[];
  block: Block | undefined;
  line: string;
  /** Delete (R1-177, board DeletePhone): red, on the title's line at its right, with no question first. */
  /** `byKeys`: pressed from the keyboard (the web): the reader's line puts the keyboard on its Undo (review L2). */
  onDelete?: (byKeys: boolean) => void;
  /** Opens the next folded note in the note's order; absent when this is the only one. */
  onNext?: () => void;
  onClose: () => void;
}

/**
 * A phone's margin note (board MarginPhoneOpen; R1-174): phones have no margin, so the tab at the paragraph's edge opens
 * this sheet: "Margin note" with Delete at its right (DeletePhone, R1-177), the paragraph's first words, the ink as written, the line, then Next note and Done. While it
 * closes it keeps what it showed, so it never fades out empty.
 */
export function MarginNoteSheet({ lines, block, line, onDelete, onNext, onClose }: Props) {
  const t = useReaderTheme();
  const del = useRef<unknown>(null);
  const kept = useRef<{ lines: readonly InkLine[]; words: string | null; line: string }>({ lines: [], words: null, line: '' });
  if (lines.length) kept.current = { lines, words: blockWords(block), line };
  const shown = kept.current;
  return (
    <Sheet open={lines.length > 0} onClose={onClose} ownClose closeLabel="Close the margin note" accessibilityLabel="Your margin note" colors={{ surface: t.sheet, scrim: t.scrim, handle: t.control, close: t.secondary }}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={[styles.title, styles.grow, { color: t.muted }]}>{MARGIN_NOTE_TITLE}</Text>
        {onDelete ? <Button variant="link" size="md" label="Delete" accessibilityLabel="Delete the margin note" ref={del as never} onPress={() => onDelete(pressedByKeys(del.current))} destructive colors={readerButtons(t)} /> : null}
      </View>
      {shown.words ? <Text style={[styles.words, { color: t.secondary }]}>{shown.words}</Text> : null}
      <View accessible accessibilityLabel="Handwriting" style={[styles.paper, { backgroundColor: t.page }]}>
        <InkPreview lines={asWritten(shown.lines)} maxHeight={INK_MAX} />
      </View>
      <Text style={[styles.line, { color: t.muted }]}>{shown.line}</Text>
      <View style={styles.row}>
        {onNext ? <Button variant="secondary" label="Next note" onPress={onNext} colors={readerQuietButtons(t)} style={styles.flex} /> : null}
        <Button label="Done" onPress={onClose} colors={readerButtons(t)} style={styles.flex} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  grow: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
  title: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, letterSpacing: 0.6, textTransform: 'uppercase' },
  words: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, marginTop: 6 },
  paper: { borderRadius: radius.md, padding: 16, marginTop: 12 },
  line: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, marginTop: 12 },
  row: { flexDirection: 'row', gap: 12, marginTop: 16 },
  flex: { flex: 1 },
});
