import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Switch } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, Pressable, type PressableProps, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { setShortcutsOn, useShortcutsOn } from '../nav/shortcutPref';

const DETAIL_ID = 'shortcuts-row-detail';
// The row's own outline is the ring: the browser's is not drawn over it.
const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as ViewStyle) : null;

/**
 * Me's "Keyboard shortcuts" row on the web (board WebIslandKeys): the whole row is the switch, on by default; a tap,
 * Enter or Space flips it at once. Off, no keys are read and no tab shows its keys. The label is the switch's name
 * and the quieter line its description. From the keyboard the row shows the 2-point teal ring.
 */
export function ShortcutsRow() {
  const on = useShortcutsOn();
  const [ring, setRing] = useState(false);
  const flip = () => setShortcutsOn(!on);
  // A switch answers Space as well as Enter; the press handler only knows Enter for a role that is not a button.
  const keys = {
    onKeyDown: (e: { key: string; repeat?: boolean; preventDefault: () => void }) => {
      if (e.key !== ' ') return;
      e.preventDefault();
      // A held key flips it once.
      if (!e.repeat) flip();
    },
  } as unknown as PressableProps;
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="Keyboard shortcuts"
      aria-describedby={DETAIL_ID}
      aria-checked={on}
      accessibilityState={{ checked: on }}
      onPress={flip}
      {...keys}
      onFocus={(e) => setRing(!!(e.target as unknown as { matches?: (selector: string) => boolean }).matches?.(':focus-visible'))}
      onBlur={() => setRing(false)}
      style={({ pressed }) => [styles.row, NO_WEB_OUTLINE, ring && styles.ring, pressed && styles.pressed]}
    >
      <View style={styles.words}>
        <Text style={styles.label}>Keyboard shortcuts</Text>
        <Text nativeID={DETAIL_ID} style={styles.detail}>G then T, P, L or M opens a tab</Text>
      </View>
      <Switch value={on} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The row reaches a little past its words on both sides so that the ring, drawn inside it, clears them and the rules
  // above and below.
  row: { minHeight: touchTarget + 12, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, paddingHorizontal: space.sm, marginHorizontal: -space.sm, borderRadius: radius.md },
  ring: { outlineStyle: 'solid', outlineWidth: 2, outlineColor: color.teal, outlineOffset: -2 },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  label: { fontFamily: font.uiMedium, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  detail: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
