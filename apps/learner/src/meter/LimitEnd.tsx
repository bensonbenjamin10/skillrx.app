import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { FootBlock } from '../reader/FootBlock';
import { ThemedButton } from '../reader/ThemedButton';
import { ThemedLink } from '../reader/ThemedLink';
import { useReaderTheme } from '../reader/theme';
import { useStartRecall } from '../recall/useStartRecall';
import { stopButtons, stopWords } from './limitView';

/**
 * Where the note stops at the limit (board ReaderPhoneLimit; rule 11, D-89): after the section the doctor was in, never
 * mid-sentence. "You finished this section", when free reading is back, then "Recall 8 cards" (filled; recall is never
 * metered) when cards are due, and See plans. The count comes from the reader, read once as the limit starts (review
 * H1); until it is known the two wait together, their room kept, so Recall is never put in before See plans.
 */
export function LimitEnd({ nothingOpen, resetsAt, due, onPlans }: { nothingOpen: boolean; resetsAt: string | null; due: number | null; onPlans: () => void }) {
  const t = useReaderTheme();
  const { starting, start } = useStartRecall();
  const buttons = stopButtons(due);
  const words = stopWords(nothingOpen, resetsAt);
  return (
    <View style={styles.wrap}>
      <FootBlock tint={t.meter} label="Daily limit">
        <Text accessibilityRole="header" style={[styles.title, { color: t.ink }]}>{words.title}</Text>
        <Text style={[styles.line, { color: t.secondary }]}>{words.line}</Text>
        <View style={styles.row}>
          {buttons?.recall ? <ThemedButton label={starting ? 'Starting…' : `Recall ${due} ${due === 1 ? 'card' : 'cards'}`} busy={starting} onPress={() => void start()} /> : null}
          {buttons ? <ThemedLink label="See plans" strong onPress={onPlans} /> : null}
        </View>
      </FootBlock>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 20 },
  title: { marginBottom: 4, fontFamily: font.heading, fontSize: type.headline.size, lineHeight: type.headline.line },
  line: { marginBottom: 12, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line },
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 20 },
});
