import type { UpdateFeed } from '@skillrx/contracts';
import { color, font, type } from '@skillrx/tokens';
import { BarScreen, Skeleton, StatePanel, StatusStrip, useUpdatesLayout } from '@skillrx/ui';
import { StyleSheet, Text } from 'react-native';
import { FilterChips } from './feed/FilterChips';
import { StoryCard } from './feed/StoryCard';
import type { Feed } from './feed/useFeed';
import { backTo, openUpdate } from './open';
import { StateOf } from './StateOf';
import { endOf, headingOf, noneOf } from './words';

/** See all on one page: phones and upright tablets (boards FeedPhone, FeedUpright). It ends: there is no endless feed. */
export function FeedPage({ feed }: { feed: Feed }) {
  const { feed: l, layoutClass } = useUpdatesLayout();
  const phone = layoutClass === 'phone';
  const { load, data, shown, filter } = feed;
  return (
    <BarScreen title={headingOf(data?.subject ?? '')} onBack={() => backTo('/today')} column={{ width: l.width, top: phone ? 14 : 18, foot: phone ? 28 : 40, gap: phone ? 14 : 18 }} refreshing={feed.refreshing} onRefresh={feed.refresh}>
      {load.state === 'failed' ? <StateOf failure={load.failure} onRetry={feed.retry} thing="updates" /> : null}
      {load.state === 'loading' ? <Skeleton label="Loading updates" gap={phone ? 14 : 18} bones={[{ h: 44, r: 22 }, { h: phone ? 380 : 480, r: 18 }, { h: phone ? 380 : 212, r: 18 }]} /> : null}
      {data ? (
        <>
          {feed.stale ? <StatusStrip text="Can’t reach SkillRx. Showing the last list." action={{ label: 'Try again', onPress: feed.refresh }} /> : null}
          {data.updates.length ? <FilterChips on={filter} saved={feed.anySaved} onPick={feed.setFilter} bleed={l.gutter} /> : null}
          {shown.map((u, i) => (
            <StoryCard key={u.slug} update={u} width={l.width} shape={phone ? 'phone' : i === 0 ? 'first' : 'side'} onOpen={() => openUpdate(u.slug)} />
          ))}
          <Ending data={data} feed={feed} />
        </>
      ) : null}
    </BarScreen>
  );
}

function Ending({ data, feed }: { data: UpdateFeed; feed: Feed }) {
  if (!data.updates.length) return <StatePanel announce="status" title={`Nothing new in ${data.subject || 'your subject'} yet`} body="When a guideline, a trial or an approval changes your subject, it appears here once a doctor has checked it." fill />;
  if (!feed.shown.length) return <Text style={styles.end}>{noneOf(feed.filter, data.subject)}</Text>;
  return feed.filter === 'all' ? <Text style={styles.end}>{endOf(data.subject)}</Text> : null;
}

const styles = StyleSheet.create({ end: { paddingTop: 10, paddingBottom: 6, textAlign: 'center', fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, color: color.muted } });
