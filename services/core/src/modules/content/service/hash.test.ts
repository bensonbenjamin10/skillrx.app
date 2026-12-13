import { readFileSync } from 'node:fs';
import { BookContentsFile } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { hashContents } from './hash';

describe("a contents file's hash", () => {
  it("is the one recorded beside Harrison's 21e, which the content validator holds to the same string", () => {
    const dir = new URL('../../../../../../content/medicine/', import.meta.url);
    const file = BookContentsFile.parse(JSON.parse(readFileSync(new URL('harrisons-21e.contents.json', dir), 'utf8')));
    expect(hashContents(file)).toBe(readFileSync(new URL('harrisons-21e.contents.sha256', dir), 'utf8').trim());
  });
});
