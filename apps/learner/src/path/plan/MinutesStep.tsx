import type { WeekMinutes } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { minuteChoice } from './flow';

interface Props {
  choices: { minutes: WeekMinutes; allowed: boolean }[];
  picked: WeekMinutes | null;
  onPick: (m: WeekMinutes) => void;
  /** Under the chips when one is drawn off ("45 and 60 min need a subscription."), with "See plans ›". */
  note: string | null;
  onPlans: () => void;
}

/**
 * Question 2's choices (boards PlanAskPhone, PlanAskFreePhone; D-53 rule 4; D-67 rule 7): Off, 15, 30, 45 and 60 min
 * as one row of chips at equal width. A choice free reading does not allow is drawn off and named so ("60 min, needs
 * a subscription"); the line under the row says which, with "See plans ›" at its right.
 */
export function MinutesStep({ choices, picked, onPick, note, onPlans }: Props) {
  return (
    <View style={styles.root}>
      <View style={styles.row} accessibilityRole="radiogroup">
        {choices.map((c) => (
          <View key={c.minutes} style={styles.cell}>
            <Button
              variant="chip"
              accessibilityRole="radio"
              label={minuteChoice(c.minutes)}
              accessibilityLabel={c.allowed ? minuteChoice(c.minutes) : `${minuteChoice(c.minutes)}, needs a subscription`}
              selected={picked === c.minutes}
              disabled={!c.allowed}
              onPress={() => onPick(c.minutes)}
              style={styles.chip}
            />
          </View>
        ))}
      </View>
      {note ? (
        <View style={styles.noteRow}>
          <Text style={styles.note}>{note}</Text>
          <Button variant="link" label="See plans ›" accessibilityLabel="See plans" onPress={onPlans} style={styles.plans} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.md },
  row: { flexDirection: 'row', gap: 6 },
  cell: { flex: 1 },
  chip: { alignSelf: 'stretch', paddingHorizontal: 0 },
  // The link's own side padding gives its 44 px target; it reaches into the card's edge so the note keeps one line at 390.
  noteRow: { flexDirection: 'row', alignItems: 'center' },
  plans: { marginRight: -8 },
  note: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
});
