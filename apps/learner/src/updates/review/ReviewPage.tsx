import { color, font, type } from '@skillrx/tokens';
import { BarScreen, Button, ButtonRow, SideBySide, Skeleton, Toast, useUpdatesLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ArticleBody } from '../article/ArticleBody';
import { Box } from '../article/Box';
import { GoRow } from '../article/GoRow';
import { backTo, openUpdate } from '../open';
import { StateOf } from '../StateOf';
import { cardMeta } from '../words';
import { usePageTitle } from '../../nav/usePageTitle';
import { ClaimsPanel } from './ClaimsPanel';
import { FixSheet } from './FixSheet';
import { PublishSheet } from './PublishSheet';
import { useReview } from './useReview';
import { WordsSheet } from './WordsSheet';
import { standingOf } from './words';

/**
 * An admin doctor checks one update (board Approve): the update exactly as doctors will read it, beside every claim
 * and its original. One page on a phone, the claims under the update. Publishing puts their name on it.
 */
export function ReviewPage({ id }: { id: string }) {
  const { check, article: single } = useUpdatesLayout();
  const back = () => backTo('/updates/review');
  const r = useReview(id, back);
  usePageTitle('Check an update');
  const { detail } = r;
  const review = detail?.review ?? null;
  const a = check.split ? check.article : single;
  const column = { width: a.width, top: a.top, foot: a.foot, gap: 18 };
  const overlay = <Toast text={r.toast} onDone={r.clearToast} />;
  const live = detail?.live && !detail.withdrawn ? detail.live : null;
  const actions = review ? (
    <ButtonRow>
      <Button label="Send back" variant="secondary" onPress={r.sendBack} disabled={r.busy || !!r.sentBackFor} />
      <Button label="Publish" onPress={() => void r.publish()} busy={r.busy} disabled={!r.ready} />
    </ButtonRow>
  ) : live ? (
    <Button label="Withdraw" variant="secondary" onPress={r.withdraw} />
  ) : undefined;
  let page: ReactNode;
  if (r.load.state === 'failed') page = <StateOf failure={r.load.failure} onRetry={r.retry} thing="this update" onElse={{ label: 'Back to the list', onPress: back }} />;
  else if (!detail) page = <Skeleton label="Loading this update" gap={18} bones={[{ h: 18, w: '30%' }, { h: 90 }, { h: a.hero, r: 16 }, { h: 110, r: 16 }, { h: 84 }]} />;
  else if (review) page = <ArticleBody article={review.article} layout={a} meta={`${cardMeta(review.article)} read. Not checked by a doctor yet`} />;
  else
    page = (
      <>
        <Text accessibilityRole="header" aria-level={1} style={styles.title}>
          {detail.title}
        </Text>
        <Text style={styles.line}>{standingOf(detail)}</Text>
        {live ? (
          <Box title="Doctors can read it now">
            <GoRow title="Open it as doctors see it" line={`${detail.sourceName}, version ${live.version}`} onPress={() => openUpdate(detail.slug)} />
          </Box>
        ) : null}
      </>
    );
  const claims = review ? (
    <>
      <ClaimsPanel review={review} sentBackFor={r.sentBackFor} read={r.read} onRead={r.onRead} mine={r.mine} onFix={r.onFix} />
      <View style={styles.more}>
        <Button label="Discard this draft" variant="link" onPress={r.discard} disabled={r.busy} />
        {/* What doctors read now may be the wrong one: taking it away never waits for the new draft. */}
        {live ? <Button label={`Withdraw version ${live.version}, which doctors read now`} variant="link" destructive onPress={r.withdraw} disabled={r.busy} /> : null}
      </View>
    </>
  ) : null;
  const sheet = (
    <>
      <WordsSheet ask={r.ask} onClose={r.closeAsk} />
      <FixSheet fix={r.fix} onSave={r.saveFix} onClose={r.closeFix} />
      <PublishSheet version={r.replaces} withdrawn={!!detail?.withdrawn} onPublish={r.publishNew} onClose={r.closePublish} />
    </>
  );
  if (check.split && claims)
    return (
      <>
        <SideBySide side={<View style={styles.side}>{claims}</View>} sideWidth={check.side} sideAt="right" sideLabel="Check this update" sideFoot={actions} column={column} overlay={overlay} onBack={back}>
          {page}
        </SideBySide>
        {sheet}
      </>
    );
  return (
    <>
      <BarScreen surface="page" title="Check this update" onBack={back} column={column} footer={actions} overlay={overlay}>
        {page}
        {claims ? <View style={styles.under}>{claims}</View> : null}
      </BarScreen>
      {sheet}
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  side: { paddingHorizontal: 36, paddingTop: 36, paddingBottom: 20 },
  more: { marginTop: 18, alignItems: 'flex-start' },
  under: { marginTop: 12, paddingTop: 24, borderTopWidth: 1, borderTopColor: color.pageBorder },
});
