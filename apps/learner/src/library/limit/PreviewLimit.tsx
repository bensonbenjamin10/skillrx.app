import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { ClockGlyph } from '../../meter/ClockGlyph';
import { previewLine, type LibraryLimit } from '../../meter/limitView';
import { DueCardsButton } from '../../recall/DueCardsButton';

/**
 * The preview's foot at the daily limit (board ListTablet, rule 4, D-89): in place of Open, the grey line "Opens at
 * 4 am. Today’s 15 free minutes are used.", then "Recall 8 cards now · free" (filled) when cards are due and See plans
 * (outlined) under it.
 */
export function PreviewLimit({ limit, due, onPlans }: { limit: LibraryLimit; due: number; onPlans: () => void }) {
  return (
    <View style={styles.box}>
      <View style={styles.line}>
        <ClockGlyph color={color.textSecondary} />
        <Text style={styles.text}>{previewLine(limit)}</Text>
      </View>
      <DueCardsButton due={due} />
      <Button label="See plans" variant="secondary" colors={QUIET} onPress={onPlans} />
    </View>
  );
}

/** The outlined button reads in ink on a grey edge (board ListTablet), quieter than Recall. */
const QUIET = { text: color.ink, outline: color.control };

const styles = StyleSheet.create({
  box: { gap: space.sm },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.md, paddingHorizontal: space.md, borderRadius: radius.md, backgroundColor: color.meterTint },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.text },
});
