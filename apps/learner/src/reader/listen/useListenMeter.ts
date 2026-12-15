import type { TopicMeter } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { loadWarnedDay, saveWarnedDay } from '../prefs';
import { phraseClip } from './clips';
import type { ListenEngine, ListenState } from './engine';
import type { TimedSentence } from './plan';
import type { Sayer } from './sayer';
import { limitBlock } from '../../meter/stopWord';
import { listenStopIndex, pastStop, warningDue } from './stop';

/** What the reader's meter gives Listen (`useMeterInReader`). */
export interface ListenMeterLink {
  meter: TopicMeter | null;
  /** The furthest block the server holds as reached (the stop is never before it). */
  furthest: string | null;
  /** Listen plays a sentence in this block (null: not playing): the meter sends listen beats. */
  listening: (block: string | null) => void;
}

/** Rx's line stays this long in the bar after the warning. */
const WARN_LINE_MS = 8000;
const WARN_LINE = 'You have five minutes of free reading left today.';

/**
 * Listening on the meter (R1-162; R1-25 P4, server plan §4): while the voice plays, the reader's beats are listen beats at
 * the block being said; once the last five minutes start (`warnInSeconds` 0) Rx says so once a reading day (the recorded
 * phrase when the voice has it; the line in the bar always); at the limit the voice stops at the end of the block, or of
 * the section with the server's `section` rule, says the limit phrase, and Listen ends on its limit card. The server
 * stays the only authority: it counts the beats and sets the stop; the app only stops where it says. A refusal from
 * the server while listening (402) ends Listen the same way (`stopAtLimit`, UX U2). `shownTo` is the last block the
 * reader shows while Listen is on or ended at the limit: the stop, and the block the voice was in when it stopped, so
 * the page never cuts what was just said and never jumps (U2, M4).
 */
export function useListenMeter(engine: ListenEngine, sayer: Sayer, state: ListenState, ids: readonly string[], link: ListenMeterLink, atLimit: (heard: string | null, wholeSection: boolean) => void) {
  const { meter, furthest, listening } = link;
  const playing = state.phase === 'playing';
  const block = useRef<string | null>(null);
  /** The last block the voice said (kept through a check's hold, when the line is empty): the limit card names it. */
  const lastSaid = useRef<string | null>(null);
  const sectionRule = useRef(false);
  sectionRule.current = meter?.listenStop === 'section';
  const [line, setLine] = useState<string | null>(null);
  const stopAt = useRef<number | null>(null);
  stopAt.current = listenStopIndex(ids, meter, furthest, engine.tracks());
  const [heardTo, setHeardTo] = useState(-1);
  /** Paused for the warning (not by the doctor): the voice goes on after it (review L2). */
  const warned = useRef(false);

  // Beats: listening while the voice plays, at the block being said.
  useEffect(() => {
    listening(playing ? block.current : null);
  }, [playing, listening]);
  useEffect(() => () => listening(null), [listening]);

  /** Listen ends at today's limit: the voice stops, says so, and its limit card stands. */
  const stopAtLimit = useCallback(() => {
    const said = block.current ? ids.indexOf(block.current) : -1;
    setHeardTo((h) => Math.max(h, said));
    if (engine.get().phase !== 'off') {
      engine.stop();
      const clip = phraseClip(engine.manifest(), engine.get().voice, 'limit');
      if (clip) void sayer.say(clip, engine.get().rate);
    }
    listening(null);
    // The block the voice stopped at: the server's stop when it went on to it, else the last said; the limit card names
    // it, the whole section under the server's `section` rule (design pass ruling 1; re-walk N1).
    const stop = stopAt.current;
    atLimit(limitBlock(ids, stop, lastSaid.current), stop !== null && sectionRule.current);
  }, [ids, engine, sayer, listening, atLimit]);

  /** The line moved: the beat's block follows it; past the stop the voice stops. True when it stopped. */
  const onLine = useCallback(
    (s: TimedSentence | null): boolean => {
      if (s && pastStop(ids, s.block, stopAt.current)) {
        stopAtLimit();
        return true;
      }
      block.current = s?.block ?? null;
      if (s) lastSaid.current = s.block;
      if (engine.get().phase === 'playing') listening(block.current);
      return false;
    },
    [ids, engine, listening, stopAtLimit],
  );

  // The warning, once a reading day: the bar's line, and the phrase between the note's sentences.
  const day = meter?.resetsAt ?? null;
  const due = warningDue(meter, null, day);
  useEffect(() => {
    if (!due || !playing || !day) return;
    let live = true;
    void loadWarnedDay().then((said) => {
      if (!live || said === day) return;
      void saveWarnedDay(day);
      setLine(WARN_LINE);
      const clip = phraseClip(engine.manifest(), engine.get().voice, 'fiveLeft');
      if (!clip) return;
      engine.pause();
      warned.current = true;
      void sayer.say(clip, engine.get().rate).then(() => {
        const now = engine.get();
        if (warned.current && now.phase === 'paused' && !now.held) engine.resume();
        warned.current = false;
      });
    });
    return () => {
      live = false;
    };
  }, [due, playing, day, engine, sayer]);
  useEffect(() => {
    if (!line) return;
    const timer = setTimeout(() => setLine(null), WARN_LINE_MS);
    return () => clearTimeout(timer);
  }, [line]);

  const stop = stopAt.current;
  return {
    onLine,
    line,
    stopAtLimit,
    shownTo: stop === null && heardTo < 0 ? null : Math.max(stop ?? -1, heardTo),
    /** The doctor paused while Rx said the warning: the voice stays paused after it (review L2). */
    keepPaused: () => void (warned.current = false),
  };
}
