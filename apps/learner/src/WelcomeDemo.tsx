import { color, font, radius, space, type } from '@skillrx/tokens';
import { spaceKey } from '@skillrx/ui';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const OPTIONS = [
  { key: 'A', label: 'A. Lymphoma' },
  { key: 'B', label: 'B. Adult Still’s' },
] as const;
const WHY = {
  A: 'Not quite: it’s B. Lymphoma can cause fever and a high ferritin, but the salmon rash with fever spikes points to adult Still’s.',
  B: 'Right: it’s B. The pearl above told you so: fever spikes, salmon rash and a ferritin in the thousands.',
} as const;

/**
 * The Welcome board's sample: a pearl from a note and the quick check placed after it (approved 10 Dec 2026). The check
 * answers like the real one (device test 12 Dec: drawn as buttons that did nothing): a tap marks the pick and says why.
 */
export function WelcomeDemo() {
  const [pick, setPick] = useState<'A' | 'B' | null>(null);
  return (
    <View style={styles.card} accessibilityLabel="Sample from a Harrison’s note">
      <Text style={styles.source}>From a Harrison’s note · Fever of unknown origin</Text>
      <View style={styles.pearl}>
        <Text style={styles.pearlLabel}>Pearl</Text>
        <Text style={styles.pearlText}>Fever spikes + salmon rash + ferritin in the thousands: think adult Still’s.</Text>
      </View>
      <View style={styles.check}>
        <Text style={styles.checkStem}>Quick check, later in the note: salmon rash, ferritin 8,000?</Text>
        <View style={styles.options} accessibilityRole="radiogroup">
          {OPTIONS.map((o) => {
            const picked = pick === o.key;
            const mark = pick === null ? null : o.key === 'B' ? styles.right : picked ? styles.wrong : null;
            return (
              <Pressable
                key={o.key}
                accessibilityRole="radio"
                accessibilityState={{ checked: picked }}
                aria-checked={picked}
                onPress={() => setPick(o.key)}
                {...spaceKey(() => setPick(o.key))}
                style={({ pressed }) => [styles.option, mark, pressed && styles.pressed]}
              >
                <Text style={styles.optionText}>{o.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.hint} accessibilityLiveRegion="polite">
          {pick ? WHY[pick] : 'Answer, then see why your pick felt right'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.page, borderColor: color.pageBorder, borderWidth: 1, borderRadius: radius.xl, padding: space.lg, gap: space.md },
  source: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  pearl: { borderLeftWidth: 3, borderLeftColor: color.teal, paddingLeft: space.md, gap: 2 },
  pearlLabel: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.tealText },
  pearlText: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  check: { backgroundColor: color.surface, borderRadius: radius.md, borderColor: color.border, borderWidth: 1, padding: space.md, gap: space.sm },
  checkStem: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  options: { flexDirection: 'row', gap: space.sm },
  option: { flex: 1, minHeight: 44, justifyContent: 'center', borderColor: color.control, borderWidth: 1, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12 },
  optionText: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  right: { borderColor: color.teal, backgroundColor: color.tealTint },
  wrong: { borderColor: color.amber, backgroundColor: color.amberTint },
  pressed: { opacity: 0.7 },
  hint: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
