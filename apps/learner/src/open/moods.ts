import type { SegmentId } from '@skillrx/contracts';
import { paceOf, type Mood } from './scene/moods';

/** The sky warms as her plan takes shape, and the pages keep the pace she chose (ADR-0042 point 1). */
export const MOOD = {
  stage: (chosen: boolean): Mood => ({ dawn: 0, pace: chosen ? 1.25 : 1 }),
  exam: { dawn: 0.12, pace: 1 } as Mood,
  /** Offline the notes wait with her. */
  time: (minutes: number, offline: boolean): Mood => ({ dawn: 0.3, pace: offline ? 0 : paceOf(minutes) }),
  plan: (made: boolean): Mood => ({ dawn: made ? 1 : 0.35, pace: 0.7 }),
  save: { dawn: 0.85, pace: 0 } as Mood,
  signIn: { dawn: 0, pace: 0 } as Mood,
  code: (saving: boolean, digits: number, wrong: boolean): Mood => ({ dawn: saving ? 0.85 : 0, pace: wrong ? 0 : 0.4 + digits * 0.25 }),
  /** The sky at the hour she asks to be called back. */
  callBack: (time: string): Mood => {
    const h = Number(time.slice(0, 2));
    return { dawn: h >= 6 && h < 17 ? 1 : h === 5 || h === 17 || h === 18 ? 0.5 : 0, pace: 1 };
  },
  in: { dawn: 1, pace: 1.8 } as Mood,
} as const;

/** What Rx says once she has said where she stands. */
export const AFTER_STAGE: Record<SegmentId, string> = {
  mbbs: 'Good. Which exam is first?',
  pg: 'Good. Which exam is next?',
  resident: 'Good. Which specialty, and which year?',
  practice: 'Good. What do you want to stay sharp in?',
};
export const FIRST_LINE = 'I’m Rx. I plan your reading up to exam day, one note a night.';
export const OFFLINE_LINE = 'I can’t reach SkillRx right now. Your answers are safe on this device.';
