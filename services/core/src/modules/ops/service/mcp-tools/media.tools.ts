import { type AdminMedia, MediaSource, needsPermission } from '@skillrx/contracts';
import { z } from 'zod';
import { ApiCallError, callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, readTool, ToolRefusal, writeTool } from '../mcp-tool-types';
import { when } from './shared';

const M = '/v1/admin/media';
const MediaId = z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$/, 'a media id is lowercase words joined by hyphens, like ie-janeway-lesions');
/** The licence as the list shows it, flagged when Benson must record the rights holder's permission. */
const licenceCell = (licence: string): string => (needsPermission(licence) ? `${licence} (needs permission)` : licence);
const size = (m: AdminMedia): string => (m.width && m.height ? `${m.width}×${m.height}` : '—');

const listMedia = readTool({
  name: 'list_media',
  title: 'List the media library',
  description:
    'Lists pictures (and later videos and lessons) in the media library, newest first: id, size, licence, credit and the sha256 a note pins. To use a picture in a note, copy its sha256, width and height into the image block\'s `asset`.',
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
      data: all.map((m) => ({ id: m.id, kind: m.kind, status: m.status, asset: { sha256: m.sha256, width: m.width, height: m.height }, licence: m.provenance.licence, needsPermission: needsPermission(m.provenance.licence as string), credit: m.provenance.credit })),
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

export const MEDIA_TOOLS: AdminTool[] = [listMedia, importImage];
