import type { OptionKey } from '@skillrx/contracts';

/**
 * A spoken check, step by step (R1-162; boards ListenCheckPhone, ListenCheckStates): Rx reads the stem and options, then
 * listens; what it heard is said back ("B, colonoscopy?") with Yes | Not what I said; a miss is asked once more, and
 * after two the question waits in the note and the voice reads on. A tap, Skip or Show answer ends it from any step.
 * Pure: the hook runs the sounds, this decides the next step.
 */
export type CheckStep =
  | { step: 'asking' }
  | { step: 'listening'; tries: number }
  | { step: 'confirm'; key: OptionKey; tries: number }
  | { step: 'missed'; tries: number }
  /** Two misses: the question waits in the note; the voice goes on. */
  | { step: 'gaveUp' }
  /** Confirmed: the answer is sent as spoken (`source: voice`, `confidence: unasked`). */
  | { step: 'send'; key: OptionKey }
  /** No recogniser, or the microphone refused: the check is answered by tap. */
  | { step: 'tap'; denied: boolean };

export type CheckEvent =
  | { type: 'asked'; canHear: boolean }
  | { type: 'heard'; key: OptionKey | null }
  | { type: 'denied' }
  | { type: 'yes' }
  | { type: 'no' }
  | { type: 'again' };

export const MAX_TRIES = 2;

export function nextStep(s: CheckStep, e: CheckEvent): CheckStep {
  switch (e.type) {
    case 'asked':
      return s.step === 'asking' ? (e.canHear ? { step: 'listening', tries: 0 } : { step: 'tap', denied: false }) : s;
    case 'denied':
      return { step: 'tap', denied: true };
    case 'heard': {
      if (s.step !== 'listening') return s;
      if (e.key) return { step: 'confirm', key: e.key, tries: s.tries };
      const tries = s.tries + 1;
      return tries >= MAX_TRIES ? { step: 'gaveUp' } : { step: 'missed', tries };
    }
    case 'yes':
      return s.step === 'confirm' ? { step: 'send', key: s.key } : s;
    case 'no': {
      if (s.step !== 'confirm') return s;
      const tries = s.tries + 1;
      return tries >= MAX_TRIES ? { step: 'gaveUp' } : { step: 'listening', tries };
    }
    case 'again':
      return s.step === 'missed' ? { step: 'listening', tries: s.tries } : s;
  }
}

/** Rx's words in the bar for each step (the boards' copy). `said`: "B, colonoscopy?" for the option heard. */
export function checkLine(s: CheckStep, said: (key: OptionKey) => string, letters: string): string {
  switch (s.step) {
    case 'asking':
      return 'A quick check.';
    case 'listening':
      return 'Listening for your answer. Say the letter or the answer, or tap one.';
    case 'confirm':
    case 'send':
      return `“${said(s.key)}”`;
    case 'missed':
      return `I didn’t catch that. Say a letter from ${letters}, or tap.`;
    case 'gaveUp':
      return 'The question waits in the note. Reading on.';
    case 'tap':
      return s.denied ? 'SkillRx can’t use the microphone. Tap your answer. I’ll wait.' : 'Tap your answer. I’ll wait.';
  }
}
