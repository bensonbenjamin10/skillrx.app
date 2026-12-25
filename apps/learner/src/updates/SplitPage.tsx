import { color, font, space, type } from '@skillrx/tokens';
import { BackButton, SideBySide, Skeleton, StatePanel, StatusStrip, Toast, useUpdatesLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ArticleView } from './article/ArticleView';
import { SaveButton } from './article/SaveButton';
import { useOpenUpdate } from './article/useOpenUpdate';
import { FilterChips } from './feed/FilterChips';
import { ListRow } from './feed/ListRow';
import type { Feed } from './feed/useFeed';
import { backTo } from './open';
import { StateOf } from './StateOf';
import { headingOf, noneOf } from './words';

/** The list beside the open update: a tablet on its side and the web (board UpdatesWeb). Choosing one changes the pane, never the page. */
export function SplitPage({ feed, slug, onPick }: { feed: Feed; slug: string | null; onPick: (slug: string) => void }) {
  const l = useUpdatesLayout();
  const { load, data, shown } = feed;
  const heading = headingOf(data?.subject ?? '');
  const list = (
    <View style={styles.list}>
      <View style={styles.head}>
        <BackButton onPress={() => backTo('/today')} />
        <Text accessibilityRole="header" aria-level={1} style={styles.title}>
          {heading}
        </Text>
      </View>
      {load.state === 'failed' ? <StateOf failure={load.failure} onRetry={feed.retry} thing="updates" /> : null}
      {feed.stale ? <StatusStrip text="Can’t reach SkillRx. Showing the last list." action={{ label: 'Try again', onPress: feed.reload }} /> : null}
      {load.state === 'loading' ? <Skeleton label="Loading updates" gap={space.lg} bones={[{ h: 44, r: 22 }, { h: 96, r: 14 }, { h: 96, r: 14 }, { h: 96, r: 14 }]} /> : null}
      {data?.updates.length ? (
        <View style={styles.chips}>
          <FilterChips on={feed.filter} saved={feed.anySaved} onPick={feed.setFilter} bleed={20} />
        </View>
      ) : null}
      {shown.map((u) => (
        <ListRow key={u.slug} update={u} open={u.slug === slug} onOpen={() => onPick(u.slug)} />
      ))}
      {data?.updates.length && !shown.length ? <Text style={styles.none}>{noneOf(feed.filter, data.subject)}</Text> : null}
    </View>
  );
  const empty = !slug && data && !data.updates.length;
  return slug ? (
    <Open slug={slug} side={list} heading={heading} onPick={onPick} onList={feed.reload} />
  ) : (
    <SideBySide side={list} sideWidth={l.listWidth} sideAt="left" sideLabel={heading} column={{ width: l.article.width, top: l.article.top, foot: l.article.foot, gap: 18 }}>
      {empty ? <StatePanel announce="status" title={`Nothing new in ${data.subject || 'your subject'} yet`} body="When a guideline, a trial or an approval changes your subject, it appears here once a doctor has checked it." fill /> : null}
    </SideBySide>
  );
}

function Open({ slug, side, heading, onPick, onList }: { slug: string; side: ReactNode; heading: string; onPick: (slug: string) => void; onList: () => void }) {
  const l = useUpdatesLayout();
  const update = useOpenUpdate(slug, onList);
  return (
    <SideBySide
      side={side}
      sideWidth={l.listWidth}
      sideAt="left"
      sideLabel={heading}
      column={{ width: l.article.width, top: l.article.top, foot: l.article.foot, gap: 18 }}
      pageKey={slug}
      overlay={
        <>
          <View style={[styles.save, { right: l.saveRight }]}>
            <SaveButton saved={update.saved} onPress={update.save} disabled={!update.article} />
          </View>
          <Toast text={update.toast} onDone={() => update.setToast(null)} />
        </>
      }
    >
      <ArticleView slug={slug} update={update} layout={l.article} onNext={onPick} />
    </SideBySide>
  );
}

const styles = StyleSheet.create({
  list: { padding: 20, paddingBottom: 32 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 },
  title: { flex: 1, fontFamily: font.heading, fontSize: type.paneTitle.size, lineHeight: type.paneTitle.line, color: color.ink },
  chips: { marginBottom: 12 },
  none: { padding: 12, fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, color: color.muted },
  save: { position: 'absolute', top: 12 },
});
