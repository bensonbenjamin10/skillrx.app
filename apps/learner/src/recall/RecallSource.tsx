import { color, font, radius, space, touchTarget } from '@skillrx/tokens';
import { Skeleton } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RichLine } from './RichLine';
import type { CardSource } from './useCardSource';

interface Props {
  source: CardSource;
  topicTitle: string;
  /** "back to card 4 after": the place recall keeps while the note is open. */
  backTo: string;
  onOpenNote: () => void;
}

/** The shapes of the block while the note loads: its label, three lines. */
const BONES = [{ h: 12, w: '60%' as const }, { h: 16 }, { h: 16 }, { h: 16, w: '70%' as const }];

/**
 * Beside the card on a wide tablet (board "Recall, tablet"): the block of the note the card came from, on the note's
 * cream page, with its kind, section and page, and "Open in note ›", which keeps recall's place. When the note no longer
 * has that block, the topic and the way into the note are still there.
 */
export function RecallSource({ source, topicTitle, backTo, onOpenNote }: Props) {
  const open = (
    <Pressable accessibilityRole="link" accessibilityLabel={`Open in note: ${topicTitle}, ${backTo}`} onPress={onOpenNote} style={styles.open}>
      <Text style={styles.openText}>Open in note ›</Text>
      <Text style={styles.openAfter}>{backTo}</Text>
    </Pressable>
  );
  return (
    <View style={styles.box}>
      <Text accessibilityRole="header" style={styles.heading}>From your note</Text>
      <View style={styles.page}>
        {source.state === 'loading' ? <Skeleton bones={BONES} label="Loading the block from your note" tint={color.pageBorder} /> : null}
        {source.state === 'ready' ? (
          <>
            <Text style={styles.label}>
              {source.view.label}
              {source.view.page ? <Text style={styles.ref}>{`  ${source.view.page}`}</Text> : null}
            </Text>
            <RichLine serif spans={source.view.text} style={styles.text} />
          </>
        ) : null}
        {source.state === 'none' ? <Text style={styles.label}>{topicTitle.toUpperCase()}</Text> : null}
        {open}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 14 },
  heading: { fontFamily: font.uiSemibold, fontSize: 13, color: color.textSecondary },
  page: { backgroundColor: color.page, borderWidth: 1, borderColor: color.pageBorder, borderRadius: radius.xl, padding: space.xl, gap: 10 },
  label: { fontFamily: font.uiSemibold, fontSize: 12, letterSpacing: 0.4, color: color.teal },
  ref: { fontFamily: font.ui, letterSpacing: 0, color: color.muted },
  text: { fontFamily: font.note, fontSize: 17, lineHeight: 26, color: color.text },
  open: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 6 },
  openText: { fontFamily: font.uiSemibold, fontSize: 14, color: color.teal },
  openAfter: { fontFamily: font.ui, fontSize: 14, color: color.muted },
});
