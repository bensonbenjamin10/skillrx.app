import type { ComponentRef } from 'react';
import type { RecallCard, RecallRating } from '@skillrx/contracts';
import { color, font, type } from '@skillrx/tokens';
import { Button, ButtonRow } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { useLayoutEffect, useRef } from 'react';
import { KeyCap } from './KeyCap';
import { FOCUSABLE_ON_WEB, NO_FOCUS_RING, useFocusWhen } from './focus';
import { ratingHint, type ForgotNext } from './model';
import { RX_COPY } from './rx';

/** Rx on these buttons (R1-26): a typed answer adds Check answer beside Show answer; after, Rx's suggestion is outlined. */
export interface RxButtons {
  draft: boolean;
  checking: boolean;
  /** A new angle (board RecallAngle): Check my answer and Show answer side by side from the start. */
  both: boolean;
  onCheck: () => void;
  onShow: () => void;
  suggested: RecallRating | null;
  /** Rx was asked and could not check: no rating is filled, since a filled one would read as Rx's advice (A3-06). */
  gaveWay: boolean;
}

/** A tap that began on the button in this place before the answer opened is not a rating (fix: review 11 Dec). */
export const RATE_LOCK_MS = 400;

const RATINGS: ReadonlyArray<{ rating: RecallRating; label: string; key: string }> = [
  { rating: 'forgot', label: 'Forgot', key: '1' },
  { rating: 'hard', label: 'Hard', key: '2' },
  { rating: 'gotIt', label: 'Got it', key: '3' },
];

/**
 * Under the card (boards "Recall", "Recall, web"): before the answer, one button that shows it; after, "How did it go?"
 * and Forgot (again today) / Hard (tomorrow) / Got it (when the server says it comes back). The same height either way,
 * so nothing under the card moves when the answer opens. As the answer opens, focus moves to "How did it go?" (the
 * button that was focused is gone), so the next Tab is Forgot. With `keys` (the web, once a hardware keyboard is in
 * use) each button shows its key: Space, then 1 2 3.
 */
export function RatingButtons({ card, revealed, forgot, onReveal, onRate, rx, keys = false }: { card: RecallCard; revealed: boolean; forgot: ForgotNext; onReveal: () => void; onRate: (r: RecallRating) => void; rx?: RxButtons; keys?: boolean }) {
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
  const cap = (k: string, filled: boolean) => (keys ? <KeyCap k={k} tint={filled ? color.onAccent : color.tealText} /> : undefined);
  return (
    <View style={styles.box}>
      <Text ref={ask} {...FOCUSABLE_ON_WEB} style={[styles.ask, NO_FOCUS_RING]}>{suggested ? RX_COPY.suggests(suggested) : revealed ? 'How did it go?' : ''}</Text>
      {revealed ? (
        <View style={styles.row}>
          {RATINGS.map((r) => {
            // Rx's suggestion is the filled button; when Rx could not check, none is; with no answer typed, Got it is, as
            // on the approved board.
            const main = suggested ? r.rating === suggested : rx?.gaveWay ? false : r.rating === 'gotIt';
            return (
              <Button
                key={r.rating}
                label={r.label}
                hint={ratingHint(r.rating, card, forgot)}
                variant={main ? 'primary' : 'secondary'}
                icon={cap(r.key, main)}
                compact
                onPress={() => onRateNow(r.rating)}
                style={styles.one}
              />
            );
          })}
        </View>
      ) : pair ? (
        // Side by side, or stacked full width below 360 so neither label wraps (A3-08).
        <ButtonRow>
          <Button label={rx.both ? RX_COPY.justShow : RX_COPY.show} variant="secondary" icon={cap('Space', false)} onPress={show} />
          <Button label={rx.checking ? RX_COPY.checking : RX_COPY.check} busy={rx.checking} disabled={!rx.draft} onPress={rx.onCheck} />
        </ButtonRow>
      ) : (
        <Button label="Show answer" icon={cap('Space', true)} onPress={show} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 10 },
  // Kept as an empty line before the answer (round 2, A49: the field's label and hint already guide), so nothing moves.
  ask: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, minHeight: type.caption.line, color: color.muted, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  one: { flex: 1 },
});
