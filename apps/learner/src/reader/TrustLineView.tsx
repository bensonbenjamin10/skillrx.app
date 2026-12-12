import type { TopicRead } from '@skillrx/contracts';
import { font, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from './theme';
import { trustParts } from './trust';

type TrustLine = TopicRead['trust'];

/**
 * The trust line on every note: under the title on phones (board "Warm-up"), at the foot of the section list on
 * tablet and web (board "Reader, tablet"). All of it comes from the signed-off version. Who reviewed it and when stay in
 * view; the book and guidelines fold into "Sources (N) ›" (round 2, A26, A28), so the line is one line, not ten.
 */
export function TrustLineView({ trust, stacked }: { trust: TrustLine; stacked?: boolean }) {
  const t = useReaderTheme();
  const [open, setOpen] = useState(false);
  const p = trustParts(trust);
  const text = [styles.text, { color: t.muted }];
  const sources = [p.book, ...trust.guidelines];
  const toggle = (
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`Sources, ${sources.length}`} onPress={() => setOpen((o) => !o)} hitSlop={(touchTarget - type.small.line) / 2}>
      <Text style={[styles.text, styles.link, { color: t.tealText }]}>{`Sources (${sources.length}) ${open ? '‹' : '›'}`}</Text>
    </Pressable>
  );
  return (
    <View style={stacked ? styles.stack : styles.wrap} accessibilityLabel="About this note">
      <View style={stacked ? styles.stack : styles.row}>
        <Text style={text}>{`${p.reviewer} · ${p.reviewed}`}</Text>
        {toggle}
      </View>
      {open ? (
        <View style={styles.list}>
          {sources.map((s) => (
            <Text key={s} style={text}>{s}</Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: 4 },
  stack: { gap: 4, padding: 8 },
  list: { gap: 2 },
  text: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  link: { fontFamily: font.uiSemibold },
});
