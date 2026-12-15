import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useMediaDone } from '../../marks/MediaDone';
import { useLessonRuns } from './LessonRuns';
import { LessonCard } from './LessonCard';
import { LessonRunner } from './LessonRunner';
import { StepResult } from './stepResult';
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
  // A lesson run to its last step leaves Watch later (R1-165).
  const mediaDone = useMediaDone();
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
  // A step showing its result (and Next step or Try again) brings the card's foot into view, once, at its new height:
  // only then, never for a tap, a hint or a font settling mid-task (device test 12 Dec, review M1).
  const height = useRef(0);
  const pending = useRef(false);
  const revealEnd = runs?.revealEnd;
  const reveal = useCallback(() => {
    if (!pending.current) return;
    pending.current = false;
    revealEnd?.(block.id, height.current);
  }, [revealEnd, block.id]);
  const onResult = useCallback(() => {
    pending.current = true;
    setTimeout(reveal, 120);
  }, [reveal]);
  useEffect(() => {
    pending.current = false;
  }, [at, running]);
  const onRunnerLayout = (h: number) => {
    const grew = h > height.current + 1;
    height.current = h;
    if (grew && pending.current) reveal();
  };
  if (running && block.steps.length)
    return (
      <View onLayout={(e) => onRunnerLayout(e.nativeEvent.layout.height)}>
        <StepResult.Provider value={onResult}>
          <LessonRunner
            lesson={block}
            at={at}
            onStop={() => setRunning(false)}
            onDone={(i, o) => {
              finishStep(i, o);
              if (i !== block.steps.length - 1) return;
              setRunning(false);
              mediaDone?.(block.id);
            }}
          />
        </StepResult.Provider>
      </View>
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
