import { DISPLAY_NAME_MAX } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';

/** The field's teal border shows focus, so the browser's own focus ring is off (RN-Web accepts 'none'). */
const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

interface Props {
  value: string;
  onChange: (v: string) => void;
  invalid?: boolean;
  /** Bump to put the cursor in the field, which also brings it into view (Continue with no name). */
  focusKey?: number;
}

/** "What should Rx call you?" (board "Where you stand"). */
export function NameField({ value, onChange, invalid, focusKey }: Props) {
  const [focused, setFocused] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  useEffect(() => {
    if (focusKey) input.current?.focus();
  }, [focusKey]);
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>What should Rx call you?</Text>
      <TextInput
        ref={input}
        accessibilityLabel="What should Rx call you?"
        placeholder="e.g. Dr Priya"
        placeholderTextColor={color.muted}
        value={value}
        onChangeText={(t) => onChange(t.slice(0, DISPLAY_NAME_MAX))}
        autoComplete="name"
        textContentType="name"
        autoCapitalize="words"
        returnKeyType="done"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, focused && styles.focused, invalid && styles.invalid, NO_WEB_OUTLINE]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.textSecondary },
  input: {
    minHeight: 52,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    backgroundColor: color.surface,
    borderWidth: 1.5,
    borderColor: color.control,
    fontFamily: font.ui,
    fontSize: type.lead.size,
    color: color.ink,
  },
  focused: { borderColor: color.teal, borderWidth: 2 },
  invalid: { borderColor: color.danger },
});
