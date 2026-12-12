import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Skeleton } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RichLine } from './RichLine';
import { RX_COPY } from './rx';
import { sourceSide, type CardSource } from './source';

interface Props {
  source: CardSource;
  /** The card's answer is showing: only then the block's words (they are what the card asks for). */
  revealed: boolean;
  topicTitle: string;
  /** "You’ll come back to card 4.": the place recall keeps while the note is open. */
  backTo: string;
  onOpenNote: () => void;
}

/** The shapes of the block while the note loads: its label, three lines. */
const BONES = [{ h: 12, w: '60%' as const }, { h: 16 }, { h: 16 }, { h: 16, w: '70%' as const }];

/**
 * Beside the card on a wide tablet and on the web (board "Recall, tablet"; round 2, A51, the same panel on both): once the answer shows, the block of the note the card came
 * from, on the note's cream page, with its kind, section and page, and "Open in note ›", which keeps recall's place. On
 * the question side (and when the note no longer has that block) only the topic and the way into the note: the block
 * would give the answer away.
 */
export function RecallSource({ source, revealed, topicTitle, backTo, onOpenNote }: Props) {
  const side = sourceSide(source, revealed);
  const open = (
    <View>
      <Pressable accessibilityRole="link" accessibilityLabel={`Open in note: ${topicTitle}. ${backTo}`} onPress={onOpenNote} style={styles.open}>
        <Text style={styles.openText}>Open in note ›</Text>
      </Pressable>
      <Text style={styles.openAfter}>{backTo}</Text>
    </View>
  );
  return (
    <View style={styles.box}>
      {/* The section is the heading; "From your note" is said once, as the eyebrow (A3-16). */}
      <Text accessibilityRole="header" style={styles.heading}>{side.kind === 'block' ? side.view.section : 'From your note'}</Text>
      <View style={styles.page}>
        {side.kind === 'loading' ? <Skeleton bones={BONES} label="Loading this part of your note" tint={color.pageBorder} /> : null}
        {side.kind === 'block' ? (
          <>
            <Text style={styles.label}>
              {side.view.kind ? `From your note · ${side.view.kind}` : 'From your note'}
              {side.view.page ? <Text style={styles.ref}>{`  ${side.view.page}`}</Text> : null}
            </Text>
            <RichLine serif spans={side.view.text} style={styles.text} />
          </>
        ) : null}
        {side.kind === 'topic' ? <Text style={styles.label}>{topicTitle}</Text> : null}
        {open}
      </View>
      <Text style={styles.foot}>{RX_COPY.sourceFoot}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 14 },
  heading: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.textSecondary },
  page: { backgroundColor: color.page, borderWidth: 1, borderColor: color.pageBorder, borderRadius: radius.xl, padding: space.xl, gap: 10 },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size, color: color.teal },
  ref: { fontFamily: font.ui, letterSpacing: 0, color: color.muted },
  text: { fontFamily: font.note, fontSize: type.note.size, lineHeight: type.note.line, color: color.text },
  open: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  openText: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.teal },
  foot: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  openAfter: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
