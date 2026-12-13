import { SAVED_LINE_MAX } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { useState, type ComponentRef, type RefObject } from 'react';
import { Platform, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import type { SavedPalette } from './palette';

/** The field's teal border shows focus, so the browser's own focus ring is off (RN-Web accepts 'none'). */
const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

interface Props {
  value: string;
  onChange: (text: string) => void;
  /** Enter in the field on the web: the sheet's own action. In the apps the keyboard's "done" only drops the keyboard. */
  onSubmit: () => void;
  /** The field itself, for the name field's "next". */
  inputRef?: RefObject<ComponentRef<typeof TextInput> | null>;
  disabled?: boolean;
  palette: SavedPalette;
}

/** "Your line (optional)" (board SavedSavePhone): a few of the doctor's own words to remember the saved thing by, one line of 80 at most. */
export function LineField({ value, onChange, onSubmit, inputRef, disabled, palette: p }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: p.secondary }]}>Your line (optional)</Text>
      <TextInput
        ref={inputRef}
        accessibilityLabel="Your line, optional"
        placeholder="A few words to remember it by"
        placeholderTextColor={p.muted}
        value={value}
        onChangeText={onChange}
        maxLength={SAVED_LINE_MAX}
        editable={!disabled}
        returnKeyType="done"
        onSubmitEditing={Platform.OS === 'web' ? onSubmit : undefined}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, { color: p.ink, borderColor: p.control }, focused && { borderColor: p.teal, borderWidth: 2, paddingHorizontal: 13 }, NO_WEB_OUTLINE]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  input: { height: 48, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 14, fontFamily: font.ui, fontSize: type.label.size },
});
