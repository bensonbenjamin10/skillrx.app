import { useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import { blockMarks } from './noteMarks';
import { RxNoteNumber } from './RxNoteNumber';
import { RxSelectContext } from './select';

/**
 * Rx marked a whole block that has no line of its own to carry the number (a table, a list, a picture): the number sits
 * above the block, and every part of the block wears the tint.
 */
export function RxBlockMarks({ block }: { block: { id: string; type: string } }) {
  const c = useContext(RxSelectContext);
  const marks = c && c.marks.length > 0 ? blockMarks(block, c.marks, c.lit) : [];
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
