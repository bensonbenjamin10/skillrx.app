import { color, font, radius, space, type } from '@skillrx/tokens';
import { spaceKey, Switch } from '@skillrx/ui';
import { useEffect, useId } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { AD_SWITCH, switchLine, type SwitchLine } from './copy';

/**
 * "Allow ad measurement" (boards AdOnNotice*, AdOnMeScreen*, AdOnStates): the first win's switch row, with what that
 * row lacks for this one (spec rule 17 and "For the build"): its line is the hint a screen reader hears, without the
 * leading "On." or "Off." the switch already says; the line is announced when it changes (a failure as an alert) and
 * drawn in red then; while saving only the switch dims, the words keep their colour. The apps announce a new line
 * (iOS has no live regions); the web describes the switch by its line and announces a change from a status region
 * beside the switch, not inside it (review M3).
 */
export function AdSwitchRow({ where, allowed, line = 'rest', busy, onToggle }: { where: 'notice' | 'me'; allowed: boolean; line?: SwitchLine; busy?: boolean; onToggle: () => void }) {
  const { shown, spoken } = switchLine(where, allowed, line);
  const failed = line === 'failed' || line === 'offline';
  const lineId = `ad-line-${useId().replace(/:/g, '')}`;
  const web = Platform.OS === 'web';
  useEffect(() => {
    if (!web && line !== 'rest') AccessibilityInfo.announceForAccessibility(spoken);
  }, [web, line, spoken]);
  return (
    <View>
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={AD_SWITCH}
        accessibilityHint={spoken}
        accessibilityState={{ checked: allowed, disabled: !!busy }}
        aria-describedby={web ? lineId : undefined}
        aria-checked={allowed}
        disabled={busy}
        onPress={onToggle}
        {...spaceKey(busy ? null : onToggle)}
        style={styles.row}
      >
        <View style={styles.text}>
          <Text style={styles.label}>{AD_SWITCH}</Text>
          <Text nativeID={lineId} style={[styles.line, failed && styles.failed]}>
            {shown}
          </Text>
        </View>
        <View style={busy ? styles.dim : null}>
          <Switch value={allowed} />
        </View>
      </Pressable>
      {web ? (
        <Text role={failed ? 'alert' : 'status'} aria-live={failed ? 'assertive' : 'polite'} style={styles.hidden}>
          {line === 'rest' ? '' : spoken}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.md, paddingVertical: space.sm, paddingHorizontal: 14 },
  text: { flex: 1 },
  label: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  failed: { color: color.danger },
  dim: { opacity: 0.5 },
  // Read by a screen reader, never seen.
  hidden: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
});
