import { font, radius, space, touchTarget } from '@skillrx/tokens';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { type Announce, announceProps, paletteWith, spokenStatus, type StatePalette } from './states';

const web = Platform.OS === 'web';

export interface StateAction {
  label: string;
  onPress: () => void;
  /** `primary`: the teal button; `quiet`: the plain secondary below it ("Use another method"). */
  kind?: 'primary' | 'quiet';
  disabled?: boolean;
}

export interface StatePanelProps {
  title: string;
  body?: string;
  /** A quiet status chip under the text ("3 answers waiting to sync", "Checking · 0:42"). */
  chip?: string;
  actions?: readonly StateAction[];
  /** `alert` for a failure to act on, `status` for a change the doctor may keep working through. */
  announce?: Announce;
  palette?: Partial<StatePalette>;
  /** False: no card of its own (inside a sheet or a card that already frames it). */
  framed?: boolean;
}

/**
 * The one state card (board "States"): offline, an error with Try again, a payment pending or failed, notifications
 * off. A title, a quieter line, an optional status chip and up to two actions, each at least 44pt. Announced as it
 * appears, so a screen reader hears the change without hunting for it (`announceProps`).
 */
export function StatePanel({ title, body, chip, actions = [], announce = 'alert', palette, framed = true }: StatePanelProps) {
  const p = paletteWith(palette);
  // Phone and tablet: a status is spoken politely as it appears or changes (the web uses role="status").
  useEffect(() => {
    if (!web && announce === 'status') AccessibilityInfo.announceForAccessibility(spokenStatus([title, body, chip]));
  }, [announce, title, body, chip]);
  return (
    <View {...announceProps(announce, web)} style={[styles.box, framed && [styles.framed, { backgroundColor: p.surface, borderColor: p.border }]]}>
      <Text style={[styles.title, { color: p.title }]}>{title}</Text>
      {body ? <Text style={[styles.body, { color: p.body }]}>{body}</Text> : null}
      {chip ? (
        <View style={[styles.chip, { backgroundColor: p.chip }]}>
          <Text style={[styles.chipText, { color: p.quiet }]}>{chip}</Text>
        </View>
      ) : null}
      {actions.map((a) =>
        a.kind === 'quiet' ? (
          <Pressable key={a.label} accessibilityRole="button" accessibilityState={{ disabled: !!a.disabled }} disabled={a.disabled} onPress={a.onPress} style={styles.quiet}>
            <Text style={[styles.quietText, { color: p.quiet }]}>{a.label}</Text>
          </Pressable>
        ) : (
          <Pressable
            key={a.label}
            accessibilityRole="button"
            accessibilityState={{ disabled: !!a.disabled }}
            disabled={a.disabled}
            onPress={a.onPress}
            style={({ pressed }) => [styles.primary, { backgroundColor: p.accent }, (pressed || a.disabled) && styles.dim]}
          >
            <Text style={[styles.primaryText, { color: p.onAccent }]}>{a.label}</Text>
          </Pressable>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 10 },
  framed: { padding: 18, borderRadius: radius.xl, borderWidth: 1 },
  title: { fontFamily: font.ui, fontSize: 15, lineHeight: 21 },
  body: { fontFamily: font.ui, fontSize: 13, lineHeight: 18 },
  chip: { alignSelf: 'flex-start', minHeight: 36, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.pill },
  chipText: { fontFamily: font.ui, fontSize: 13 },
  primary: { minHeight: touchTarget, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg },
  primaryText: { fontFamily: font.uiSemibold, fontSize: 15 },
  quiet: { minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
  quietText: { fontFamily: font.ui, fontSize: 14 },
  dim: { opacity: 0.6 },
});
