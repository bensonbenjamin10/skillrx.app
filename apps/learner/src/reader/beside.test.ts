import type { Block } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { besideBlocks, inkedBeside, takenBeside } from './beside';

const b = (type: Block['type'], id: string) => ({ type, id }) as Block;
const none = new Set<string>();
const hosts = (blocks: Block[], inked: ReadonlySet<string> = none) => [...besideBlocks(blocks, inked)].map(([host, m]) => [host, m.block.id, m.holds]);

describe('what stands in the margin (ADR-0035 §5)', () => {
  it('a mnemonic stands beside the block it follows', () => {
    expect(hosts([b('heading', 'h'), b('table', 't'), b('mnemonic', 'm'), b('text', 'p'), b('text', 'q')])).toEqual([['t', 'm', false]]);
  });
  it('it stays in the text first in the note, under a heading or a question, and after another mnemonic', () => {
    expect(hosts([b('mnemonic', 'm'), b('text', 'p')])).toEqual([]);
    for (const type of ['heading', 'question'] as const) expect(hosts([b(type, 'x'), b('mnemonic', 'm'), b('text', 'p')])).toEqual([]);
    expect(hosts([b('text', 'p'), b('mnemonic', 'm'), b('mnemonic', 'n'), b('text', 'q')])).toEqual([['p', 'm', false]]);
  });
  it('its block is made as tall as it where what comes next has the margin too, or the note ends', () => {
    expect(hosts([b('text', 'p'), b('mnemonic', 'm'), b('question', 'q')])).toEqual([['p', 'm', true]]);
    expect(hosts([b('text', 'p'), b('mnemonic', 'm')])).toEqual([['p', 'm', true]]);
    expect(hosts([b('text', 'p'), b('mnemonic', 'm'), b('text', 'q'), b('mnemonic', 'n'), b('text', 'r')])).toEqual([['p', 'm', true], ['q', 'n', false]]);
  });
  it('her pen comes first: a note in the right margin there, or ink on the mnemonic, keeps it in the text', () => {
    const blocks = [b('text', 'p'), b('mnemonic', 'm'), b('text', 'q')];
    expect(hosts(blocks, inkedBeside([{ block: 'p', side: 'right' }], blocks))).toEqual([]);
    expect(hosts(blocks, inkedBeside([{ block: 'm' }], blocks))).toEqual([]);
    // A note in the left margin, or ink on the paragraph's words, is in nothing's way.
    expect(hosts(blocks, inkedBeside([{ block: 'p', side: 'left' }, { block: 'p' }, { block: 'q', side: 'right' }], blocks))).toEqual([['p', 'm', false]]);
  });
  it('a place her pen has taken stays hers; a note written beside what already stands there moves nothing', () => {
    const was = new Set(['p']);
    expect([...takenBeside(was, new Set(['q']), () => false)]).toEqual(['p', 'q']);
    expect(takenBeside(was, new Set(['q']), (id) => id === 'q')).toBe(was);
    expect(takenBeside(was, new Set(), () => false)).toBe(was);
  });
});
