import type { AdminUpdateDetail } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from '../../session/context';
import { forgetLoads } from '../../states/lastLoad';
import { useTabLoad } from '../../states/useTabLoad';
import type { WordsAsk } from './WordsSheet';
import { readyToPublish, whyNot } from './words';

/** How often the page looks again while the second reading of a draft is out. */
const LOOK_AGAIN_MS = 10_000;

/** One update in the admin's hands: its draft, what they ticked, and publish, send back, discard or withdraw. `onGone`: the draft was discarded, so there is nothing here to check. */
export function useReview(id: string, onGone: () => void) {
  const { client } = useSession();
  const { load, retry, reload } = useTabLoad(`update-review:${id}`, (c) => c.updatesAdmin.detail({ id }));
  const detail: AdminUpdateDetail | null = load.state === 'ready' ? load.data : null;
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  const [ask, setAsk] = useState<WordsAsk | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const hash = detail?.review?.hash ?? null;
  // Ticks are for the words that were on screen: a changed draft starts again.
  useEffect(() => setRead(new Set()), [hash]);
  const running = detail?.review?.secondReading === 'running';
  useEffect(() => {
    if (!running) return;
    const t = setInterval(reload, LOOK_AGAIN_MS);
    return () => clearInterval(t);
  }, [running, reload]);
  const onRead = useCallback((claim: string) => setRead((s) => (s.has(claim) ? new Set([...s].filter((x) => x !== claim)) : new Set([...s, claim]))), []);

  const settle = (words: string) => {
    // What doctors last saw on this device is out of date now.
    forgetLoads();
    setToast(words);
    reload();
  };
  const publish = async () => {
    if (!detail?.review || busy) return;
    setBusy(true);
    try {
      await client.updatesAdmin.publish({ id }, { hash: detail.review.hash, seen: [...read] });
      settle('Published. Doctors in its specialties can read it now.');
    } catch (e) {
      setToast(whyNot(e));
      reload();
    } finally {
      setBusy(false);
    }
  };
  const sending = (run: (reason: string) => Promise<unknown>, done: string) => async (reason: string) => {
    try {
      await run(reason);
      settle(done);
      return null;
    } catch (e) {
      return whyNot(e);
    }
  };
  const sendBack = () =>
    hash &&
    setAsk({
      title: 'Send back',
      body: detail?.origin === 'engine' ? 'Say what to change. It is written again from the original with your words in hand, and comes back here to be checked.' : 'Say what to change. Whoever wrote it sends it again, and it comes back here to be checked.',
      label: 'What should change?',
      action: 'Send back',
      max: 500,
      send: sending((reason) => client.updatesAdmin.sendBack({ id }, { hash, reason }), 'Sent back.'),
    });
  const withdraw = () =>
    setAsk({
      title: 'Withdraw this update',
      body: 'Doctors stop seeing it at once, saved copies too.',
      label: 'Why?',
      action: 'Withdraw',
      max: 500,
      send: sending((reason) => client.updatesAdmin.withdraw({ id }, { reason }), 'Withdrawn. Doctors no longer see it.'),
    });
  const discard = () =>
    hash &&
    setAsk({
      title: 'Discard this draft',
      body: detail?.live && !detail.withdrawn ? 'The draft is thrown away. The version doctors read now stays as it is.' : 'The draft is thrown away, and is not written again.',
      label: '',
      action: 'Discard',
      max: null,
      send: async () => {
        try {
          await client.updatesAdmin.discard({ id }, { hash });
          forgetLoads();
          onGone();
          return null;
        } catch (e) {
          return whyNot(e);
        }
      },
    });
  const sentBackFor = detail?.draft?.sentBackFor ?? null;
  const ready = !!detail?.review && !sentBackFor && readyToPublish(detail.review.claims, read, detail.review.secondReading);
  return { load, retry, detail, read, onRead, ready, busy, publish, sendBack, withdraw, discard, sentBackFor, ask, closeAsk: () => setAsk(null), toast, clearToast: () => setToast(null) };
}
