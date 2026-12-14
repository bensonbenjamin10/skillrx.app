import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, Skeleton } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { resultsHead, type SearchPick, type SearchRow } from './model';
import { ResultRow } from './ResultRow';
import type { SearchState } from './useSearch';

interface Props {
  search: SearchState;
  words: string;
  scope: SearchPick;
  chosen: string | null;
  onRow: (row: SearchRow) => void;
  onMore: () => void;
  onRetry: () => void;
  onClear: () => void;
  /** All shows a few of each; "Show all notes" picks Notes. */
  onScope: (s: SearchPick) => void;
  /** Rx's short answer, in its slot above the results (D-76). */
  card?: ReactNode;
  /** "Ask Rx a follow-up": the last row, after the results and their links (design P1). */
  last?: ReactNode;
}

const Bones = () => (
  <View style={styles.card}>
    <Skeleton bones={[{ h: 12, w: '45%' }, { h: 14, w: '85%' }, { h: 14, w: '70%' }]} label="Searching your notes" gap={space.sm} />
  </View>
);

/** What a search found (boards SearchResults*, SearchAskStates): looking, nothing found, a failure, or the results. */
export function SearchBody({ search, words, scope, chosen, onRow, onMore, onRetry, onClear, onScope, card, last }: Props) {
  if (search.state === 'looking')
    return (
      <View style={styles.list}>
        <Bones />
        <Bones />
        <Bones />
      </View>
    );
  if (search.state === 'failed')
    return (
      <View style={styles.card}>
        <Text style={styles.cardHead}>Couldn’t search just now</Text>
        <Text style={styles.cardBody}>Your words are kept. Try again in a moment.</Text>
        <Button variant="link" label="Try again" onPress={onRetry} style={styles.left} />
      </View>
    );
  if (search.state !== 'ready') return null;
  const { page } = search;
  if (!page.rows.length)
    return (
      <View style={styles.card}>
        <Text style={styles.cardHead}>{`Nothing in your ${scope === 'saved' ? 'saved items' : scope === 'questions' ? 'questions' : 'notes'} for “${words}”`}</Text>
        <Text style={styles.cardBody}>{scope === 'saved' ? 'Nothing you saved mentions it. Try All.' : scope === 'questions' ? 'No question mentions it. Check the spelling, or try Notes.' : 'Your notes don’t mention it. Check the spelling, or try a wider word.'}</Text>
        <Button variant="secondary" label="Clear search" onPress={onClear} />
      </View>
    );
  return (
    <View style={styles.list}>
      {card}
      <Text accessibilityRole="header" aria-level={2} style={styles.head}>
        {resultsHead(page)}
      </Text>
      {search.degraded ? <Text style={styles.note}>Found by your words only just now.</Text> : null}
      {page.partial ? <Text style={styles.note}>Some of what you saved couldn’t be searched just now.</Text> : null}
      {page.rows.map((r) => (
        <ResultRow key={r.key} row={r} chosen={r.key === chosen} onPress={() => onRow(r)} />
      ))}
      {page.more.notes || page.more.questions ? (
        <View style={styles.links}>
          {page.more.notes ? <Button variant="link" label="More in Notes ›" onPress={() => onScope('notes')} /> : null}
          {page.more.questions ? <Button variant="link" label="More in Questions ›" onPress={() => onScope('questions')} /> : null}
        </View>
      ) : null}
      {page.next ? <Button variant="secondary" label={search.moreFailed ? 'Couldn’t load more. Try again' : 'Show more'} busy={search.loadingMore} onPress={onMore} /> : null}
      {last}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
  head: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  note: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  card: { gap: space.sm, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  // The display face, as the board and the app's other state cards (design L2).
  cardHead: { fontFamily: font.heading, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  cardBody: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  left: { alignSelf: 'flex-start' },
  links: { flexDirection: 'row', gap: space.xl },
});
