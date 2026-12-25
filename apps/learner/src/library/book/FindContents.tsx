import type { LibraryHome } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, Skeleton } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FindRowView } from './FindRows';
import type { FindBlock, FindRow } from './findView';
import { PartRow } from './PartRow';
import { SHOW_ALL } from './show';

interface Props {
  query: string;
  blocks: FindBlock[];
  ready: boolean;
  failed: boolean;
  onRetry: () => void;
  parts: LibraryHome['parts'];
  onRow: (row: FindRow) => void;
  /** The note previewed beside the results: its row is lit. */
  lit?: string | null;
  onMore: (open: string) => void;
  /** Nothing found is said by the line over the results, or not at all. */
  quiet: boolean;
}

/** What one book's contents hold for the words typed: its rows, its loading shapes, or that its contents did not load. */
export function FindContents({ query, blocks, ready, failed, onRetry, parts, onRow, lit = null, onMore, quiet }: Props) {
  const q = query.trim();
  if (failed && !ready)
    return (
      <View style={styles.pad}>
        <Text style={styles.body}>Couldn’t load the book’s contents.</Text>
        <Button variant="link" label="Try again" onPress={onRetry} />
      </View>
    );
  if (!ready)
    return (
      <View style={styles.pad}>
        <Skeleton bones={[{ h: 14, w: '40%' }, { h: 16, w: '80%' }, { h: 14, w: '60%' }]} label="Loading the contents" gap={space.sm} />
      </View>
    );
  if (blocks.length === 0) return quiet ? null : <Text style={[styles.body, styles.pad]}>{`No part, section, chapter or note is called “${q}”.`}</Text>;
  return blocks.map((b) => {
    if (b.kind === 'head') return <Text key={b.key} accessibilityRole="header" aria-level={2} style={styles.head}>{b.text}</Text>;
    if (b.kind === 'eyebrow') return <Text key={b.key} style={styles.eyebrow}>{b.text}</Text>;
    if (b.kind === 'more')
      return (
        <Pressable key={b.key} accessibilityRole="button" onPress={() => onMore(b.open)} style={({ pressed }) => [styles.more, pressed && styles.pressed]}>
          <Text style={styles.moreText}>{`${b.text} ›`}</Text>
        </Pressable>
      );
    const row = b.row;
    if (row.kind === 'part') {
      const p = parts.find((x) => x.number === row.number);
      return p ? <PartRow key={b.key} number={p.number} title={p.title ?? 'Other chapters'} counts={p.counts} show={SHOW_ALL} today={p.today} onPress={() => onRow(row)} /> : null;
    }
    return <FindRowView key={b.key} row={row} lit={row.kind === 'note' && row.slug === lit} onPress={() => onRow(row)} />;
  });
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: space.xl, paddingVertical: space.md, gap: space.sm },
  pressed: { opacity: 0.7 },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  head: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.xs, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  eyebrow: { paddingHorizontal: space.xl, paddingTop: space.md, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, letterSpacing: 0.6, color: color.tealText },
  more: { minHeight: 44, justifyContent: 'center', paddingHorizontal: space.xl },
  moreText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.tealText },
});
