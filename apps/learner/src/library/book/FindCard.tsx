import { SEARCH_QUERY_MIN, type LibraryHome, type SearchNoteHit } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Skeleton } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AskRxRow } from './AskRxRow';
import { FindContents } from './FindContents';
import type { FindBlock, FindRow } from './findView';
import { Marked } from './Marked';
import type { NotesHits } from './useFind';

interface Props {
  query: string;
  blocks: FindBlock[];
  /** Null while the contents load. */
  ready: boolean;
  /** One letter: too short to look for anything yet. */
  short: boolean;
  failed: boolean;
  onRetry: () => void;
  notes: NotesHits;
  parts: LibraryHome['parts'];
  onRow: (row: FindRow) => void;
  /** The note previewed beside the results: its row is lit. */
  lit?: string | null;
  onMore: (open: string) => void;
  onHit: (hit: SearchNoteHit) => void;
  /** "See all ›": Search, in Notes, with these words. */
  onSeeAll: () => void;
  /** "Ask Rx about …": Search, with these words, and Rx asked there. */
  onAskRx: () => void;
  /** What the subject's other books hold, after this one's (a subject with several). */
  others?: ReactNode;
}

/**
 * Find's results, edge to edge (boards LibFindPhone, LibFindTablet, LibFindMore, LibStates): what the contents hold, then the first
 * hits inside the notes with "See all ›" (Search, in Notes). Nothing found in the contents says so, and the notes still
 * answer. Last, "Ask Rx about …" (D-76), wherever the notes can be searched.
 */
export function FindCard({ query, blocks, ready, short, failed, onRetry, notes, parts, onRow, lit = null, onMore, onHit, onSeeAll, onAskRx, others }: Props) {
  const q = query.trim();
  if (short) return null;
  return (
    <View style={styles.card}>
      <FindContents query={query} blocks={blocks} ready={ready} failed={failed} onRetry={onRetry} parts={parts} onRow={onRow} lit={lit} onMore={onMore} quiet={!!others} />
      {others}
      <Notes notes={notes} onHit={onHit} onSeeAll={onSeeAll} />
      {notes.state === 'offline' || q.length < SEARCH_QUERY_MIN ? null : <AskRxRow words={q} onPress={onAskRx} />}
    </View>
  );
}

function Notes({ notes, onHit, onSeeAll }: { notes: NotesHits; onHit: (hit: SearchNoteHit) => void; onSeeAll: () => void }) {
  if (notes.state === 'idle') return null;
  if (notes.state === 'offline') return <Text style={[styles.foot, styles.rule]}>Searching inside the notes, and Ask Rx, need a connection.</Text>;
  if (notes.state === 'failed') return <Text style={[styles.foot, styles.rule]}>Couldn’t search inside the notes just now.</Text>;
  if (notes.state === 'loading')
    return (
      <View style={[styles.pad, styles.rule]}>
        <Skeleton bones={[{ h: 12, w: '30%' }, { h: 14, w: '90%' }]} label="Searching inside the notes" gap={space.sm} />
      </View>
    );
  if (!notes.hits.length) return null;
  return (
    <View style={styles.rule}>
      <View style={styles.notesHead}>
        <Text accessibilityRole="header" aria-level={2} style={[styles.head, styles.grow]}>{`Inside the notes · ${notes.total}${notes.more ? '+' : ''}`}</Text>
        <Pressable accessibilityRole="link" accessibilityLabel="See all results in Search" onPress={onSeeAll} style={({ pressed }) => [styles.seeAll, pressed && styles.pressed]}>
          <Text style={styles.moreText}>See all ›</Text>
        </Pressable>
      </View>
      {notes.hits.map((h) => (
        <Pressable
          key={`${h.topic.slug}-${h.anchor.block}-${h.anchor.part ?? ''}`}
          accessibilityRole="button"
          accessibilityLabel={`${h.topic.title}${h.section ? `, ${h.section}` : ''}: ${h.excerpt}`}
          onPress={() => onHit(h)}
          style={({ pressed }) => [styles.hit, pressed && styles.pressed]}
        >
          <Text style={styles.hitKicker} numberOfLines={1}>{[h.topic.title, h.section].filter(Boolean).join(' · ')}</Text>
          <Marked text={h.excerpt} marks={h.matches} style={styles.hitText} numberOfLines={3} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: space.sm },
  pad: { paddingHorizontal: space.xl, paddingVertical: space.md, gap: space.sm },
  pressed: { opacity: 0.7 },
  head: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.xs, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  notesHead: { flexDirection: 'row', alignItems: 'flex-end' },
  grow: { flex: 1 },
  seeAll: { minHeight: 44, justifyContent: 'flex-end', paddingHorizontal: space.xl, paddingBottom: space.xs },
  moreText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.tealText },
  rule: { borderTopWidth: 1, borderTopColor: color.border, marginTop: space.sm },
  foot: { paddingHorizontal: space.xl, paddingVertical: space.md, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  hit: { paddingHorizontal: space.xl, paddingVertical: space.sm, gap: 2 },
  hitKicker: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  hitText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
});
