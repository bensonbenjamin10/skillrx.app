import { color, font, radius, space, type } from '@skillrx/tokens';
import { hasFinePointer } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

/** The search over a picker's list. It takes the cursor at once with a mouse; on a touch screen the keyboard waits for a tap. */
export function FindField({ hint, value, onChange }: { hint: string; value: string; onChange: (v: string) => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.row, focused && styles.focused]}>
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden>
        <Path d="M11 4a7 7 0 1 0 .01 0M16 16l4 4" stroke={color.muted} strokeWidth={1.9} strokeLinecap="round" />
      </Svg>
      <TextInput
        accessibilityLabel={hint}
        placeholder={hint}
        placeholderTextColor={color.muted}
        value={value}
        onChangeText={(v) => onChange(v.slice(0, 40))}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={hasFinePointer()}
        clearButtonMode="while-editing"
        returnKeyType="search"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, NO_WEB_OUTLINE]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 52, marginTop: space.xs, paddingHorizontal: space.lg, borderRadius: radius.lg, borderWidth: 1.5, borderColor: color.control, backgroundColor: color.surface },
  focused: { borderColor: color.teal },
  input: { flex: 1, minHeight: 48, fontFamily: font.ui, fontSize: type.body.size, color: color.ink },
});
