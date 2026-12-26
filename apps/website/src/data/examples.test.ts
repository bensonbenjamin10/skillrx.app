import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { RxAnswer } from '@skillrx/contracts';
import { expect, it } from 'vitest';
import { SAMPLE_ANSWER } from './examples';

it('the stored answer has the shape of a real Rx answer, and its source is a section of the note', () => {
  const note = JSON.parse(readFileSync(resolve(__dirname, '../../../../content/medicine/fever-of-unknown-origin.json'), 'utf8')) as { blocks: { id: string }[] };
  expect(RxAnswer.parse(SAMPLE_ANSWER)).toEqual(SAMPLE_ANSWER);
  for (const s of SAMPLE_ANSWER.sources) expect(note.blocks.some((b) => b.id === s.block)).toBe(true);
});
