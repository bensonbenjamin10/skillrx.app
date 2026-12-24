import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { opensLine, usedLine, type LibraryLimit } from '../../meter/limitView';
import { DueCardsButton } from '../../recall/DueCardsButton';

/**
 * The open note at the daily limit (board LibrarySideLimit, rule 4, D-89): where Resume and its words were, "Opens at 4 am"
 * over why, then "Recall 8 cards now · free" when cards are due and See plans.
 */
export function PreviewLimit({ limit, due, onPlans }: { limit: LibraryLimit; due: number; onPlans: () => void }) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{opensLine(limit.resetsAt)}</Text>
      <Text style={styles.text}>{`${usedLine(limit.minutes)}. Your place is saved.`}</Text>
      <DueCardsButton due={due} />
      <Button label="See plans" variant="link" onPress={onPlans} style={styles.plans} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.xs, paddingVertical: space.lg, paddingHorizontal: 18, borderRadius: radius.card, backgroundColor: color.meterTint },
  title: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  text: { marginBottom: space.sm, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  plans: { alignSelf: 'flex-start', marginLeft: -space.sm },
});
