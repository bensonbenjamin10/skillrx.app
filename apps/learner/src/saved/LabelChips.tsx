import { savedLabelDot } from '@skillrx/tokens';
import { Button, type ButtonColors } from '@skillrx/ui';
import type { ComponentRef, RefObject } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { choiceKey, type LabelChoice } from './model';

const WEB = Platform.OS === 'web';
/** A box that is only a name for what is in it: its children lay out as their grandparent's. */
const THROUGH = { display: 'contents' } as unknown as ViewStyle;

interface Props {
  choices: readonly LabelChoice[];
  /** The chosen label's key; null: none. */
  chosen: string | null;
  onPick: (key: string) => void;
  /** "+ New label" (the doctor may name one more): it stands after the chips. Absent with four labels. */
  onNew?: () => void;
  /** The box "+ New label" stands in: the web puts the keyboard back on it after "Back to labels". */
  newRef?: RefObject<ComponentRef<typeof View> | null>;
  /** The group takes no taps and is dimmed evenly; a chip keeps its own colours, so the chosen one stays readable. */
  disabled?: boolean;
  colors: Partial<ButtonColors>;
  /** The chosen chip's own colour: its dot wears a ring of it, so the dot is seen on the fill. */
  ring: string;
  /** The dashed edge and the words of "+ New label". */
  teal: string;
}

/**
 * The doctor's labels as choice chips (boards SavedSavePhone, SaveLabelStates): each a 10 px dot in the label's colour
 * and its name; the chosen one fills teal and its dot wears a white ring. A suggestion (a label that is only made by
 * saving with it) has a hollow dot, a 2 px ring in its colour, and is named "…, suggestion". One at most; a tap on the
 * chosen one lets go of it. A radio group named "Label"; "+ New label" stands after it, a button with a dashed edge
 * (on the web it is outside the group, which holds radios only).
 */
export function LabelChips({ choices, chosen, onPick, onNew, newRef, disabled, colors, ring, teal }: Props) {
  const chips = choices.map((c) => {
    const key = choiceKey(c);
    const on = key === chosen;
    const dot = { backgroundColor: savedLabelDot[c.colour] };
    return (
      <Button
        key={key}
        variant="chip"
        accessibilityRole="radio"
        accessibilityLabel={c.id === null ? `${c.name}, suggestion` : undefined}
        label={c.name}
        selected={on}
        onPress={() => !disabled && onPick(key)}
        colors={colors}
        icon={<View style={[styles.dot, on ? [dot, styles.on, { borderColor: ring }] : c.id === null ? [styles.hollow, { borderColor: savedLabelDot[c.colour] }] : dot]} />}
      />
    );
  });
  const add = onNew ? (
    <View ref={newRef} collapsable={false}>
      <Button variant="chip" label="+ New label" onPress={() => !disabled && onNew()} colors={{ ...colors, chipText: teal, outline: teal }} style={styles.dashed} />
    </View>
  ) : null;
  const row = [styles.chips, disabled && styles.off];
  const touch = disabled ? 'none' : 'auto';
  // The web: the group holds its radios only, and lays nothing out itself, so "+ New label" wraps with the chips.
  if (WEB) {
    return (
      <View pointerEvents={touch} style={row}>
        <View accessibilityRole="radiogroup" accessibilityLabel="Label" aria-disabled={disabled} style={THROUGH}>
          {chips}
        </View>
        {add}
      </View>
    );
  }
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Label" aria-disabled={disabled} pointerEvents={touch} style={row}>
      {chips}
      {add}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  off: { opacity: 0.5 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  on: { borderWidth: 2, width: 14, height: 14, borderRadius: 7, margin: -2 },
  hollow: { borderWidth: 2 },
  dashed: { borderStyle: 'dashed' },
});
