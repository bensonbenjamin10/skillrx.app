import type { SearchIndexStatus } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { indexComplete } from './search.tools';

const done: SearchIndexStatus = { model: 'm', liveTopics: 5, indexedTopics: 5, passages: 120, embedded: 120, waiting: 0, failing: 0, sectionless: 0, segmentless: 0 };

describe('the admin’s check of the search index', () => {
  it('calls it complete only when nothing still waits: a note, a vector, a section, or a row that does not know its note’s segments', () => {
    expect(indexComplete(done)).toBe(true);
    for (const waiting of [{ indexedTopics: 4 }, { embedded: 119 }, { sectionless: 1 }, { segmentless: 1 }]) expect(indexComplete({ ...done, ...waiting })).toBe(false);
  });
});
