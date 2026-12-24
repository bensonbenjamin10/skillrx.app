import type { PackState, PackTopic, PackTopicDetail } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { loadLine, needsNaming, passedOver, toLoad } from './pack.tools';

const t = (slug: string, state: PackState, book = 'harrisons-21e'): PackTopic => ({ slug, title: slug, book, chapter: 1, order: 0, contentHash: 'a'.repeat(64), state });
const pack = [t('a', 'changed'), t('b', 'new', 'other-book'), t('c', 'live'), t('d', 'waiting'), t('e', 'draft_open'), t('f', 'earlier'), t('g', 'changed')];

describe('which pack notes a load takes', () => {
  it('takes notes that are new or changed, never one that is live, waiting, open or behind', () => {
    expect(toLoad(pack, {}).map((x) => x.slug)).toEqual(['a', 'b', 'g']);
  });
  it('narrows by book, by slugs and by the slugs set aside', () => {
    expect(toLoad(pack, { book: 'harrisons-21e' }).map((x) => x.slug)).toEqual(['a', 'g']);
    expect(toLoad(pack, { slugs: ['g', 'c'] }).map((x) => x.slug)).toEqual(['g']);
    expect(toLoad(pack, { except: ['a'] }).map((x) => x.slug)).toEqual(['b', 'g']);
  });
  it('says why each slug asked for is not loaded', () => {
    const lines = passedOver(pack, ['a', 'c', 'e', 'f', 'nowhere']);
    expect(lines).toHaveLength(4);
    expect(lines.join('\n')).toMatch(/c: already live[\s\S]*e: another draft is open[\s\S]*f: .*behind[\s\S]*nowhere: this server ships no such note/);
  });
});

describe('a note’s line on the card', () => {
  const d = (over: Partial<PackTopicDetail>) => ({ ...t('a', 'changed'), live: null, learnerState: 'live', onlyConcepts: null, links: 1, blocks: 3, issues: [], changes: { kept: [], added: [], removed: ['b-1'] }, concepts: null, ...over }) as PackTopicDetail;
  it('tells links from wording', () => {
    expect(loadLine(d({ onlyConcepts: true }))).toContain('only concepts and their links change');
    expect(loadLine(d({ onlyConcepts: false }))).toContain('WORDING CHANGES (0 blocks added, 1 removed)');
    expect(loadLine(d({}))).toContain('never published');
    expect(loadLine(d({ learnerState: 'withdrawn', onlyConcepts: true }))).toContain('WITHDRAWN');
  });
  it('a bulk load takes new notes and links only; the rest waits to be named', () => {
    expect(needsNaming(d({ state: 'new', learnerState: 'unpublished' }))).toBeNull();
    expect(needsNaming(d({ onlyConcepts: true }))).toBeNull();
    expect(needsNaming(d({ onlyConcepts: false }))).toContain('may be the newer one');
    expect(needsNaming(d({ learnerState: 'withdrawn', onlyConcepts: true }))).toContain('withdrawn');
    expect(needsNaming(d({ learnerState: 'unpublished' }))).toContain('discarded');
  });
});
