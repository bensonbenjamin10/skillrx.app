import { useUpdatesLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { useRef } from 'react';
import { FeedPage } from './FeedPage';
import { useFeed } from './feed/useFeed';
import { SplitPage } from './SplitPage';
import { UpdatePage } from './UpdatePage';
import { usePageTitle } from '../nav/usePageTitle';
import { headingOf } from './words';

/**
 * Daily updates (ADR-0038): See all (`slug` null) or one update. Where the window has room for both, both routes are
 * the same two panes, and See all opens its newest.
 */
export function UpdatesScreen({ slug, picked }: { slug: string | null; picked?: string | null }) {
  const { split } = useUpdatesLayout();
  if (split) return <Both slug={slug ?? picked ?? null} at={slug ? 'slug' : 'u'} />;
  if (slug) return <UpdatePage slug={slug} />;
  // A wide window turned upright keeps the update that was open; back is the list it was opened from.
  return picked ? <UpdatePage slug={picked} onBack={() => router.setParams({ u: undefined })} /> : <All />;
}

function All() {
  const feed = useFeed();
  usePageTitle(headingOf(feed.data?.subject ?? ''));
  return <FeedPage feed={feed} />;
}

function Both({ slug, at }: { slug: string | null; at: 'slug' | 'u' }) {
  const feed = useFeed();
  usePageTitle(headingOf(feed.data?.subject ?? ''));
  // The address names the open update, on the same page: nothing is mounted again as the doctor goes down the list.
  // With none picked, the newest as the page opened: one published meanwhile never takes the place of what is being read.
  const first = useRef<string | null>(null);
  first.current ??= feed.data?.updates[0]?.slug ?? null;
  return <SplitPage feed={feed} slug={slug ?? first.current} onPick={(next) => router.setParams({ [at]: next })} />;
}
