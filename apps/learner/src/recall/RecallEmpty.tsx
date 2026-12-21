import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { NOTHING_DUE, RECALL_ALREADY_DONE } from './copy';

/**
 * Recall with nothing to rate (round 3, A52): nothing due today, or today's recall already done. Laid out as the done
 * screen is (its title and line on the page, the way back to Today pinned under it on phones), so recall ends one way.
 */
export function RecallEmpty({ ratedToday, wide }: { ratedToday: number; wide: boolean }) {
  const c = ratedToday > 0 ? RECALL_ALREADY_DONE(ratedToday) : NOTHING_DUE;
  return (
    <View style={[styles.box, wide && styles.boxWide]} accessibilityLiveRegion="polite">
      <Text accessibilityRole="header" style={styles.title}>{c.title}</Text>
      <Text style={styles.line}>{c.body}</Text>
      <Text style={styles.where}>Recall never uses your reading minutes.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // No side inset of its own: the words line up with the Back to Today button under them.
  box: { paddingTop: 48, gap: space.sm },
  boxWide: { paddingTop: space.xxxl },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  where: { marginTop: space.md, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
