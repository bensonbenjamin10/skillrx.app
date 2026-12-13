import { readFileSync } from 'node:fs';
import { ASK_DEMO } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { ReadPassage } from './rx-ask';
import { DEMO_UNGROUNDED, demoReply, nearlyFull, secondsToNextIndiaDay } from './rx-demo';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- a content pack as written

describe("the website demo's day", () => {
  it('ends at midnight in India', () => {
    expect(secondsToNextIndiaDay(new Date('2026-12-13T18:29:59.999Z'))).toBe(1); // 23:59:59.999 IST
    expect(secondsToNextIndiaDay(new Date('2026-12-13T18:30:00.000Z'))).toBe(86_400); // midnight: a whole day
    expect(secondsToNextIndiaDay(new Date('2026-12-13T04:30:00.000Z'))).toBe(14 * 3600); // 10:00 IST
    expect(secondsToNextIndiaDay(new Date('2026-12-13T18:29:58.001Z'))).toBe(2);
  });
  it('is nearly full at four fifths, rounded up', () => {
    expect([500, 40, 7, 1].map(nearlyFull)).toEqual([400, 32, 6, 1]);
  });
});

describe('the line the demo is about', () => {
  it('is cut from the pilot note as written, at the range the contract gives, and the block is shown to a resident', () => {
    const doc = JSON.parse(readFileSync(new URL(`../../../../../../content/medicine/${ASK_DEMO.topic}.json`, import.meta.url), 'utf8')) as Json;
    const block = (doc.blocks as Json[]).find((b) => b.id === ASK_DEMO.block)!;
    const text = (block.content as Json[]).map((s) => s.text as string).join('');
    expect(text.slice(ASK_DEMO.range[0], ASK_DEMO.range[1])).toBe(ASK_DEMO.selected);
    expect(block.segments ?? [ASK_DEMO.segment]).toContain(ASK_DEMO.segment);
    expect((doc.topic.segments as Json[]).map((s) => s.segment)).toContain(ASK_DEMO.segment);
  });
});

describe("Rx's reply as the site shows it", () => {
  const passage = (over: Partial<ReadPassage>): ReadPassage => ({ topic: { slug: 'fuo', title: 'Fever of unknown origin' }, open: true, block: 'b1', part: null, blockType: 'text', section: 'The four causes', text: 'The rash fades as the fever falls.', selected: true, media: null, ...over });
  const passages = [passage({}), passage({ block: 'b-pic', blockType: 'labelled-image', text: 'A picture of the rash.', selected: false, media: { kind: 'labels', labels: [{ id: 'l1', text: 'Trunk' }] } })];
  const place = () => ({ part: null, cell: null, range: [4, 8] as [number, number] });

  it('keeps the words and the sources and drops everything that would point into a note the site does not show', () => {
    const r = demoReply(
      {
        kind: 'answer',
        lead: 'It comes and goes.',
        points: [{ text: 'It fades with the fever.', key: 'p1', quote: 'fades', label: 'When it shows' }],
        compare: { columns: ['Rash', 'Fever'], rows: [{ label: 'Timing', cells: [{ text: 'evening', key: 'p1' }, { text: 'evening', key: null }] }] },
        show: { key: 'p2', item: 'Trunk' },
        askNext: ['And ferritin?'],
      },
      passages,
      place,
    );
    expect(r.state).toBe('answer');
    expect(r.answer!.marks).toEqual([]);
    expect(r.answer!.parts).toEqual([
      { type: 'compare', columns: ['Rash', 'Fever'], rows: [{ label: 'Timing', cells: [{ text: 'evening', mark: null }, { text: 'evening', mark: null }] }] },
      { type: 'point', text: 'It fades with the fever.', mark: null },
      { type: 'text', text: 'Trunk' },
    ]);
    expect(r.answer!.sources.map((s) => s.label)).toEqual(['The four causes']);
    expect(r.answer!.askNext).toEqual(['And ferritin?']);
  });
  it('says what the note does not give, and never guesses', () => {
    expect(demoReply({ kind: 'notInNote', missing: 'No dose is given.', says: 'Ferritin is high.', key: 'p1' }, passages, place)).toEqual({
      state: 'notInNote',
      answer: null,
      notInNote: { missing: 'No dose is given.', says: 'Ferritin is high.', sources: [{ topic: passages[0]!.topic, label: 'The four causes', block: 'b1' }] },
    });
    expect(demoReply({ kind: 'ungrounded' }, passages, place)).toEqual({ state: 'notInNote', answer: null, notInNote: DEMO_UNGROUNDED });
    expect(DEMO_UNGROUNDED.missing).toBe("I can't answer that from this note without guessing.");
  });
});
