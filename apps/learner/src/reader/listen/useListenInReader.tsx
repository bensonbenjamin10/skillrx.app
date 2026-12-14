import type { Block, ListeningResume } from '@skillrx/contracts';
import { useReducedMotion } from '@skillrx/ui';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Picked } from '../rx/anchor';
import type { CheckData } from '../rx/useRxChecks';
import { CheckBar } from './CheckBar';
import { checkIds } from './clips';
import { ListenEnd, type ListenEnding } from './ListenEnd';
import { ResumeListening } from './ResumeListening';
import { useListenedTime } from './useListenedTime';
import { useListenMeter, type ListenMeterLink } from './useListenMeter';
import { useListenPlace } from './useListenPlace';
import { useSpokenCheck } from './useSpokenCheck';
import { pickedLine } from './askLine';
import { BackToLinePill } from './BackToLinePill';
import { LISTEN_ON } from './flag';
import { listenLine } from './line';
import { ListenNotice } from './ListenNotice';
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
  meter: ListenMeterLink & { openPlans: () => void; reachedLimit: () => void };
  /** Where listening stopped last time (the note's state), for "Resume listening from <section>". */
  resume: ListeningResume | null;
  /** Finish topic at the end of the note (listening to the end proves reading, R1-25 P5). */
  finish: { onFinish: () => void; busy: boolean };
  /** Something else holds the foot of the note (Rx's strip on a phone): one voice at a time, so the voice pauses (M5). */
  covered: boolean;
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
 * note's end shows the minutes, the checks right and Finish topic. Still to come: the lock screen and screen-off play
 * (background audio mode, a new build), a speech recogniser, Watch later (P6) and Today's resume line (P7).
 */
export function useListenInReader({ slug, version, blocks, ids, current, firstInView, online, scrollTo, ask, checks, meter, resume, finish, covered }: Args) {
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
  const late = useRef<{ meter?: ReturnType<typeof useListenMeter>; place?: ReturnType<typeof useListenPlace>; end?: () => void }>({});
  const onLine = useCallback(
    (s: TimedSentence | null) => {
      // At the meter's stop the voice stops there, says so, and Listen ends on its limit card.
      if (late.current.meter?.onLine(s)) return;
      if (s) late.current.place?.moved();
      if (!s || s.block === lastBlock.current) return void (lastBlock.current = s?.block ?? null);
      lastBlock.current = s.block;
      if (follow.current) goTo(s.block);
    },
    [goTo],
  );
  const onHold = useCallback((block: string) => goTo(block), [goTo]);
  const answered = useCallback((q: string) => checks.answerOf(q)?.status === 'done', [checks]);
  const onEnd = useCallback(() => late.current.end?.(), []);
  const { engine, sayer, state, setRate } = useListen(slug, version, { onLine, onHold, answered, onEnd });
  const [ending, setEnding] = useState<ListenEnding | null>(null);
  const { openPlans, reachedLimit } = meter;
  const listenStop = meter.meter?.listenStop ?? null;
  const atLimit = useCallback(() => setEnding({ kind: 'limit', section: listenStop === 'section' }), [listenStop]);
  const metered = useListenMeter(engine, sayer, state, ids, meter, atLimit);
  const place = useListenPlace(slug, engine, state, resume, reachedLimit);
  const check = useSpokenCheck(engine, sayer, state, checks);
  const listened = useListenedTime(state.phase === 'playing');
  late.current = {
    meter: metered,
    place,
    end: () => {
      place.ended();
      const asked = checkIds(engine.manifest());
      setEnding({ kind: 'end', minutes: Math.round(listened() / 60_000), right: asked.filter((q) => checks.answerOf(q)?.correct === true).length, checks: asked.length });
    },
  };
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

  const on = state.phase !== 'off';
  const live = state.phase === 'playing' || state.phase === 'paused';
  const start = (from?: { sectionId: string; sentenceId: string | null }) => {
    setFollowing(true);
    setEnding(null);
    place.dismiss();
    engine.start(ids, firstInView(), from);
  };
  const stop = () => {
    sayer.cut();
    setEnding(null);
    engine.stop();
    setMenu(false);
    setFollowing(true);
  };
  const toggle = () => (state.phase === 'playing' ? engine.pause() : engine.resume());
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

  if (!LISTEN_ON) return { bar: undefined, foot: null, pill: null, top: null, onScroll: () => {} };
  const stored = place.resume;
  return {
    /** For the reader bar: Listen lit while on; the time slot reads "Listening", or "Paused" while the voice waits. */
    bar: { on, paused: state.phase === 'paused', onPress: on ? stop : () => start() },
    /** "Resume listening from <section>" at the note's top, while Listen is off. */
    top: stored && !on && !ending ? <ResumeListening section={stored.sectionTitle} onResume={() => start({ sectionId: stored.sectionId, sentenceId: stored.sentenceId })} onDismiss={place.dismiss} /> : null,
    /** The foot of the note: the player (the check's bar at a check), where Listen ended, or what it says when it cannot play. */
    foot: live && check.active ? (
      <CheckBar line={check.line ?? ''} confirm={check.confirm} mic={check.mic} onYes={check.yes} onNo={check.no} onSkip={check.skip} onShowAnswer={check.showAnswer} onStop={stop} />
    ) : live ? (
      <PlayerBar engine={engine} state={state} menu={speedMenu} onToggle={toggle} onSkip={skip} onStop={stop} onAsk={onAsk} onRate={setRate} say={check.line ?? metered.line} />
    ) : !on && ending ? (
      <ListenEnd ending={ending} busy={finish.busy} onToday={() => router.replace('/today')} onPrimary={ending.kind === 'end' ? finish.onFinish : openPlans} />
    ) : on && (!loading || slow) ? (
      <ListenNotice phase={state.phase} rest={state.rest} onRetry={() => engine.retry(ids, firstInView())} onClose={stop} />
    ) : null,
    pill: live && !following ? <BackToLinePill ids={ids} here={current} onPress={backToLine} /> : null,
    /** Every scroll of the note: one the doctor made while listening stops the page following the line. */
    onScroll: () => {
      const now = Date.now();
      if (now < ownUntil.current) {
        ownUntil.current = Math.max(ownUntil.current, now + OWN_SCROLL_TAIL_MS);
        return;
      }
      if (live && following) setFollowing(false);
    },
  };
}
