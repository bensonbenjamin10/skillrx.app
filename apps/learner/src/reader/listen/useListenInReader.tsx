import type { Block } from '@skillrx/contracts';
import { useReducedMotion } from '@skillrx/ui';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Picked } from '../rx/anchor';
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
  /** Past this block the meter has stopped the note (`useMeterInReader().readable`); null: no stop. */
  readable: number | null;
  online: boolean;
  scrollTo: (id: string, animated: boolean) => void;
  /** Listening counts as reading while the meter has no listen beat (R1-25 P4). */
  moved: () => void;
  /** Ask Rx on a line of the note (the selection's own way in). */
  ask: (picked: Picked) => void;
  /** Whether the doctor has answered this question in the note. */
  answered: (questionId: string) => boolean;
  /** Something else holds the foot of the note (Rx's strip on a phone): one voice at a time, so the voice pauses (M5). */
  covered: boolean;
}

/**
 * Listen in the reader (R1-161, boards Listen*, D-50), wired apart from `ReadingView`: the reader bar's Listen button,
 * the player at the foot (or a notice when it cannot play), the reading line and the page that follows it, the pill
 * back to the line once the doctor scrolls away, Ask on the sentence just read, and the web's keys. Off unless the
 * build sets `EXPO_PUBLIC_LISTEN=1` (review M4).
 *
 * Seams for the next parts: the meter's stop (P4) is `readable` here, checked at each block; spoken checks (P5) take
 * over `onHold`; the listen place for resume (P5/P7) is each `onLine`; the lock screen needs the background mode.
 */
export function useListenInReader({ slug, version, blocks, ids, current, firstInView, readable, online, scrollTo, moved, ask, answered, covered }: Args) {
  const [following, setFollowing] = useState(true);
  const [menu, setMenu] = useState(false);
  const ownUntil = useRef(0);
  const follow = useRef(following);
  follow.current = following;
  const stopRef = useRef(() => {});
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
  const onLine = useCallback(
    (s: TimedSentence | null) => {
      if (!s || s.block === lastBlock.current) return void (lastBlock.current = s?.block ?? null);
      lastBlock.current = s.block;
      moved();
      // At the meter's stop the voice stops with the note (the limit screen is the note's end).
      if (readable !== null && ids.indexOf(s.block) > readable) return stopRef.current();
      if (follow.current) goTo(s.block);
    },
    [moved, readable, ids, goTo],
  );
  const onHold = useCallback((block: string) => goTo(block), [goTo]);
  const { engine, state, setRate } = useListen(slug, version, { onLine, onHold, answered });
  stopRef.current = engine.stop;

  // A check answered on screen while the voice waits at it: the voice goes on (and into the reveal it guarded).
  const heldQuestion = state.held?.question ?? null;
  const heldAnswered = heldQuestion ? answered(heldQuestion) : false;
  useEffect(() => {
    if (heldQuestion && heldAnswered) engine.answered(heldQuestion);
  }, [engine, heldQuestion, heldAnswered]);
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
  const start = () => {
    setFollowing(true);
    engine.start(ids, firstInView());
  };
  const stop = () => {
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

  if (!LISTEN_ON) return { bar: undefined, foot: null, pill: null, onScroll: () => {} };
  return {
    /** For the reader bar: Listen lit while on; the time slot reads "Listening", or "Paused" while the voice waits. */
    bar: { on, paused: state.phase === 'paused', onPress: on ? stop : start },
    /** The foot of the note: the player, or what Listen says when it cannot play. */
    foot: live ? (
      <PlayerBar engine={engine} state={state} menu={speedMenu} onToggle={toggle} onSkip={skip} onStop={stop} onAsk={onAsk} onRate={setRate} />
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
