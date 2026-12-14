import { describe, expect, it } from 'vitest';
import { endAccepted, lastSaid, type ListenOutline, resumeOf, sentenceAt, type StoredListenPlace, TODAY_LISTEN_TRIES, todayListenOrder } from './listen-place';

const outline: ListenOutline = {
  version: 3,
  sections: [
    { id: '', title: 'Fever of unknown origin', said: [{ id: 'b0:1', block: 'b0' }] },
    { id: 'h1', title: 'What counts', said: [{ id: 'h1:1', block: 'h1' }, { id: 'b2:1', block: 'b2' }, { id: 'b2:2', block: 'b2' }] },
    { id: 'h2', title: 'Workup', said: [{ id: 'h2:1', block: 'h2' }, { id: 'b4:L1', block: 'b4' }] },
    { id: 'h3', title: 'Only a check', said: [] },
  ],
  checks: ['q1'],
};
const blockIds = ['b0', 'h1', 'b2', 'q-block', 'h2', 'b4', 'h3', 'q2-block'];
const place = (p: Partial<StoredListenPlace> = {}): StoredListenPlace => ({
  topicVersion: 3,
  sectionId: 'h1',
  sentenceId: 'b2:2',
  voice: 'standard',
  at: new Date('2026-12-14T08:00:00Z'),
  finishedAt: null,
  ...p,
});

describe('listen places (R1-25 P5)', () => {
  it('finds a sentence only in its own section', () => {
    expect(sentenceAt(outline, 'h1', 'b2:2')).toEqual({ id: 'b2:2', block: 'b2' });
    expect(sentenceAt(outline, 'h2', 'b2:2')).toBeNull();
    expect(sentenceAt(outline, 'nope', 'b2:2')).toBeNull();
    expect(sentenceAt(outline, 'h2', 'b4:L1')).toEqual({ id: 'b4:L1', block: 'b4' });
  });

  it('the last thing said skips sections with nothing to say', () => {
    expect(lastSaid(outline)?.id).toBe('b4:L1');
    expect(lastSaid({ ...outline, sections: [{ id: '', title: '', said: [] }] })).toBeNull();
  });

  it('accepts the end only on the last sentence, with reach at its block (v2 L6)', () => {
    const end = blockIds.indexOf('b4');
    expect(endAccepted(outline, 'b4:L1', blockIds, end)).toBe(true);
    expect(endAccepted(outline, 'b4:L1', blockIds, end + 2)).toBe(true);
    // Reach behind the last block (a metered doctor jumping ahead of the reach clock): saved, not an end.
    expect(endAccepted(outline, 'b4:L1', blockIds, end - 1)).toBe(false);
    // Not the last sentence.
    expect(endAccepted(outline, 'h2:1', blockIds, blockIds.length - 1)).toBe(false);
  });

  it('resumes from the stored section and sentence', () => {
    expect(resumeOf(outline, place())).toEqual({ sectionId: 'h1', sectionTitle: 'What counts', sentenceId: 'b2:2', voice: 'standard', at: '2026-12-14T08:00:00.000Z' });
  });

  it('a removed sentence falls back to its section start; a finished place or none resume nothing', () => {
    expect(resumeOf(outline, place({ sentenceId: 'b2:9' }))?.sentenceId).toBe('h1:1');
    expect(resumeOf(outline, place({ sectionId: 'h3', sentenceId: 'x:1' }))?.sentenceId).toBeNull();
    expect(resumeOf(outline, place({ sectionId: 'h2', sentenceId: 'b4:L1', finishedAt: new Date() }))).toBeNull();
    expect(resumeOf(outline, null)).toBeNull();
  });

  it('a section a republish removed falls back to the note’s start: its first section with something said (P7)', () => {
    expect(resumeOf(outline, place({ sectionId: 'gone', sentenceId: 'x:1', topicVersion: 2 }))).toMatchObject({ sectionId: '', sectionTitle: 'Fever of unknown origin', sentenceId: 'b0:1' });
    const quietOpening = { ...outline, sections: [{ id: '', title: 'Opening', said: [] }, ...outline.sections.slice(1)] };
    expect(resumeOf(quietOpening, place({ sectionId: 'gone', sentenceId: 'x:1' }))).toMatchObject({ sectionId: 'h1', sentenceId: 'h1:1' });
    // The heading changed but the sentence is still said: it resumes at that sentence, in the section it now sits in.
    expect(resumeOf(outline, place({ sectionId: 'gone', sentenceId: 'h2:1' }))).toMatchObject({ sectionId: 'h2', sectionTitle: 'Workup', sentenceId: 'h2:1' });
    expect(resumeOf({ ...outline, sections: [{ id: '', title: '', said: [] }] }, place({ sectionId: 'gone' }))).toBeNull();
  });

  it('a place finished in an older version resumes nothing, wherever it is: she listened that note to its end (P7)', () => {
    expect(resumeOf(outline, place({ topicVersion: 2, finishedAt: new Date() }))).toBeNull();
    // Not finished, in an older version: resumes (the ids still in the note).
    expect(resumeOf(outline, place({ topicVersion: 2 }))?.sentenceId).toBe('b2:2');
  });

  it('a finished place that moved back (a section replayed after the end) resumes there; the end is kept (review M1)', () => {
    expect(resumeOf(outline, place({ finishedAt: new Date() }))?.sentenceId).toBe('b2:2');
  });
});

describe('Today’s order of listen places (R1-25 P7, v2 L7)', () => {
  const now = new Date('2026-12-14T08:00:00Z');
  const ago = (days: number) => new Date(now.getTime() - days * 86_400_000);
  const at = (topicSlug: string, days: number) => ({ topicSlug, place: place({ at: ago(days) }) });

  it('today’s topic first whatever its age, then the last week’s latest first; older ones are left out', () => {
    const places = [at('a', 1), at('b', 0.5), at('c', 3), at('old', 8), at('today', 30)];
    expect(todayListenOrder(places, 'today', [], now)).toEqual(['today', 'b', 'a']);
    expect(todayListenOrder(places, null, [], now)).toEqual(['b', 'a', 'c']);
    expect(todayListenOrder(places, 'none-listened', [], now)).toEqual(['b', 'a', 'c']);
    expect(todayListenOrder([at('old', 8)], null, [], now)).toEqual([]);
  });

  it('at most a few notes are tried (each is a script read)', () => {
    const many = Array.from({ length: 9 }, (_, i) => at(`n${i}`, i / 10));
    expect(todayListenOrder(many, null, [], now)).toHaveLength(TODAY_LISTEN_TRIES);
  });

  it('places finished by listening go after unfinished ones, so they do not use up the tries (PR 199 review L1)', () => {
    const heard = (topicSlug: string, days: number) => ({ topicSlug, place: place({ at: ago(days), finishedAt: ago(days) }) });
    const places = [heard('h1', 0.1), heard('h2', 0.2), heard('h3', 0.3), at('open', 3)];
    expect(todayListenOrder(places, null, [], now)).toEqual(['open', 'h1', 'h2']);
    // Today's topic still leads, finished by listening or not.
    expect(todayListenOrder(places, 'h3', [], now)).toEqual(['h3', 'open', 'h1']);
  });

  it('a note finished (Finish topic) after its place was saved is left out; one finished before and listened again is kept', () => {
    const places = [at('read-after', 2), at('listened-again', 1)];
    const finished = [
      { topicSlug: 'read-after', completedAt: ago(1) },
      { topicSlug: 'listened-again', completedAt: ago(5) },
    ];
    expect(todayListenOrder(places, 'read-after', finished, now)).toEqual(['listened-again']);
  });
});
