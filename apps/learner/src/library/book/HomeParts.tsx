import type { LibraryHome } from '@skillrx/contracts';
import { View } from 'react-native';
import { PartRow } from './PartRow';
import { countOf, filtered, type Show } from './show';

/**
 * The book's parts, in book order (boards Main, LibraryPhoneShort, LibraryUpright, LibrarySide), counted under the filter.
 * On one pane the parts it empties go. Beside the notes (`chosen`) every part stays, one tap away, and `onChosenAt` says
 * where the open one stands once it is laid out, so the list can start there.
 */
export function HomeParts({ home, show, onPart, chosen, gutter, onChosenAt }: { home: LibraryHome; show: Show; onPart: (n: number) => void; chosen?: number | null; gutter?: number; onChosenAt?: (y: number) => void }) {
  const beside = chosen !== undefined;
  return (
    <View>
      {home.parts.map((p) =>
        !beside && filtered(show) && countOf(p.counts, show) === 0 ? null : (
          <View key={p.number} onLayout={beside && p.number === chosen ? (e) => onChosenAt?.(e.nativeEvent.layout.y) : undefined}>
            <PartRow number={p.number} title={p.title ?? 'Other chapters'} counts={p.counts} show={show} today={p.today} onPress={() => onPart(p.number)} chosen={beside ? chosen === p.number : undefined} gutter={gutter} />
          </View>
        ),
      )}
    </View>
  );
}
