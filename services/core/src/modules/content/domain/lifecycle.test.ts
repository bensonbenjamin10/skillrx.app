import type { TopicDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { decideDiscard, decideImport, decidePublish, decideReplace, decideWithdraw, type DraftWrite } from './lifecycle';
import type { TopicState, VersionRecord, VersionStatus } from './model';

const placement = { chapterId: 'ch', sortOrder: 1 };
const draft = (hash: string): DraftWrite => ({
  document: { topic: { slug: 't' } } as TopicDocument,
  contentHash: hash,
  provenance: { bookSlug: 'b', bookTitle: 'B', edition: '1e', bookShortLabel: 'B1', chapterNumber: 1, chapterTitle: 'C', pageFrom: 1, pageTo: null, draftingModel: 'm', draftedAt: new Date(), reviewModel: null },
});
const version = (id: string, n: number, status: VersionStatus, hash: string): VersionRecord => ({
  id, version: n, status, title: 'T', contentHash: hash, provenance: draft(hash).provenance, editedBy: 'a', signOff: null, withdrawn: null,
  createdAt: new Date(), updatedAt: new Date(),
});
const state = (versions: VersionRecord[], liveId: string | null = null, withdrawn = false): TopicState => ({
  topic: { id: 't', slug: 't', chapterId: 'ch0', bookSlug: 'b', chapterNumber: 1, sortOrder: 0, liveVersionId: liveId, withdrawnAt: withdrawn ? new Date() : null },
  versions,
});
const sign = { contentHash: 'h2', reviewer: 'Dr R', note: 'ok', signerId: 'a', acceptedRemoved: [] };
const check = (baseVersionId: string | null) => ({ placement, baseVersionId });

describe('topic lifecycle', () => {
  it('the first import creates version 1 and places the topic', () => {
    expect(decideImport(null, draft('h1'), placement)).toMatchObject({ kind: 'createDraft', version: 1, placement });
  });
  it('an import beside a draft is a retry when it is the same, and refused when it is not', () => {
    const s = state([version('v1', 1, 'draft', 'h1')]);
    expect(decideImport(s, draft('h1'), placement)).toEqual({ kind: 'noop' });
    expect(decideImport(s, draft('h2'), placement)).toMatchObject({ kind: 'refuse', refusal: { code: 'CONFLICT' } });
  });
  it('the next version follows the highest number, discarded ones included; a live topic keeps its place until publish', () => {
    const s = state([version('v2', 2, 'discarded', 'h2'), version('v1', 1, 'published', 'h1')], 'v1');
    expect(decideImport(s, draft('h3'), placement)).toMatchObject({ kind: 'createDraft', version: 3, placement: null });
    expect(decideImport(s, draft('h1'), placement)).toMatchObject({ kind: 'refuse', refusal: { code: 'CONFLICT' } });
  });
  it('replace needs a draft; the same document is a retry', () => {
    expect(decideReplace(state([]), draft('h1'), placement)).toMatchObject({ kind: 'refuse', refusal: { code: 'NOT_FOUND' } });
    const s = state([version('v1', 1, 'draft', 'h1')]);
    expect(decideReplace(s, draft('h1'), placement)).toEqual({ kind: 'noop' });
    expect(decideReplace(s, draft('h2'), placement)).toMatchObject({ kind: 'replaceDraft', audit: { version: 1 } });
  });
  it('replace refuses a document identical to the live version', () => {
    const s = state([version('v2', 2, 'draft', 'h2'), version('v1', 1, 'published', 'h1')], 'v1');
    expect(decideReplace(s, draft('h1'), placement)).toMatchObject({ kind: 'refuse', refusal: { code: 'CONFLICT' } });
  });
  it('discarding nothing is a retry', () => {
    expect(decideDiscard(state([]), 't')).toEqual({ kind: 'noop' });
    expect(decideDiscard(null, 't')).toMatchObject({ kind: 'refuse', refusal: { code: 'NOT_FOUND' } });
  });
  it('sign-off must name the current draft hash; the live hash again is a retry', () => {
    const s = state([version('v2', 2, 'draft', 'h2'), version('v1', 1, 'published', 'h1')], 'v1');
    expect(decidePublish(s, 't', sign, check('v1'))).toMatchObject({ kind: 'publish', audit: { version: 2, detail: { supersedes: 1 } } });
    expect(decidePublish(s, 't', { ...sign, contentHash: 'h9' }, null)).toMatchObject({ kind: 'refuse', refusal: { code: 'CONFLICT' } });
    expect(decidePublish(state([version('v1', 1, 'published', 'h1')], 'v1'), 't', { ...sign, contentHash: 'h1' }, null)).toEqual({ kind: 'noop' });
    expect(decidePublish(state([]), 't', sign, null)).toMatchObject({ kind: 'refuse', refusal: { code: 'NOT_FOUND' } });
  });
  it('sign-off records self-review; a state that moved since the check is refused', () => {
    const s = state([version('v2', 2, 'draft', 'h2'), version('v1', 1, 'published', 'h1')], 'v1');
    expect(decidePublish(s, 't', sign, check('v1'))).toMatchObject({ signOff: { selfReviewed: true } });
    expect(decidePublish(s, 't', { ...sign, signerId: 'other' }, check('v1'))).toMatchObject({ signOff: { selfReviewed: false } });
    expect(decidePublish(s, 't', sign, check(null))).toMatchObject({ kind: 'refuse', refusal: { code: 'CONFLICT' } });
    expect(decidePublish(s, 't', sign, null)).toMatchObject({ kind: 'refuse', refusal: { code: 'CONFLICT' } });
  });
  it('withdraw needs a live version; withdrawing again is a retry; never published is refused', () => {
    expect(decideWithdraw(state([version('v1', 1, 'published', 'h1')], 'v1'), 't', 'r')).toMatchObject({ kind: 'withdraw', audit: { version: 1 } });
    expect(decideWithdraw(state([version('v1', 1, 'published', 'h1')], null, true), 't', 'r')).toEqual({ kind: 'noop' });
    expect(decideWithdraw(state([version('v1', 1, 'draft', 'h1')]), 't', 'r')).toMatchObject({ kind: 'refuse', refusal: { code: 'CONFLICT' } });
  });
});
