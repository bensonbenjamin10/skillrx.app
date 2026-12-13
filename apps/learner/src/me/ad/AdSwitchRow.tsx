import { color, font, radius, space, type } from '@skillrx/tokens';
import { Switch } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AD_SWITCH, switchLine, type SwitchLine } from './copy';

/**
 * "Allow ad measurement" (boards AdOnNotice*, AdOnMeScreen*, AdOnStates): the first win's switch row, with what that
 * row lacks for this one (spec rule 17 and "For the build"): its line is the hint a screen reader hears, without the
 * leading "On." or "Off." the switch already says; the line is announced when it changes (a failure as an alert) and
 * drawn in red then; while saving only the switch dims, the words keep their colour.
 */
export function AdSwitchRow({ where, allowed, line = 'rest', busy, onToggle }: { where: 'notice' | 'me'; allowed: boolean; line?: SwitchLine; busy?: boolean; onToggle: () => void }) {
  const { shown, spoken } = switchLine(where, allowed, line);
  const failed = line === 'failed' || line === 'offline';
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={AD_SWITCH}
      accessibilityHint={spoken}
      accessibilityState={{ checked: allowed, disabled: !!busy }}
      disabled={busy}
      onPress={onToggle}
      style={styles.row}
    >
      <View style={styles.text}>
        <Text style={styles.label}>{AD_SWITCH}</Text>
        <Text
          style={[styles.line, failed && styles.failed]}
          role={failed ? 'alert' : 'status'}
          aria-live={failed ? 'assertive' : 'polite'}
          accessibilityLiveRegion={failed ? 'assertive' : 'polite'}
          numberOfLines={1}
        >
          {shown}
        </Text>
      </View>
      <View style={busy ? styles.dim : null}>
        <Switch value={allowed} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.md, paddingVertical: space.sm, paddingHorizontal: 14 },
  text: { flex: 1 },
  label: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  failed: { color: color.danger },
  dim: { opacity: 0.5 },
});
