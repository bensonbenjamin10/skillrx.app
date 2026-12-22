import { font, touchTarget, type } from '@skillrx/tokens';
import { spaceKey, Switch, useReaderLayout } from '@skillrx/ui';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { useReaderTheme } from '../theme';
import { inkOffHint } from './inkRows';

/**
 * "Show my ink" at the foot of My marks, over the typed-note field (boards PenMarksPhone, PenMarksPortrait,
 * PenMarksTablet, PenWeb2; PenStates "Ink hidden"): off, the note draws none of her ink, and her highlights and typed
 * notes stay; on phone and tablet a pen touching the note, or "Draw with a finger", shows it again (R1-170). On the
 * web it reports its state (`aria-checked`) and Space toggles it, as every switch row does (review M2).
 */
export function ShowMyInk({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  const t = useReaderTheme();
  const phone = useReaderLayout().contents === 'sheet';
  const toggle = () => onChange(!on);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      aria-checked={on}
      accessibilityLabel="Show my ink"
      accessibilityHint={on ? undefined : inkOffHint(Platform.OS === 'web' ? 'web' : phone ? 'phone' : 'tablet')}
      onPress={toggle}
      {...spaceKey(toggle)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text style={[styles.label, { color: t.ink }]}>Show my ink</Text>
      <Switch value={on} colors={{ on: t.teal, off: t.muted, thumb: t.surface }} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The words wrap before the switch is pushed out of a narrow panel (R1-176): the switch keeps its size.
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { flexShrink: 1, minWidth: 0, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  pressed: { opacity: 0.6 },
});
