import { font, radius, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { InkLine } from './engine';
import { InkPreview } from './InkPreview';
import { MARGIN_NOTE_TITLE } from './margin';
import { asWritten } from './preview';
import { pressedByKeys } from './focus';
import { readerButtons, useReaderTheme } from '../theme';

/** The card's width as drawn (board MarginPortrait), at most the window less its edges; the tallest the ink stands. */
const CARD = { width: 420, edge: 16, gap: 4 } as const;
const INK_MAX = 180;

interface Props {
  lines: readonly InkLine[];
  /** The tab in the window; null: the card stands at the window's top right. */
  at: { x: number; y: number; width: number; height: number } | null;
  line: string;
  /** "Edit with the pen": where the pen writes (a tablet); absent on the web, which is read-only. */
  onEdit?: () => void;
  /** Delete (R1-177, board DeleteCard): red, at the left of the card's foot, with no question first. */
  /** `byKeys`: pressed from the keyboard (the web): the reader's line puts the keyboard on its Undo (review L2). */
  onDelete?: (byKeys: boolean) => void;
  onClose: () => void;
}

/**
 * A folded margin note on a tablet or the web (board MarginPortrait; R1-174): a card under its tab, right edges lined
 * up, with "Margin note", the ink as written, why it is folded, and Delete (red, at the left; R1-177), Edit with the pen
 * and Close. A tap outside closes it;
 * the note is not dimmed. It keeps what it showed while it closes.
 */
export function MarginNoteCard({ lines, at, line, onEdit, onDelete, onClose }: Props) {
  const t = useReaderTheme();
  const [win, setWin] = useState({ width: 0, height: 0 });
  const [height, setHeight] = useState(0);
  const del = useRef<unknown>(null);
  const kept = useRef<{ lines: readonly InkLine[]; line: string }>({ lines: [], line: '' });
  if (lines.length) kept.current = { lines, line };
  const width = Math.max(0, Math.min(CARD.width, win.width - CARD.edge * 2));
  const right = at ? at.x + at.width : win.width - CARD.edge;
  const left = Math.min(Math.max(CARD.edge, right - width), Math.max(CARD.edge, win.width - width - CARD.edge));
  const below = at ? at.y + at.height + CARD.gap : CARD.edge;
  const top = at && height && below + height > win.height - CARD.edge ? Math.max(CARD.edge, at.y - height - CARD.gap) : below;
  return (
    <Modal visible={lines.length > 0} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.fill} onLayout={(e) => setWin({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close the margin note" onPress={onClose} style={StyleSheet.absoluteFill} />
        {win.width > 0 ? (
          <View
            accessibilityViewIsModal
            accessibilityLabel="Your margin note"
            onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
            style={[styles.card, { left, top, width, backgroundColor: t.sheet, borderColor: t.sheetBorder, shadowColor: t.floatShadow }]}
          >
            <Text accessibilityRole="header" style={[styles.title, { color: t.muted }]}>{MARGIN_NOTE_TITLE}</Text>
            <View accessible accessibilityLabel="Handwriting" style={[styles.paper, { backgroundColor: t.page }]}>
              <InkPreview lines={asWritten(kept.current.lines)} maxHeight={INK_MAX} />
            </View>
            <Text style={[styles.line, { color: t.muted }]}>{kept.current.line}</Text>
            <View style={styles.row}>
              {onDelete ? <Button variant="link" size="md" label="Delete" accessibilityLabel="Delete the margin note" ref={del as never} onPress={() => onDelete(pressedByKeys(del.current))} destructive colors={readerButtons(t)} style={styles.delete} /> : null}
              {onEdit ? <Button variant="link" size="md" label="Edit with the pen" onPress={onEdit} colors={readerButtons(t)} /> : null}
              <Button variant="link" size="md" label="Close" onPress={onClose} colors={readerButtons(t)} />
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  card: { position: 'absolute', borderWidth: 1, borderRadius: radius.lg, padding: 18, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 1, shadowRadius: 20, elevation: 6 },
  title: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, letterSpacing: 0.6, textTransform: 'uppercase' },
  paper: { borderRadius: radius.md, padding: 12, marginTop: 10 },
  line: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, marginTop: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 20, marginTop: 8 },
  // Delete stands alone at the left; the others keep to the right.
  delete: { marginRight: 'auto' },
});
