import { color, font, level, space, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  kicker: { text: string; spoken?: string };
  title: string;
  /** Under the title: the note's name, or what a day with no note says. */
  line: string;
  large: boolean;
  /** A small third line ("Today’s recall is done."). */
  note?: string | null;
  /** How much of the note is behind her, 0 to 1. */
  progress?: number | null;
  children: ReactNode;
}

/** Today's main card, ink on the paper (ADR-0044, ADR-0045): what the day asks, in one line, then Rx's word and the buttons. */
export function InkCard({ kicker, title, line, large, note, progress, children }: Props) {
  return (
    <View style={[styles.card, large && styles.cardLarge]} accessibilityRole="summary">
      <View style={styles.words}>
        <Text style={styles.kicker} accessibilityLabel={kicker.spoken}>{kicker.text}</Text>
        <Text accessibilityRole="header" aria-level={2} style={[styles.title, large && styles.titleLarge]}>{title}</Text>
        <Text style={styles.line}>{line}</Text>
        {note ? <Text style={styles.line}>{note}</Text> : null}
      </View>
      {progress == null ? null : (
        <View style={styles.track} aria-hidden>
          <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, backgroundColor: color.ink, padding: space.xl, gap: 14, ...level.card },
  cardLarge: { paddingVertical: 26, paddingHorizontal: 28, gap: space.lg },
  words: { gap: 3 },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.sessionMark },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.onAccent },
  titleLarge: { fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line },
  line: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.asideText },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: color.sessionLine },
  fill: { height: 6, borderRadius: 3, backgroundColor: color.sessionMark },
});
