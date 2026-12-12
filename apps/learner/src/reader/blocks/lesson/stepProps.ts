import type { LessonOutcome } from '@skillrx/contracts';
import type { StepOf } from './lessonModel';

/** What every step view gets: its step, whether it is the lesson's last, and where to report how it went. */
export interface StepProps<K extends 'sort' | 'pick' | 'order' | 'reveal'> {
  step: StepOf<K>;
  last: boolean;
  onDone: (outcome: LessonOutcome) => void;
}

/** A plain line as rich text, for the views that take spans. */
export const plain = (text: string) => [{ text }];
