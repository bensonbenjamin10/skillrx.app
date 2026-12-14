import { describe, expect, it } from 'vitest';
import { endAccepted, lastSaid, type ListenOutline, resumeOf, sentenceAt, type StoredListenPlace } from './listen-place';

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

  it('a removed sentence falls back to its section start; a removed section, a finished place or none resume nothing', () => {
    expect(resumeOf(outline, place({ sentenceId: 'b2:9' }))?.sentenceId).toBe('h1:1');
    expect(resumeOf(outline, place({ sectionId: 'h3', sentenceId: 'x:1' }))?.sentenceId).toBeNull();
    expect(resumeOf(outline, place({ sectionId: 'gone' }))).toBeNull();
    expect(resumeOf(outline, place({ sectionId: 'h2', sentenceId: 'b4:L1', finishedAt: new Date() }))).toBeNull();
    expect(resumeOf(outline, null)).toBeNull();
  });

  it('a finished place that moved back (a section replayed after the end) resumes there; the end is kept (review M1)', () => {
    expect(resumeOf(outline, place({ finishedAt: new Date() }))?.sentenceId).toBe('b2:2');
  });
});
