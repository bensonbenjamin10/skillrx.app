import type { ComponentRef } from 'react';
import type { RecallCard, RecallRating } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLayoutEffect, useRef } from 'react';
import { FOCUSABLE_ON_WEB, NO_FOCUS_RING, useFocusWhen } from './focus';
import { ratingHint, type ForgotNext } from './model';
import { RX_COPY } from './rx';

/** Rx on these buttons (R1-26): a typed answer turns Show answer into Check my answer; after, Rx's suggestion is outlined. */
export interface RxButtons {
  draft: boolean;
  checking: boolean;
  /** A new angle (board RecallAngle): Check my answer and Show answer side by side from the start. */
  both: boolean;
  onCheck: () => void;
  onShow: () => void;
  suggested: RecallRating | null;
}

/** A tap that began on the button in this place before the answer opened is not a rating (fix: review 11 Dec). */
export const RATE_LOCK_MS = 400;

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
export function RatingButtons({ card, revealed, forgot, onReveal, onRate, rx }: { card: RecallCard; revealed: boolean; forgot: ForgotNext; onReveal: () => void; onRate: (r: RecallRating) => void; rx?: RxButtons }) {
  const ask = useFocusWhen<ComponentRef<typeof Text>>(revealed);
  const suggested = revealed ? (rx?.suggested ?? null) : null;
  // The lock starts when the answer opens or Rx's suggestion moves the filled button, never on a re-mount (a resize).
  const openedAt = useRef(0);
  const was = useRef({ revealed, suggested });
  useLayoutEffect(() => {
    if (revealed && (!was.current.revealed || was.current.suggested !== suggested)) openedAt.current = Date.now();
    was.current = { revealed, suggested };
  }, [revealed, suggested]);
  const onRateNow = (r: RecallRating) => {
    if (Date.now() - openedAt.current >= RATE_LOCK_MS) onRate(r);
  };
  const show = rx?.onShow ?? onReveal;
  const pair = !!rx && (rx.draft || rx.checking || rx.both);
  const before = rx && !pair ? RX_COPY.typedHint : 'Recall it first';
  return (
    <View style={styles.box}>
      <Text ref={ask} {...FOCUSABLE_ON_WEB} style={[styles.ask, NO_FOCUS_RING]}>{suggested ? RX_COPY.suggests(suggested) : revealed ? 'How did it go?' : before}</Text>
      {revealed ? (
        <View style={styles.row}>
          {RATINGS.map((r) => {
            // Rx's suggestion is the filled button; with none, Got it is, as on the approved board.
            const main = suggested ? r.rating === suggested : r.rating === 'gotIt';
            const hint = ratingHint(r.rating, card, forgot);
            return (
              <Pressable
                key={r.rating}
                accessibilityRole="button"
                accessibilityLabel={`${r.label}, ${hint}`}
                onPress={() => onRateNow(r.rating)}
                style={({ pressed }) => [styles.button, main ? styles.main : styles.plain, pressed && styles.dim]}
              >
                <Text style={[styles.label, main && styles.labelMain]}>{r.label}</Text>
                <Text style={[styles.hint, main && styles.hintMain]}>{hint}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : pair ? (
        <View style={styles.row}>
          <Pressable accessibilityRole="button" onPress={show} style={({ pressed }) => [styles.button, styles.plain, pressed && styles.dim]}>
            <Text style={styles.label}>{rx.both ? RX_COPY.justShow : RX_COPY.show}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ busy: rx.checking, disabled: rx.checking || !rx.draft }}
            disabled={rx.checking || !rx.draft}
            onPress={rx.onCheck}
            style={({ pressed }) => [styles.button, styles.main, !rx.draft && !rx.checking && styles.off, pressed && styles.dim]}
          >
            <Text style={[styles.label, styles.labelMain]}>{rx.checking ? RX_COPY.checking : RX_COPY.check}</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={show} style={({ pressed }) => [styles.button, styles.main, styles.show, pressed && styles.dim]}>
          <Text style={[styles.label, styles.labelMain]}>Show answer</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 10 },
  ask: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  button: { flex: 1, minHeight: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: space.sm },
  show: { flex: 0 },
  plain: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.control },
  main: { backgroundColor: color.teal },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink },
  labelMain: { color: color.onAccent },
  hint: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
  hintMain: { color: color.onAccentSoft },
  dim: { opacity: 0.85 },
  off: { opacity: 0.5 },
});
