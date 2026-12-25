import type { TopicSummary } from '@skillrx/contracts';
import { color, font, numerals, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { sectionsRead } from './stats';

/**
 * What the doctor did in the note, counted by the server (the Open notes boards), and the cards it made (R1-07) with the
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
        <View key={t.label} style={styles.tile} accessible accessibilityLabel={`${t.value} ${t.label}`}>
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
    <View style={styles.end} />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm },
  tile: { flex: 1, alignItems: 'center' },
  value: { fontFamily: font.headingBold, fontSize: type.noteTitle.size, lineHeight: type.noteTitle.line, color: color.tealText, textAlign: 'center', ...numerals },
  label: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center' },
  next: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  end: { height: space.lg },
});
