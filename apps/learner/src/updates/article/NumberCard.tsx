import type { UpdateBlock } from '@skillrx/contracts';
import { filmLook, filmWords, font, radius, type, updateType } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { countTo } from '../film/countTo';
import { useGrow } from './useGrow';
import { useSeen } from './useSeen';

/** The one number to keep: large, and it counts up as it comes into view. */
export function NumberCard({ block }: { block: Extract<UpdateBlock, { type: 'number' }> }) {
  const { box, seen } = useSeen();
  const k = useGrow(seen);
  return (
    <View ref={box} accessible accessibilityLabel={`${block.value}${block.unit ? ` ${block.unit}` : ''}. ${block.line}`} style={styles.card}>
      <Text style={styles.value}>
        {countTo(block.value, k, true)}
        {block.unit ? <Text style={styles.unit}>{` ${block.unit}`}</Text> : null}
      </Text>
      <Text style={styles.line}>{block.line}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: filmLook.ocean.foot, borderRadius: radius.card, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 16, gap: 4 },
  value: { fontFamily: font.headingBold, ...updateType.number, color: filmWords.ink },
  unit: { fontFamily: font.heading, fontSize: updateType.heading.size, lineHeight: updateType.number.lineHeight },
  line: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: 23, color: filmWords.soft },
});
