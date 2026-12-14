import type { LibraryPart } from '@skillrx/contracts';
import { HeadBlock } from './HeadBlock';
import { partHeadLine, partTitle } from './show';

/**
 * A part's head on its own page (boards LibPartPhone, LibPartPortrait), under "‹ Library": PART 5 as an eyebrow, the
 * book's own name as the page's title, how much is read and how many chapters have notes, the bar, and Today's topic
 * as a one-line strip when this part holds it (rule 1).
 */
export function PartHead({ part, onToday, level = 1 }: { part: LibraryPart; onToday: (slug: string) => void; level?: 1 | 2 }) {
  const c = part.counts;
  const today = part.today;
  return (
    <HeadBlock
      eyebrow={part.number > 0 ? `PART ${part.number}` : null}
      title={partTitle(part)}
      line={partHeadLine(c)}
      bar={c.read > 0 && c.notes > 0 ? c.read / c.notes : null}
      today={today ? { text: `${today.title}${today.section !== null ? ` · Section ${today.section}` : ''}`, onPress: () => onToday(today.slug) } : null}
      level={level}
    />
  );
}
