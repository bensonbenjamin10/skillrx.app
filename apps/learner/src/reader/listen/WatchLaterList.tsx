import type { WatchLaterItem } from '@skillrx/contracts';
import { font, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { lengthLabel } from './media';

interface Props {
  items: readonly WatchLaterItem[];
  /** Opens the item's place in the note. */
  onOpen: (block: string) => void;
}

/**
 * "Watch later" on Listen's end card (board ListenStates2 "End of the note"; R1-163): what waits in this note, title
 * and length ("Finding a vegetation on echo · 1:08"), each opening its place in the note. Nothing waits: nothing shows.
 */
export function WatchLaterList({ items, onOpen }: Props) {
  const t = useReaderTheme();
  if (!items.length) return null;
  return (
    <View style={[styles.box, { borderTopColor: t.border }]}>
      <Text accessibilityRole="header" style={[styles.head, { color: t.muted }]}>Watch later</Text>
      {items.map((i) => {
        const words = `${i.title} · ${lengthLabel(i.kind, i.durationSec)}`;
        return (
          <Pressable key={i.blockId} accessibilityRole="link" accessibilityLabel={`${words}. Open its place in the note`} onPress={() => onOpen(i.blockId)} style={styles.row}>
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
  head: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: touchTarget },
  mark: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  item: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
});
