import type { LessonOutcome, LessonRun } from '@skillrx/contracts';
import { useCallback, useRef, useState } from 'react';
import { isMeterLimit } from '../../../meter/model';
import { useWhenBackOnline } from '../../../network/useOnline';
import { useSession } from '../../../session/context';
import { useLessonRuns } from './LessonRuns';
import { resumeAt, type Step } from './lessonModel';

/**
 * One lesson's run (ADR-0012 §3): where the doctor is and how each step went. The lesson is in the note, so it runs
 * offline; every change is kept here at once and saved whole to the server, and a save that failed is sent again when
 * the network is back (the next save carries it too). At the meter's limit the reader says so (a run counts as reading
 * its note, D-39).
 */
export function useLessonRun(blockId: string, steps: readonly Step[]) {
  const { client } = useSession();
  const ctx = useLessonRuns();
  const [run, setRun] = useState<LessonRun | undefined>(() => ctx?.runs.get(blockId));
  const [at, setAt] = useState(() => resumeAt(steps, run));
  const unsent = useRef<{ body: Omit<LessonRun, 'blockId' | 'finishedAt'> & { finished: boolean; at: string } } | null>(null);
  const [failed, setFailed] = useState(false);

  const send = useCallback(() => {
    const p = unsent.current;
    if (!p || !ctx) return;
    void client.learning
      .putLessonRun({ slug: ctx.slug, blockId }, { ...p.body, sentAt: new Date().toISOString() })
      .then(() => {
        if (unsent.current === p) unsent.current = null;
        setFailed(false);
      })
      .catch((e: unknown) => (isMeterLimit(e) ? ctx.onLimit() : setFailed(true)));
  }, [client, ctx, blockId]);
  useWhenBackOnline(send, failed);

  const save = useCallback(
    (stepId: string, outcomes: Record<string, LessonOutcome>, finished: boolean) => {
      const now = new Date().toISOString();
      setRun({ blockId, stepId, outcomes, finishedAt: finished ? now : null });
      unsent.current = { body: { stepId, outcomes, finished, at: now } };
      send();
    },
    [blockId, send],
  );

  /** The doctor finished the step at `index` with `outcome`: move on, or finish the lesson. */
  const finishStep = useCallback(
    (index: number, outcome: LessonOutcome) => {
      const outcomes = { ...(run?.finishedAt ? {} : run?.outcomes), [steps[index]!.id]: outcome };
      const last = index === steps.length - 1;
      save(steps[last ? index : index + 1]!.id, outcomes, last);
      if (!last) setAt(index + 1);
    },
    [run, steps, save],
  );

  /** "Start" or "Run again": back to the first step with nothing recorded. "Resume" keeps the run. */
  const restart = useCallback(() => {
    setAt(0);
    save(steps[0]!.id, {}, false);
  }, [steps, save]);

  return { run, at, finishStep, restart, resume: () => setAt(resumeAt(steps, run)) };
}
