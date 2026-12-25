import { space } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { examChips, type PickExam } from './shelves';

/** Which exam: a chip each up to four; past that the first two, hers, and "All 6 exams" for the list. */
export function ExamChips({ exams, value, onPick, onAll }: { exams: readonly PickExam[]; value: string | null; onPick: (id: string) => void; onAll: () => void }) {
  const shown = examChips(exams.map((e) => e.id), value);
  return (
    <View style={styles.row}>
      <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel="Which exam">
        {shown.map((id) => (
          <Button key={id} variant="chip" accessibilityRole="radio" selected={value === id} label={exams.find((e) => e.id === id)?.name ?? id} onPress={() => onPick(id)} />
        ))}
      </View>
      {shown.length < exams.length ? <Button variant="chip" label={`All ${exams.length} exams`} accessibilityHint="Opens the list" onPress={onAll} style={styles.more} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  // The chips and "All" wrap as one line of chips.
  group: { maxWidth: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  more: { borderStyle: 'dashed' },
});
