import type { ComponentRef } from 'react';
import type { RecallCard } from '@skillrx/contracts';
import { color, font, radius, space, touchTarget } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusWhen } from './focus';
import { chipOf, plain, splitBack } from './model';
import { RichLine } from './RichLine';

interface Props {
  card: RecallCard;
  revealed: boolean;
  wide: boolean;
  /** "Card 2 of 6", read with the prompt. */
  position: string;
  /** Focus goes to the prompt as the card opens (after a rating, so focus is never lost; the position is read with it). */
  focus: boolean;
  onReveal: () => void;
  /** Opens the note at the block the card came from. */
  onOpenNote: () => void;
  /** The topic and "Open in note" under the card; off on a wide tablet, where the source block beside it has them. */
  withSource?: boolean;
}

/**
 * One recall card (boards "Recall", "Recall, tablet", "Recall, web"): the question side first (why it is here, amber for
 * a miss, and the prompt), then, after a tap on the card or "Show answer", the answer, what the doctor picked when it
 * was a quick check, and where it comes from with "Open in note" (which keeps recall's place).
 */
export function RecallCardView({ card, revealed, wide, position, focus, onReveal, onOpenNote, withSource = true }: Props) {
  const prompt = useFocusWhen<ComponentRef<typeof View>>(focus);
  const chip = chipOf(card);
  const { answer, why } = splitBack(card);
  const miss = chip.tone === 'miss';
  const body = (
    <>
      <View style={styles.chips}>
        <Text style={[styles.chip, miss ? styles.chipMiss : styles.chipNote]}>{chip.label}</Text>
        {chip.kind ? <Text style={styles.kind}>{chip.kind}</Text> : null}
      </View>
      <RichLine serif spans={card.front} style={[styles.front, wide && styles.frontWide]} />
      {revealed ? (
        <View style={styles.answer}>
          <Text style={styles.answerLabel}>ANSWER</Text>
          <RichLine serif spans={answer} style={[why ? styles.answerText : styles.back, wide && (why ? styles.answerWide : styles.backWide)]} />
          {why ? <RichLine spans={why} style={[styles.why, wide && styles.whyWide]} /> : null}
          {card.youPicked ? (
            <Text style={styles.picked}>
              {`You picked ${card.youPicked.option}. `}
              {card.youPicked.text.map((s) => s.text).join('')}
              {card.youPicked.sure ? ' · you were sure' : ''}
            </Text>
          ) : null}
        </View>
      ) : (
        <View style={styles.hidden}>
          <Text style={styles.hint}>Think of the answer, then tap the card to see it.</Text>
        </View>
      )}
    </>
  );
  return (
    <View style={[styles.card, wide && styles.cardWide]}>
      {revealed ? (
        <View style={styles.inner} accessibilityLiveRegion="polite">{body}</View>
      ) : (
        <Pressable
          ref={prompt}
          accessibilityRole="button"
          accessibilityLabel={`${position}. ${chip.label}. ${plain(card.front)}`}
          accessibilityHint="Shows the answer"
          onPress={onReveal}
          style={styles.inner}
        >
          {body}
        </Pressable>
      )}
      {withSource ? (
        <View style={styles.source}>
          <Text numberOfLines={1} style={styles.topic}>{card.topicTitle}</Text>
          <Pressable accessibilityRole="link" accessibilityLabel={`Open in note: ${card.topicTitle}. Recall keeps your place.`} onPress={onOpenNote} style={styles.open}>
            <Text style={styles.openText}>Open in note ›</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.end} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, paddingTop: space.xl, paddingHorizontal: space.xl, paddingBottom: space.sm },
  cardWide: { paddingTop: 28, paddingHorizontal: space.xxxl, paddingBottom: space.md },
  inner: { gap: 14 },
  chips: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.sm },
  chip: { fontFamily: font.uiSemibold, fontSize: 12, borderRadius: 10, paddingVertical: 3, paddingHorizontal: space.sm, overflow: 'hidden' },
  chipMiss: { color: color.amberText, backgroundColor: color.amberTint },
  chipNote: { color: color.tealText, backgroundColor: color.tealTint },
  kind: { fontFamily: font.ui, fontSize: 12, color: color.muted },
  front: { fontFamily: font.note, fontSize: 19, lineHeight: 28, color: color.ink },
  frontWide: { fontSize: 21, lineHeight: 31 },
  answer: { borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: color.control, paddingTop: 14, gap: space.sm },
  answerLabel: { fontFamily: font.uiSemibold, fontSize: 12, letterSpacing: 0.4, color: color.teal },
  back: { fontFamily: font.note, fontSize: 17, lineHeight: 26, color: color.ink },
  backWide: { fontSize: 19, lineHeight: 29 },
  answerText: { fontFamily: font.noteSemibold, fontSize: 19, lineHeight: 28, color: color.ink },
  answerWide: { fontSize: 21, lineHeight: 30 },
  why: { fontFamily: font.ui, fontSize: 15, lineHeight: 22, color: color.textSecondary },
  whyWide: { fontSize: 16, lineHeight: 24 },
  picked: { fontFamily: font.ui, fontSize: 13, lineHeight: 18, color: color.muted },
  hidden: { borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: color.control, paddingTop: 14, paddingBottom: space.xs },
  hint: { fontFamily: font.ui, fontSize: 13, lineHeight: 18, color: color.muted },
  source: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, marginTop: space.xs },
  topic: { flex: 1, fontFamily: font.ui, fontSize: 13, color: color.muted },
  end: { height: space.md },
  open: { minHeight: touchTarget, justifyContent: 'center' },
  openText: { fontFamily: font.uiSemibold, fontSize: 13, color: color.teal },
});
