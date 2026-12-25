import type { OptionKey, Question } from '@skillrx/contracts';
import { View } from 'react-native';
import { OptionRow, type OptionState } from './OptionRow';

interface Props {
  options: Question['options'];
  stateOf: (k: OptionKey) => OptionState;
  /** Omitted once the question is answered (or where the list only shows the outcome). */
  onPick?: (k: OptionKey) => void;
  /** The rows' side padding: they run to the edges of what holds them, and their words start on its line. */
  pad: number;
}

/**
 * THE answer-option list (round 3, A3-01): every place options render (warm-up, quick check, Ask Rx's "Check me") draws
 * them through this one component, as full-width ruled rows whose text wraps (boards ReaderPhone, ReaderPhonePick).
 */
export function ChoiceList({ options, stateOf, onPick, pad }: Props) {
  return (
    <View accessibilityRole="radiogroup">
      {options.map((o) => (
        <OptionRow key={o.key} k={o.key} text={o.text} state={stateOf(o.key)} onPress={onPick ? () => onPick(o.key) : undefined} pad={pad} />
      ))}
    </View>
  );
}
