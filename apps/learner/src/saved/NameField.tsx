import { SAVED_LABEL_NAME_MAX } from '@skillrx/contracts';
import { font, radius, savedLabelDot, type } from '@skillrx/tokens';
import { announceProps } from '@skillrx/ui';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import { NAME_COUNT_FROM } from './model';
import type { SavedPalette } from './palette';
import type { NamingView } from './useSaveSheet';

const WEB = Platform.OS === 'web';
/** The field's teal edge shows focus, so the browser's own focus ring is off (RN-Web accepts 'none'). */
const NO_WEB_OUTLINE = WEB ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

interface Props {
  naming: NamingView;
  onChange: (text: string) => void;
  /** The keyboard's "next": on to Your line. It never saves. */
  onNext: () => void;
  disabled?: boolean;
  palette: SavedPalette;
}

/**
 * The name of a new label, in the chips' place (boards SaveLabelNew*, SaveLabelStates; rules 1 and 4 to 6 of the
 * pill's Save and Highlight spec): one field, 48 high, with the dot of the colour the label will get before the name.
 * It takes the keyboard as it comes. Under it one grey line says the label is made by the save, or that the doctor
 * has this name already; from 20 characters a count stands at the line's right. The count is said at 20 and at 24.
 */
export function NameField({ naming, onChange, onNext, disabled, palette: p }: Props) {
  const [focused, setFocused] = useState(true);
  const n = naming.name.trim().length;
  const said = n === NAME_COUNT_FROM || n === SAVED_LABEL_NAME_MAX ? `${n} of ${SAVED_LABEL_NAME_MAX} characters` : '';
  // The line is the field's hint, so it is heard as the field takes the keyboard: it is said again only when it changes.
  const first = useRef(true);
  useEffect(() => {
    if (!WEB && !first.current) AccessibilityInfo.announceForAccessibility(naming.line);
    first.current = false;
  }, [naming.line]);
  useEffect(() => {
    if (said && !WEB) AccessibilityInfo.announceForAccessibility(said);
  }, [said]);
  return (
    <View style={styles.wrap}>
      <View style={[styles.box, { borderColor: p.control }, focused && { borderColor: p.teal, borderWidth: 2, paddingHorizontal: 13 }]}>
        <View style={[styles.dot, { backgroundColor: savedLabelDot[naming.colour] }]} />
        <TextInput
          accessibilityLabel="New label"
          accessibilityHint={naming.line}
          placeholder="Name your label"
          placeholderTextColor={p.muted}
          value={naming.name}
          onChangeText={onChange}
          maxLength={SAVED_LABEL_NAME_MAX}
          editable={!disabled}
          autoFocus
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={onNext}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, { color: p.ink }, NO_WEB_OUTLINE]}
        />
      </View>
      <View style={styles.under}>
        <Text {...announceProps('status', WEB)} style={[styles.hint, styles.line, { color: p.muted }]}>{naming.line}</Text>
        {naming.count ? <Text style={[styles.hint, { color: p.muted }]}>{naming.count}</Text> : null}
        {WEB ? <Text aria-live="polite" style={styles.said}>{said}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  box: { height: 48, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  input: { flex: 1, minWidth: 0, alignSelf: 'stretch', fontFamily: font.ui, fontSize: type.label.size },
  under: { flexDirection: 'row', gap: 12 },
  line: { flex: 1, minWidth: 0 },
  hint: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  // Not seen, only said.
  said: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
});
