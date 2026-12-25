import type { AdminUpdateDetail } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from '../../session/context';
import { forgetLoads } from '../../states/lastLoad';
import { useTabLoad } from '../../states/useTabLoad';
import type { WordsAsk } from './WordsSheet';
import type { Fix } from './FixSheet';
import { isNetworkError } from '../../states/failure';
import { readyToPublish, tickedIn, tickOf, whyNot } from './words';

/** How often the page looks again while the second reading of a draft is out. */
const LOOK_AGAIN_MS = 10_000;

/** One update in the admin's hands: its draft, what they ticked, and publish, send back, discard or withdraw. `onGone`: the draft was discarded, so there is nothing here to check. */
export function useReview(id: string, onGone: () => void) {
  const { client } = useSession();
  const { load, retry, reload } = useTabLoad(`update-review:${id}`, (c) => c.updatesAdmin.detail({ id }));
  const detail: AdminUpdateDetail | null = load.state === 'ready' ? load.data : null;
  const [ticks, setTicks] = useState<ReadonlySet<string>>(new Set());
  const [ask, setAsk] = useState<WordsAsk | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const hash = detail?.review?.hash ?? null;
  const [fix, setFix] = useState<Fix | null>(null);
  /** The version that would be replaced, with exactly what was on screen when the doctor chose to: that is what they sign. */
  const [publishing, setPublishing] = useState<{ version: number; hash: string; seen: string[] } | null>(null);
  /** The claims whose words this doctor changed here. */
  const [mine, setMine] = useState<ReadonlySet<string>>(new Set());
  // Ticks are for the words that were on screen: in a changed draft those about the same words, doubted alike, stand.
  const claims = detail?.review?.claims;
  const read = useMemo(() => tickedIn(ticks, claims ?? [], hash ?? ''), [ticks, claims, hash]);
  // The draft this page last showed, and the one this doctor's own save made. Any other change is someone else's.
  const last = useRef<string | null>(null);
  const own = useRef<string | null>(null);
  useEffect(() => {
    const was = last.current;
    last.current = hash;
    if (!was || was === hash) return;
    // What was open was about words that are no longer the draft's.
    setPublishing(null);
    setFix(null);
    if (!hash || hash === own.current) return;
    setTicks(new Set());
    setToast('This draft was changed. Read what is there now.');
  }, [hash]);
  const running = detail?.review?.secondReading === 'running';
  useEffect(() => {
    if (!running) return;
    const t = setInterval(reload, LOOK_AGAIN_MS);
    return () => clearInterval(t);
  }, [running, reload]);
  const onRead = useCallback(
    (id: string) => {
      const claim = claims?.find((c) => c.id === id);
      if (!claim) return;
      const tick = tickOf(claim, hash ?? '');
      setTicks((s) => (s.has(tick) ? new Set([...s].filter((x) => x !== tick)) : new Set([...s, tick])));
    },
    [claims, hash],
  );

  const settle = (words: string) => {
    // What doctors last saw on this device is out of date now.
    forgetLoads();
    setToast(words);
    reload();
  };
  const send = async (what: { hash: string; seen: string[]; correction?: string | null }): Promise<string | null> => {
    try {
      await client.updatesAdmin.publish({ id }, what);
      settle('Published. Doctors in its specialties can read it now.');
      return null;
    } catch (e) {
      reload();
      return whyNot(e);
    }
  };
  const publish = async () => {
    if (!hash || busy) return;
    // Doctors have read an older one: they are told if it was wrong.
    if (detail?.live) return setPublishing({ version: detail.live.version, hash, seen: [...read] });
    setBusy(true);
    const why = await send({ hash, seen: [...read] });
    if (why) setToast(why);
    setBusy(false);
  };
  const onFix = (claim: string) => {
    const c = detail?.review?.claims.find((x) => x.id === claim);
    if (c && hash) setFix({ hash, claim: c, places: detail!.review!.places[claim] ?? [] });
  };
  const saveFix = async (f: Fix, changes: Array<{ at: string; words: string }>): Promise<string | null> => {
    try {
      const saved = await client.updatesAdmin.reword({ id }, { hash: f.hash, changes });
      own.current = saved.review?.hash ?? null;
      setMine((m) => new Set([...m, f.claim.id]));
      settle('Saved. It is being read against the original again.');
      return null;
    } catch (e) {
      // The answer was lost, not always the words: the page shows which draft waits.
      if (isNetworkError(e)) reload();
      return isNetworkError(e) ? 'No answer came back. If the draft already has your words, close this. If not, save again.' : whyNot(e);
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
  return { load, retry, detail, read, onRead, mine, fix, onFix, saveFix, closeFix: () => setFix(null), replaces: publishing?.version ?? null, publishNew: (correction: string | null) => (publishing ? send({ hash: publishing.hash, seen: publishing.seen, correction }) : Promise.resolve(null)), closePublish: () => setPublishing(null), ready, busy, publish, sendBack, withdraw, discard, sentBackFor, ask, closeAsk: () => setAsk(null), toast, clearToast: () => setToast(null) };
}
