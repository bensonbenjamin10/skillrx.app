import { describe, expect, it } from 'vitest';
import { firstNameOf, publicNameOf } from './public-name';

describe('publicNameOf', () => {
  it('is the display name, then the credentials; nobody without a name', () => {
    expect(publicNameOf('A. Rao', 'MD')).toBe('A. Rao, MD');
    expect(publicNameOf('A. Rao', null)).toBe('A. Rao');
    expect(publicNameOf(null, 'MD')).toBeNull();
  });
});

describe('firstNameOf', () => {
  it('is the first word after a typed title, so "Dr Asha Rao" is greeted as Asha, not as Doctor', () => {
    expect(firstNameOf('Dr Asha Rao')).toBe('Asha');
    expect(firstNameOf('Dr. Asha')).toBe('Asha');
    expect(firstNameOf('dr.Asha')).toBe('Asha');
    expect(firstNameOf('Doctor Asha')).toBe('Asha');
    expect(firstNameOf('  Asha Rao ')).toBe('Asha');
  });
  it('keeps names that only start like a title; a title alone or no name is none', () => {
    expect(firstNameOf('Drew Barry')).toBe('Drew');
    expect(firstNameOf('Doctorow')).toBe('Doctorow');
    expect(firstNameOf('Dr')).toBeNull();
    expect(firstNameOf(null)).toBeNull();
  });
});
