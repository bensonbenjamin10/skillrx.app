import { color, font, radius, space, type } from '@skillrx/tokens';
import { spaceKey, Switch } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * One way to be reminded, as a row with a switch (board "First win"): the whole row toggles it, and the switch is a
 * full-size control (the one `Switch`, 51×31) rather than a 20-point box. The switch itself takes no touches, so one tap toggles once.
 */
export function ChannelRow({ label, hint, checked, onToggle, disabled, locked }: { label: string; hint?: string; checked: boolean; onToggle: () => void; disabled?: boolean; /** Cannot be changed here, but stays readable and reachable by keyboard and screen reader, so its hint (why, and the way back) is heard. */ locked?: boolean }) {
  const inert = !!disabled || !!locked;
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={hint ? `${label}. ${hint}` : label} accessibilityState={{ checked, disabled: inert }} aria-checked={checked} aria-disabled={inert || undefined} disabled={disabled} onPress={inert ? undefined : onToggle} {...spaceKey(inert ? null : onToggle)} style={[styles.row, hint ? styles.tall : null, disabled && styles.off]}>
      <View style={styles.text}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <View style={locked && styles.lockedSwitch}>
        <Switch value={checked} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.md, paddingVertical: space.sm, paddingHorizontal: 14 },
  tall: { minHeight: 60 },
  off: { opacity: 0.55 },
  /** A locked row keeps its words readable; only its switch is faded, so it does not read as one to tap. */
  lockedSwitch: { opacity: 0.4 },
  text: { flex: 1 },
  label: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  hint: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
});
