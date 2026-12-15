import { font, touchTarget, type } from '@skillrx/tokens';
import { Switch } from '@skillrx/ui';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * "Show my ink" at the foot of My marks, over the typed-note field (boards PenMarksPhone, PenMarksPortrait,
 * PenMarksTablet, PenWeb2; PenStates "Ink hidden"): off, the note draws none of her ink, and her highlights and typed
 * notes stay; a pen touching the note shows it again (R1-170).
 */
export function ShowMyInk({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  const t = useReaderTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel="Show my ink"
      accessibilityHint={on ? undefined : 'Your highlights and typed notes stay. A pen touching the note shows your ink again'}
      onPress={() => onChange(!on)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text style={[styles.label, { color: t.ink }]}>Show my ink</Text>
      <Switch value={on} colors={{ on: t.teal, off: t.muted, thumb: t.surface }} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  pressed: { opacity: 0.6 },
});
