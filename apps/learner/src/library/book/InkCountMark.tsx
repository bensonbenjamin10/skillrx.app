import { color, font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { PenGlyph } from '../../reader/ink/pen/PenGlyph';

/**
 * A note she wrote in (board PenAcrossApp, "Library: where you wrote"; R1-173): a small teal pill with a pen and how
 * many parts of the note carry her ink. Drawing only: the row's name says it (`inkCountLabel`).
 */
export function InkCountMark({ n }: { n: number }) {
  return (
    <View style={styles.pill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.glyph}>
        <View style={styles.scaled}>
          <PenGlyph kind="pen" colour={color.tealText} />
        </View>
      </View>
      <Text style={styles.n}>{n}</Text>
    </View>
  );
}

const GLYPH = 12;

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: color.tealTint },
  // The pen bar's 20 px drawing, shown at 12.
  glyph: { width: GLYPH, height: GLYPH, alignItems: 'center', justifyContent: 'center' },
  scaled: { width: 20, height: 20, transform: [{ scale: GLYPH / 20 }] },
  n: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.tealText },
});
