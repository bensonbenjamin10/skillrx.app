import type { TopicSummary } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { sectionsRead } from './stats';

/**
 * What the doctor did in the note, counted by the server (board "First win"), and the cards it made (R1-07) with the
 * line that says tomorrow starts with them.
 */
export function WinStats({ summary, cards }: { summary: TopicSummary; cards: number | null }) {
  const sections = sectionsRead(summary);
  const tiles = [
    { value: String(sections), label: sections === 1 ? 'section read' : 'sections read' },
    summary.checksAnswered
      ? { value: `${summary.checksRight} of ${summary.checksAnswered}`, label: summary.checksAnswered === 1 ? 'check right' : 'checks right' }
      : { value: String(summary.checks), label: 'checks inside' },
    cards === null ? null : { value: String(cards), label: cards === 1 ? 'card made' : 'cards made' },
  ].filter((t) => t !== null);
  return (
    <>
    <View style={styles.row}>
      {tiles.map((t) => (
        <View key={t.label} style={styles.tile} accessibilityLabel={`${t.value} ${t.label}`}>
          <Text style={styles.value}>{t.value}</Text>
          <Text style={styles.label}>{t.label}</Text>
        </View>
      ))}
    </View>
    {cards ? (
      <Text style={styles.next}>
        {cards === 1 ? 'Recall starts tomorrow with this card.' : `Recall starts tomorrow from these ${cards} cards.`} Anything you missed or guessed comes first.
      </Text>
    ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, marginTop: space.xl },
  tile: { flex: 1, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 14, padding: space.md, gap: 2 },
  value: { fontFamily: font.headingBold, fontSize: type.title.size, color: color.ink },
  label: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  next: { marginTop: space.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 14, paddingVertical: space.md, paddingHorizontal: 14, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary, overflow: 'hidden' },
});
