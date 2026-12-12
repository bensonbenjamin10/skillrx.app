import { type AdminMedia, ImportLessonBody, ImportVideoBody, MediaSource, needsPermission } from '@skillrx/contracts';
import { z } from 'zod';
import { ApiCallError, callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, readTool, ToolRefusal, writeTool } from '../mcp-tool-types';
import { when } from './shared';

const M = '/v1/admin/media';
const MediaId = z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$/, 'a media id is lowercase words joined by hyphens, like ie-janeway-lesions');
/** The licence as the list shows it, flagged when Benson must record the rights holder's permission. */
const licenceCell = (licence: string): string => (needsPermission(licence) ? `${licence} (needs permission)` : licence);
const clock = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
/** A picture's size, a video's host and length, or a lesson's length and weight. */
const size = (m: AdminMedia): string =>
  m.kind === 'video' && m.durationSec
    ? `${m.provider ?? ''} ${clock(m.durationSec)}`.trim()
    : m.kind === 'active-lesson' && m.durationSec
      ? `lesson ${clock(m.durationSec)} · ${(m.bytes / 1048576).toFixed(1)} MB`
      : m.width && m.height
        ? `${m.width}×${m.height}`
        : '—';
/** What a note's block pins for this entry. */
const pinOf = (m: AdminMedia) =>
  m.kind === 'video'
    ? { video: { id: m.id, sha256: m.sha256 }, provider: m.provider, durationSec: m.durationSec, title: m.title }
    : m.kind === 'active-lesson'
      ? { lesson: { id: m.id, sha256: m.sha256 }, minutes: Math.max(1, Math.ceil((m.durationSec ?? 60) / 60)), title: m.title }
      : { asset: { sha256: m.sha256, width: m.width, height: m.height } };

const listMedia = readTool({
  name: 'list_media',
  title: 'List the media library',
  description:
    'Lists pictures, videos and active lessons in the media library, newest first: id, size or length, licence, credit and what a note pins. For a picture, copy its sha256, width and height into the image block\'s `asset`; for a video, its id and sha256 into the video block\'s `video`; for an active lesson, its id and sha256 into the active-lesson block\'s `lesson` (and its minutes).',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ kind: z.enum(['image', 'video', 'active-lesson']).optional() }),
  async run({ api }, { kind }) {
    const all = (await callJson<{ media: AdminMedia[] }>(api, { method: 'GET', path: M })).media.filter((m) => !kind || m.kind === kind);
    return {
      summary: `${all.length} item${all.length === 1 ? '' : 's'} in the media library.`,
      view: {
        kind: 'card',
        title: 'Media library',
        table: { columns: ['Id', 'Kind', 'Size', 'Licence', 'Credit', 'Added'], rows: all.map((m) => [m.id, m.kind, size(m), licenceCell(m.provenance.licence as string), m.provenance.credit as string, when(m.createdAt)]) },
        notes: ['A note pins a picture by its sha256 and size, so a picture can never change under a signed-off note.'],
      },
      data: all.map((m) => ({ id: m.id, kind: m.kind, status: m.status, ...pinOf(m), licence: m.provenance.licence, needsPermission: needsPermission(m.provenance.licence as string), credit: m.provenance.credit })),
    };
  },
});

const importImage = writeTool({
  name: 'import_image',
  title: 'Import a picture into the media library',
  description:
    'Copies a picture from an open-licence source (Wikimedia Commons: upload.wikimedia.org; PMC; Europe PMC) into the media library under a new id, with its source and licence. We store our own copy in sizes for phone, tablet and web. Learners see nothing until a note pins it and is signed off. The result gives the asset (sha256, width, height) to put in the note\'s image block.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ id: MediaId, url: z.url({ protocol: /^https$/ }), source: MediaSource }),
  async prepare({ api }, { id, url, source }): Promise<PreparedChange> {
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
        { label: 'Licence', value: source.licence },
        { label: 'Credit', value: source.credit },
      ],
      impact: 'Adds a picture to the library. Learners see it only once a note pins it and a doctor signs that note off.',
      warnings: [
        ...(source.origin === 'open-licence' ? [] : [`The origin is "${source.origin}": check we hold the right to use it.`]),
        ...(needsPermission(source.licence) ? [`${source.licence} needs the rights holder's permission for SkillRx: record it before learners see this picture.`] : []),
      ],
      undo: null,
      steps: [{ method: 'PUT', path: `${M}/images/${seg(id)}`, body: { url, source }, label: `Import ${id}` }],
      after: { tool: 'list_media', args: { kind: 'image' } },
    };
  },
});

const importVideo = writeTool({
  name: 'import_video',
  title: 'Add a video to the media library',
  description:
    'Adds a video under a new id: a public YouTube video (provider youtube, the 11-character id, origin youtube, licence youtube-embed; played in YouTube\'s own player, never downloaded) or our own recording on Cloudflare Stream or Vimeo (once their keys are set). Give its exact length in seconds and our own reviewed English transcript, and confirm it has English captions. The result gives the pin (id and sha256) for the note\'s video block. Learners see nothing until a note pins it and is signed off.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ id: MediaId, video: ImportVideoBody }),
  async prepare({ api }, { id, video }): Promise<PreparedChange> {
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
        { label: 'Host', value: `${video.provider} · ${video.ref}` },
        { label: 'Length', value: clock(video.durationSec) },
        { label: 'Transcript', value: `${words} words` },
        { label: 'Licence', value: video.source.licence },
        { label: 'Credit', value: video.source.credit },
      ],
      impact: 'Adds a video to the library once the host confirms it (Stream and Vimeo: the length must match and Stream must require signed links; the same video and transcript cannot be added twice). Learners see it only once a note pins it and a doctor signs that note off.',
      warnings: video.provider === 'youtube' ? ['A YouTube video can carry YouTube\'s ads and can be taken down by its owner; prefer our own recording where one exists.'] : [],
      undo: null,
      steps: [{ method: 'PUT', path: `${M}/videos/${seg(id)}`, body: video, label: `Add ${id}` }],
      after: { tool: 'list_media', args: { kind: 'video' } },
    };
  },
});

const importLesson = writeTool({
  name: 'import_active_lesson',
  title: 'Add an active lesson to the media library',
  description:
    'Adds an Alpha active lesson under a new id from the content side\'s signed export folder at an https url on an allowed host (the folder holding manifest.json, tutor.json, proof.json, signature.json and package/). The server checks the signature against the publisher keys it trusts and every file against the signed manifest, then keeps its own copy. At most 12 MB and 20 minutes. The result gives the pin (id and sha256) for the note\'s active-lesson block. Learners see nothing until a note pins it and is signed off.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ id: MediaId, lesson: ImportLessonBody }),
  async prepare({ api }, { id, lesson }): Promise<PreparedChange> {
    try {
      const was = await callJson<AdminMedia>(api, { method: 'GET', path: `${M}/${seg(id)}` });
      throw new ToolRefusal('MCP_MEDIA_ID_TAKEN', `"${id}" is already in the library (${was.kind}, ${was.provenance.credit as string}). A media id never changes; choose a new id.`);
    } catch (e) {
      if (!(e instanceof ApiCallError && e.status === 404)) throw e;
    }
    return {
      headline: `Add the active lesson at ${lesson.from} as ${id}`,
      facts: [
        { label: 'From', value: lesson.from },
        { label: 'Title', value: lesson.source.title },
        { label: 'Licence', value: lesson.source.licence },
        { label: 'Credit', value: lesson.source.credit },
      ],
      impact: 'Copies a signed lesson into the library after checking its signature and every file. Learners see it only once a note pins it and a doctor signs that note off.',
      warnings: needsPermission(lesson.source.licence) ? [`${lesson.source.licence} needs the rights holder's permission for SkillRx: record it before learners see this lesson.`] : [],
      undo: null,
      steps: [{ method: 'PUT', path: `${M}/lessons/${seg(id)}`, body: lesson, label: `Add ${id}` }],
      after: { tool: 'list_media', args: { kind: 'active-lesson' } },
    };
  },
});

export const MEDIA_TOOLS: AdminTool[] = [listMedia, importImage, importVideo, importLesson];
