import { color, font, radius, space, type } from '@skillrx/tokens';
import { useState, type ComponentRef, type RefObject } from 'react';
import { Platform, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  /** Off where another field comes first (the save step's name). */
  autoFocus?: boolean;
  /** The number is checked as she leaves the field, never while she types (board OP18). */
  onLeave?: () => void;
  /** For a field before it that moves here on Next. */
  inputRef?: RefObject<ComponentRef<typeof TextInput> | null>;
}

/** The row's teal border shows focus, so the browser's own focus ring is off (RN-Web accepts 'none'; RN types don't). */
const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

/** +91 and a mobile number (board "Your WhatsApp number"). India only in release 1; the prefix is fixed. */
export function PhoneField({ value, onChange, onSubmit, autoFocus = true, onLeave, inputRef }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.row, focused && styles.focused]}>
      <Text style={styles.prefix}>+91</Text>
      <View style={styles.divider} />
      <TextInput
        ref={inputRef}
        accessibilityLabel="Mobile number"
        placeholder="Mobile number"
        placeholderTextColor={color.muted}
        value={value}
        onChangeText={(t) => onChange(t.replace(/[^\d\s]/g, '').slice(0, 14))}
        onSubmitEditing={onSubmit}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel-national"
        returnKeyType="send"
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onLeave?.();
        }}
        style={[styles.input, NO_WEB_OUTLINE]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: color.surface,
    borderWidth: 1.5,
    borderColor: color.chevron,
    borderRadius: radius.lg,
    minHeight: 56,
    paddingHorizontal: space.lg,
  },
  focused: { borderColor: color.teal },
  prefix: { fontFamily: font.heading, fontSize: type.lead.size, color: color.ink },
  divider: { width: 1, alignSelf: 'stretch', marginVertical: space.md, marginHorizontal: space.md, backgroundColor: color.border },
  input: { flex: 1, fontFamily: font.heading, fontSize: type.lead.size, color: color.ink, paddingVertical: space.md, letterSpacing: 0.5 },
});
