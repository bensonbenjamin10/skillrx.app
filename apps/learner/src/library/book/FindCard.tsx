import { SEARCH_QUERY_MIN, type LibraryHome, type SearchNoteHit } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, Skeleton } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AskRxRow } from './AskRxRow';
import { FindRowView } from './FindRows';
import type { FindBlock, FindRow } from './findView';
import { Marked } from './Marked';
import { PartRow } from './PartRow';
import { SHOW_ALL } from './show';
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
}

/**
 * Find's card (boards LibFindPhone, LibFindTablet, LibFindMore, LibStates): what the contents hold, then the first
 * hits inside the notes with "See all ›" (Search, in Notes). Nothing found in the contents says so, and the notes still
 * answer. Last, "Ask Rx about …" (D-76), wherever the notes can be searched.
 */
export function FindCard({ query, blocks, ready, short, failed, onRetry, notes, parts, onRow, lit = null, onMore, onHit, onSeeAll, onAskRx }: Props) {
  const q = query.trim();
  if (short) return null;
  return (
    <View style={styles.card}>
      {failed && !ready ? (
        <View style={styles.pad}>
          <Text style={styles.body}>Couldn’t load the book’s contents.</Text>
          <Button variant="link" label="Try again" onPress={onRetry} />
        </View>
      ) : !ready ? (
        <View style={styles.pad}>
          <Skeleton bones={[{ h: 14, w: '40%' }, { h: 16, w: '80%' }, { h: 14, w: '60%' }]} label="Loading the contents" gap={space.sm} />
        </View>
      ) : blocks.length === 0 ? (
        <Text style={[styles.body, styles.pad]}>{`No part, section, chapter or note is called “${q}”.`}</Text>
      ) : (
        blocks.map((b) => {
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
            return p ? <PartRow key={b.key} number={p.number} title={p.title ?? 'Other chapters'} counts={p.counts} show={SHOW_ALL} tag={p.today ? 'today' : null} onPress={() => onRow(row)} /> : null;
          }
          return <FindRowView key={b.key} row={row} lit={row.kind === 'note' && row.slug === lit} onPress={() => onRow(row)} />;
        })
      )}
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
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, paddingVertical: space.sm, overflow: 'hidden' },
  pad: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.sm },
  pressed: { opacity: 0.7 },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  head: { paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.xs, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  eyebrow: { paddingHorizontal: space.lg, paddingTop: space.md, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, letterSpacing: 0.6, color: color.tealText },
  notesHead: { flexDirection: 'row', alignItems: 'flex-end' },
  grow: { flex: 1 },
  seeAll: { minHeight: 44, justifyContent: 'flex-end', paddingHorizontal: space.lg, paddingBottom: space.xs },
  more: { minHeight: 44, justifyContent: 'center', paddingHorizontal: space.lg },
  moreText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.tealText },
  rule: { borderTopWidth: 1, borderTopColor: color.border, marginTop: space.sm },
  foot: { paddingHorizontal: space.lg, paddingVertical: space.md, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  hit: { paddingHorizontal: space.lg, paddingVertical: space.sm, gap: 2 },
  hitKicker: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  hitText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
});
