import { describe, expect, it } from 'vitest';
import type { MeterService } from './meter.service';
import { ReadingAccessService } from './reading-access.service';

const TASTER = 'fever-of-unknown-origin';

/** The two answers `metering` reads of the meter, counted: a plan (one read per call) and the taster rule. */
const meterWith = (entitled: boolean) => {
  const reads = { entitled: 0 };
  const meter = {
    entitled: async () => (reads.entitled++, entitled),
    isExempt: (slug: string) => slug === TASTER,
  } as unknown as MeterService;
  return { access: new ReadingAccessService(meter), reads };
};

describe('which notes are metered for a doctor now (READING_ALLOWANCE metering, R1-186)', () => {
  it('a free doctor: every note but the taster, from one read of her plan however many notes are asked', async () => {
    const { access, reads } = meterWith(false);
    const metered = await access.metering('doc-1');
    expect(['acute-kidney-injury', TASTER, 'pneumonia', 'sepsis'].map(metered)).toEqual([true, false, true, true]);
    expect(reads.entitled).toBe(1);
  });

  it('a doctor with an open plan or a grant: nothing is metered, the taster included', async () => {
    const { access } = meterWith(true);
    const metered = await access.metering('doc-2');
    expect(['acute-kidney-injury', TASTER].map(metered)).toEqual([false, false]);
  });
});
