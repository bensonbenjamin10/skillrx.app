import { color, touchTarget } from '@skillrx/tokens';
import { Pressable, StyleSheet } from 'react-native';
import { Icon } from '../Icon';

/** The bookmark of an open update: filled once it is saved. */
export function SaveButton({ saved, onPress, disabled }: { saved: boolean; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Saved. Remove this update from Saved' : 'Save this update'}
      accessibilityState={{ selected: saved, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.hit, pressed && styles.pressed]}
    >
      <Icon name="mark" size={24} tint={disabled ? color.chevron : saved ? color.teal : color.ink} filled={saved} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
});
