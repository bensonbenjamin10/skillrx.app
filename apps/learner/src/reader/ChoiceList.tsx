import type { OptionKey, Question } from '@skillrx/contracts';
import { StyleSheet, View } from 'react-native';
import { plain } from './model';
import { OptionRow, type OptionState } from './OptionRow';
import { choiceColumns } from './options';

interface Props {
  options: Question['options'];
  stateOf: (k: OptionKey) => OptionState;
  /** Omitted once the question is answered (or where the list only shows the outcome). */
  onPick?: (k: OptionKey) => void;
}

/**
 * THE answer-option list (round 3, A3-01): every place options render (warm-up, quick check, the explanation sheet)
 * draws them through this one component. Each option is a full-width row whose text wraps, at least 48 tall with 8
 * between rows; two to a row only when every option is short ({@link choiceColumns}). Never a hug-width pill.
 */
export function ChoiceList({ options, stateOf, onPick }: Props) {
  const half = choiceColumns(options.map((o) => ({ text: plain(o.text) }))) === 2;
  return (
    <View accessibilityRole="radiogroup" style={half ? styles.grid : styles.list}>
      {options.map((o) => (
        <OptionRow key={o.key} half={half} k={o.key} text={o.text} state={stateOf(o.key)} onPress={onPick ? () => onPick(o.key) : undefined} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flexDirection: 'column', alignItems: 'stretch', gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
