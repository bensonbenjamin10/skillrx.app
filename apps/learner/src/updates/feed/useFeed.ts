import { useMemo, useState } from 'react';
import { useTabLoad } from '../../states/useTabLoad';
import { FEED_KEY } from '../keys';
import { type Filter, matches } from '../words';

/** See all's list and the filter on it. */
export function useFeed() {
  const page = useTabLoad(FEED_KEY, (c) => c.updates.feed());
  const [filter, setFilter] = useState<Filter>('all');
  const data = page.load.state === 'ready' ? page.load.data : null;
  const shown = useMemo(() => (data?.updates ?? []).filter((u) => matches(u, filter)), [data, filter]);
  return { ...page, data, shown, filter, setFilter, anySaved: !!data?.updates.some((u) => u.saved) };
}
export type Feed = ReturnType<typeof useFeed>;
