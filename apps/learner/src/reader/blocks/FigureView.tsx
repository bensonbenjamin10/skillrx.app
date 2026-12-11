import type { Block } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { PageRef } from './PageRef';
import { Rich } from './Rich';

type FigureBlock = Extract<Block, { type: 'figure' }>;
const KIND = { image: 'Image', diagram: 'Diagram', algorithm: 'Algorithm' } as const;

/**
 * A picture with its caption and credit (board "Reader, tablet"). If the picture cannot load (offline, a moved file),
 * its description stands in for it, so the note still reads.
 */
export function FigureView({ block, pageRef }: { block: FigureBlock; pageRef: string | null }) {
  const t = useReaderTheme();
  const [failed, setFailed] = useState(false);
  return (
    <View style={[styles.card, { borderColor: t.border, backgroundColor: t.surface }]}>
      {failed ? (
        <View style={[styles.missing, { backgroundColor: t.panel }]}>
          <Text style={[styles.alt, { color: t.secondary }]}>{block.alt}</Text>
        </View>
      ) : (
        <Image source={{ uri: block.url }} accessibilityLabel={block.alt} resizeMode="contain" onError={() => setFailed(true)} style={styles.image} />
      )}
      <Text style={[styles.caption, { color: t.secondary }]}>
        <Text style={{ fontFamily: font.uiSemibold, color: t.ink }}>{KIND[block.kind]}</Text>
        <PageRef label={pageRef} />
      </Text>
      {block.caption ? <Rich spans={block.caption} style={[styles.caption, { color: t.secondary }]} /> : null}
      <Text style={[styles.credit, { color: t.muted }]}>{block.credit}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.lg, padding: 16, gap: 6 },
  image: { width: '100%', aspectRatio: 4 / 3 },
  missing: { minHeight: 96, borderRadius: radius.md, padding: 14, justifyContent: 'center' },
  alt: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  caption: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  credit: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
});
