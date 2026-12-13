import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ASK_DEMO, RxAnswer } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { SAMPLE_ANSWER, SAMPLE_NOTE } from './examples';

type Span = { text: string; bold?: boolean };
type Block = { id: string; type: string; title?: string; content?: Span[] | string };
const note = JSON.parse(readFileSync(resolve(__dirname, '../../../../content/medicine/fever-of-unknown-origin.json'), 'utf8')) as {
  blocks: Block[];
};
const block = (id: string) => note.blocks.find((b) => b.id === id)!;

describe('the stored examples are real, word for word', () => {
  it('the sample paragraph is the published section b-fuo-stills-detail', () => {
    const spans = block('b-fuo-stills-detail').content as Span[];
    const shown = SAMPLE_NOTE.before + SAMPLE_NOTE.selected.text + SAMPLE_NOTE.after;
    expect(shown).toBe(spans.map((s) => s.text).join(''));
    expect(spans.find((s) => s.bold)?.text).toBe(SAMPLE_NOTE.selected.bold);
    expect(SAMPLE_NOTE.selected.text).toContain(SAMPLE_NOTE.selected.bold);
  });

  it('the selected line is the one the demo route answers about (ADR-0021: it answers 503 if they differ)', () => {
    expect(SAMPLE_NOTE.selected.text).toBe(ASK_DEMO.selected);
    expect(ASK_DEMO.block).toBe('b-fuo-stills-detail');
    const text = (block(ASK_DEMO.block).content as Span[]).map((s) => s.text).join('');
    expect(text.slice(ASK_DEMO.range[0], ASK_DEMO.range[1])).toBe(ASK_DEMO.selected);
  });

  it('the trap box is the first sentence of b-fuo-stills-trap, under its own title', () => {
    const trap = block('b-fuo-stills-trap');
    expect(trap.title).toBe(SAMPLE_NOTE.trap.title);
    expect(String(trap.content).startsWith(SAMPLE_NOTE.trap.text)).toBe(true);
  });

  it('the answer has the shape of a real Rx answer, and its source is a section of the note', () => {
    expect(RxAnswer.parse(SAMPLE_ANSWER)).toEqual(SAMPLE_ANSWER);
    for (const s of SAMPLE_ANSWER.sources) expect(note.blocks.some((b) => b.id === s.block)).toBe(true);
  });
});
