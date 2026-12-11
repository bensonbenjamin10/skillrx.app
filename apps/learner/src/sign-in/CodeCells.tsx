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

const GAP = 8;

/**
 * Six boxes over one real text field (board "SignUp"): typing, pasting and the OS one-time-code autofill all land
 * in the same input, so there is no per-box focus juggling. Filled boxes are teal, the next one ink.
 */
export function CodeCells({ value, onChange, disabled, invalid, focusKey }: Props) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  useEffect(() => {
    if (focusKey) input.current?.focus();
  }, [focusKey]);
  const wide = useLayout('form').layoutClass !== 'phone';
  // The six boxes share the column's width (8 apart), so the row ends on the same edge as the title and the actions.
  const cell = { height: wide ? 64 : 56 };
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
            <Text maxFontSizeMultiplier={1.2} style={styles.digit}>{value[i] ?? ''}</Text>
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
  row: { flexDirection: 'row', gap: GAP, marginTop: space.xxl, alignSelf: 'stretch' },
  cell: {
    flex: 1,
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
  // Covers the boxes so a tap anywhere focuses it, but is invisible: the boxes show the digits.
  hidden: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.011, color: 'transparent' },
});
