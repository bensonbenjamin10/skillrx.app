import { color, font, radius, space, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  invalid?: boolean;
}

/** The row's teal border shows focus, so the browser's own focus ring is off (RN-Web accepts 'none'; RN types don't). */
const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

/** +91 and a mobile number (board "Your WhatsApp number"). India only in release 1; the prefix is fixed. */
export function PhoneField({ value, onChange, onSubmit, invalid }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.row, focused && styles.focused, invalid && styles.invalid]}>
      <Text style={styles.prefix}>+91</Text>
      <View style={styles.divider} />
      <TextInput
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
        autoFocus
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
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
    borderColor: color.control,
    borderRadius: radius.md,
    minHeight: 56,
    paddingHorizontal: space.lg,
  },
  focused: { borderColor: color.teal },
  invalid: { borderColor: color.danger },
  prefix: { fontFamily: font.heading, fontSize: type.lead.size, color: color.ink },
  divider: { width: 1, alignSelf: 'stretch', marginVertical: space.md, marginHorizontal: space.md, backgroundColor: color.border },
  input: { flex: 1, fontFamily: font.heading, fontSize: type.lead.size, color: color.ink, paddingVertical: space.md, letterSpacing: 0.5 },
});
