import { savedLabelDot } from '@skillrx/tokens';
import { Button, type ButtonColors } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { choiceKey, type LabelChoice } from './model';

interface Props {
  choices: readonly LabelChoice[];
  /** The chosen label's key; null: none. */
  chosen: string | null;
  onPick: (key: string) => void;
  /** The group takes no taps and is dimmed evenly; a chip keeps its own colours, so the chosen one stays readable. */
  disabled?: boolean;
  colors: Partial<ButtonColors>;
  /** The chosen chip's own colour: its dot wears a ring of it, so the dot is seen on the fill. */
  ring: string;
}

/**
 * The doctor's labels as choice chips (board SavedSavePhone): each a 10 px dot in the label's colour and its name; the
 * chosen one fills teal and its dot wears a white ring. One at most; a tap on the chosen one lets go of it. A radio
 * group named "Label".
 */
export function LabelChips({ choices, chosen, onPick, disabled, colors, ring }: Props) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Label" aria-disabled={disabled} pointerEvents={disabled ? 'none' : 'auto'} style={[styles.chips, disabled && styles.off]}>
      {choices.map((c) => {
        const key = choiceKey(c);
        const on = key === chosen;
        return (
          <Button
            key={key}
            variant="chip"
            accessibilityRole="radio"
            label={c.name}
            selected={on}
            onPress={() => !disabled && onPick(key)}
            colors={colors}
            icon={<View style={[styles.dot, { backgroundColor: savedLabelDot[c.colour] }, on && { borderWidth: 2, borderColor: ring, width: 14, height: 14, borderRadius: 7, margin: -2 }]} />}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  off: { opacity: 0.5 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
