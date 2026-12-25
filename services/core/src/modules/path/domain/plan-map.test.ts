import type { BookToc } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { topicsOf } from '../service/plan-sources.service';
import { partsOf } from './path-plan';
import { joinBooks } from './plan-map';
import { plan } from './planner';
import { chaptersOf } from './today';

const book = (slug: string, chapters: Array<{ number: number; part: string; notes: Array<[string, boolean]> }>): BookToc => ({
  book: { slug, title: slug, edition: '1e', shortLabel: slug, specialtyId: 'obgyn' },
  chapters: chapters.map((c) => ({
    number: c.number, title: `${slug} ${c.number}`, part: c.part, pages: null,
    topics: c.notes.map(([s, highYield], i) => ({ slug: s, title: s, order: i + 1, highYield, segments: [{ segment: 'resident' as const, minutes: 12 }], version: 1, sections: [], checks: 1, reviewedBy: 'Dr Rao', reviewedAt: null, liveSince: null })),
  })),
});
const obs = book('obstetrics', [{ number: 1, part: 'Overview', notes: [['ob-1', false]] }, { number: 40, part: 'Complications', notes: [['ob-40', true]] }]);
const gyn = book('gynecology', [{ number: 1, part: 'Benign', notes: [['gy-1', true]] }, { number: 30, part: 'Oncology', notes: [['gy-30', false]] }]);

describe('a subject with two books (ADR-0039)', () => {
  const map = joinBooks([obs, gyn])!;
  const laid = plan({ topics: topicsOf(map), tasterSlug: null, segment: 'resident', dailyMinutes: 30, start: '2026-12-25', today: '2026-12-25', finished: [{ slug: 'gy-1', date: '2026-12-25', readingSeconds: null }] });

  it('plans both: the high-yield notes of each book in turn, then the rest, never mixed by chapter number', () => {
    expect(laid.queue.map((t) => t.slug)).toEqual(['ob-40', 'gy-1', 'ob-1', 'gy-30']);
  });

  it('keeps the two Chapter 1s apart, and lists the first book’s parts before the second’s', () => {
    expect(chaptersOf(laid)).toEqual([
      { number: 40, title: 'obstetrics 40', done: 0, total: 1 },
      { number: 1, title: 'gynecology 1', done: 1, total: 1 },
      { number: 1, title: 'obstetrics 1', done: 0, total: 1 },
      { number: 30, title: 'gynecology 30', done: 0, total: 1 },
    ]);
    expect(partsOf(map, laid).map((p) => p.title)).toEqual(['Overview', 'Complications', 'Benign', 'Oncology']);
  });

  it('one book alone is its own map; none is null', () => {
    expect(joinBooks([obs])).toEqual({ book: obs.book, chapters: obs.chapters });
    expect(joinBooks([])).toBeNull();
  });
});
