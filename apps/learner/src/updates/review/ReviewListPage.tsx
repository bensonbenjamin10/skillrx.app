import type { AdminUpdateList, AdminUpdateQuestions, AdminUpdateSummary } from '@skillrx/contracts';
import { color, font, type } from '@skillrx/tokens';
import { BarScreen, Skeleton, Toast, useUpdatesLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Box } from '../article/Box';
import { GoRow } from '../article/GoRow';
import { backTo } from '../open';
import { StateOf } from '../StateOf';
import { useSession } from '../../session/context';
import { useTabLoad } from '../../states/useTabLoad';
import { usePageTitle } from '../../nav/usePageTitle';
import { engineLine, standingOf, whyNot } from './words';
import { type WordsAsk, WordsSheet } from './WordsSheet';

const ANSWER_MAX = 1200;

/** Updates to check, for admin doctors: what waits for a sign-off, doctors' questions, what is live, and the engine's last days. */
export function ReviewListPage() {
  const { feed: l, layoutClass } = useUpdatesLayout();
  const { client } = useSession();
  const { load, retry, reload } = useTabLoad<{ list: AdminUpdateList; asked: AdminUpdateQuestions['questions'] }>('updates-review', async (c) => {
    const [list, asked] = await Promise.all([c.updatesAdmin.list(), c.updatesAdmin.questions()]);
    return { list, asked: asked.questions };
  });
  const [ask, setAsk] = useState<WordsAsk | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  usePageTitle('Updates to check');
  const open = (u: AdminUpdateSummary) => router.push({ pathname: '/updates/review/[id]', params: { id: u.id } });
  const answer = (q: AdminUpdateQuestions['questions'][number]) => {
    const done = async (act: () => Promise<unknown>, said: string) => {
      try {
        await act();
        setToast(said);
        reload();
        return null;
      } catch (e) {
        return whyNot(e);
      }
    };
    setAsk({
      title: 'Answer this question',
      body: q.words,
      label: 'Your answer',
      action: 'Answer for everyone',
      max: ANSWER_MAX,
      send: (words) => done(() => client.updatesAdmin.answer({ id: q.id }, { words }), 'Answered. It stands under the update for everyone.'),
      instead: { action: 'Leave it without an answer', send: () => done(() => client.updatesAdmin.close({ id: q.id }), 'Closed. Only the doctor who asked is told.') },
    });
  };
  const data = load.state === 'ready' ? load.data : null;
  const waiting = data?.list.updates.filter((u) => u.draft?.state === 'ready') ?? [];
  const rest = data?.list.updates.filter((u) => u.draft?.state !== 'ready') ?? [];
  const phone = layoutClass === 'phone';
  return (
    <>
      <BarScreen title="Updates to check" onBack={() => backTo('/today')} column={{ width: l.width, top: phone ? 14 : 24, foot: 40, gap: 18 }} overlay={<Toast text={toast} onDone={() => setToast(null)} />}>
        {load.state === 'failed' ? <StateOf failure={load.failure} onRetry={retry} thing="updates" /> : null}
        {load.state === 'loading' ? <Skeleton label="Loading updates" gap={18} bones={[{ h: 180, r: 16 }, { h: 120, r: 16 }, { h: 180, r: 16 }]} /> : null}
        {data ? (
          <>
            <Box title="Waiting for a doctor">
              {waiting.map((u) => (
                <GoRow key={u.id} title={u.title} line={`${u.sourceName}. ${standingOf(u)}`} onPress={() => open(u)} />
              ))}
              {waiting.length ? null : <Text style={styles.none}>Nothing waits for you.</Text>}
            </Box>
            <Box title="Questions from doctors">
              {data.asked.map((q) => (
                <GoRow key={q.id} title={q.words} line={`${q.byRx ? 'Rx had no answer. ' : ''}About: ${q.title}`} onPress={() => answer(q)} />
              ))}
              {data.asked.length ? null : <Text style={styles.none}>No question waits for an answer.</Text>}
            </Box>
            {rest.length ? (
              <Box title="Everything else">
                {rest.map((u) => (
                  <GoRow key={u.id} title={u.title} line={standingOf(u)} onPress={() => open(u)} />
                ))}
              </Box>
            ) : null}
            <Box title={data.list.engine.on ? 'The engine reads the sources every morning' : 'The engine is off'}>
              <Text style={styles.none}>{data.list.engine.days.length ? data.list.engine.days.slice(0, 7).map(engineLine).join('\n') : data.list.engine.on ? 'It has not run yet.' : 'Updates are added by hand until it is turned on.'}</Text>
            </Box>
          </>
        ) : null}
      </BarScreen>
      <WordsSheet ask={ask} onClose={() => setAsk(null)} />
    </>
  );
}

const styles = StyleSheet.create({ none: { paddingHorizontal: 16, paddingBottom: 14, fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, color: color.muted } });
