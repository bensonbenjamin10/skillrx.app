import { describe, expect, it } from 'vitest';
import type { DoctorStudy } from '../../../platform/study';
import type { CardMaterialService } from '../../content';
import { CardNotesService } from './card-notes.service';

const make = (segment: string | null = 'resident') => {
  const asked = { study: [] as string[], notes: [] as Array<[string, unknown]> };
  const study = { studyOf: async (id: string) => (asked.study.push(id), { specialtyId: 'general-medicine', segment }) } as unknown as DoctorStudy;
  const material = { material: async (slug: string, reader?: unknown) => (asked.notes.push([slug, reader]), slug === 'gone' ? null : { slug }) } as unknown as CardMaterialService;
  return { asked, notes: new CardNotesService(material, study) };
};

describe('CardNotesService.reader', () => {
  it('reads each note as her reader shows it: with her depth, her depth once and each note once for the request', async () => {
    const { asked, notes } = make();
    const read = notes.reader('me');
    expect(await Promise.all([read('fuo'), read('fuo'), read('aki'), read('gone')])).toMatchObject([{ slug: 'fuo' }, { slug: 'fuo' }, { slug: 'aki' }, null]);
    expect(asked).toEqual({ study: ['me'], notes: [['fuo', { segment: 'resident' }], ['aki', { segment: 'resident' }], ['gone', { segment: 'resident' }]] });
  });

  it('a doctor with no depth yet is asked for as such; a reader never used reads nothing; another request reads again', async () => {
    const { asked, notes } = make(null);
    notes.reader('me');
    expect(asked).toEqual({ study: [], notes: [] });
    await notes.reader('me')('fuo');
    await notes.reader('me')('fuo');
    expect(asked).toEqual({ study: ['me', 'me'], notes: [['fuo', { segment: null }], ['fuo', { segment: null }]] });
  });
});
