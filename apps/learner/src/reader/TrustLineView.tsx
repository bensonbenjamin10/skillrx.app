import type { TopicRead } from '@skillrx/contracts';

type TrustLine = TopicRead['trust'];
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from './theme';
import { trustParts } from './trust';

/**
 * The trust line on every note: under the title on phones (board "Warm-up"), at the foot of the section list on
 * tablet and web (board "Reader, tablet"). All of it comes from the signed-off version.
 */
export function TrustLineView({ trust, stacked }: { trust: TrustLine; stacked?: boolean }) {
  const t = useReaderTheme();
  const p = trustParts(trust);
  const text = [styles.text, { color: t.muted }];
  if (stacked)
    return (
      <View style={styles.stack} accessibilityLabel="About this note">
        <Text style={text}>{p.builtFrom}</Text>
        {p.guidelines ? <Text style={text}>{`Guidelines: ${p.guidelines}`}</Text> : null}
        <Text style={text}>{p.reviewer}</Text>
        <Text style={text}>{`Last reviewed ${p.reviewed}`}</Text>
      </View>
    );
  return (
    <View style={styles.row} accessibilityLabel="About this note">
      <Text style={text}>{p.book}</Text>
      {p.guidelines ? <Text style={text}>{p.guidelines}</Text> : null}
      <Text style={text}>{`${p.reviewer} · ${p.reviewed}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 4 },
  stack: { gap: 2, padding: 8 },
  text: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
});
