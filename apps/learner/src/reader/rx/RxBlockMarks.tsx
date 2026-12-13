import { useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import { blockMarks, captionCarries } from './noteMarks';
import { RxNoteNumber } from './RxNoteNumber';
import { RxSelectContext } from './select';

/**
 * Rx marked a whole block that has no line of its own to carry the number (a list, a picture, a table without a
 * caption): the number sits above the block, and every part of the block wears the tint while the mark is lit. A
 * block with a caption line carries the number there (`RxCaptionMarks`).
 */
export function RxBlockMarks({ block }: { block: { id: string; type: string; caption?: unknown } }) {
  const c = useContext(RxSelectContext);
  const marks = c && c.marks.length > 0 && !captionCarries(block) ? blockMarks(block, c.marks, c.lit) : [];
  if (marks.length === 0) return null;
  return (
    <View style={styles.row}>
      {marks.map((m) => (
        <RxNoteNumber key={m.n} mark={m} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 6, paddingBottom: 6 } });
