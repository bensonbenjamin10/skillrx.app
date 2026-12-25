import { type BookMap, LIBRARY_OWN_SUBJECT, tocOfBook } from '@skillrx/contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReadingAllowance } from '../../../platform/reading';
import type { CatalogueService } from '../../curriculum';
import type { ShelfService } from '../../learning';
import { plan } from '../domain/planner';
import type { LaidPlanService } from './laid-plan.service';
import { LibraryBookService } from './library-book.service';
import { type PlanSources, topicsOf } from './plan-sources.service';

const topic = (slug: string) => ({
  slug, title: slug, order: 1, highYield: true, segments: [{ segment: 'resident' as const, minutes: 12 }], version: 1,
  sections: ['One'], checks: 2, reviewedBy: 'Dr Rao, MD', reviewedAt: null, liveSince: '2026-11-20T08:00:00.000Z', aliases: [], alsoCovers: [],
});
// One chapter in no part (part 0), holding the taster and one other note.
const book: BookMap = {
  book: { slug: 'b', title: 'Book', edition: '1e', shortLabel: 'B1', specialtyId: 'general-medicine' },
  parts: [],
  chapters: [{ number: 1, title: 'One', part: null, partNumber: null, sectionNumber: null, pages: { from: 1, to: 9 }, topics: [topic('taster'), topic('other')] }],
};
const when = { at: new Date('2026-12-10T06:00:00.000Z'), today: '2026-12-10', start: '2026-12-10', tz: 'Asia/Kolkata' };

/** The service over stubs: the plan is laid as the real planner lays it; billing's `metering` is the test's. */
const service = (metering: ReadingAllowance['metering']) => {
  const topics = topicsOf(tocOfBook(book));
  const plans = {
    saved: async () => ({ goal: { specialtyId: 'general-medicine' }, when }),
    lay: async () => ({ topics, finished: [], plan: plan({ topics, tasterSlug: 'taster', segment: 'resident', dailyMinutes: 30, start: when.start, today: when.today, finished: [] }) }),
  } as unknown as LaidPlanService;
  const catalogue = {
    learningSpecialtyId: (id: string) => id,
    specialty: (id: string) => ({ id, name: 'General Medicine', textbook: 'Book 1e' }),
  } as unknown as CatalogueService;
  const sources = { books: async () => [book] } as unknown as PlanSources;
  const shelves = { shelf: async () => [] } as unknown as ShelfService;
  const reading = { allowance: vi.fn(), metering: vi.fn(metering) };
  return { svc: new LibraryBookService(plans, catalogue, sources, shelves, reading as unknown as ReadingAllowance), reading };
};
const rows = async (svc: LibraryBookService) =>
  Object.fromEntries((await svc.part('d1', LIBRARY_OWN_SUBJECT, 0, when.at)).part!.chapters.flatMap((c) => c.notes.map((n) => [n.slug, n.metered])));

afterEach(() => vi.restoreAllMocks());

describe('LibraryBookService and billing’s metering (R1-186)', () => {
  it('a part’s rows carry billing’s answer, asked once', async () => {
    const { svc, reading } = service(async () => (slug) => slug !== 'taster');
    expect(await rows(svc)).toEqual({ taster: false, other: true });
    expect(reading.metering).toHaveBeenCalledTimes(1);
  });

  it('billing failing to answer: every row says metered, the Library still answers, and a typed code is logged (review m1)', async () => {
    const err = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    const { svc } = service(async () => {
      throw new Error('billing down');
    });
    expect(await rows(svc)).toEqual({ taster: true, other: true });
    expect((await svc.home('d1', LIBRARY_OWN_SUBJECT, when.at)).home).not.toBeNull();
    expect(err.mock.calls.map((c) => JSON.parse(String(c[0])).code)).toEqual(['LIBRARY_METERING_UNAVAILABLE', 'LIBRARY_METERING_UNAVAILABLE']);
  });

  it('the states route does not ask billing (its rows carry no `metered`, review m2)', async () => {
    const { svc, reading } = service(async () => () => false);
    expect((await svc.states('d1', LIBRARY_OWN_SUBJECT, when.at)).states).not.toBeNull();
    expect(reading.metering).not.toHaveBeenCalled();
  });
});
