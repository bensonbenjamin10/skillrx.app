import { color, font, radius, space, type } from '@skillrx/tokens';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { InkPreview } from '../reader/ink/InkPreview';
import { DIMMED_OPACITY } from '../reader/ink/paint';
import { asWritten } from '../reader/ink/preview';
import { cardInkLabel } from './cardInk';
import type { CardSource } from './source';
import { useCardInk } from './useCardInk';

/** The tallest her ink stands on a card's back: a line or two of handwriting. */
const CARD_INK_MAX = 72;

/**
 * Under a card's answer (board PenAcrossApp, "Card · back"; R1-173, behind the pen's switch): her ink on the block the
 * card was made from, read-only and as written, on the note's cream with "From the note: <section>". The card's own
 * "Open in note" (under it on a phone; beside the card on a wide tablet and the web) goes to that paragraph. Nothing
 * when the card has no source block or she wrote nothing there. Phones, tablets and the web alike: the web reads ink.
 */
export function CardInk({ slug, source }: { slug: string; source: CardSource }) {
  const view = source.state === 'ready' ? source.view : null;
  const ink = useCardInk(view ? slug : null, view?.block ?? null);
  const placed = useMemo(() => (ink ? asWritten(ink.lines) : []), [ink]);
  if (!view || !ink || !placed.length) return null;
  const label = cardInkLabel(view.section);
  return (
    <View accessible accessibilityLabel={`Your ink. ${label}`} style={styles.box}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.ink}>
        <InkPreview lines={placed} maxHeight={CARD_INK_MAX} opacity={ink.dimmed ? DIMMED_OPACITY : undefined} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: space.md, backgroundColor: color.page, borderRadius: radius.md, padding: space.md, marginTop: space.xs },
  label: { flexBasis: 120, flexGrow: 1, flexShrink: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  ink: { flexBasis: 160, flexGrow: 2, minWidth: 0 },
});
