import { color, font, radius, space, type } from '@skillrx/tokens';
import { announceProps, Button, type Announce } from '@skillrx/ui';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';

const web = Platform.OS === 'web';

/**
 * A notice inside the plans (boards "Store purchase", PlansStates; gen.py `notice()`): a centred title at body size,
 * a centred line, an optional centred chip ("Checking · 0:04") and an optional small "Try again" pill, so it never
 * stands as a second full-width teal button over the plans' own (review U1). Announced as it appears, as `StatePanel`.
 */
export function PlansNotice({ title, body, chip, action, announce = 'status' }: { title: string; body?: string; chip?: string; action?: { label: string; onPress: () => void }; announce?: Announce }) {
  useEffect(() => {
    if (!web && announce === 'status') AccessibilityInfo.announceForAccessibility([title, body, chip].filter(Boolean).join(' '));
  }, [announce, title, body, chip]);
  return (
    <View {...announceProps(announce, web)} style={styles.box}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {chip ? (
        <View style={styles.chip}>
          <Text style={styles.chipText}>{chip}</Text>
        </View>
      ) : null}
      {action ? <Button size="md" label={action.label} onPress={action.onPress} style={styles.pill} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.sm, paddingVertical: 6, alignItems: 'stretch' },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink, textAlign: 'center' },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary, textAlign: 'center' },
  chip: { alignSelf: 'center', paddingVertical: space.xs, paddingHorizontal: 10, borderRadius: radius.pill, backgroundColor: color.stateChip },
  chipText: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  // The board's small pill: as wide as its words, centred (placement only; size and colour are the button's).
  pill: { alignSelf: 'center' },
});
