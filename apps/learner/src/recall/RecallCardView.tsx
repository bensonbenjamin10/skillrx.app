import type { ComponentRef, ReactNode } from 'react';
import type { RecallCard } from '@skillrx/contracts';
import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusWhen } from './focus';
import { chipOf, plain, splitBack } from './model';
import { RichLine } from './RichLine';
import { type Angle, RX_COPY } from './rx';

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
  /** Rx's new angle on a card that came back (board RecallAngle): its stem replaces the card's front; the answer stays. */
  angle?: Angle | null;
  /** Under the question, before the answer: "Your answer · optional" (board RecallAsk). Outside the tap target. */
  field?: ReactNode;
  /** Above the answer once Rx has checked: what the doctor wrote and Rx's line (board RecallChecked). */
  checked?: ReactNode;
  /** Under the answer: why it slips for this doctor, and reporting the check. */
  verdict?: ReactNode;
  /** Under the answer: her ink on the card's source block, read-only (R1-173, board PenAcrossApp; the pen on only). */
  ink?: ReactNode;
}

/**
 * One recall card (boards "Recall", "Recall, tablet", "Recall, web"): the question side first (why it is here, amber for
 * a miss, and the prompt), then, after a tap on the card or "Show answer", the answer, what the doctor picked when it
 * was a quick check, and where it comes from with "Open in note" (which keeps recall's place).
 */
export function RecallCardView({ card, revealed, wide, position, focus, onReveal, onOpenNote, withSource = true, angle = null, field = null, checked = null, verdict = null, ink = null }: Props) {
  const prompt = useFocusWhen<ComponentRef<typeof View>>(focus);
  const chip = angle ? { label: RX_COPY.angleChip, kind: RX_COPY.angleKind, tone: 'miss' as const } : chipOf(card);
  const front = angle ? [{ text: angle.stem }] : card.front;
  const { answer, why } = splitBack(card);
  const miss = chip.tone === 'miss';
  const body = (
    <>
      <View style={styles.chips}>
        <Text style={[styles.chip, miss ? styles.chipMiss : styles.chipNote]}>{chip.label}</Text>
        {chip.kind ? <Text style={styles.kind}>{chip.kind}</Text> : null}
      </View>
      {/* One rule (round 4, R4-03): the question shrinks in every revealed state, checked or not (board RecallPortrait). */}
      <RichLine serif spans={front} style={[styles.front, wide && styles.frontWide, revealed ? styles.frontSmall : null]} />
      {angle ? <Text style={styles.angle}>{RX_COPY.angleLine(angle.page)}</Text> : null}
      {revealed ? (
        <View style={styles.answer}>
          {checked}
          <Text style={styles.answerLabel}>Answer</Text>
          <RichLine serif spans={answer} style={[why ? styles.answerText : styles.back, wide && (why ? styles.answerWide : styles.backWide)]} />
          {why ? <RichLine spans={why} style={[styles.why, wide && styles.whyWide]} /> : null}
          {/* What they picked belongs to the card's own wording, and repeats what "You wrote" already says. */}
          {card.youPicked && !angle && !checked ? (
            <Text style={styles.picked}>
              {`You picked ${card.youPicked.option}. `}
              {card.youPicked.text.map((s) => s.text).join('')}
              {card.youPicked.sure ? ' · you were sure' : ''}
            </Text>
          ) : null}
          {ink}
          {verdict}
        </View>
      ) : field ? null : (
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
          accessibilityLabel={`${position}. ${chip.label}. ${plain(front)}`}
          accessibilityHint="Shows the answer"
          onPress={onReveal}
          style={styles.inner}
        >
          {body}
        </Pressable>
      )}
      {!revealed && field ? <View style={styles.field}>{field}</View> : null}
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
  chip: { fontFamily: font.uiSemibold, fontSize: type.small.size, borderRadius: 10, paddingVertical: 3, paddingHorizontal: space.sm, overflow: 'hidden' },
  chipMiss: { color: color.amberText, backgroundColor: color.amberTint },
  chipNote: { color: color.tealText, backgroundColor: color.tealTint },
  kind: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
  front: { fontFamily: font.note, fontSize: type.noteLarge.size, lineHeight: type.noteLarge.line, color: color.ink },
  frontWide: { fontSize: type.title.size, lineHeight: type.title.line },
  frontSmall: { fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  answer: { borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: color.control, paddingTop: 14, gap: space.sm },
  answerLabel: { fontFamily: font.uiSemibold, fontSize: type.small.size, color: color.teal },
  back: { fontFamily: font.note, fontSize: type.note.size, lineHeight: type.note.line, color: color.ink },
  backWide: { fontSize: type.noteLarge.size, lineHeight: type.noteLarge.line },
  answerText: { fontFamily: font.noteSemibold, fontSize: type.noteLarge.size, lineHeight: type.noteLarge.line, color: color.ink },
  answerWide: { fontSize: type.title.size, lineHeight: type.title.line },
  why: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  whyWide: { fontSize: type.body.size, lineHeight: type.body.line },
  picked: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  angle: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  field: { borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: color.control, paddingTop: 14, marginTop: 14 },
  hidden: { borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: color.control, paddingTop: 14, paddingBottom: space.xs },
  hint: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  source: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, marginTop: space.xs },
  topic: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  end: { height: space.md },
  open: { minHeight: touchTarget, justifyContent: 'center' },
  openText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.teal },
});
