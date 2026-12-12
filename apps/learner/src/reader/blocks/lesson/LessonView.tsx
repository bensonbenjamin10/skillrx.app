import { useEffect, useRef, useState } from 'react';
import { useLessonRuns } from './LessonRuns';
import { LessonCard } from './LessonCard';
import { LessonRunner } from './LessonRunner';
import type { Lesson } from './lessonModel';
import { useLessonRun } from './useLessonRun';

/**
 * An active lesson in the note (ADR-0012): at rest it is a card; Start or Resume runs it in place, at every size (no
 * separate screen), and finishing or ✕ brings the card back. Reading stays the core: the note reads whole without it.
 */
export function LessonView({ block, pageRef }: { block: Lesson; pageRef: string | null }) {
  const runs = useLessonRuns();
  const { run, at, finishStep, restart, resume } = useLessonRun(block.id, block.steps);
  const [running, setRunning] = useState(false);
  const [asText, setAsText] = useState(false);
  // A new step, starting, stopping or finishing changes the card's height: bring its top back into view, so the
  // doctor always meets the step's case and question first, never the middle of the card.
  const first = useRef(true);
  const scrollTo = runs?.scrollTo;
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    scrollTo?.(block.id);
  }, [at, running, block.id, scrollTo]);
  if (running && block.steps.length)
    return (
      <LessonRunner
        lesson={block}
        at={at}
        onStop={() => setRunning(false)}
        onDone={(i, o) => {
          finishStep(i, o);
          if (i === block.steps.length - 1) setRunning(false);
        }}
      />
    );
  return (
    <LessonCard
      lesson={block}
      run={run}
      pageRef={pageRef}
      asText={asText}
      onText={setAsText}
      onStart={() => {
        restart();
        setAsText(false);
        setRunning(true);
      }}
      onResume={() => {
        resume();
        setAsText(false);
        setRunning(true);
      }}
      onKeepReading={() => runs?.keepReading(block.id)}
    />
  );
}
