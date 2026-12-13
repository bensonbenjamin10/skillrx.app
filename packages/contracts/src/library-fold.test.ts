import { afterEach, describe, expect, it } from 'vitest';
import { contents21e, NOTES } from './fixtures/library-21e';
import { foldForFind, foldWithMap } from './library-fold';

describe('folding what a doctor types', () => {
  it('drops case, accents and apostrophes, and turns dashes and punctuation into spaces', () => {
    expect(foldForFind('Guillain-Barré  Syndrome')).toBe('guillain barre syndrome');
    expect(foldForFind('Alzheimer’s Disease')).toBe('alzheimers disease');
    expect(foldForFind("Bell's palsy")).toBe('bells palsy');
    expect(foldForFind('Sjögren’s Syndrome')).toBe('sjogrens syndrome');
    expect(foldForFind('Health Care–Associated Infections')).toBe('health care associated infections');
    expect(foldForFind(' C. difficile, (CDI) ')).toBe('c difficile cdi');
    expect(foldForFind('Weißes Ærø')).toBe('weisses aero');
    expect(foldForFind('—’')).toBe('');
  });

  it('keeps letters of other scripts, and reads symbols and pictures as breaks', () => {
    expect(foldForFind('β-Thalassemia')).toBe('β thalassemia');
    expect(foldForFind('ΟΔΟΣ οδός')).toBe('οδοσ οδοσ');
    expect(foldForFind('guillain−barre')).toBe('guillain barre'); // a minus sign
    expect(foldForFind('３１０')).toBe('310'); // full-width digits
    expect(foldForFind('ＡＫＩ！')).toBe('aki');
    expect(foldForFind('alzheimer´s')).toBe('alzheimers');
    expect(foldForFind('SkillRx™ → notes')).toBe('skillrx notes');
    expect(foldForFind('😀')).toBe('');
    expect(foldForFind('ﬁbrosis')).toBe('fibrosis');
    expect(foldForFind('5 × 3 ÷ 2')).toBe('5 3 2');
  });

  it('a letter typed as a letter and a separate accent is one word', () => {
    expect(foldForFind('Sjögren')).toBe('sjogren');
    expect(foldForFind('İnfection')).toBe('infection');
  });

  it('keeps the way back to the original', () => {
    const f = foldWithMap('Über–Ärzte');
    expect(f.text).toBe('uber arzte');
    expect(f.at).toHaveLength(f.text.length);
    expect(f.end).toHaveLength(f.text.length);
    expect('Über–Ärzte'.slice(f.at[5]!, f.end[9]!)).toBe('Ärzte');
  });
});

describe('on a runtime with no String.prototype.normalize', () => {
  const normalize = String.prototype.normalize;
  afterEach(() => {
    String.prototype.normalize = normalize;
  });
  const without = <T>(run: () => T): T => {
    (String.prototype as { normalize?: unknown }).normalize = undefined;
    try {
      return run();
    } finally {
      String.prototype.normalize = normalize;
    }
  };

  it('every name in the book and every note name folds to the same words', () => {
    const names = [
      ...contents21e.parts.flatMap((p) => [p.title, ...p.sections.map((s) => s.title)]),
      ...contents21e.chapters.map((c) => c.title),
      ...NOTES.flatMap((n) => [n.title, ...(n.aliases ?? [])]),
      'Guillain-Barré',
      'Sjögren’s',
      'Sjögren',
      'Ménière',
      'Behçet',
      'Löfgren',
      'Weißes Ærø',
    ];
    expect(names.length).toBeGreaterThan(570);
    const withIt = names.map(foldForFind);
    expect(without(() => names.map(foldForFind))).toEqual(withIt);
  });

  it('a Latin letter outside the table stays a letter, never a break', () => {
    expect(without(() => foldForFind('Tașcă'))).toBe('tașca');
    expect(foldForFind('Tașcă')).toBe('tasca');
  });
});
