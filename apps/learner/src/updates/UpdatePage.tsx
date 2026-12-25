import { BarScreen, Toast, useUpdatesLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { ArticleView } from './article/ArticleView';
import { SaveButton } from './article/SaveButton';
import { useOpenUpdate } from './article/useOpenUpdate';
import { usePageTitle } from '../nav/usePageTitle';
import { backTo, openUpdate } from './open';

/** One update on its own page: phones and upright tablets (boards ArticlePhone, ArticleLong). `onBack`: where the page is not one of its own (a window made narrow). */
export function UpdatePage({ slug, onBack }: { slug: string; onBack?: () => void }) {
  const { article: a } = useUpdatesLayout();
  const update = useOpenUpdate(slug);
  usePageTitle(update.article?.title ?? 'Update');
  return (
    <BarScreen
      surface="page"
      onBack={onBack ?? (() => backTo('/updates'))}
      right={<SaveButton saved={update.saved} onPress={update.save} disabled={!update.article} />}
      column={{ width: a.width, top: a.top, foot: a.foot, gap: 18 }}
      overlay={<Toast text={update.toast} onDone={() => update.setToast(null)} />}
    >
      <ArticleView slug={slug} update={update} layout={a} onNext={openUpdate} onAll={() => router.replace('/updates')} />
    </BarScreen>
  );
}
