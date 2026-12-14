import type { Block, ListeningResume } from '@skillrx/contracts';
import { useReducedMotion } from '@skillrx/ui';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Picked } from '../rx/anchor';
import type { CheckData } from '../rx/useRxChecks';
import type { FinishState } from '../useFinish';
import { CheckBar } from './CheckBar';
import { checkIds } from './clips';
import type { ListenEnding } from './endCopy';
import { ListenEnd } from './ListenEnd';
import { ResumeListening } from './ResumeListening';
import { useListenedTime } from './useListenedTime';
import { useListenMeter, type ListenMeterLink } from './useListenMeter';
import { useListenPlace } from './useListenPlace';
import { useWatchLater } from './useWatchLater';
import { stopWord } from '../../meter/stopWord';
import { useSpokenCheck } from './useSpokenCheck';
import { pickedLine } from './askLine';
import { BackToLinePill } from './BackToLinePill';
import { LISTEN_ON } from './flag';
import { listenLine } from './line';
import { ListenNotice } from './ListenNotice';
import { pagesOwnAtEnd, type ScrollMetrics } from './page';
import { SKIP_MS, SPEEDS, type TimedSentence } from './plan';
import { PlayerBar } from './PlayerBar';
import { useListen } from './useListen';
import { useListenKeys } from './useListenKeys';

/** A scroll this soon after the page moved to the line is the page's own, not the doctor's. */
const OWN_SCROLL_MS = 900;
/** While the page's own scroll still runs, each scroll event keeps it the page's for this long (review L5). */
const OWN_SCROLL_TAIL_MS = 200;
/** "Getting the voice ready…" shows only when getting ready takes longer than this (review U4: no flash). */
const READY_NOTICE_MS = 300;

interface Args {
  slug: string;
  /** The note's version: a new one is a new manifest. */
  version: number;
  blocks: readonly Block[];
  ids: readonly string[];
  /** The block at the reading line of the screen now (the pill's arrow points from it). */
  current: string | null;
  /** The first block whose top is in the reading area (the door starts there; review U2). */
  firstInView: () => string | null;
  online: boolean;
  scrollTo: (id: string, animated: boolean) => void;
  /** Ask Rx on a line of the note (the selection's own way in). */
  ask: (picked: Picked) => void;
  /** The note's questions and the doctor's answers, answered by the same route as in the note. */
  checks: CheckData;
  /** The reader's meter: listen beats, the warning and the stop (R1-162). */
  meter: ListenMeterLink & { openPlans: () => void; reachedLimit: () => void; quiet: (to: (() => void) | null) => void };
  /** Where listening stopped last time (the note's state), for "Resume listening from <section>". */
  resume: ListeningResume | null;
  /** Finish topic at the end of the note (listening to the end proves reading, R1-25 P5). */
  finish: { onFinish: () => void; state: FinishState; before: boolean };
  /** Something else holds the foot of the note (Rx's strip on a phone): one voice at a time, so the voice pauses (M5). */
  covered: boolean;
  /** The reader head's "min left": the resume card says the same figure, one source (re-walk N2). */
  minutesLeft: number;
  /** Opened from Today's "Resume listening" (R1-163): Listen starts at the stored place at once, one tap in all. */
  listenNow?: boolean;
}

/**
 * Listen in the reader (R1-161, boards Listen*, D-50), wired apart from `ReadingView`: the reader bar's Listen button,
 * the player at the foot (or a notice when it cannot play), the reading line and the page that follows it, the pill
 * back to the line once the doctor scrolls away, Ask on the sentence just read, and the web's keys. Off unless the
 * build sets `EXPO_PUBLIC_LISTEN=1` (review M4).
 *
 * Part 2 (R1-162): listening counts on the meter by the clock (`useListenMeter`: listen beats, the spoken warning, the
 * stop at the server's rule and the limit card); a quick check turns the player into the check's bar
 * (`useSpokenCheck`); the place is kept on the server and offered back at the note's top (`useListenPlace`); the
 * note's end shows the minutes, the checks right and Finish topic. While Listen is on or its limit card stands, the
 * reader's limit never opens the plans or cuts the page (`quiet`, `shownTo`; UX U2), and an answer never opens the
 * reading explanation (`on`; U1). Still to come: the lock screen and screen-off play
 * (background audio mode, a new build) and a speech recogniser. Part 3 (R1-163): Watch later (`useWatchLater`) and
 * Today's "Resume listening", which opens the note with `listenNow`.
 */
export function useListenInReader({ slug, version, blocks, ids, current, firstInView, online, scrollTo, ask, checks, meter, resume, finish, covered, minutesLeft, listenNow = false }: Args) {
  const [following, setFollowing] = useState(true);
  const [menu, setMenu] = useState(false);
  const ownUntil = useRef(0);
  const follow = useRef(following);
  follow.current = following;
  // Reduced motion: the page steps to each sentence, it never glides (board ListenStates2; review U5).
  const still = useReducedMotion();
  const goTo = useCallback(
    (id: string) => {
      ownUntil.current = Date.now() + OWN_SCROLL_MS;
      scrollTo(id, !still);
    },
    [scrollTo, still],
  );
  const lastBlock = useRef<string | null>(null);
  // The parts below need the engine; the engine's callbacks reach them through this.
  const late = useRef<{ meter?: ReturnType<typeof useListenMeter>; place?: ReturnType<typeof useListenPlace>; watch?: ReturnType<typeof useWatchLater>; end?: () => void }>({});
  const onLine = useCallback(
    (s: TimedSentence | null) => {
      // At the meter's stop the voice stops there, says so, and Listen ends on its limit card.
      if (late.current.meter?.onLine(s)) return;
      if (s) late.current.place?.moved(s.block);
      // Part 3 (R1-163): a video or lesson the line goes past (or said when she stops) is added to Watch later.
      late.current.watch?.line(s);
      if (!s || s.block === lastBlock.current) return void (lastBlock.current = s?.block ?? null);
      lastBlock.current = s.block;
      if (follow.current) goTo(s.block);
    },
    [goTo],
  );
  const onHold = useCallback(
    (block: string) => {
      late.current.watch?.held(block);
      goTo(block);
    },
    [goTo],
  );
  const answered = useCallback((q: string) => checks.answerOf(q)?.status === 'done', [checks]);
  const onEnd = useCallback(() => late.current.end?.(), []);
  const { engine, sayer, state, setRate } = useListen(slug, version, { onLine, onHold, answered, onEnd });
  const [ending, setEnding] = useState<ListenEnding | null>(null);
  const { openPlans, reachedLimit, quiet } = meter;
  // The limit card names the block the voice stopped at, as the pill did (design pass ruling 1; re-walk N1, N2).
  const atLimit = useCallback((heard: string | null, whole: boolean) => setEnding({ kind: 'limit', word: stopWord(blocks, heard, whole, true) }), [blocks]);
  const metered = useListenMeter(engine, sayer, state, ids, meter, atLimit);
  // In the last free minutes the place is saved at every block, so the server's reach keeps up (review M5).
  const meterNow = useRef(meter.meter);
  meterNow.current = meter.meter;
  const eager = useCallback(() => meterNow.current?.warnInSeconds === 0 && meterNow.current.state === 'lastFive', []);
  const place = useListenPlace(slug, version, engine, state, resume, reachedLimit, eager);
  const check = useSpokenCheck(engine, sayer, state, checks);
  const talking = useSyncExternalStore(sayer.subscribe, sayer.speaking, sayer.speaking);
  const listened = useListenedTime(slug, state.phase === 'playing');
  const on = state.phase !== 'off';
  const live = state.phase === 'playing' || state.phase === 'paused';
  const blocked = check.active || !!(check.line ?? metered.line);
  const watch = useWatchLater(slug, engine, sayer, ids, { shown: live && !blocked, playing: state.phase === 'playing' });
  late.current = {
    meter: metered,
    place,
    watch,
    end: () => {
      place.ended();
      watch.ended();
      const asked = checkIds(engine.manifest());
      setEnding({ kind: 'end', minutes: Math.round(listened.read() / 60_000), right: asked.filter((q) => checks.answerOf(q)?.correct === true).length, checks: asked.length });
    },
  };
  // While Listen is on or its limit card stands, a limit or a refusal is Listen's: it ends on its limit card (U2, L7).
  const { stopAtLimit } = metered;
  const quietOn = state.phase !== 'off' || ending?.kind === 'limit';
  useEffect(() => {
    quiet(quietOn ? () => engine.get().phase !== 'off' && stopAtLimit() : null);
  }, [quiet, quietOn, engine, stopAtLimit]);
  useEffect(() => () => quiet(null), [quiet]);
  const stored = place.resume;
  // Rx's strip takes the foot: the voice pauses; the player, paused, is back when the strip closes.
  useEffect(() => {
    if (covered) engine.pause();
  }, [covered, engine]);
  const loading = state.phase === 'loading';
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (!loading) return;
    const timer = setTimeout(() => setSlow(true), READY_NOTICE_MS);
    return () => clearTimeout(timer);
  }, [loading]);

  const start = (from?: { sectionId: string; sentenceId: string | null }, at?: string | null) => {
    sayer.prime();
    setFollowing(true);
    setEnding(null);
    place.dismiss();
    watch.reset();
    const inView = at === undefined ? firstInView() : at;
    // Listening from the note's top starts the minutes listened again (U6).
    if (!from && (inView === null || inView === ids[0])) listened.reset();
    engine.start(ids, inView, from);
  };
  // From Today's line: Listen starts at once, at the stored place, or with none at the note's top (a refused autoplay
  // waits for play). The start is used up either way, so a later reload never starts the voice unasked (review M2).
  const auto = useRef(listenNow);
  useEffect(() => {
    if (!auto.current) return;
    auto.current = false;
    router.setParams({ listen: undefined });
    if (!LISTEN_ON) return;
    if (stored) start({ sectionId: stored.sectionId, sentenceId: stored.sentenceId });
    else start(undefined, ids[0] ?? null);
  });
  const stop = () => {
    sayer.cut();
    setEnding(null);
    engine.stop();
    setMenu(false);
    setFollowing(true);
  };
  // While Rx talks the bar shows pause, and pause stops Rx; the voice then waits for play (U4, L2).
  const toggle = () => {
    if (talking) {
      metered.keepPaused();
      check.keepPaused();
      watch.keepPaused();
      return sayer.cut();
    }
    if (state.phase === 'playing') engine.pause();
    else engine.resume();
  };
  const skip = (dir: -1 | 1) => engine.skipBy(dir * SKIP_MS);
  const backToLine = () => {
    setFollowing(true);
    const line = listenLine.get();
    if (line) goTo(line.block);
  };
  const askLine = () => {
    const line = listenLine.get();
    if (!line) return;
    engine.pause();
    ask(pickedLine(line, blocks.find((b) => b.id === line.block)));
  };
  const onAsk = online ? askLine : null;
  const nextSpeed = () => setRate(SPEEDS[(SPEEDS.indexOf(state.rate as (typeof SPEEDS)[number]) + 1) % SPEEDS.length]!);
  const speedMenu = { open: menu, toggle: () => setMenu((o) => !o), close: () => setMenu(false) };
  useListenKeys(LISTEN_ON && live && !covered, { toggle, skip, speed: nextSpeed, ask: onAsk, stop, menu: speedMenu });

  const none = { bar: undefined, foot: null, pill: null, top: null, onScroll: (_m: ScrollMetrics) => {}, on: false, holds: false, endShown: false, revealed: check.revealed, shownTo: null };
  if (!LISTEN_ON) return none;
  // "Resume listening · 2 min left": the reader head's figure, so the screen never shows two (U11, re-walk N2).
  const left = `${minutesLeft} min left`;
  const resumeCard = (floating: boolean) =>
    stored && !on && !ending ? <ResumeListening section={stored.sectionTitle} left={left} floating={floating} onResume={() => start({ sectionId: stored.sectionId, sentenceId: stored.sentenceId })} onDismiss={place.dismiss} /> : null;
  // Opened part way down: the card floats over the foot, where she lands (U3); at the top it stands in the note's head.
  const away = ids.indexOf(current ?? '') > 0;
  return {
    /** For the reader bar: Listen lit while on; the time slot reads "Listening" while any voice speaks, else "Paused". */
    bar: { on, paused: state.phase === 'paused' && !talking, onPress: on ? stop : () => start() },
    /** "Resume listening" at the note's top, while Listen is off. */
    top: resumeCard(false),
    /** Listen is on: an answer then never opens the reading explanation; the bar carries the verdict (U1). */
    on,
    /** Listen holds the page (on, or its limit card stands): the reader's limit never cuts it (re-walk U2b). */
    holds: quietOn,
    /** Listen's end or limit card stands: it is the only end; the reader's own end steps aside, its room kept (U5, U2b, N1). */
    endShown: ending !== null,
    revealed: check.revealed,
    /** The last block the reader shows while Listen is on or ended at the limit (null: the reader's own rule). */
    shownTo: quietOn ? metered.shownTo : null,
    /** The foot of the note: the player (the check's bar at a check), where Listen ended, or what it says when it cannot play. */
    foot: live && check.active ? (
      <CheckBar line={check.line ?? ''} confirm={check.confirm} mic={check.mic} onYes={check.yes} onNo={check.no} onSkip={check.skip} onShowAnswer={check.showAnswer} onStop={stop} />
    ) : live ? (
      <PlayerBar engine={engine} state={state} menu={speedMenu} onToggle={toggle} onSkip={skip} onStop={stop} onAsk={onAsk} onRate={setRate} say={check.line ?? metered.line ?? watch.caption?.line} undo={check.line ?? metered.line ? null : (watch.caption?.undo ?? null)} talking={talking} />
    ) : !on && ending ? (
      <ListenEnd ending={ending} watchLater={watch.items} onOpen={goTo} finish={finish.state} finishedBefore={finish.before} onToday={() => router.replace('/today')} onPrimary={ending.kind === 'end' ? finish.onFinish : openPlans} onClose={() => setEnding(null)} />
    ) : on && (!loading || slow) ? (
      <ListenNotice
        phase={state.phase}
        rest={state.rest}
        onRetry={() => {
          sayer.prime();
          engine.retry(ids, firstInView());
        }}
        onClose={stop}
      />
    ) : null,
    pill: live && !following ? <BackToLinePill ids={ids} here={current} onPress={backToLine} /> : away ? resumeCard(true) : null,
    /** Every scroll of the note: one the doctor made while listening stops the page following the line. */
    onScroll: (m: ScrollMetrics) => {
      const now = Date.now();
      // At the foot, with the line below the reading line, the page could not follow further: not her scroll (N1).
      if (pagesOwnAtEnd(m, ids, listenLine.get()?.block ?? null, current)) return;
      if (now < ownUntil.current) {
        ownUntil.current = Math.max(ownUntil.current, now + OWN_SCROLL_TAIL_MS);
        return;
      }
      if (live && following) setFollowing(false);
    },
  };
}
