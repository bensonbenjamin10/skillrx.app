import { readFileSync } from 'node:fs';
import type { TopicDocument, TopicDocumentV1 } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { summaryOf } from './version-summary';

const fixture = JSON.parse(readFileSync(new URL('../../../../test/fixtures/sample-topic.json', import.meta.url), 'utf8')) as TopicDocument;

describe("a version's summary", () => {
  it('is the topic object, the level-1 headings in order and the number of quick checks', () => {
    const doc = structuredClone(fixture);
    doc.blocks = [
      { type: 'heading', id: 'h1', level: 1, text: '1 · First' },
      { type: 'heading', id: 'h1a', level: 2, text: 'A sub-heading' },
      { type: 'question', id: 'b-q1', question: 'q-order' },
      { type: 'heading', id: 'h2', level: 1, text: '2 · Second' },
      { type: 'question', id: 'b-q2', question: 'q-order' },
    ] as TopicDocument['blocks'];
    expect(summaryOf(doc)).toEqual({ meta: doc.topic, outline: ['1 · First', '2 · Second'], checks: 2 });
  });

  it('reads a document stored as schema version 1 the same way', () => {
    const v1 = { ...structuredClone(fixture), schemaVersion: 1 } as unknown as TopicDocumentV1;
    expect(summaryOf(v1)).toEqual({ meta: fixture.topic, outline: ['1 · What a fixture is'], checks: 1 });
  });

  it('of a note with no heading and no check is empty, not missing', () => {
    expect(summaryOf({ ...structuredClone(fixture), blocks: [] })).toEqual({ meta: fixture.topic, outline: [], checks: 0 });
  });
});
