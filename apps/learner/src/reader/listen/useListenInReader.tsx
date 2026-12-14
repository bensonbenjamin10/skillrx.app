import type { Block } from '@skillrx/contracts';
import { useCallback, useRef, useState } from 'react';
import type { Picked } from '../rx/anchor';
import { pickedLine } from './askLine';
import { BackToLinePill } from './BackToLinePill';
import { listenLine } from './line';
import { ListenNotice } from './ListenNotice';
import { SKIP_MS, SPEEDS, type TimedSentence } from './plan';
import { PlayerBar } from './PlayerBar';
import { useListen } from './useListen';
import { useListenKeys } from './useListenKeys';

/** A scroll this soon after the page followed the line is the page's own, not the doctor's. */
const OWN_SCROLL_MS = 900;

interface Args {
  slug: string;
  blocks: readonly Block[];
  ids: readonly string[];
  /** The block at the reading line of the screen now (the door starts from its section). */
  current: string | null;
  /** Past this block the meter has stopped the note (`useMeterInReader().readable`); null: no stop. */
  readable: number | null;
  online: boolean;
  scrollTo: (id: string) => void;
  /** Listening counts as reading while the meter has no listen beat (R1-25 P4). */
  moved: () => void;
  /** Ask Rx on a line of the note (the selection's own way in). */
  ask: (picked: Picked) => void;
}

/**
 * Listen in the reader (R1-161, boards Listen*, D-50), wired apart from `ReadingView`: the reader bar's Listen button,
 * the player at the foot (or a notice when it cannot play), the reading line and the page that follows it, the pill
 * back to the line once the doctor scrolls away, Ask on the sentence just read, and the web's keys.
 *
 * Seams for the next parts: the meter's stop (P4) is `readable` here, checked at each sentence; spoken checks (P5) take
 * over `onCheck`; the listen place for resume (P5/P7) is each `onLine`; the lock screen needs the background mode.
 */
export function useListenInReader({ slug, blocks, ids, current, readable, online, scrollTo, moved, ask }: Args) {
  const [following, setFollowing] = useState(true);
  const ownScroll = useRef(0);
  const follow = useRef(following);
  follow.current = following;
  const stopRef = useRef(() => {});
  const goTo = useCallback(
    (id: string) => {
      ownScroll.current = Date.now();
      scrollTo(id);
    },
    [scrollTo],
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
  const onCheck = useCallback((block: string) => goTo(block), [goTo]);
  const { engine, state, setRate } = useListen(slug, { onLine, onCheck });
  stopRef.current = engine.stop;

  const on = state.phase !== 'off';
  const live = state.phase === 'playing' || state.phase === 'paused';
  const start = () => {
    setFollowing(true);
    engine.start(ids, current);
  };
  const stop = () => {
    engine.stop();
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
  useListenKeys(live, { toggle, skip, speed: nextSpeed, ask: onAsk, stop });

  const line = listenLine.get();
  const lineAt = line ? ids.indexOf(line.block) : -1;
  const hereAt = current ? ids.indexOf(current) : -1;
  return {
    /** For the reader bar: Listen lit while on, and the time slot reads "Listening". */
    bar: { on, onPress: on ? stop : start },
    /** The foot of the note: the player, or what Listen says when it cannot play. */
    foot: live ? (
      <PlayerBar engine={engine} state={state} onToggle={toggle} onSkip={skip} onStop={stop} onAsk={onAsk} onRate={setRate} />
    ) : on ? (
      <ListenNotice phase={state.phase} onRetry={() => engine.retry(ids, current)} onClose={stop} />
    ) : null,
    pill: live && !following && line ? <BackToLinePill up={lineAt < hereAt} onPress={backToLine} /> : null,
    /** Every scroll of the note: one the doctor made while listening stops the page following the line. */
    onScroll: () => {
      if (live && following && Date.now() - ownScroll.current > OWN_SCROLL_MS) setFollowing(false);
    },
  };
}
