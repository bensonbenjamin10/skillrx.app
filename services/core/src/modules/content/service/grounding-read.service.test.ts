import type { Block } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { Topics } from '../repository/topics';
import { GroundingReadService } from './grounding-read.service';
import type { SearchReadService, SearchScope } from './search-read.service';

const b = (x: unknown) => x as Block;
const blocks = [
  b({ type: 'heading', id: 'h-1', level: 1, text: '1 · Fixtures' }),
  b({ type: 'text', id: 'b-t', content: [{ text: 'A fixture is fixed sample data.' }] }),
  b({ type: 'mnemonic', id: 'b-deep', mnemonic: 'WRC', expansion: [{ text: 'Write, Read, Check' }], segments: ['pg'] }),
  b({ type: 'question', id: 'b-q-pg', questionId: 'q1', segments: ['pg'] }),
];
const live = { slug: 'n', version: { version: 3, signOff: { by: 'd' } }, document: { topic: { title: 'N', segments: [{ segment: 'resident', minutes: 9 }, { segment: 'pg', minutes: 6 }] }, blocks, questions: [{ id: 'q1', teaches: ['b-t'], stem: [{ text: 'Which?' }] }] } };

/** The service over one live note, with the search of the other notes recorded (it finds nothing). */
const service = () => {
  const searched: SearchScope[] = [];
  const search = { passages: async (scope: SearchScope) => (searched.push(scope), { hits: [], failed: false }) } as unknown as SearchReadService;
  return { searched, grounding: new GroundingReadService({ live: async () => live } as unknown as Topics, search) };
};
const scope = (segment: SearchScope['segment']): SearchScope => ({ specialtyId: 'general-medicine', segment });
const at = (block: string | null) => ({ topic: 'n', block, part: null, cell: null, range: null });

describe('what Rx reads of the open note follows the reader’s depth rule', () => {
  it('a doctor whose segment the note does not serve is shown every block: a line the reader shows them is answered', async () => {
    const { grounding } = service();
    const read = await grounding.gather(scope('practice'), at('b-deep'), 'Why?', null);
    expect(read).not.toBeNull();
    expect(read!.passages.filter((p) => p.selected).map((p) => [p.block, p.text])).toEqual([['b-deep', 'WRC: Write, Read, Check']]);
    expect(read!.passages.filter((p) => p.open).map((p) => p.block)).toEqual(expect.arrayContaining(['b-t', 'b-deep']));
    // "Check me" too: the question sits in a block this doctor is shown.
    expect((await grounding.gather(scope('practice'), at('b-t'), 'Why?', null))!.check).toEqual({ questionId: 'q1', block: 'b-q-pg' });
  });

  it('a doctor of a segment the note serves keeps their depth: a block for another depth is neither a place nor read', async () => {
    const { grounding } = service();
    expect(await grounding.gather(scope('resident'), at('b-deep'), 'Why?', null)).toBeNull();
    const read = (await grounding.gather(scope('resident'), at('b-t'), 'Why?', null))!;
    expect(read.passages.map((p) => p.block)).not.toContain('b-deep');
    expect(read.check).toBeNull();
    expect(await grounding.gather(scope('pg'), at('b-deep'), 'Why?', null)).not.toBeNull();
    expect(await grounding.gather(scope(null), at('b-deep'), 'Why?', null)).not.toBeNull();
  });

  it('the other notes are searched in the doctor’s own scope, never the open note’s depth: each note is cut by its own segments', async () => {
    const { grounding, searched } = service();
    await grounding.gather(scope('practice'), at('b-deep'), 'Why?', null);
    expect(searched).toEqual([{ specialtyId: 'general-medicine', segment: 'practice' }]);
  });
});
