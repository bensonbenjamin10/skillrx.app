import type { OptionKey } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { newAttemptId, plain } from '../model';
import type { CheckData } from '../rx/useRxChecks';
import { checkClip, checkKeys, phraseClip } from './clips';
import { checkLine, nextStep, verdictLine, type CheckEvent, type CheckStep } from './checkFlow';
import type { ListenEngine, ListenState } from './engine';
import { heardOption } from './heard';
import type { Sayer } from './sayer';
import { recognizer } from './speech/recognizer';

/** Rx's line after an answer stays this long while the voice reads on. */
const VERDICT_MS = 8000;

/**
 * A quick check while listening (R1-162; boards ListenCheckPhone, ListenCheckPortrait, ListenCheckTablet,
 * ListenCheckStates). The voice waits at the check; Rx reads its stem and options (the question's own file, when it is
 * recorded) and the bar turns into the check's bar: Skip | Show answer | Stop listening, with the microphone only where
 * a recogniser can hear. A tap on an option answers it as in reading (Sure / Guess); a spoken answer is said back
 * ("B, colonoscopy?" · Yes | Not what I said) and, confirmed, sent as `source: voice`, `confidence: unasked` through the
 * same route (R1-25 P5). Either way Rx then says right or the answer ("right", `wrong.<key>`) and the voice reads on.
 * No recogniser is installed yet (`speech/recognizer.ts`), so today every check is answered by tap. Show answer
 * records nothing and closes the question for answering in this visit (`revealed`; review M2). The verdict line wins
 * over a shown answer (U9). The reading explanation never opens while listening: the bar carries the verdict (U1).
 */
export function useSpokenCheck(engine: ListenEngine, sayer: Sayer, state: ListenState, checks: CheckData) {
  const held = state.held?.kind === 'check' ? (state.held.question ?? null) : null;
  const [flow, setFlow] = useState<{ q: string; s: CheckStep } | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set());
  /** The doctor paused while Rx said the verdict: the voice stays paused after it (review L2). */
  const keep = useRef(false);
  const q = held ? checks.question(held) : undefined;
  const step = flow && flow.q === held ? flow.s : null;
  const go = useCallback((qid: string, e: CheckEvent) => setFlow((f) => (f && f.q === qid ? { q: qid, s: nextStep(f.s, e) } : f)), []);
  const voiceOf = () => engine.get().voice;

  // A new check: Rx reads it, then listens (or waits for a tap).
  useEffect(() => {
    if (!held) return void setFlow(null);
    setFlow({ q: held, s: { step: 'asking' } });
    setShown(null);
    setVerdict(null);
    const stem = checkClip(engine.manifest(), voiceOf(), held, 'stem');
    let live = true;
    void (stem ? sayer.say(stem, engine.get().rate) : Promise.resolve()).then(() => live && go(held, { type: 'asked', canHear: recognizer.available() }));
    return () => {
      live = false;
      sayer.cut();
      recognizer.cancel();
    };
    // a check is read once when the voice reaches it (deps on purpose)
  }, [held]);

  // Each step's sound and next move.
  const s = step?.step;
  useEffect(() => {
    if (!held || !q || !step) return;
    let live = true;
    const say = (name: string) => {
      const c = name.includes('.') ? checkClip(engine.manifest(), voiceOf(), held, name) : phraseClip(engine.manifest(), voiceOf(), name);
      return c ? sayer.say(c, engine.get().rate) : Promise.resolve();
    };
    if (step.step === 'listening') {
      recognizer
        .listen({ hints: q.options.map((o) => plain(o.text)) })
        .then((said) => live && go(held, { type: 'heard', key: said ? heardOption(said, checkKeys(engine.manifest(), held) ?? keysOf(q.options.map((o) => o.key)), q.options.map((o) => ({ key: o.key, text: plain(o.text) }))) : null }))
        // Only `denied` means the microphone was refused (the port); anything else is a miss.
        .catch((e: unknown) => live && go(held, isDenied(e) ? { type: 'denied' } : { type: 'heard', key: null }));
    } else if (step.step === 'confirm') void say(`confirm.${step.key}`);
    else if (step.step === 'missed') void say('notCaught').then(() => live && go(held, { type: 'again' }));
    else if (step.step === 'send') checks.answer(held, step.key, 'unasked', newAttemptId());
    else if (step.step === 'gaveUp') engine.resume();
    return () => {
      live = false;
    };
    // runs once per step (deps on purpose)
  }, [held, s, step && 'tries' in step ? step.tries : 0]);

  // Answered while the voice waits (a tap, or a confirmed spoken answer): Rx says how it went, then reads on.
  const answer = held ? checks.answerOf(held) : undefined;
  const done = answer?.status === 'done';
  useEffect(() => {
    if (!held || !done || !answer) return;
    sayer.cut();
    recognizer.cancel();
    const right = answer.correct === true;
    const key = answer.correctOption ?? q?.correct;
    const cue = right ? q?.explanation.memoryCues[0] : q?.explanation.whyRight;
    setVerdict(verdictLine(right, key ?? null, cue ? plain(cue) : null));
    keep.current = false;
    const clip = right ? phraseClip(engine.manifest(), voiceOf(), 'right') : checkClip(engine.manifest(), voiceOf(), held, `wrong.${answer.chosen}`);
    void (clip ? sayer.say(clip, engine.get().rate) : Promise.resolve()).then(() => engine.answered(held, !keep.current));
    // once per answered check (deps on purpose)
  }, [held, done]);
  useEffect(() => {
    if (!verdict) return;
    const timer = setTimeout(() => setVerdict(null), VERDICT_MS);
    return () => clearTimeout(timer);
  }, [verdict]);

  const stopSaying = () => {
    sayer.cut();
    recognizer.cancel();
  };
  const said = (key: OptionKey) => {
    const o = q?.options.find((x) => x.key === key);
    return o ? `${key}, ${plain(o.text)}?` : `${key}?`;
  };
  const letters = q ? `${q.options[0]?.key} to ${q.options[q.options.length - 1]?.key}` : '';
  const showing = held !== null && shown === held;
  const correct = q?.options.find((o) => o.key === q.correct);
  return {
    /** The check's bar (Skip | Show answer), or null: the player's own bar. */
    active: held !== null && !showing && !done,
    confirm: step?.step === 'confirm',
    mic: step?.step === 'listening' || step?.step === 'missed',
    /** Rx's line in the bar. */
    line: verdict ?? (showing && correct && !done ? `The answer is ${correct.key}, ${plain(correct.text)}. Press play to go on.` : held && step && !done ? checkLine(step, said, letters) : null),
    /** Questions whose answer was shown while listening: closed for answering in this visit (M2). */
    revealed,
    /** The doctor paused while Rx said the verdict (L2). */
    keepPaused: () => void (keep.current = true),
    skip: () => {
      stopSaying();
      engine.resume();
    },
    showAnswer: () => {
      stopSaying();
      if (!held) return;
      setShown(held);
      setRevealed((r) => new Set(r).add(held));
    },
    yes: () => held && go(held, { type: 'yes' }),
    no: () => held && go(held, { type: 'no' }),
  };
}

const isDenied = (e: unknown): boolean => (e instanceof Error ? e.message : e) === 'denied';

/** The number a doctor may say → the option's letter, in screen order (contracts `ListenKeys`). */
const keysOf = (keys: readonly OptionKey[]): Record<string, OptionKey> => Object.fromEntries(keys.map((k, i) => [String(i + 1), k]));
