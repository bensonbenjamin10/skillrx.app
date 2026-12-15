import type { WatchLaterItem } from '@skillrx/contracts';
import { font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import { lengthLabel } from './media';

const WEB = Platform.OS === 'web';
type Focusable = { matches?: (selector: string) => boolean };

interface Props {
  items: readonly WatchLaterItem[];
  /** Opens the item's place in the note. */
  onOpen: (block: string) => void;
  /** In My marks: a card of its own under the marks (board PenStates, "My marks, nothing yet"); else the end card's rule above. */
  card?: boolean;
}

/**
 * "Watch later" on Listen's end card (board ListenStates2 "End of the note"; R1-163): what waits in this note, title
 * and length ("Finding a vegetation on echo · 1:08"), each opening its place in the note. Nothing waits: nothing shows.
 * The same list stands in My marks as its own card (board PenStates; design pass W1), so it can be found again.
 */
export function WatchLaterList({ items, onOpen, card = false }: Props) {
  const t = useReaderTheme();
  /** The row the keyboard is on (`:focus-visible`, as the Contents rail's rows): a click gives no ring (re-walk R1). */
  const [ring, setRing] = useState<string | null>(null);
  if (!items.length) return null;
  return (
    <View style={card ? [styles.card, { backgroundColor: t.sheet, borderColor: t.sheetBorder }] : [styles.box, { borderTopColor: t.border }]}>
      <Text accessibilityRole="header" style={[styles.head, card && styles.headCard, { color: t.muted }]}>Watch later</Text>
      {items.map((i) => {
        const words = `${i.title} · ${lengthLabel(i.kind, i.durationSec)}`;
        return (
          <Pressable key={i.blockId} accessibilityRole="link" accessibilityLabel={`${words}. Open its place in the note`} onPress={() => onOpen(i.blockId)} onFocus={(e) => setRing(WEB && (e.target as unknown as Focusable).matches?.(':focus-visible') ? i.blockId : null)} onBlur={() => setRing(null)} style={[styles.row, ring === i.blockId ? ({ ...styles.focus, outlineColor: t.tealText } as ViewStyle) : null]}>
            <Text style={[styles.mark, { color: t.tealText }]}>▸</Text>
            <Text numberOfLines={2} style={[styles.item, { color: t.tealText }]}>{words}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderTopWidth: 1, paddingTop: space.md },
  card: { borderWidth: 1, borderRadius: radius.card, paddingTop: space.md, paddingBottom: space.xs, paddingHorizontal: space.md },
  head: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  headCard: { fontFamily: font.uiSemibold },
  // The keyboard's ring is ours, inside the card's edge and clear of the ▸ (review L4).
  focus: { outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 0 } as object,
  row: { marginHorizontal: -6, paddingHorizontal: 6, borderRadius: radius.sm, flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: touchTarget },
  mark: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  item: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
});
