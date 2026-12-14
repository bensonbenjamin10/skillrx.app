import type { LibraryHome } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PartRow } from './PartRow';
import { countOf, emptyParts, filtered, type Show } from './show';

/**
 * Home's parts in one card (boards LibHomePhone, LibHomeHighYieldPhone; rules 2 and 6): every part in book order; under
 * a filter the parts re-count, and a run of parts with none joins one quiet line. Today's topic and Continue name the
 * part that holds them.
 */
export function HomeParts({ home, show, onPart }: { home: LibraryHome; show: Show; onPart: (n: number) => void }) {
  const rows: ReactNode[] = [];
  let quiet: number[] = [];
  const flush = () => {
    if (quiet.length)
      rows.push(
        <Text key={`none-${quiet[0]}`} style={styles.none}>
          {emptyParts(quiet, show)}
        </Text>,
      );
    quiet = [];
  };
  for (const p of home.parts) {
    if (filtered(show) && countOf(p.counts, show) === 0) {
      quiet.push(p.number);
      continue;
    }
    flush();
    const tag = p.today ? 'today' : home.continue?.part === p.number ? 'continue' : null;
    rows.push(<PartRow key={p.number} number={p.number} title={p.title ?? 'Other chapters'} counts={p.counts} show={show} tag={tag} onPress={() => onPart(p.number)} />);
  }
  flush();
  return <View style={styles.card}>{rows}</View>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, paddingVertical: space.xs, overflow: 'hidden' },
  none: { paddingVertical: space.md, paddingHorizontal: space.lg, paddingLeft: space.lg + 32 + 14, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
