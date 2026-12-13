import { describe, expect, it } from 'vitest';
import { PathNote, PathWeek } from './path-plan';
import { PreviewWeeksBody, WEEKS_MOVES_LISTED, WeeksPreview } from './path-weeks-preview';

const settings = { days: [{ date: '2026-12-15', minutes: 15 }], first: null };
const effect = { finishBefore: '2026-12-24', finishAfter: '2026-12-26', firstMock: '2026-12-27', fits: 'beforeMock', tiles: [{ label: 'Path done', was: 'Thu 24 Dec', value: 'Sat 26 Dec', note: null }] };
const preview = {
  version: 0,
  settings: { days: [{ from: '2026-12-15', to: '2026-12-15', minutes: 15 }], first: null },
  skipped: [],
  changed: true,
  reason: null,
  line: 'On that day you read one topic.',
  days: { count: 1, label: 'Tue 15 Dec' },
  effect,
  moves: [],
  movesSummary: null,
  afterWeeks: [],
  needsSubscription: null,
  alternative: null,
  variants: null,
};
const move = { slug: 'adrenal-crisis', title: 'Adrenal crisis', from: '2026-12-15', to: '2026-12-16', was: 'Tue 15 Dec', now: 'Wed 16 Dec' };

describe('the preview of a change, on the wire', () => {
  it('a body is the whole proposal and nothing unknown: the settings as a write takes them, a step, the days, the occasion', () => {
    expect(PreviewWeeksBody.safeParse({ settings }).success).toBe(true);
    expect(PreviewWeeksBody.safeParse({ settings, step: 'minutes', days: [{ date: '2026-12-15' }, { from: '2026-12-16', to: '2026-12-17' }], occasion: 'nights' }).success).toBe(true);
    expect(PreviewWeeksBody.safeParse({ settings, occasion: null }).success).toBe(true);
    for (const bad of [{ settings, step: 'apply' }, { settings, version: 1 }, { settings, days: [{ date: '2026-12-15', minutes: 15 }] }, { settings, days: [{ from: '2026-12-17', to: '2026-12-16' }] }, { settings, occasion: 'wedding' }, { settings: { ...settings, extra: 1 } }, {}])
      expect(PreviewWeeksBody.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
    expect(PreviewWeeksBody.safeParse({ settings, days: Array.from({ length: 13 }, (_, n) => ({ date: `2026-12-${10 + n}` })) }).success).toBe(false);
  });
  it('an answer is bounded: the moves it lists, and a choice for each of the five minutes or none', () => {
    expect(WeeksPreview.safeParse(preview).success).toBe(true);
    expect(WeeksPreview.safeParse({ ...preview, moves: Array.from({ length: WEEKS_MOVES_LISTED }, () => move) }).success).toBe(true);
    expect(WeeksPreview.safeParse({ ...preview, moves: Array.from({ length: WEEKS_MOVES_LISTED + 1 }, () => move) }).success).toBe(false);
    const choice = { minutes: 15, allowed: true, changed: true, line: 'x', effect, settings: preview.settings };
    expect(WeeksPreview.safeParse({ ...preview, variants: [0, 15, 30, 45, 60].map((minutes) => ({ ...choice, minutes })) }).success).toBe(true);
    expect(WeeksPreview.safeParse({ ...preview, variants: [choice] }).success).toBe(false);
    expect(WeeksPreview.safeParse({ ...preview, reason: 'tooLate' }).success).toBe(false);
  });
  it('the Path reads with or without a week’s set words and a note’s day (an app built before them, and after)', () => {
    const note = { slug: 'adrenal-crisis', title: 'Adrenal crisis', chapter: { number: 1, title: 'One' }, state: 'new', minutes: 12, minutesLeft: null, checks: 0, checksAnswered: 0, checksRight: 0 };
    const week = { week: 3, from: '2026-12-15', to: '2026-12-21', when: 'ahead', read: 0, total: 1, notes: [note] };
    expect(PathNote.safeParse(note).success && PathWeek.safeParse(week).success).toBe(true);
    const read = PathWeek.safeParse({ ...week, set: '15 min on Tue 15 to Thu 17 Dec', notes: [{ ...note, on: '2026-12-15' }] });
    expect(read.success && [read.data.set, read.data.notes[0]!.on]).toEqual(['15 min on Tue 15 to Thu 17 Dec', '2026-12-15']);
    expect(PathWeek.safeParse({ ...week, set: null, notes: [{ ...note, on: null }] }).success).toBe(true);
  });
});
