import { color, font, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text } from 'react-native';

export interface CloseButtonProps {
  onPress: () => void;
  /** What a screen reader hears: "Close", or what closing does ("Cancel the switch"). */
  accessibilityLabel?: string;
  /** How far in from the card's top right corner. */
  inset?: number;
  /** The ✕'s colour where the card is not the app's (the reader's themes). */
  color?: string;
}

/**
 * The one dismiss control on a sheet or dialog (round 2, A43): a plain ✕ in a 44-pt target at the top right, at every
 * size. A card has at most one text action besides it ("Cancel" abandons an edit, "Not now" defers, "Close" for
 * something read only).
 */
export function CloseButton({ onPress, accessibilityLabel = 'Close', inset = 8, color: tint }: CloseButtonProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={({ pressed }) => [styles.hit, { top: inset, right: inset }, pressed && styles.pressed]}>
      <Text style={[styles.x, tint ? { color: tint } : null]}>✕</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: { position: 'absolute', width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  x: { fontFamily: font.ui, fontSize: type.lead.size, color: color.textSecondary },
  pressed: { opacity: 0.6 },
});
