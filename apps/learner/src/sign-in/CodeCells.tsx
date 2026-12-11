import { color, font, radius, space, type } from '@skillrx/tokens';
import { useLayout } from '@skillrx/ui';
import { useEffect, useRef, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export const CODE_LENGTH = 6;

interface Props {
  value: string;
  onChange: (digits: string) => void;
  /** Dims the boxes while checking. The field stays editable so the keyboard never closes. */
  disabled?: boolean;
  invalid?: boolean;
  /** Bump to put the cursor back after a wrong code. */
  focusKey?: number;
}

const GAP = 10;

/**
 * Six boxes over one real text field (board "SignUp"): typing, pasting and the OS one-time-code autofill all land
 * in the same input, so there is no per-box focus juggling. Filled boxes are teal, the next one ink.
 */
export function CodeCells({ value, onChange, disabled, invalid, focusKey }: Props) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  useEffect(() => {
    if (focusKey) input.current?.focus();
  }, [focusKey]);
  const { layoutClass, contentWidth } = useLayout('form');
  const wide = layoutClass !== 'phone';
  // Six boxes must fit the narrowest phone column (a 320-wide phone leaves 280): shrink below the drawn size.
  const w = Math.min(wide ? 52 : 46, Math.floor((contentWidth - GAP * (CODE_LENGTH - 1)) / CODE_LENGTH));
  const cell = { width: w, height: Math.round(w * 1.2) };
  return (
    <Pressable onPress={() => input.current?.focus()} accessible={false} style={[styles.row, disabled && styles.dim]}>
      {Array.from({ length: CODE_LENGTH }, (_, i) => {
        const filled = i < value.length;
        const next = i === value.length;
        return (
          <View
            key={i}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[styles.cell, cell, filled && styles.filled, next && !disabled && styles.next, invalid && styles.invalid]}
          >
            <Text maxFontSizeMultiplier={1.2} style={[styles.digit, wide && styles.digitWide]}>{value[i] ?? ''}</Text>
          </View>
        );
      })}
      <TextInput
        ref={input}
        accessibilityLabel="6-digit code"
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, CODE_LENGTH))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
        maxLength={CODE_LENGTH}
        autoFocus
        caretHidden
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dim: { opacity: 0.6 },
  row: { flexDirection: 'row', gap: GAP, marginTop: space.xxl, alignSelf: 'flex-start' },
  cell: {
    borderWidth: 1,
    borderColor: color.control,
    borderRadius: radius.md,
    backgroundColor: color.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { borderWidth: 1.5, borderColor: color.teal },
  next: { borderWidth: 1.5, borderColor: color.ink },
  invalid: { borderWidth: 1.5, borderColor: color.danger },
  digit: { fontFamily: font.heading, fontSize: type.title.size, color: color.ink },
  digitWide: { fontSize: type.title.size },
  // Covers the boxes so a tap anywhere focuses it, but is invisible: the boxes show the digits.
  hidden: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.011, color: 'transparent' },
});
