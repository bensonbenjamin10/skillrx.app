import { readerTheme } from '@skillrx/tokens';
import { Skeleton, StatusStrip, type UpdatesLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { AskSheet } from '../ask/AskSheet';
import { QuestionsBox } from '../ask/QuestionsBox';
import { StateOf } from '../StateOf';
import { cardMeta } from '../words';
import { ArticleBody } from './ArticleBody';
import { Box } from './Box';
import { GoRow } from './GoRow';
import type { OpenUpdate } from './useOpenUpdate';

/**
 * An open update with all that stands around its words: its notes, the questions doctors asked, and the next one
 * (boards ArticlePhone, ArticleLong). `onNext` is the page's: its own page on a phone, the pane beside the list on the web.
 */
export function ArticleView({ slug, update, layout, onNext, onAll }: { slug: string; update: OpenUpdate; layout: UpdatesLayout['article']; onNext: (slug: string) => void; onAll?: () => void }) {
  const [asking, setAsking] = useState(false);
  const { load, article, retry } = update;
  if (load.state === 'failed') return <StateOf failure={load.failure} onRetry={retry} onElse={onAll ? { label: 'See all updates', onPress: onAll } : undefined} thing="this update" />;
  if (!article)
    return (
      <Skeleton
        label="Loading this update"
        tint={readerTheme.paper.border}
        gap={18}
        bones={[{ h: 18, w: '30%' }, { h: layout.wide ? 86 : 105 }, { h: 20, w: '80%' }, { h: layout.hero, r: 16 }, { h: 110, r: 16 }, { h: 84 }]}
      />
    );
  const next = article.next;
  return (
    <>
      {update.stale ? <StatusStrip text="Can’t reach SkillRx. This may not be the latest version." action={{ label: 'Try again', onPress: update.reload }} /> : null}
      <ArticleBody article={article} layout={layout} next={next ? <Box title="Next update"><GoRow title={next.title} line={cardMeta({ source: { name: next.sourceName, publishedOn: next.publishedOn }, minutes: next.minutes })} onPress={() => onNext(next.slug)} /></Box> : null}>
        {article.notes.length ? (
          <Box title="In your notes">
            {article.notes.map((n) => (
              <GoRow key={n.slug} title={n.title} line={n.line} onPress={() => router.push({ pathname: '/topic/[slug]', params: { slug: n.slug } })} />
            ))}
          </Box>
        ) : null}
        <QuestionsBox questions={article.questions} onAsk={() => setAsking(true)} onTakeBack={update.takeBack} />
      </ArticleBody>
      <AskSheet
        key={slug}
        open={asking}
        slug={slug}
        onClose={() => setAsking(false)}
        onPassedOn={update.reload}
        onSent={() => {
          setAsking(false);
          update.setToast('Sent to a reviewing doctor. The answer will be here.');
          update.reload();
        }}
      />
    </>
  );
}
