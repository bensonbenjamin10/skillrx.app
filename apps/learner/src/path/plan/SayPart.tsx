import type { WeeksSettingsBody, WeeksSayChoice } from '@skillrx/contracts';
import { useEffect } from 'react';
import { PlanFrame } from './PlanFrame';
import { datesOfRanges } from './say';
import { SayFooter } from './SayFooter';
import { SayStep } from './SayStep';
import type { usePlanFlow } from './usePlanFlow';
import type { useSay } from './useSay';

interface Props {
  flow: ReturnType<typeof usePlanFlow>;
  say: ReturnType<typeof useSay>;
  examples: readonly string[];
  /** The proposal on screen when she came back with "Change what I said": Rx changes it instead of the kept settings. */
  draft: WeeksSettingsBody | null;
  /** Rx moved her on (a preview, or question 2): "Change what I said" comes back here. */
  onMoved: () => void;
  /** She chose the questions instead: what Rx read no longer stands. */
  onQuestions: () => void;
  onClose: () => void;
  onGoal: () => void;
}

/**
 * Plan with Rx, said (board PlanSayPhone): the step before the questions when she opens it from the Path. What Rx read
 * moves her on by itself: a change to the preview (`kind: preview`, or a chip she taps), a missing "how long" to
 * question 2 on the days she named. "Other days" and "Answer 3 questions instead" open question 1.
 */
export function SayPart({ flow: f, say, examples, draft, onMoved, onQuestions, onClose, onGoal }: Props) {
  const toPreview = (c: Pick<WeeksSayChoice, 'settings' | 'occasion'>) => {
    f.setOccasion(c.occasion);
    f.setChosen(c.settings);
    f.setFirst(c.settings.first);
    f.setDays([]);
    // Coming back ("Change what I said", Back) starts a new line; Rx still has her earlier ones (turns).
    say.clear();
    onMoved();
    f.setStep('final');
  };
  const answer = say.say.state === 'answered' ? say.say.said : null;
  useEffect(() => {
    if (!answer) return;
    if (answer.kind === 'preview') toPreview(answer);
    else if (answer.kind === 'ask' && answer.missing === 'minutes') {
      f.setOccasion(answer.occasion);
      f.setDays(datesOfRanges(answer.days));
      say.clear();
      onMoved();
      f.setStep('minutes');
    }
    // Only a new answer moves her on.
  }, [answer]);
  const questions = () => {
    say.clear();
    f.setOccasion(null);
    onQuestions();
    f.setStep('days');
  };
  return (
    <PlanFrame
      title="Plan with Rx"
      mark
      step={null}
      onClose={onClose}
      footer={<SayFooter changing={!!draft || (say.say.state === 'idle' && !!say.lastLine)} text={say.text} onText={say.setText} onSend={() => say.send(draft)} sending={say.say.state === 'sending'} onQuestions={questions} />}
    >
      <SayStep
        say={say.say}
        examples={examples}
        onExample={say.setText}
        onChoice={toPreview}
        onOtherDays={() => {
          const named = answer?.kind === 'ask' ? answer : null;
          questions();
          // "Which nights?": the days are hers to pick, still nights, at the length she said.
          if (named) {
            f.setOccasion(named.occasion);
            if (named.minutes !== null) f.setMinutes(named.minutes);
          }
        }}
        onGoal={onGoal}
        lastLine={say.lastLine}
        onStop={say.clear}
      />
    </PlanFrame>
  );
}
