import { useMemo, useState } from 'react';
import { findBlocks } from './findView';
import type { useFind } from './useFind';

/** One book's results as blocks, and the groups the doctor opened with "Show all". */
export function useFindBlocks({ contents, found, stateOf }: Pick<ReturnType<typeof useFind>, 'contents' | 'found' | 'stateOf'>, query: string, inPart: number | null) {
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const blocks = useMemo(() => (contents && found ? findBlocks(contents, found, query, stateOf, open, inPart) : []), [contents, found, query, stateOf, open, inPart]);
  /** "Show all …", or, for "Open Sections", `toSections` with the part's number. */
  const more = (key: string, toSections: (n: number) => void) => (key.startsWith('part-open-') ? toSections(Number(key.slice('part-open-'.length))) : setOpen((o) => new Set(o).add(key)));
  return { blocks, more };
}
