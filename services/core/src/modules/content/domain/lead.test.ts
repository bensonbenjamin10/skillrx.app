import type { TopicDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { LEAD, leadOf } from './lead';

type Runs = Array<{ text: string; bold?: true }>;
const doc = (content: Runs | string, more: object = {}) => ({ blocks: [{ id: 'h', type: 'heading', level: 1, text: 'One' }, { id: 'a', type: 'text', content, ...more }] }) as unknown as Pick<TopicDocument, 'blocks'>;
const said = (d: Pick<TopicDocument, 'blocks'>, segment: string | null = null) => leadOf(d, segment).map((r) => r.text).join('');

describe('the first words of a note, for Today’s open page (ADR-0045)', () => {
  it('takes whole sentences and keeps the note’s bold; a point in a number ends none', () => {
    const d = doc([{ text: 'Classic FUO is ' }, { text: 'fever above 38.3 °C on two occasions', bold: true }, { text: '. ' + 'It is rare. '.repeat(30) }]);
    const runs = leadOf(d, null);
    expect(runs[1]).toEqual({ text: 'fever above 38.3 °C on two occasions', key: true });
    expect(said(d)).toMatch(/It is rare\.$/);
    expect(said(d).length).toBeLessThanOrEqual(LEAD.full);
  });

  it('goes on to the sentence with the first bold words when the page has room for it', () => {
    const plain = `${'a'.repeat(150)}. `;
    expect(said(doc([{ text: plain }, { text: `B${'b'.repeat(80)}`, bold: true }, { text: ' ends. More.' }]))).toMatch(/ends\.$/);
    expect(said(doc([{ text: plain }, { text: `B${'b'.repeat(200)}`, bold: true }, { text: ' ends. More.' }]))).toBe(plain.trim());
  });

  it('cuts one long sentence at a word, and joins runs of one kind', () => {
    const cut = said(doc([{ text: 'word '.repeat(50) }, { text: 'word '.repeat(50) }]));
    expect(cut).toMatch(/word…$/);
    expect(cut.length).toBeLessThanOrEqual(LEAD.full + 1);
    expect(leadOf(doc([{ text: 'One ' }, { text: 'two.' }]), null)).toEqual([{ text: 'One two.', key: false }]);
  });

  it('reads the first words her depth shows, and says nothing for a note with none', () => {
    const d = doc('For students.', { segments: ['mbbs'] });
    expect(said(d, 'mbbs')).toBe('For students.');
    expect(leadOf(d, 'resident')).toEqual([]);
    expect(leadOf({ blocks: [] }, null)).toEqual([]);
  });
});
