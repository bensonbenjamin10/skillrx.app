import { describe, expect, it } from 'vitest';
import { CatalogueService } from './catalogue.service';

describe('CatalogueService with an id it does not know', () => {
  const c = new CatalogueService();
  it('answers null instead of throwing, so a stored answer from an older catalogue reads as unset', () => {
    expect(c.segment('intern')).toBeNull();
    expect(c.exam('retired-exam')).toBeNull();
    expect(c.specialty('retired-specialty')).toBeNull();
    expect(c.usualDate('retired-exam', '2026-12-10', null)).toBeNull();
    expect(c.textbook('retired-specialty')).toBe(c.textbook(null));
    expect(c.segment('pg')?.title).toBe('PG aspirant');
  });
});
