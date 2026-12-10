import { color, font, radius, touchTarget } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text } from 'react-native';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'link';
  disabled?: boolean;
}

/** The one button. Primary is teal; link is the quiet secondary action. Always at least a 44pt target. */
export function Button({ label, onPress, variant = 'primary', disabled }: ButtonProps) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        primary && styles.primary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, primary ? styles.primaryLabel : styles.linkLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: touchTarget + 8, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, paddingHorizontal: 20 },
  primary: { backgroundColor: color.teal },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  label: { fontFamily: font.uiSemibold, fontSize: 17 },
  primaryLabel: { color: color.onAccent },
  linkLabel: { color: color.tealText, textDecorationLine: 'underline' },
});
