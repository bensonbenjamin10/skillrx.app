import { DISPLAY_NAME_MAX } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { hasFinePointer } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, StyleSheet, TextInput, type TextStyle } from 'react-native';

/** The row's teal border shows focus, so the browser's own focus ring is off (RN-Web accepts 'none'). */
const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  /** Asked by itself (Me): it is the answer, not one she may leave out. */
  required?: boolean;
}

/** "What should Rx call you?" (board OP5): optional; left empty, Rx greets her without a name. */
export function NameField({ value, onChange, onSubmit, required = false }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      accessibilityLabel={required ? 'What should Rx call you?' : 'What should Rx call you? Optional.'}
      placeholder="e.g. Dr Priya"
      placeholderTextColor={color.muted}
      // Asked by itself, the field is what the sheet is for; a touch screen's keyboard waits for a tap.
      autoFocus={required && hasFinePointer()}
      value={value}
      onChangeText={onChange}
      maxLength={DISPLAY_NAME_MAX}
      autoComplete="name"
      textContentType="name"
      autoCapitalize="words"
      returnKeyType={required ? 'done' : 'next'}
      blurOnSubmit={false}
      onSubmitEditing={onSubmit}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.input, focused && styles.focused, NO_WEB_OUTLINE]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 56,
    paddingHorizontal: space.lg,
    backgroundColor: color.surface,
    borderWidth: 1.5,
    borderColor: color.chevron,
    borderRadius: radius.lg,
    fontFamily: font.ui,
    fontSize: type.lead.size,
    color: color.ink,
  },
  focused: { borderColor: color.teal },
});
