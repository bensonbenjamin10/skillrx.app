import type { ComponentRef } from 'react';
import type { RecallCard, RecallRating } from '@skillrx/contracts';
import { color, font, radius, space } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FOCUSABLE_ON_WEB, NO_FOCUS_RING, useFocusWhen } from './focus';
import { ratingHint, type ForgotNext } from './model';

const RATINGS: ReadonlyArray<{ rating: RecallRating; label: string }> = [
  { rating: 'forgot', label: 'Forgot' },
  { rating: 'hard', label: 'Hard' },
  { rating: 'gotIt', label: 'Got it' },
];

/**
 * Under the card (boards "Recall", "Recall, web"): before the answer, one button that shows it; after, "How did it go?"
 * and Forgot (again today) / Hard (tomorrow) / Got it (when the server says it comes back). The same height either way,
 * so nothing under the card moves when the answer opens. As the answer opens, focus moves to "How did it go?" (the
 * button that was focused is gone), so the next Tab is Forgot.
 */
export function RatingButtons({ card, revealed, forgot, onReveal, onRate }: { card: RecallCard; revealed: boolean; forgot: ForgotNext; onReveal: () => void; onRate: (r: RecallRating) => void }) {
  const ask = useFocusWhen<ComponentRef<typeof Text>>(revealed);
  return (
    <View style={styles.box}>
      <Text ref={ask} {...FOCUSABLE_ON_WEB} style={[styles.ask, NO_FOCUS_RING]}>{revealed ? 'How did it go?' : 'Recall it first'}</Text>
      {revealed ? (
        <View style={styles.row}>
          {RATINGS.map((r) => {
            const main = r.rating === 'gotIt';
            const hint = ratingHint(r.rating, card, forgot);
            return (
              <Pressable
                key={r.rating}
                accessibilityRole="button"
                accessibilityLabel={`${r.label}, ${hint}`}
                onPress={() => onRate(r.rating)}
                style={({ pressed }) => [styles.button, main ? styles.main : styles.plain, pressed && styles.dim]}
              >
                <Text style={[styles.label, main && styles.labelMain]}>{r.label}</Text>
                <Text style={[styles.hint, main && styles.hintMain]}>{hint}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={onReveal} style={({ pressed }) => [styles.button, styles.main, styles.show, pressed && styles.dim]}>
          <Text style={[styles.label, styles.labelMain]}>Show the answer</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 10 },
  ask: { fontFamily: font.ui, fontSize: 13, color: color.muted, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  button: { flex: 1, minHeight: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: space.sm },
  show: { flex: 0 },
  plain: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.control },
  main: { backgroundColor: color.teal },
  label: { fontFamily: font.uiSemibold, fontSize: 15, color: color.ink },
  labelMain: { color: color.onAccent },
  hint: { fontFamily: font.ui, fontSize: 12, color: color.muted },
  hintMain: { color: color.onAccentSoft },
  dim: { opacity: 0.85 },
});
