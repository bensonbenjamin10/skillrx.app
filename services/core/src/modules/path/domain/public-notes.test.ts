import type { BookMap, BookMapTopic } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { subjectOf } from './public-notes';

const topic = (slug: string, minutes = 20, aliases: string[] = []): BookMapTopic => ({
  slug, title: `The ${slug}`, order: 1, highYield: false, segments: [{ segment: 'mbbs', minutes: 5 }, { segment: 'resident', minutes }], version: 1,
  sections: ['One'], checks: 3, reviewedBy: 'Dr Rao', reviewedAt: null, liveSince: null, aliases, alsoCovers: [],
});
const book = (slug: string, chapters: Array<[string | null, BookMapTopic[]]>): BookMap => ({
  book: { slug, title: `Secret ${slug}`, edition: '1e', shortLabel: 'S1', specialtyId: 'general-medicine' },
  parts: [],
  chapters: chapters.map(([part, topics], i) => ({ number: i + 1, title: `Chapter ${i + 1}`, part, partNumber: null, sectionNumber: null, pages: { from: 1, to: 9 }, topics })),
});

describe('a subject\'s notes for the public list', () => {
  it('by part in reading order, a part of two books once, and a part with no note left out', () => {
    const s = subjectOf('general-medicine', 'Medicine', [book('a', [['Heart', [topic('af', 22, ['AF'])]], ['Kidney', []], ['Heart', [topic('mi')]]]), book('b', [[null, [topic('loose')]], ['Heart', [topic('hf')]]])]);
    expect(s).toEqual({
      id: 'general-medicine',
      name: 'Medicine',
      count: 4,
      parts: [
        { title: 'Heart', notes: [{ slug: 'af', title: 'The af', minutes: 22, names: ['AF'] }, { slug: 'mi', title: 'The mi', minutes: 20, names: [] }, { slug: 'hf', title: 'The hf', minutes: 20, names: [] }] },
        { title: null, notes: [{ slug: 'loose', title: 'The loose', minutes: 20, names: [] }] },
      ],
    });
  });

  it('names no book, chapter, page or reviewer', () => {
    expect(JSON.stringify(subjectOf('general-medicine', 'Medicine', [book('a', [['Heart', [topic('af')]]])]))).not.toMatch(/Secret|Chapter|S1|Rao|pages/);
  });

  it('a subject with no live note is none', () => {
    expect(subjectOf('obgyn', 'Obstetrics', [])).toBeNull();
    expect(subjectOf('obgyn', 'Obstetrics', [book('a', [['Labour', []]])])).toBeNull();
  });
});
