import { color, touchTarget } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text } from 'react-native';

export interface BackButtonProps {
  onPress: () => void;
  disabled?: boolean;
  /** What a screen reader hears; "Back" unless the screen says where it goes. */
  accessibilityLabel?: string;
}

/** The ← glyph's size: 24 in a 44×44 target. */
const ARROW = 24;

/**
 * The one back control (round 2, A01): a 24-pt ← in a 44×44 target at the top left, at every size, never a word. In a
 * card it sits at the card's top left, on the brand row. Its left edge is pulled in by the target's padding, so the
 * arrow lines up with the column's edge.
 */
export function BackButton({ onPress, disabled, accessibilityLabel = 'Back' }: BackButtonProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.hit, pressed && styles.pressed]}>
      <Text style={[styles.arrow, disabled && styles.off]}>←</Text>
    </Pressable>
  );
}

/** Holds the back control's place on a screen with nowhere to go back to, so nothing beside it moves (A09). */
export const BACK_SLOT = touchTarget;

const styles = StyleSheet.create({
  hit: { width: touchTarget, height: touchTarget, marginLeft: -(touchTarget - ARROW) / 2, alignItems: 'center', justifyContent: 'center' },
  arrow: { fontSize: ARROW, lineHeight: 28, color: color.ink },
  off: { color: color.muted },
  pressed: { opacity: 0.6 },
});
