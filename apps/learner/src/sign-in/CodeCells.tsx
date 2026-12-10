import { color, font, radius, space } from '@skillrx/tokens';
import { useLayout } from '@skillrx/ui';
import { useRef, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export const CODE_LENGTH = 6;

interface Props {
  value: string;
  onChange: (digits: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}

/**
 * Six boxes over one real text field (board "SignUp"): typing, pasting and the OS one-time-code autofill all land
 * in the same input, so there is no per-box focus juggling. Filled boxes are teal, the next one ink.
 */
export function CodeCells({ value, onChange, disabled, invalid }: Props) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const wide = useLayout('form').layoutClass !== 'phone';
  const cell = wide ? styles.cellWide : styles.cellPhone;
  return (
    <Pressable onPress={() => input.current?.focus()} accessible={false} style={styles.row}>
      {Array.from({ length: CODE_LENGTH }, (_, i) => {
        const filled = i < value.length;
        const next = i === value.length;
        return (
          <View
            key={i}
            style={[styles.cell, cell, filled && styles.filled, next && !disabled && styles.next, invalid && styles.invalid]}
          >
            <Text style={[styles.digit, wide && styles.digitWide]}>{value[i] ?? ''}</Text>
          </View>
        );
      })}
      <TextInput
        ref={input}
        accessibilityLabel="6-digit code"
        value={value}
        editable={!disabled}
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
  row: { flexDirection: 'row', gap: 10, marginTop: space.xxl, alignSelf: 'flex-start' },
  cell: {
    borderWidth: 1,
    borderColor: color.control,
    borderRadius: radius.md,
    backgroundColor: color.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellPhone: { width: 46, height: 56 },
  cellWide: { width: 52, height: 60 },
  filled: { borderWidth: 1.5, borderColor: color.teal },
  next: { borderWidth: 1.5, borderColor: color.ink },
  invalid: { borderWidth: 1.5, borderColor: color.danger },
  digit: { fontFamily: font.heading, fontSize: 22, color: color.ink },
  digitWide: { fontSize: 24 },
  // Covers the boxes so a tap anywhere focuses it, but is invisible: the boxes show the digits.
  hidden: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.011, color: 'transparent' },
});
