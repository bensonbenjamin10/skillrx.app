import { ApiCallError } from '@skillrx/api-client';
import type { LessonOutcome, LessonRun } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { isMeterLimit } from '../../../meter/model';
import { useWhenBackOnline } from '../../../network/useOnline';
import { useSession } from '../../../session/context';
import { withoutUnsent, withUnsent, type UnsentRun } from './lessonQueue';
import { useLessonRuns } from './LessonRuns';
import { lessonStore } from './lessonStore';
import { resumeAt, type Step } from './lessonModel';

const RETRY_MS = [5_000, 15_000, 60_000];

/**
 * One lesson's run (ADR-0012 §3): where the doctor is and how each step went. The lesson is in the note, so it runs
 * offline. Every change is kept at once, on this device too (like answers: it outlives a closed note), and sent whole;
 * a save that failed is sent again with a backoff, when the network is back, and the next time the note opens. A save
 * the server refuses as not matching the live note is dropped (the note changed). At the meter's limit the reader says
 * so, and the run waits on the device (a run counts as reading its note, D-39).
 */
export function useLessonRun(blockId: string, steps: readonly Step[]) {
  const { client, doctor } = useSession();
  const doctorId = doctor?.id ?? null;
  const ctx = useLessonRuns();
  const slug = ctx?.slug ?? '';
  const [run, setRun] = useState<LessonRun | undefined>(() => ctx?.runs.get(blockId));
  const [at, setAt] = useState(() => resumeAt(steps, run));
  const pending = useRef<UnsentRun | null>(null);
  const tries = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Start or Run again: the first step finished starts a new record; until then the last one stands. */
  const fresh = useRef(false);
  const [failed, setFailed] = useState(false);

  const send = useCallback(() => {
    const p = pending.current;
    if (!p || !ctx) return;
    if (timer.current) clearTimeout(timer.current);
    const done = () => {
      if (pending.current === p) pending.current = null;
      if (doctorId) void lessonStore.update(doctorId, (q) => withoutUnsent(q, p));
      tries.current = 0;
      setFailed(false);
    };
    void client.learning
      .putLessonRun({ slug, blockId }, { stepId: p.stepId, outcomes: p.outcomes, finished: p.finished, at: p.at, sentAt: new Date().toISOString() })
      .then((r) => {
        done();
        // Another device may hold a newer run: the card shows what the server keeps.
        if (!pending.current) setRun(r.run);
      })
      .catch((e: unknown) => {
        if (isMeterLimit(e)) return ctx.onLimit();
        if (e instanceof ApiCallError && e.status >= 400 && e.status < 500) return done();
        setFailed(true);
        timer.current = setTimeout(send, RETRY_MS[Math.min(tries.current++, RETRY_MS.length - 1)]);
      });
  }, [client, ctx, slug, blockId, doctorId]);
  useWhenBackOnline(send, failed);

  // A run kept on this device from an earlier visit is the doctor's latest: show it and send it again.
  useEffect(() => {
    let live = true;
    if (doctorId && ctx)
      void lessonStore.load(doctorId).then((q) => {
        const u = q.find((x) => x.slug === slug && x.blockId === blockId);
        if (!live || !u || pending.current) return;
        pending.current = u;
        setRun({ blockId, stepId: u.stepId, outcomes: u.outcomes, finishedAt: u.finished ? u.at : null });
        send();
      });
    return () => {
      live = false;
      if (timer.current) clearTimeout(timer.current);
    };
    // Once per lesson on screen.
  }, [doctorId, slug, blockId]);

  const save = useCallback(
    (stepId: string, outcomes: Record<string, LessonOutcome>, finished: boolean) => {
      const now = new Date().toISOString();
      setRun({ blockId, stepId, outcomes, finishedAt: finished ? now : null });
      const p: UnsentRun = { slug, blockId, stepId, outcomes, finished, at: now };
      pending.current = p;
      if (doctorId) void lessonStore.update(doctorId, (q) => withUnsent(q, p));
      send();
    },
    [slug, blockId, doctorId, send],
  );

  /** The doctor finished the step at `index` with `outcome`: move on, or finish the lesson. */
  const finishStep = useCallback(
    (index: number, outcome: LessonOutcome) => {
      const base = fresh.current || run?.finishedAt ? {} : run?.outcomes;
      fresh.current = false;
      const last = index === steps.length - 1;
      save(steps[last ? index : index + 1]!.id, { ...base, [steps[index]!.id]: outcome }, last);
      if (!last) setAt(index + 1);
    },
    [run, steps, save],
  );

  /** "Start" or "Run again": the first step, nothing recorded yet (the last record stands until a step is done). */
  const restart = useCallback(() => {
    fresh.current = true;
    setAt(0);
  }, []);

  return { run, at, finishStep, restart, resume: () => setAt(resumeAt(steps, run)) };
}
