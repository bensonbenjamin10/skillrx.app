import { type PublicUpdate, type UpdateDocument, updateMedia, updateMinutes } from '@skillrx/contracts';
import { GONE, type PublicSource } from './source';

/** An API that answers nothing; a test gives the reads it is about. */
export const DOWN: PublicSource = {
  plans: async () => null,
  pathPreview: async () => null,
  pathPreviewFor: async () => null,
  notes: async () => null,
  updates: async () => null,
  update: async () => GONE,
};

/** A signed-off update as the API sends it, from its own file in `content/updates`. */
export const published = (d: UpdateDocument): PublicUpdate => ({
  slug: d.slug,
  kind: d.kind,
  india: d.india,
  title: d.title,
  summary: d.summary,
  change: d.change,
  source: d.source,
  hero: d.hero,
  film: d.film ? { ...d.film, voice: null } : null,
  blocks: d.blocks,
  minutes: updateMinutes(d),
  media: updateMedia(d),
  notes: [{ slug: 'sepsis', title: 'Sepsis and septic shock', line: 'Give fluid by the first hour.' }],
  subjects: [{ id: 'general-medicine', name: 'Medicine' }],
  publishedAt: '2026-12-20T03:30:00.000Z',
  checkedAt: '2026-12-19T20:30:00.000Z',
  version: 1,
  corrected: false,
  corrections: [],
});
