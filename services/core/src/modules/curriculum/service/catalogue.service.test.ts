import { describe, expect, it } from 'vitest';
import { CatalogueService } from './catalogue.service';

describe('CatalogueService with an id it does not know', () => {
  const c = new CatalogueService({ STAGES_OPEN: ['mbbs', 'pg', 'resident', 'practice'] });
  it('answers null instead of throwing, so a stored answer from an older catalogue reads as unset', () => {
    expect(c.segment('intern')).toBeNull();
    expect(c.exam('retired-exam')).toBeNull();
    expect(c.specialty('retired-specialty')).toBeNull();
    expect(c.usualDate('retired-exam', '2026-12-10', null)).toBeNull();
    expect(c.textbook('retired-specialty')).toBe(c.textbook(null));
    expect(c.segment('pg')?.title).toBe('PG aspirant');
  });
});

describe('CatalogueService for Radiation Oncology (ADR-0031)', () => {
  const c = new CatalogueService({ STAGES_OPEN: ['mbbs', 'pg', 'resident', 'practice'] });
  it('offers it at onboarding with its textbook, and a resident in it learns on it, not on Medicine', () => {
    expect(c.options().specialties).toContainEqual({ id: 'radiation-oncology', name: 'Radiation Oncology', degree: 'MD', textbook: 'Perez & Brady 8e' });
    expect(c.textbook('radiation-oncology')).toBe('Perez & Brady 8e');
    expect(c.learningSpecialtyId('radiation-oncology')).toBe('radiation-oncology');
    expect(c.subject('radiation-oncology')).toBe('Radiation Oncology');
    expect(c.plannedPassMinutes('radiation-oncology')).toBe(5100);
  });
});

describe('CatalogueService for the three largest departments added by ADR-0046', () => {
  const c = new CatalogueService({ STAGES_OPEN: ['mbbs', 'pg', 'resident', 'practice'] });
  it.each([
    ['anaesthesiology', 'Anaesthesiology', 'MD', 'Morgan & Mikhail 7e'],
    ['paediatrics', 'Paediatrics', 'MD', 'Nelson 22e'],
    ['orthopaedics', 'Orthopaedics', 'MS', 'Apley & Solomon 10e'],
  ])('offers %s with its textbook, and a resident in it learns on it, not on Medicine', (id, name, degree, textbook) => {
    expect(c.options().specialties).toContainEqual({ id, name, degree, textbook });
    expect(c.learningSpecialtyId(id)).toBe(id);
    expect(c.subject(id)).toBe(name);
    expect(c.plannedPassMinutes(id)).toBe(5100);
  });
});
