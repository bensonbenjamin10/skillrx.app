import { describe, expect, it } from 'vitest';
import { CatalogueService } from '../../curriculum';
import type { MapTopic } from '../domain/planner';
import { previewFor } from '../domain/preview';
import { passOf, type PlanSources } from './plan-sources.service';
import { ProfileService } from './profile.service';
import { PublicPreviewService } from './public-preview.service';
import { TasterService } from './taster.service';

const note = (slug: string, order: number, resident: number, mbbs: number): MapTopic => ({
  slug, title: slug, chapter: { number: 1, title: 'One' }, order, highYield: true, sections: [], checks: 0, liveOn: null, liveAt: null,
  segments: [{ segment: 'resident', minutes: resident }, { segment: 'mbbs', minutes: mbbs }],
});
/** A course whose live notes are a whole pass at the resident depth (6,000 of the planned 5,100 minutes) and far short of one at the student's. */
const COURSE = [note('a', 1, 3000, 10), note('b', 2, 3000, 10)];
const NOW = new Date('2026-12-13T10:00:00Z');

function service(topics: () => Promise<MapTopic[]>) {
  const catalogue = new CatalogueService({ STAGES_OPEN: ['mbbs', 'pg', 'resident', 'practice'] });
  const sources = { topics, liveCounts: async () => new Map([['general-medicine', 2]]) } as unknown as PlanSources;
  // The profile service is asked only for its view of the catalogue.
  const profile = new ProfileService(null as never, null as never, catalogue, sources, null as never);
  return new PublicPreviewService(sources, catalogue, profile, new TasterService());
}
const at = (segment: string, minutes = '-') => ({ segment, specialtyId: '-', residencyYear: '-', examId: '-', minutes });

describe('one pass, at the depth of the stage chosen', () => {
  it('the live notes are the course once they add up to the planned pass, at that depth', () => {
    expect(passOf(COURSE, 'resident', 5100)).toEqual({ minutes: 6000, provisional: false });
    expect(passOf(COURSE, 'mbbs', 5100)).toEqual({ minutes: 5100, provisional: true });
    expect(passOf([], 'resident', 5100)).toEqual({ minutes: 5100, provisional: true });
  });

  it('a resident\'s card stands on the live notes; a student\'s, whose notes are shorter, still on the planned course', async () => {
    const s = service(async () => COURSE);
    const resident = await s.preview(at('resident'), NOW);
    expect(resident.preview).toEqual(previewFor('2026-12-13', resident.chosen.targetDate, 15, 6000, false));
    expect(resident.live).toEqual({ count: 2, line: '2 Medicine notes are live now.' });
    expect(resident.tonight).toEqual({ title: 'a', minutes: 3000 });
    const student = await s.preview(at('mbbs', '30'), NOW);
    expect(student.preview).toEqual(previewFor('2026-12-13', student.chosen.targetDate, 30, 5100, true));
    expect(student.live.line).toBe('2 Medicine notes are live now. Your plan uses the full course.');
    expect(student.tonight).toEqual({ title: 'a', minutes: 10 });
  });

  it('says where each daily time finishes, later ones never later than earlier ones, and what each specialty has live', async () => {
    const p = await service(async () => COURSE).preview(at('resident', '45'), NOW);
    expect(p.finishes.map((f) => f.minutes)).toEqual([15, 30, 45, 60]);
    expect(p.finishes.find((f) => f.minutes === 45)?.by).toBe(p.finish?.by);
    const days = p.finishes.map((f) => f.by);
    expect([...days].sort().reverse()).toEqual(days);
    for (const f of p.finishes) expect(f.after).toBe(f.by > p.chosen.targetDate);
    expect(Object.fromEntries(p.options.specialties.map((s) => [s.id, s.notes]))).toEqual({ 'general-medicine': 2, 'general-surgery': 0, obgyn: 0, 'radiation-oncology': 0, anaesthesiology: 0, paediatrics: 0, orthopaedics: 0 });
    expect(p.options.specialties.find((s) => s.id === 'obgyn')).toMatchObject({ group: 'surgical', names: expect.arrayContaining(['OBG']) });
    expect(p.options.exams.find((e) => e.id === 'plab1')?.country).toBe('United Kingdom');
    expect((await service(async () => []).preview(at('resident'), NOW)).finishes).toEqual([]);
  });

  it('reads a subject\'s map once for every choice made in the minute it is held', async () => {
    let reads = 0;
    const s = service(async () => (reads += 1, COURSE));
    await Promise.all([s.preview(at('resident'), NOW), s.preview(at('resident', '30'), NOW), s.preview(at('mbbs'), NOW), s.preview(at('pg'), new Date(NOW.getTime() + 59_000))]);
    expect(reads).toBe(1);
    await s.preview(at('resident'), new Date(NOW.getTime() + 60_000));
    expect(reads).toBe(2);
  });
});
