import { type AdminMedia, ImportVideoBody, type MediaSource, needsClearance, needsPermission, pictureSourceProblem, recordedSource, recordedVideo, StatedSource, StatedVideo } from '@skillrx/contracts';
import { z } from 'zod';
import { ApiCallError, callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, readTool, ToolRefusal, writeTool } from '../mcp-tool-types';
import { when } from './shared';

const M = '/v1/admin/media';
const MediaId = z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$/, 'a media id is lowercase words joined by hyphens, like ie-janeway-lesions');
/**
 * The licence as the list shows it: flagged when Benson must record the rights holder's permission, and, for an entry
 * the legal team has not cleared yet, the source's own words with "needs clearance" (ADR-0024).
 */
const licenceCell = (p: AdminMedia['provenance']): string => {
  const licence = p.licence as string;
  if (needsClearance(p as { licence: string; agreement?: string })) return `${(p.stated as string | undefined) ?? 'agreement'} (needs clearance)`;
  return needsPermission(licence) ? `${licence} (needs permission)` : licence;
};
/** How a preview states a recorded source's licence, and the line that says what happens to one not on our list. */
const licenceFact = (stated: string, r: MediaSource): string =>
  needsClearance(r)
    ? `${r.stated ?? stated} (as the source states it; recorded for the legal team to clear)`
    : r.licence === 'agreement'
      ? `agreement ${r.agreement}`
      : r.licence === 'youtube-embed' && r.stated
        ? `youtube-embed (played in YouTube's own player; its page states: ${r.stated})`
        : r.licence;
const clearanceNote = (r: MediaSource): string[] =>
  needsClearance(r)
    ? [`This licence is not one on our open list, so the entry goes in marked "needs clearance" (agreement LEGAL-PENDING${r.stated ? `, stated: ${r.stated}` : ''}). Nothing is refused: add it to the image register for the legal team.`]
    : [];
const clock = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
/** The most entries whose pins the summary states in words; past it, a long list would crowd the text. */
const PINS_IN_WORDS = 25;
/** What a note copies to pin it, in words: a picture's sha256, width and height; a video's id and sha256. */
const pin = (m: AdminMedia): string =>
  m.kind === 'image'
    ? `${m.id} sha256 ${m.sha256} width ${m.width} height ${m.height}`
    : `${m.id} (${m.kind}${m.status === 'ready' ? '' : `, ${m.status}`}) sha256 ${m.sha256}${m.part ? ` part from ${m.part.from} to ${m.part.to} sourceSec ${m.part.sourceSec} (of ${m.part.of})` : ''}`;
/** A picture's size, or a video's host and length. */
const size = (m: AdminMedia): string =>
  m.kind === 'video' && m.durationSec ? `${m.provider ?? ''} ${clock(m.durationSec)}`.trim() : m.width && m.height ? `${m.width}×${m.height}` : '—';

const listMedia = readTool({
  name: 'list_media',
  title: 'List the media library',
  description:
    'Lists pictures and videos in the media library (active lessons are written in the note itself, not kept here), newest first: id, size or length, licence, credit and the sha256 a note pins. To use a picture in a note, copy its sha256, width and height into the image block\'s `asset` and its `source` (in the data) into the block\'s `source`, exactly as recorded; for a video, its id and sha256 into the video block\'s `video` pin. An entry marked "needs clearance" is waiting for the legal team (image register).',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ kind: z.enum(['image', 'video']).optional(), id: MediaId.optional() }),
  async run({ api }, { kind, id }) {
    const all = (await callJson<{ media: AdminMedia[] }>(api, { method: 'GET', path: M })).media.filter((m) => (!kind || m.kind === kind) && (!id || m.id === id));
    return {
      summary: `${all.length} item${all.length === 1 ? '' : 's'} in the media library.${all.length === 0 ? '' : all.length <= PINS_IN_WORDS ? ` Pins: ${all.map(pin).join('; ')}.` : ` Ask with an id (or a kind, if it narrows the list to ${PINS_IN_WORDS} or fewer) to have the pins stated here.`}`,
      view: {
        kind: 'card',
        title: 'Media library',
        table: { columns: ['Id', 'Kind', 'Size', 'Licence', 'Credit', 'sha256', 'Added'], rows: all.map((m) => [m.id, m.kind, size(m), licenceCell(m.provenance), m.provenance.credit as string, m.sha256, when(m.createdAt)]) },
        notes: ['A note pins a picture by its sha256 and size, so a picture can never change under a signed-off note.'],
      },
      data: all.map((m) => ({ id: m.id, kind: m.kind, status: m.status, ...(m.kind === 'video' ? { video: { id: m.id, sha256: m.sha256 }, provider: m.provider, durationSec: m.durationSec, title: m.title, ...(m.part ? { part: { from: m.part.from, to: m.part.to, sourceSec: m.part.sourceSec }, partOf: m.part.of } : {}) } : { asset: { sha256: m.sha256, width: m.width, height: m.height } }), licence: m.provenance.licence, needsPermission: needsPermission(m.provenance.licence as string), needsClearance: needsClearance(m.provenance as { licence: string; agreement?: string }), credit: m.provenance.credit, source: m.provenance })),
    };
  },
});

const importImage = writeTool({
  name: 'import_image',
  title: 'Import a picture into the media library',
  description:
    'Copies a picture into the media library under a new id, from wherever the content head found it: give the public https address of the picture file itself (any website; not a page about it) and its source. The content head decides which picture goes in. State the licence in `source.licence` as the source states it ("CC BY 4.0", "CC BY 2.0", "All rights reserved", "not stated"): one on our open list is recorded by name; any other is recorded too, marked "needs clearance" for the legal team, never refused. We store our own copy in sizes for phone, tablet and web (JPEG, PNG or WebP; long side at least 640 pixels; at most 8 MB). Learners see nothing until a note pins it and is signed off. The result gives the asset (sha256, width, height) and the recorded `source` to put in the note\'s image block.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ id: MediaId, url: z.url({ protocol: /^https$/ }), source: StatedSource }),
  async prepare({ api }, { id, url, source: stated }): Promise<PreparedChange> {
    const source = recordedSource(stated);
    // The same record rules the route checks, said at the preview instead of after confirm.
    const problem = pictureSourceProblem(source);
    if (problem) throw new ToolRefusal('MCP_SOURCE_NOT_WHOLE', `source: ${problem}.`);
    try {
      const was = await callJson<AdminMedia>(api, { method: 'GET', path: `${M}/${seg(id)}` });
      throw new ToolRefusal('MCP_MEDIA_ID_TAKEN', `"${id}" is already in the library (${size(was)}, ${was.provenance.credit as string}). A media id keeps its file for good; choose a new id.`);
    } catch (e) {
      if (!(e instanceof ApiCallError && e.status === 404)) throw e;
    }
    return {
      headline: `Import a picture as ${id}`,
      facts: [
        { label: 'From', value: url },
        { label: 'Title', value: source.title },
        { label: 'Licence', value: licenceFact(stated.licence, source) },
        { label: 'Credit', value: source.credit },
      ],
      impact: 'Adds a picture to the library. Learners see it only once a note pins it and a doctor signs that note off.',
      warnings: [
        ...clearanceNote(source),
        ...(needsPermission(source.licence) ? [`${source.licence} needs the rights holder's permission for SkillRx: record it before learners see this picture.`] : []),
      ],
      undo: null,
      steps: [{ method: 'PUT', path: `${M}/images/${seg(id)}`, body: { url, source }, label: `Import ${id}` }],
      after: { tool: 'list_media', args: { kind: 'image', id } },
    };
  },
});

const importVideo = writeTool({
  name: 'import_video',
  title: 'Add a video to the media library',
  description:
    'Adds a video under a new id: a public YouTube video (provider youtube, the 11-character id, origin youtube, licence youtube-embed; played in YouTube\'s own player, never downloaded) or a recording on Cloudflare Stream or Vimeo (once their keys are set), whoever made it: the content head decides which video goes in. State the licence in `source.licence` as the source states it; one that is not on our open list is recorded and marked "needs clearance" for the legal team, never refused. Give its exact length in seconds and our own reviewed English transcript, and confirm it has English captions. The result gives the pin (id and sha256) for the note\'s video block. Learners see nothing until a note pins it and is signed off. A PART of a lecture already in the library (YouTube or Stream; plan F): give `part` { of: the lecture\'s id, from, to } in the lecture\'s seconds, leave `ref` out, the same provider and source as the lecture, `durationSec` = to - from, and the transcript of the part\'s words only. A Stream part is cut into its own video (it shows processing until Stream has prepared it: then run check_video); a YouTube part plays the lecture inside the range and may carry no chapters. The note\'s video block then carries `part` { from, to, sourceSec } exactly as list_media states it.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ id: MediaId, video: StatedVideo }),
  async prepare({ api }, { id, video: stated }): Promise<PreparedChange> {
    const checked = ImportVideoBody.safeParse(recordedVideo(stated));
    if (!checked.success) throw new ToolRefusal('MCP_VIDEO_NOT_WHOLE', checked.error.issues.map((i) => `${i.path.join('.') || 'video'}: ${i.message}`).join('; '));
    const video = checked.data;
    try {
      const was = await callJson<AdminMedia>(api, { method: 'GET', path: `${M}/${seg(id)}` });
      throw new ToolRefusal('MCP_MEDIA_ID_TAKEN', `"${id}" is already in the library (${was.kind}, ${was.provenance.credit as string}). A media id never changes; choose a new id.`);
    } catch (e) {
      if (!(e instanceof ApiCallError && e.status === 404)) throw e;
    }
    const words = video.transcript.split(/\s+/).filter(Boolean).length;
    return {
      headline: `Add the video "${video.title}" as ${id}`,
      facts: [
        { label: 'Host', value: video.part ? `${video.provider} · part of ${video.part.of}, ${clock(video.part.from)} to ${clock(video.part.to)}` : `${video.provider} · ${video.ref}` },
        { label: 'Length', value: clock(video.durationSec) },
        { label: 'Transcript', value: `${words} words` },
        { label: 'Licence', value: licenceFact(stated.source.licence, video.source) },
        { label: 'Credit', value: video.source.credit },
      ],
      impact: 'Adds a video to the library once the host confirms it (Stream and Vimeo: the length must match and Stream must require signed links; the same video and transcript cannot be added twice). Learners see it only once a note pins it and a doctor signs that note off.',
      warnings: [...(video.provider === 'youtube' ? ['A YouTube video can carry YouTube\'s ads and can be taken down by its owner; prefer our own recording where one exists.'] : []), ...clearanceNote(video.source)],
      undo: null,
      steps: [{ method: 'PUT', path: `${M}/videos/${seg(id)}`, body: video, label: `Add ${id}` }],
      after: { tool: 'list_media', args: { kind: 'video', id } },
    };
  },
});

const checkVideo = writeTool({
  name: 'check_video',
  title: 'Check a video its host is still preparing',
  description:
    'Asks the host again about a video in the library that shows processing (above all a Stream part just cut): it becomes ready once the host has prepared it and measures the length we hold, unavailable if the host gave up, and otherwise stays processing (try again in a few minutes). A note cannot be signed off while a video it pins is processing.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ id: MediaId }),
  async prepare({ api }, { id }): Promise<PreparedChange> {
    const was = await callJson<AdminMedia>(api, { method: 'GET', path: `${M}/${seg(id)}` });
    if (was.kind !== 'video') throw new ToolRefusal('MCP_VIDEO_NOT_WHOLE', `"${id}" is a picture, not a video.`);
    return {
      headline: `Check ${id} with ${was.provider}`,
      facts: [
        { label: 'Now', value: was.status },
        { label: 'Length', value: was.durationSec ? clock(was.durationSec) : '—' },
      ],
      impact: was.status === 'processing' ? 'Marks the video ready (or unavailable) if the host has finished with it.' : `Nothing to do: it is already ${was.status}.`,
      warnings: [],
      undo: null,
      steps: [{ method: 'POST', path: `${M}/videos/${seg(id)}/check`, label: `Check ${id}` }],
      after: { tool: 'list_media', args: { kind: 'video', id } },
    };
  },
});

export const MEDIA_TOOLS: AdminTool[] = [listMedia, importImage, importVideo, checkVideo];
