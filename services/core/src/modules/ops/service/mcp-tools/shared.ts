import { type AdminDraft, type AdminTopicSummary, type ConceptCheck, type HeldPicture, type HeldVideo, type MediaHeld, pictureAssets, videoPins } from '@skillrx/contracts';
import { z } from 'zod';
import { type ApiCaller, callJson, seg } from '../mcp-api';

/** Small helpers the connector's tools share. */
export const Slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'a slug is lowercase words joined by hyphens').max(120);

/** India time, as an admin reads it ("11 Dec 2026, 9:05 pm"). */
export const when = (iso: string | null | undefined): string =>
  iso
    ? new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
    : '—';

/** A hash as people compare it: the first 12 characters. The full hash is always in the data too. */
export const shortHash = (h: string): string => h.slice(0, 12);

export const STATE_WORDS: Record<AdminTopicSummary['learnerState'], string> = {
  live: 'Live',
  withdrawn: 'Withdrawn',
  unpublished: 'Not published',
};

export const getDraft = (api: ApiCaller, slug: string) =>
  callJson<AdminDraft>(api, { method: 'GET', path: `/v1/admin/content/topics/${seg(slug)}/draft` });

export const listTopics = async (api: ApiCaller) =>
  (await callJson<{ topics: AdminTopicSummary[] }>(api, { method: 'GET', path: '/v1/admin/content/topics' })).topics;

/** How a draft differs from the live version, in one line. */
export const changeLine = (c: AdminDraft['changes']): string =>
  `${c.kept.length} kept · ${c.added.length} added · ${c.removed.length} removed`;

/** What a document does with concepts (R1-20), as card facts; nothing when it neither declares nor links any. */
export function conceptFacts(c: ConceptCheck | undefined): Array<{ label: string; value: string }> {
  if (!c) return [];
  const out: Array<{ label: string; value: string }> = [];
  if (c.declared.length) out.push({ label: 'Teaches (concepts)', value: c.declared.join(', ') });
  if (c.notYetDefined.length) out.push({ label: 'Links not yet defined', value: `${c.notYetDefined.join(', ')}: plain text until a live note teaches them` });
  if (c.taken.length) out.push({ label: 'Cannot be signed off yet', value: c.taken.map((t) => `"${t.slug}" is already taught in ${t.title}`).join('; ') });
  return [...out, ...conceptWarnings(c).map((value) => ({ label: 'Concepts given up', value }))];
}

/** Concepts the live version teaches and this one does not: notes linking them lose the link at sign-off. */
export const conceptWarnings = (c: ConceptCheck | undefined): string[] =>
  (c?.noLongerDeclared ?? []).map((g) => `"${g.slug}" is no longer taught here; ${g.linkedBy} other live note${g.linkedBy === 1 ? '' : 's'} link it and will show plain text`);

/** The draft's outline: its level-1 and level-2 headings, for the card. */
export function outline(doc: AdminDraft['draft']['document']): string[][] {
  return doc.blocks
    .filter((b): b is Extract<typeof b, { type: 'heading' }> => b.type === 'heading')
    .map((h) => [h.level === 1 ? h.text : `   ${h.text}`, h.id]);
}

/** Keeps the model's copy of a large payload within reason, saying so when it is cut. */
export function capped(value: unknown, max = 150_000): unknown {
  const text = JSON.stringify(value);
  if (text.length <= max) return value;
  return { truncated: true, note: `cut to the first ${max} characters of ${text.length}`, text: text.slice(0, max) };
}

/** The media library's answer for a draft's pinned pictures and videos, as the lookups for `mediaNotLiveYet` (the rule publish runs). */
export async function heldMedia(api: ApiCaller, blocks: AdminDraft['draft']['document']['blocks']): Promise<MediaHeld> {
  const sha256 = [...new Set([...pictureAssets(blocks).map((a) => a.sha256), ...videoPins(blocks).map((v) => v.sha256)])];
  if (!sha256.length) return {};
  const { held, videos = [] } = await callJson<{ held: HeldPicture[]; videos?: HeldVideo[] }>(api, { method: 'POST', path: '/v1/admin/media/held', body: { sha256 } });
  const pictures = new Map(held.map((h) => [h.sha256, h]));
  const byVideo = new Map(videos.map((h) => [h.sha256, h]));
  return { picture: (sha) => pictures.get(sha), video: (sha) => byVideo.get(sha) };
}
